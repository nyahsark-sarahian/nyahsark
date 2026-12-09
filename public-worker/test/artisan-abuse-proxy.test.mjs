import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../gallery-worker.js';

test('public worker forwards artisan inquiry origin and connecting IP, plus Retry-After', async () => {
  const seen = [];
  const env = {
    GALLERY_ORIGIN: 'https://nyahsark.com',
    CATALOG_PUBLIC_ORIGIN: 'https://nyahsark.com',
    CATHOLIC_STOREFRONT_MODE: 'active',
    HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    PUBLISHED_CATALOG: {
      fetch: async (request) => {
        seen.push({
          url: request.url,
          origin: request.headers.get('Origin'),
          ip: request.headers.get('CF-Connecting-IP'),
          type: request.headers.get('Content-Type')
        });
        return Response.json({error: 'Too many inquiries were sent. Wait before sending another.'}, {
          status: 429,
          headers: {'Retry-After': '900', 'Content-Type': 'application/json'}
        });
      }
    }
  };
  const response = await worker.fetch(new Request('https://nyahsark.com/api/artisans/applications', {
    method: 'POST',
    headers: {
      Origin: 'https://nyahsark.com',
      'CF-Connecting-IP': '203.0.113.10',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({request_id: 'artisan-proxy-00000001', contact: 'a@example.com'})
  }), env);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '900');
  assert.equal(seen.length, 1);
  assert.equal(seen[0].origin, 'https://nyahsark.com');
  assert.equal(seen[0].ip, '203.0.113.10');
  assert.match(seen[0].type, /application\/json/);
});
