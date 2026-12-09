import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {migrate, openDatabase} from '../src/db.js';
import {createApp} from '../src/server.js';
import {seed} from '../src/seed.js';

const db = openDatabase();
migrate(db);
seed(db, Math.floor(Date.now() / 1000));
const origin = 'http://127.0.0.1:8792';
const app = createApp(db, {
  EXECUTION_ENVIRONMENT: 'local',
  PLATFORM_ORIGIN: origin,
  JOURNAL_KEY_B64: randomBytes(32).toString('base64')
}, {now: () => Math.floor(Date.now() / 1000)});

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks);
  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (value) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
  }
  const incoming = new Request(`http://${request.headers.host}${request.url}`, {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : body
  });
  const outgoing = await app.fetch(incoming);
  response.writeHead(outgoing.status, Object.fromEntries(outgoing.headers));
  response.end(Buffer.from(await outgoing.arrayBuffer()));
}).listen(8792, '127.0.0.1', () => {
  console.log('Nyah\'s Ark platform preview at http://127.0.0.1:8792/platform');
});
