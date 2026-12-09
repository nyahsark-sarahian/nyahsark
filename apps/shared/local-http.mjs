import {createServer} from 'node:http';
import {HttpError} from '../../admin/src/http.js';
import {LOCAL_OWNER} from './local-d1.mjs';

export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, X-Nyahsark-App-Subject',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
};

export function json(payload, status = 200, headers = {}) {
  return Response.json(payload, {status, headers: {...CORS, ...headers}});
}

export function fail(error) {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  return json({error: error.message || 'Request failed'}, status);
}

export function memberActor(request) {
  const subject = request.headers.get('x-nyahsark-app-subject');
  if (!subject) throw new HttpError(401, 'Authentication required');
  return {subject, ownerSubject: LOCAL_OWNER.ownerSubject};
}

export async function readObject(request) {
  const body = await request.json();
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body must be a JSON object');
  }
  return body;
}

export function listenHandle(createApi, {port = 8787, hostname = '0.0.0.0', label = 'Local native API'} = {}) {
  return createApi().then((api) => {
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
        console.log(`${label} on http://127.0.0.1:${port}`);
        resolve({server, api});
      });
    });
  });
}
