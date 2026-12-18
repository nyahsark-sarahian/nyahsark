import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TRANSPORTS = new Set(['BLE', 'USB', 'WIFI', 'UNKNOWN']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function flag(value, label) {
  if (typeof value !== 'boolean') invalid(`${label} is invalid`);
  return value ? 1 : 0;
}

export async function createRosarySupportedCapability(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Rosary devices are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const modelCode = textField(input.modelCode, 'Model code', {min: 2, max: 64}).toLowerCase();
  if (!CODE_PATTERN.test(modelCode)) invalid('Model code is invalid');
  const displayName = textField(input.displayName, 'Model name', {min: 1, max: 160});
  const firmwareMin = textField(input.firmwareMin, 'Firmware minimum', {min: 1, max: 40});
  if (!TRANSPORTS.has(input.transport || 'UNKNOWN')) invalid('Transport is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-capability.v1',
    model_code: modelCode,
    display_name: displayName,
    firmware_min: firmwareMin,
    transport: input.transport || 'UNKNOWN',
    pairing_supported: Boolean(input.pairingSupported),
    lighting_supported: Boolean(input.lightingSupported),
    offline_prayer_supported: Boolean(input.offlinePrayerSupported),
    status: 'SUPPORTED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-capability-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_device_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Rosary capability retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `rosary-cap-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-dcmd-${(await sha256Hex(`${input.requestId}\ncap`)).slice(0, 32)}`;
  const result = {
    capability_id: id,
    model_code: modelCode,
    display_name: displayName,
    firmware_min: firmwareMin,
    transport: input.transport || 'UNKNOWN',
    pairing_supported: Boolean(input.pairingSupported),
    lighting_supported: Boolean(input.lightingSupported),
    offline_prayer_supported: Boolean(input.offlinePrayerSupported),
    status: 'SUPPORTED',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_supported_capabilities(
          id,model_code,display_name,firmware_min,transport,pairing_supported,lighting_supported,
          offline_prayer_supported,status,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,'SUPPORTED',?)`
      ).bind(
        id, modelCode, displayName, firmwareMin, input.transport || 'UNKNOWN',
        flag(Boolean(input.pairingSupported), 'Pairing support'),
        flag(Boolean(input.lightingSupported), 'Lighting support'),
        flag(Boolean(input.offlinePrayerSupported), 'Offline prayer support'),
        contentHash
      ),
      database.prepare(
        `INSERT INTO rosary_device_commands(id,device_id,capability_id,request_id,request_hash,action,result_json)
         VALUES(?,NULL,?,?,?,'CREATE_CAPABILITY',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Capability model already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function registerRosaryDevice(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Rosary devices are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.accountId !== 'string' || !ID_PATTERN.test(input.accountId)) invalid('Account is invalid');
  if (typeof input?.capabilityId !== 'string' || !ID_PATTERN.test(input.capabilityId)) invalid('Capability is invalid');
  const publicLabel = textField(input.publicLabel, 'Device label', {min: 1, max: 120});
  const serialToken = textField(input.serialToken, 'Serial token', {min: 8, max: 80});
  if (!ID_PATTERN.test(serialToken)) invalid('Serial token is invalid');
  const account = await database.prepare(
    'SELECT id,account_subject,status FROM rosary_accounts WHERE id=?'
  ).bind(input.accountId).first();
  if (!account) throw new HttpError(404, 'Rosary account not found');
  if (account.status !== 'ACTIVE') throw new HttpError(409, 'Rosary account is not active');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account.account_subject) {
    throw new HttpError(403, 'Rosary device self authorization required');
  }
  const capability = await database.prepare(
    'SELECT id,status,pairing_supported,model_code FROM rosary_supported_capabilities WHERE id=?'
  ).bind(input.capabilityId).first();
  if (!capability) throw new HttpError(404, 'Supported capability not found');
  if (capability.status !== 'SUPPORTED') throw new HttpError(409, 'Device model is not supported');
  if (capability.pairing_supported !== 1) {
    throw new HttpError(409, 'Device model is not approved for pairing', {code: 'ROSARY_CAPABILITY_UNSUPPORTED'});
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-device.v1',
    account_id: input.accountId,
    capability_id: input.capabilityId,
    public_label: publicLabel,
    serial_token: serialToken,
    connection_status: 'REGISTERED',
    hardware_claim_verified: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-device-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_device_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Rosary device retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `rosary-dev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-dcmd-${(await sha256Hex(`${input.requestId}\ndevice`)).slice(0, 32)}`;
  const result = {
    device_id: id,
    account_id: input.accountId,
    capability_id: input.capabilityId,
    model_code: capability.model_code,
    public_label: publicLabel,
    serial_token: serialToken,
    connection_status: 'REGISTERED',
    hardware_claim_verified: false,
    content_version: 1,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_devices(
          id,account_id,capability_id,public_label,serial_token,connection_status,content_version,content_hash
        ) VALUES(?,?,?,?,?,'REGISTERED',1,?)`
      ).bind(id, input.accountId, input.capabilityId, publicLabel, serialToken, contentHash),
      database.prepare(
        `INSERT INTO rosary_device_commands(id,device_id,capability_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,?,'REGISTER_DEVICE',?)`
      ).bind(commandId, id, input.capabilityId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Device serial already registered');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listRosaryDevices(database, accountId) {
  if (typeof accountId !== 'string' || !ID_PATTERN.test(accountId)) invalid('Account is invalid');
  const rows = await database.prepare(
    `SELECT d.id,d.account_id,d.capability_id,d.public_label,d.serial_token,d.connection_status,d.created_at,
            c.model_code,c.display_name,c.pairing_supported,c.lighting_supported
     FROM rosary_devices d
     JOIN rosary_supported_capabilities c ON c.id=d.capability_id
     WHERE d.account_id=?
     ORDER BY d.created_at DESC,d.id ASC`
  ).bind(accountId).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      device_id: row.id,
      account_id: row.account_id,
      capability_id: row.capability_id,
      model_code: row.model_code,
      model_name: row.display_name,
      public_label: row.public_label,
      serial_token: row.serial_token,
      connection_status: row.connection_status,
      pairing_supported: Number(row.pairing_supported) === 1,
      lighting_supported: Number(row.lighting_supported) === 1,
      hardware_claim_verified: false,
      created_at: Number(row.created_at)
    }))
  };
}

export async function listRosarySupportedCapabilities(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary devices are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,model_code,display_name,firmware_min,transport,status
     FROM rosary_supported_capabilities
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    device_registered: false,
    pairing_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      capability_id: row.id,
      model_code: row.model_code,
      display_name: row.display_name,
      firmware_min: row.firmware_min,
      transport: row.transport,
      status: row.status,
      device_registered: false,
      pairing_executed: false
    }))
  };
}
