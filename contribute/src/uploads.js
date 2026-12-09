import {opaqueId, sha256Hex} from './bytes.js';
import {UPLOAD_LIMIT} from './constants.js';
import {HttpError} from './errors.js';

const DANGEROUS_EXTENSIONS = new Set(['html', 'htm', 'svg', 'js', 'mjs', 'exe', 'dll', 'scr', 'msi', 'bat', 'cmd', 'ps1', 'sh', 'jar', 'docm', 'xlsm', 'zip', 'xml', 'xhtml']);
const MARKER = 'SYNTHETIC-MALWARE-TEST';

function le32(bytes, offset) {
  return bytes[offset] + (bytes[offset + 1] << 8) + (bytes[offset + 2] << 16) + bytes[offset + 3] * 2 ** 24;
}

function u32(bytes, offset) {
  return bytes[offset] * 2 ** 24 + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];
}

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const value of bytes) {
    crc ^= value;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function sanitizeFilename(filename) {
  const base = String(filename || 'file').split(/[/\\]/).pop().normalize('NFKC').replace(/[^\w.\- ]+/g, '').slice(0, 80);
  if (!base || base.includes('..')) throw new HttpError(400, 'invalid_upload');
  const parts = base.toLowerCase().split('.').slice(1);
  if (parts.some((part) => DANGEROUS_EXTENSIONS.has(part))) throw new HttpError(400, 'invalid_upload');
  return base;
}

function ascii(bytes) {
  return new TextDecoder('latin1').decode(bytes);
}

function inspectZip(bytes) {
  if (bytes.length < 30) throw new HttpError(400, 'invalid_upload');
  const flags = bytes[6] + (bytes[7] << 8);
  const compressed = le32(bytes, 18);
  const uncompressed = le32(bytes, 22);
  if (flags & 1) throw new HttpError(400, 'password_protected');
  if (uncompressed > 10_000_000 || (compressed > 0 && uncompressed > compressed * 20)) {
    throw new HttpError(400, 'decompression_bomb');
  }
  throw new HttpError(400, 'unsupported_archive');
}

function concat(chunks) {
  const size = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function stripJpeg(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new HttpError(400, 'invalid_upload');
  const chunks = [bytes.slice(0, 2)];
  let offset = 2;
  let stripped = false;
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) throw new HttpError(400, 'invalid_upload');
    const marker = bytes[offset + 1];
    if (marker === 0xd9 || marker === 0xda) {
      chunks.push(bytes.slice(offset));
      return {bytes: concat(chunks), metadataStripped: true};
    }
    const length = (bytes[offset + 2] << 8) + bytes[offset + 3];
    if (length < 2 || offset + 2 + length > bytes.length) throw new HttpError(400, 'invalid_upload');
    const drop = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (drop) stripped = true;
    else chunks.push(bytes.slice(offset, offset + 2 + length));
    offset += 2 + length;
  }
  if (!stripped) stripped = false;
  throw new HttpError(400, 'invalid_upload');
}

function stripPng(bytes) {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (signature.some((value, index) => bytes[index] !== value)) throw new HttpError(400, 'invalid_upload');
  const keep = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS']);
  const chunks = [bytes.slice(0, 8)];
  let offset = 8;
  let width = 0;
  let height = 0;
  let stripped = false;
  while (offset + 12 <= bytes.length) {
    const length = u32(bytes, offset);
    const type = ascii(bytes.slice(offset + 4, offset + 8));
    const start = offset + 8;
    const end = start + length;
    if (end + 4 > bytes.length) throw new HttpError(400, 'invalid_upload');
    const chunk = bytes.slice(offset + 4, end);
    const expected = crc32(chunk);
    const actual = u32(bytes, end);
    if (expected !== actual) throw new HttpError(400, 'invalid_upload');
    const data = bytes.slice(start, end);
    if (ascii(data).toLowerCase().includes('<script') || ascii(data).includes('<!ENTITY')) {
      throw new HttpError(400, 'active_content');
    }
    if (type === 'IHDR') {
      width = u32(data, 0);
      height = u32(data, 4);
      if (width < 1 || height < 1 || width * height > 20_000_000) throw new HttpError(400, 'invalid_upload');
    }
    if (keep.has(type)) chunks.push(bytes.slice(offset, end + 4));
    else stripped = true;
    offset = end + 4;
    if (type === 'IEND') break;
  }
  return {bytes: concat(chunks), metadataStripped: stripped, width, height};
}

function inspectPdf(bytes) {
  const text = ascii(bytes);
  if (!text.startsWith('%PDF-')) throw new HttpError(400, 'invalid_upload');
  const banned = ['/JavaScript', '/JS', '/Launch', '/EmbeddedFile', '/OpenAction', '/AA', '/Encrypt', '/URI', '<script', '<html', '<svg', '<!ENTITY', '<?php'];
  if (banned.some((token) => text.includes(token))) throw new HttpError(400, 'active_content');
  const pages = text.match(/\/Type\s*\/Page(?!s)/g)?.length || 0;
  if (pages > 30) throw new HttpError(400, 'invalid_upload');
  return {bytes, metadataStripped: false, pages};
}

export function inspectUpload(bytes, filename) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 8 || bytes.byteLength > UPLOAD_LIMIT) {
    throw new HttpError(400, 'invalid_upload');
  }
  const sanitized = sanitizeFilename(filename);
  const extension = sanitized.toLowerCase().split('.').pop();
  if (bytes[0] === 0x4d && bytes[1] === 0x5a) throw new HttpError(400, 'executable_rejected');
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
    throw new HttpError(400, 'macro_rejected');
  }
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) inspectZip(bytes);
  const head = ascii(bytes.slice(0, Math.min(bytes.length, 300))).toLowerCase();
  if (head.includes('<html') || head.includes('<svg') || head.includes('<!doctype html')) {
    throw new HttpError(400, 'active_content');
  }
  let detected;
  let stored;
  let metadataStripped = false;
  if (ascii(bytes.slice(0, 5)).startsWith('%PDF-')) {
    const pdf = inspectPdf(bytes);
    detected = 'pdf';
    stored = pdf.bytes;
    metadataStripped = pdf.metadataStripped;
    if (extension !== 'pdf') throw new HttpError(400, 'invalid_upload');
  } else if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const jpeg = stripJpeg(bytes);
    detected = 'jpeg';
    stored = jpeg.bytes;
    metadataStripped = jpeg.metadataStripped;
    if (!['jpg', 'jpeg'].includes(extension)) throw new HttpError(400, 'invalid_upload');
  } else if (bytes[0] === 137 && bytes[1] === 80) {
    const png = stripPng(bytes);
    detected = 'png';
    stored = png.bytes;
    metadataStripped = png.metadataStripped;
    if (extension !== 'png') throw new HttpError(400, 'invalid_upload');
  } else {
    throw new HttpError(400, 'invalid_upload');
  }
  return {sanitized, detected, stored, metadataStripped};
}

export function scanBytes(bytes) {
  if (ascii(bytes).includes(MARKER)) return {ok: false, code: 'malware_signature'};
  return {ok: true, code: 'synthetic_scanner_clear'};
}

export async function storeUpload(db, objectStore, spec) {
  const inspected = inspectUpload(spec.bytes, spec.filename);
  const scan = scanBytes(spec.bytes);
  const assetId = opaqueId('doc');
  const versionId = opaqueId('dov');
  const objectKey = `obj_${opaqueId('bin').slice(4)}`;
  const now = spec.now;
  const status = scan.ok ? 'available' : 'rejected';
  db.run('INSERT INTO document_assets(id, application_id, category, object_key, status, retention_class, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    assetId, spec.applicationId, spec.category, objectKey, status, 'pending_counsel', now
  ]);
  const digest = await sha256Hex(inspected.stored);
  db.run(`INSERT INTO document_versions(
    id, asset_id, version, sha256, byte_length, detected_kind, scan_status, parser_version, metadata_stripped, sanitized_filename, created_at
  ) VALUES (?, ?, 1, ?, ?, ?, ?, 'local-inspect-1', ?, ?, ?)`, [
    versionId, assetId, digest, inspected.stored.byteLength, inspected.detected, scan.ok ? 'clear' : 'rejected',
    inspected.metadataStripped ? 1 : 0, inspected.sanitized, now
  ]);
  db.run('INSERT INTO document_scan_events(id, version_id, scanner_version, outcome, reason_code, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    opaqueId('scn'), versionId, 'synthetic-scanner-0', scan.ok ? 'clear' : 'rejected', scan.code, now
  ]);
  if (scan.ok) objectStore.set(objectKey, inspected.stored);
  return {assetId, objectKey, status, storedInDatabase: false};
}

export async function issueDownload(db, spec) {
  const asset = db.get('SELECT * FROM document_assets WHERE id = ?', [spec.assetId]);
  if (!asset || asset.status !== 'available') throw new HttpError(404, 'not_found');
  const skillsAllowed = spec.role === 'skills_reviewer' && ['resume', 'portfolio'].includes(asset.category);
  const applicantAllowed = spec.role === 'applicant' && asset.application_id === spec.applicantId;
  const complianceAllowed = spec.role === 'identity_compliance_reviewer' || spec.role === 'superadmin';
  if (!skillsAllowed && !applicantAllowed && !complianceAllowed) throw new HttpError(404, 'not_found');
  const raw = opaqueId('dl');
  const expires = new Date(Date.parse(spec.now) + 60_000).toISOString();
  db.run('INSERT INTO download_grants(id, token_hash, asset_id, audience_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    opaqueId('grt'), await sha256Hex(raw), asset.id, spec.audienceId, expires, spec.now
  ]);
  return {token: raw, expires};
}
