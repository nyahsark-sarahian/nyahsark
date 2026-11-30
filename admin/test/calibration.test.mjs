import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  CALIBRATION_PUBLICATION_GUARDS,
  assertCommerceAllowed,
  assertPublicationAllowed,
  calibrationMode,
  verifyCalibrationPublicationGuards
} from '../src/calibration.js';

const entrypoint = readFileSync(new URL('../src/entrypoint.js', import.meta.url), 'utf8');

const migrations = [
  '0001_legacy_inventory.sql',
  '0002_private_image_objects.sql',
  '0003_revisioned_catalog.sql'
];

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrations) sqlite.exec(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next); },
    first() { return sqlite.prepare(sql).get(...values) ?? null; }
  });
  return {sqlite, DB: {prepare(sql) { return wrap(sql); }}};
}

test('calibration mode is explicit and blocks the application publish route', () => {
  assert.equal(calibrationMode({}), false);
  assert.equal(calibrationMode({CALIBRATION_MODE: 'no'}), false);
  assert.equal(calibrationMode({CALIBRATION_MODE: 'yes'}), true);
  assert.throws(() => calibrationMode({CALIBRATION_MODE: 'true'}), /must be yes or no/);
  assert.doesNotThrow(() => assertPublicationAllowed({CALIBRATION_MODE: 'no'}));
  assert.throws(
    () => assertPublicationAllowed({CALIBRATION_MODE: 'yes'}),
    (error) => error.status === 409 && error.details?.code === 'CALIBRATION_NO_PUBLISH'
  );
  assert.doesNotThrow(() => assertCommerceAllowed({CALIBRATION_MODE: 'no'}));
  assert.throws(
    () => assertCommerceAllowed({CALIBRATION_MODE: 'yes'}),
    (error) => error.status === 409 && error.details?.code === 'CALIBRATION_NO_CHECKOUT'
  );
  assert.match(entrypoint, /if \(calibrationMode\(env\)\) await verifyCalibrationPublicationGuards\(env\.DB\);\s*else await reconcileBaseline\(env\.DB\);/);
  assert.match(entrypoint, /if \(request\.method === 'POST' && publish\) \{\s*assertPublicationAllowed\(env\);/);
  assert.match(entrypoint, /\['\/api\/cart\/quote', '\/api\/checkout'\]\.includes\(url\.pathname\)[\s\S]*?assertCommerceAllowed\(env\);[\s\S]*?await ready\(env\);/);
});

test('tracked calibration guards are required and block every publication write path', async () => {
  const {sqlite, DB} = database();
  await assert.rejects(() => verifyCalibrationPublicationGuards(DB), /guards are unavailable/);
  sqlite.exec(readFileSync(new URL('../calibration/publication-guards.sql', import.meta.url), 'utf8'));
  await verifyCalibrationPublicationGuards(DB);

  sqlite.prepare("INSERT INTO catalog_artworks(id,stable_id) VALUES('artwork-cal','calibration-artwork')").run();
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,description,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES('revision-cal','artwork-cal',1,'Calibration','Synthetic calibration',0,'{}','0123456789abcdef','test')`).run();
  sqlite.prepare("INSERT INTO catalog_inventory(artwork_id) VALUES('artwork-cal')").run();
  sqlite.prepare("INSERT INTO catalog_artwork_heads(artwork_id,working_revision_id,working_version) VALUES('artwork-cal','revision-cal',1)").run();

  sqlite.prepare("INSERT INTO catalog_artworks(id,stable_id) VALUES('artwork-insert','calibration-insert')").run();
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,description,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES('revision-insert','artwork-insert',1,'Calibration insert','Synthetic calibration',0,'{}','fedcba9876543210','test')`).run();
  assert.throws(
    () => sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES('artwork-insert','revision-insert','revision-insert','revision-insert',1)`).run(),
    /CALIBRATION_NO_PUBLISH/
  );
  assert.throws(
    () => sqlite.prepare("UPDATE catalog_artwork_heads SET published_revision_id='revision-cal' WHERE artwork_id='artwork-cal'").run(),
    /CALIBRATION_NO_PUBLISH/
  );
  assert.throws(
    () => sqlite.prepare(`INSERT OR REPLACE INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES('artwork-cal','revision-cal','revision-cal','revision-cal',2)`).run(),
    /CALIBRATION_NO_PUBLISH/
  );
  assert.throws(
    () => sqlite.prepare(`INSERT INTO catalog_artwork_heads(
      artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
    ) VALUES('artwork-cal','revision-cal','revision-cal','revision-cal',2)
      ON CONFLICT(artwork_id) DO UPDATE SET published_revision_id=excluded.published_revision_id`).run(),
    /CALIBRATION_NO_PUBLISH/
  );
  assert.throws(
    () => sqlite.prepare(`INSERT INTO catalog_publish_commands(
      id,artwork_id,revision_id,expected_head_version,quantity_changed,actor
    ) VALUES('publish-cal','artwork-cal','revision-cal',1,0,'test')`).run(),
    /CALIBRATION_NO_PUBLISH/
  );

  sqlite.exec('DROP TRIGGER calibration_never_publish');
  await assert.rejects(() => verifyCalibrationPublicationGuards(DB), /guards are unavailable/);
});

test('protected initialization fails for each missing publication trigger and a blocked route leaves the head unchanged', async () => {
  const guardSql = readFileSync(new URL('../calibration/publication-guards.sql', import.meta.url), 'utf8');
  for (const trigger of CALIBRATION_PUBLICATION_GUARDS) {
    const {sqlite, DB} = database();
    sqlite.exec(guardSql);
    sqlite.exec(`DROP TRIGGER ${trigger}`);
    await assert.rejects(() => verifyCalibrationPublicationGuards(DB), /guards are unavailable/);
  }

  const {sqlite} = database();
  sqlite.prepare("INSERT INTO catalog_artworks(id,stable_id) VALUES('artwork-route','calibration-route')").run();
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,description,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES('revision-route','artwork-route',1,'Calibration route','Synthetic calibration',0,'{}','abcdef0123456789','test')`).run();
  sqlite.prepare("INSERT INTO catalog_artwork_heads(artwork_id,working_revision_id,working_version) VALUES('artwork-route','revision-route',1)").run();
  const before = sqlite.prepare("SELECT * FROM catalog_artwork_heads WHERE artwork_id='artwork-route'").get();
  assert.throws(
    () => assertPublicationAllowed({CALIBRATION_MODE: 'yes'}),
    (error) => error.status === 409 && error.details?.code === 'CALIBRATION_NO_PUBLISH'
  );
  const after = sqlite.prepare("SELECT * FROM catalog_artwork_heads WHERE artwork_id='artwork-route'").get();
  assert.deepEqual(after, before);
});

test('same-name calibration triggers with altered definitions fail protected initialization', async () => {
  const {sqlite, DB} = database();
  sqlite.exec(readFileSync(new URL('../calibration/publication-guards.sql', import.meta.url), 'utf8'));
  sqlite.exec('DROP TRIGGER calibration_never_insert_published_head');
  sqlite.exec(`CREATE TRIGGER calibration_never_insert_published_head
    BEFORE INSERT ON catalog_artwork_heads BEGIN SELECT 1; END`);
  await assert.rejects(() => verifyCalibrationPublicationGuards(DB), /guards are unavailable or invalid/);
});
