import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {Readable} from 'node:stream';
import {migrate} from '../src/db.js';
import {seed} from '../src/seed.js';
import {createApp} from '../src/server.js';

const port = Number(process.env.PORT || 8791);
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys = ON');
migrate(sqlite);
seed(sqlite);
const env = {
  EXECUTION_ENVIRONMENT: 'local',
  LOCAL_SYNTHETIC_DEMO: 'yes',
  MARKETPLACE_ORIGIN: `http://127.0.0.1:${port}`,
  RATE_LIMIT: '200',
  SENSITIVE_DATA_KEY_ID: 'local-preview',
  SENSITIVE_DATA_KEYS_JSON: JSON.stringify({'local-preview': randomBytes(32).toString('base64')}),
  WEBHOOK_SECRET: `whsec_${randomBytes(24).toString('hex')}`
};
const app = createApp(sqlite, env);
const server = createServer(async (incoming, response) => {
  const headers = new Headers();
  for (const [key, value] of Object.entries(incoming.headers)) {
    if (typeof value === 'string') headers.set(key, value);
  }
  const requestInit = {
    method: incoming.method,
    headers
  };
  if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
    requestInit.body = Readable.toWeb(incoming);
    requestInit.duplex = 'half';
  }
  const request = new Request(`http://127.0.0.1:${port}${incoming.url}`, requestInit);
  const result = await app.fetch(request);
  const out = new Headers(result.headers);
  response.writeHead(result.status, Object.fromEntries(out));
  response.end(Buffer.from(await result.arrayBuffer()));
});
server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`marketplace preview http://127.0.0.1:${port}\n`);
});
