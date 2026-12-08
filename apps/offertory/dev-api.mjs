import {createServer} from 'node:http';
import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../../admin/src/schema.js';
import {createOffertoryParish, getPublicOffertoryParish, listPublicOffertoryParishes} from '../../admin/src/offertory-parish-service.js';
import {createOffertoryFund} from '../../admin/src/offertory-donation-intent-service.js';
import {
  createAnonymousOffertoryDonationIntent,
  getPublicDonationConfirmation,
  listPublicOffertoryFunds
} from '../../admin/src/offertory-anonymous-giving-service.js';
import {HttpError} from '../../admin/src/http.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
};

const migrationDir = new URL('../../admin/migrations/', import.meta.url);
const migrationNames = readdirSync(migrationDir)
  .filter((name) => /^\d{4}_.+\.sql$/.test(name))
  .sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(name, migrationDir), 'utf8')
]));

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (const item of statements) out.push(await item.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

export async function createLocalOffertoryApi() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-native-0001',
    publicSlug: 'local-sandbox-parish',
    displayName: 'Local sandbox parish (not live)',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Local sandbox fixture. Not a live parish. No production giving.',
    sourceAsOf: 1_900_000_000
  }, actor);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-native-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);

  async function handle(request) {
    const url = new URL(request.url);
    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, {status: 204, headers: CORS});
      }
      if (request.method === 'GET' && url.pathname === '/api/offertory/parishes') {
        const allowed = new Set(['q', 'country']);
        if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) {
          throw new HttpError(404, 'Not found');
        }
        const payload = await listPublicOffertoryParishes(DB, {
          query: url.searchParams.get('q') || '',
          countryCode: url.searchParams.get('country') || ''
        });
        return Response.json(payload, {headers: {...CORS, 'X-Offertory-Scope': 'CATHOLIC'}});
      }
      const parishMatch = /^\/api\/offertory\/parishes\/([^/]+)$/.exec(url.pathname);
      if (request.method === 'GET' && parishMatch) {
        if (url.search) throw new HttpError(404, 'Not found');
        return Response.json(await getPublicOffertoryParish(DB, decodeURIComponent(parishMatch[1])), {
          headers: {...CORS, 'X-Offertory-Scope': 'CATHOLIC'}
        });
      }
      const fundsMatch = /^\/api\/offertory\/parishes\/([^/]+)\/funds$/.exec(url.pathname);
      if (request.method === 'GET' && fundsMatch) {
        if (url.search) throw new HttpError(404, 'Not found');
        return Response.json(await listPublicOffertoryFunds(DB, decodeURIComponent(fundsMatch[1])), {
          headers: {...CORS, 'X-Offertory-Scope': 'CATHOLIC'}
        });
      }
      if (request.method === 'POST' && url.pathname === '/api/offertory/donation-intents') {
        if (url.search) throw new HttpError(404, 'Not found');
        const body = await request.json();
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          throw new HttpError(400, 'Donation intent body must be a JSON object');
        }
        const allowed = new Set(['request_id', 'fund_id', 'amount_cents']);
        if (Object.keys(body).some((key) => !allowed.has(key))) {
          throw new HttpError(400, 'Donation intent field is not allowed');
        }
        const payload = await createAnonymousOffertoryDonationIntent(DB, {
          requestId: body.request_id,
          fundId: body.fund_id,
          amountCents: body.amount_cents
        });
        return Response.json(payload, {
          status: payload.idempotent ? 200 : 201,
          headers: {...CORS, 'X-Offertory-Scope': 'CATHOLIC'}
        });
      }
      const confirmationMatch = /^\/api\/offertory\/confirmations\/([^/]+)$/.exec(url.pathname);
      if (request.method === 'GET' && confirmationMatch) {
        if (url.search) throw new HttpError(404, 'Not found');
        return Response.json(
          await getPublicDonationConfirmation(DB, decodeURIComponent(confirmationMatch[1])),
          {headers: {...CORS, 'X-Offertory-Scope': 'CATHOLIC'}}
        );
      }
      throw new HttpError(404, 'Not found');
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 500;
      return Response.json({error: error.message || 'Request failed'}, {status, headers: CORS});
    }
  }

  return {handle, parish, fund, close() { sqlite.close(); }};
}

export function listenLocalOffertoryApi({port = 8787, hostname = '0.0.0.0'} = {}) {
  return createLocalOffertoryApi().then((api) => {
    const server = createServer(async (req, res) => {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = Buffer.concat(chunks);
      const init = {method: req.method, headers: req.headers};
      if (body.length && req.method !== 'GET' && req.method !== 'HEAD') init.body = body;
      const request = new Request(`http://127.0.0.1:${port}${req.url}`, init);
      const response = await api.handle(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    });
    return new Promise((resolve) => {
      server.listen(port, hostname, () => {
        console.log(`Offertory local API on http://127.0.0.1:${port}`);
        console.log('Sandbox parish slug: local-sandbox-parish. No live charges.');
        resolve({server, api});
      });
    });
  });
}

function startedFromCli() {
  if (!process.argv[1]) return false;
  try {
    return fileURLToPath(import.meta.url) === resolve(process.argv[1]);
  } catch {
    return false;
  }
}

if (startedFromCli()) {
  listenLocalOffertoryApi();
}
