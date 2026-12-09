import {seedPartLibrary} from './part-ii.js';

const PARISHES = [
  ['parish_mary', 'St. Mary Fixture Parish', 'Sacramento', 'CA', 'US', 'Sunday 8:00, 10:00, 12:00', 'Saturday 4:00'],
  ['parish_joseph', 'St. Joseph Fixture Parish', 'Portland', 'OR', 'US', 'Sunday 9:00 and 11:30', 'Wednesday 6:00'],
  ['parish_andrew', 'Sant Andrea Fixture Parish', 'Rome', 'Lazio', 'IT', 'Domenica 8:30, 11:00', 'Sabato 17:00']
];

const FUNDS = [
  ['fund_mary_general', 'parish_mary', 'General offertory', 500000, 120000],
  ['fund_joseph_building', 'parish_joseph', 'Building care', 800000, 250000]
];

const CAMPAIGNS = [
  ['camp_mary_roof', 'parish_mary', 'Roof repair', 2000000, 400000, 150000]
];

const ANNOUNCEMENTS = [
  ['ann_mary', 'parish_mary', 'Choir practice', 'Thursday at 7. This is a fixture announcement, not a live parish notice.']
];

const CEMETERIES = [
  ['cem_fixture', 'Fixture Catholic Cemetery', 'Sacramento', 'US']
];

const WORKS = [
  ['corporal', 'Feed the hungry'],
  ['corporal', 'Give drink to the thirsty'],
  ['corporal', 'Clothe the naked'],
  ['corporal', 'Shelter the stranger'],
  ['corporal', 'Visit the sick'],
  ['corporal', 'Visit the imprisoned'],
  ['corporal', 'Bury the dead'],
  ['spiritual', 'Counsel the doubtful'],
  ['spiritual', 'Instruct the ignorant'],
  ['spiritual', 'Admonish with charity'],
  ['spiritual', 'Comfort the afflicted'],
  ['spiritual', 'Forgive offences'],
  ['spiritual', 'Bear wrongs patiently'],
  ['spiritual', 'Pray for the living and the dead']
];

const TESTIMONIES = [
  ['sister', 'parish life', 'A fixture testimony', 'This record is synthetic. It is not an interview with a real religious.']
];

const PRODUCTS = [
  ['owned', "Nyah's Ark", 'painting', 'Mary', 'Fixture icon study', 12000, 'Ready to review', 0],
  ['owned', "Nyah's Ark", 'rosary', 'Rosary', 'Fixture cord rosary', 2800, 'Two weeks', 1],
  ['owned', "Nyah's Ark", 'statue', 'Joseph', 'Fixture statue', 6400, 'Three weeks', 0],
  ['owned', "Nyah's Ark", 'print', 'Sacred Heart', 'Fixture print', 1800, 'One week', 0],
  ['owned', "Nyah's Ark", 'jewelry', 'Miraculous Medal', 'Fixture medal', 2200, 'Two weeks', 1],
  ['owned', "Nyah's Ark", 'apparel', 'General', 'Fixture parish shirt', 3200, 'Made to order, three weeks', 1],
  ['owned', "Nyah's Ark", 'memorial_marker', 'General', 'Fixture temporary marker', 4500, 'Two weeks', 1],
  ['artisan', 'Fixture Artisan Studio', 'painting', 'Francis', 'Fixture paint-by-number panel', 3600, 'After review', 0],
  ['maker', 'Olive Fixture Studio', 'rosary', 'Rosary', 'Fixture maker rosary', 4200, 'Seller ships, two weeks', 1]
];

const SERVICES = [
  ['Anointing of the Sick', 'Home'],
  ['Anointing of the Sick', 'Hospital'],
  ['Communion for the homebound', 'Weekly'],
  ['Communion for the homebound', 'One visit'],
  ['Hospital or nursing-home visit', 'Hospital'],
  ['Hospital or nursing-home visit', 'Nursing home'],
  ['Reconciliation appointment', 'Parish'],
  ['Reconciliation appointment', 'Homebound'],
  ['Funeral and memorial', 'Vigil'],
  ['Funeral and memorial', 'Memorial contribution'],
  ['Marriage preparation inquiry', 'Parish'],
  ['Marriage preparation inquiry', 'Convalidation'],
  ['Baptism preparation inquiry', 'Infant'],
  ['Baptism preparation inquiry', 'Adult'],
  ['Prayer and spiritual direction', 'Parish'],
  ['Prayer and spiritual direction', 'Retreat'],
  ['Material assistance', 'Food'],
  ['Material assistance', 'Shelter'],
  ['General pastoral conversation', 'Parish'],
  ['General pastoral conversation', 'Phone']
];

export function seed(db, now) {
  const insert = (sql, rows) => {
    const statement = db.prepare(sql);
    for (const row of rows) statement.run(...row);
  };
  insert('INSERT INTO parishes(id, name, city, region, country, mass_schedule, confession_schedule) VALUES (?, ?, ?, ?, ?, ?, ?)', PARISHES);
  insert('INSERT INTO funds(id, parish_id, name, goal_cents, received_cents) VALUES (?, ?, ?, ?, ?)', FUNDS);
  insert('INSERT INTO campaigns(id, parish_id, name, goal_cents, pledged_cents, received_cents) VALUES (?, ?, ?, ?, ?, ?)', CAMPAIGNS);
  insert('INSERT INTO announcements(id, parish_id, title, body) VALUES (?, ?, ?, ?)', ANNOUNCEMENTS);
  insert('INSERT INTO cemetery_resources(id, name, city, country) VALUES (?, ?, ?, ?)', CEMETERIES);
  insert('INSERT INTO mercy_works(id, set_name, title) VALUES (?, ?, ?)', WORKS.map((row, index) => [`work_${index + 1}`, ...row]));
  insert('INSERT INTO testimonies(id, role, subject, title, body) VALUES (?, ?, ?, ?, ?)', TESTIMONIES.map((row, index) => [`testimony_${index + 1}`, ...row]));
  insert(`INSERT INTO products(id, seller_kind, seller_label, category, saint, title, price_cents, lead_time, customizable, purchasable)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`, PRODUCTS.map((row, index) => [`prod_${index + 1}`, ...row]));
  insert('INSERT INTO service_categories(id, name, subcategory) VALUES (?, ?, ?)', SERVICES.map((row, index) => [`svc_${index + 1}`, ...row]));
  db.prepare('INSERT INTO prayer_participation(id, region, fixture_count, live) VALUES (?, ?, ?, 0)')
    .run('part_world', 'fixture-world', 128);
  db.prepare(`INSERT INTO users(id, label, station, created_at) VALUES ('usr_olive', 'Olive Fixture', 'maker', ?)`).run(now);
  db.prepare(`INSERT INTO maker_shops(user_id, shop_name, slug) VALUES ('usr_olive', 'Olive Fixture Studio', 'olive-fixture')`).run();
  seedPartLibrary(db);
  return {now};
}
