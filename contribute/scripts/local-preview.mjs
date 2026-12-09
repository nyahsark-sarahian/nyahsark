import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import http from 'node:http';
import {wrapDatabase} from '../src/db.js';
import {testKeyRing} from '../src/seal.js';
import {canonicalBase64Key} from '../src/bytes.js';
import {collectLimited, declaredBodyTooLarge} from '../src/body.js';
import {UPLOAD_LIMIT} from '../src/constants.js';
import {createContributorApp} from '../src/server.js';

const port = Number(process.env.CONTRIBUTOR_PREVIEW_PORT || 8787);
const sqlite = new DatabaseSync(':memory:');
const db = wrapDatabase(sqlite);
db.exec(`${readFileSync(new URL('../migrations/0001_contributor_qualification.sql', import.meta.url), 'utf8')}\n${readFileSync(new URL('../migrations/0002_session_authority.sql', import.meta.url), 'utf8')}`);
const keys = testKeyRing();
const env = {
  ...keys,
  EXECUTION_ENVIRONMENT: 'local',
  CONTRIBUTOR_ORIGIN: `http://127.0.0.1:${port}`,
  LOCAL_SYNTHETIC_DEMO: 'yes',
  LOCAL_RATE_LIMIT: '1000',
  IDENTITY_WEBHOOK_SECRET_B64: canonicalBase64Key().encoded
};
const app = createContributorApp({db, env});

const server = http.createServer(async (incoming, outgoing) => {
  if (declaredBodyTooLarge(incoming.headers['content-length'], UPLOAD_LIMIT)) {
    incoming.resume();
    outgoing.writeHead(413, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'});
    outgoing.end(JSON.stringify({error: 'Request could not be completed', code: 'too_large'}));
    return;
  }
  let body;
  try {
    body = incoming.method === 'GET' || incoming.method === 'HEAD' ? undefined : await collectLimited(incoming, UPLOAD_LIMIT);
  } catch (error) {
    incoming.resume();
    outgoing.writeHead(error.status || 400, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'});
    outgoing.end(JSON.stringify({error: 'Request could not be completed', code: error.code || 'invalid_request'}));
    return;
  }
  const headers = new Headers();
  for (const [name, value] of Object.entries(incoming.headers)) {
    if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }
  const request = new Request(`http://127.0.0.1:${port}${incoming.url}`, {
    method: incoming.method,
    headers,
    body: incoming.method === 'GET' || incoming.method === 'HEAD' ? undefined : body
  });
  const response = await app.fetch(request);
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  outgoing.end(Buffer.from(await response.arrayBuffer()));
});

server.listen(port, '127.0.0.1', () => {
  console.log(`local contributor preview http://127.0.0.1:${port}/contribute`);
});
