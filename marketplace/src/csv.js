const NEXUS_DISCLAIMER = 'Monitoring aid only. This is not a tax determination, registration, filing, or remittance record.';

function guardFormula(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return /^(?:[\t\r\n]|\s*[=+\-@])/.test(text) ? `'${text}` : text;
}

export function csvCell(value) {
  const guarded = guardFormula(value);
  return `"${guarded.replaceAll('"', '""')}"`;
}

export function csvRow(values) {
  return values.map(csvCell).join(',');
}

function firstDefined(object, keys) {
  for (const key of keys) {
    if (object && object[key] !== undefined && object[key] !== null) return object[key];
  }
  return undefined;
}

function numberValue(object, keys) {
  const value = firstDefined(object, keys);
  if (value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

function addMetric(group, key, value) {
  if (value === null) return;
  group[key] = (group[key] ?? 0) + value;
  group[`${key}Present`] = true;
}

function addValue(set, value) {
  if (value === undefined || value === null || value === '') return;
  set.add(String(value));
}

function joined(set, fallback = 'unresolved') {
  if (set.size === 0) return fallback;
  return [...set].sort().map(guardFormula).join('; ');
}

function metric(group, key) {
  return group[`${key}Present`] ? group[key] : '';
}

function ruleDescription(group) {
  if (group.ruleDescriptions.size > 0) return joined(group.ruleDescriptions);
  const versions = joined(group.ruleVersions, 'unresolved');
  const dates = joined(group.ruleEffectiveDates, 'unresolved');
  return `version=${versions}; effective_date=${dates}`;
}

function thresholdDescription(group) {
  if (group.thresholdDescriptions.size > 0) return joined(group.thresholdDescriptions);
  const sales = group.thresholdSales.size > 0 ? joined(group.thresholdSales) : 'unresolved';
  const transactions = group.thresholdTransactions.size > 0 ? joined(group.thresholdTransactions) : 'unresolved';
  return `sales_cents=${sales}; transactions=${transactions}`;
}

export function taxCsv(facts) {
  const rows = Array.isArray(facts) ? facts : (facts?.rows || facts?.states || []);
  const groups = new Map();
  for (const fact of rows) {
    const state = String(firstDefined(fact, ['state', 'jurisdiction']) || 'UNSPECIFIED').toUpperCase();
    const group = groups.get(state) || {
      state,
      grossSalesCents: 0,
      transactionCount: 0,
      taxableSalesCents: 0,
      shippingCents: 0,
      collectedTaxCents: 0,
      ruleDescriptions: new Set(),
      ruleVersions: new Set(),
      ruleEffectiveDates: new Set(),
      registrationStates: new Set(),
      thresholdDescriptions: new Set(),
      thresholdSales: new Set(),
      thresholdTransactions: new Set(),
      results: new Set()
    };
    addMetric(group, 'grossSalesCents', numberValue(fact, ['grossSalesCents', 'gross_sales_cents', 'grossCents', 'gross_cents']));
    const explicitTransactions = numberValue(fact, ['transactionCount', 'transaction_count', 'transactions']);
    addMetric(group, 'transactionCount', explicitTransactions === null ? 1 : explicitTransactions);
    addMetric(group, 'taxableSalesCents', numberValue(fact, ['taxableSalesCents', 'taxable_sales_cents', 'taxableCents', 'taxable_cents']));
    addMetric(group, 'shippingCents', numberValue(fact, ['shippingCents', 'shipping_cents']));
    addMetric(group, 'collectedTaxCents', numberValue(fact, ['collectedTaxCents', 'collected_tax_cents', 'taxCents', 'tax_cents']));
    addValue(group.ruleDescriptions, firstDefined(fact, ['ruleVersionEffectiveDate', 'rule_version_effective_date']));
    addValue(group.ruleVersions, firstDefined(fact, ['ruleVersion', 'rule_version']));
    addValue(group.ruleEffectiveDates, firstDefined(fact, ['ruleEffectiveDate', 'rule_effective_date', 'effectiveDate', 'effective_date']));
    addValue(group.registrationStates, firstDefined(fact, ['registrationState', 'registration_state', 'registrationStatus', 'registration_status']));
    addValue(group.thresholdDescriptions, firstDefined(fact, ['thresholds', 'thresholdDescription', 'threshold_description']));
    addValue(group.thresholdSales, firstDefined(fact, ['thresholdSalesCents', 'threshold_sales_cents', 'thresholdCents', 'threshold_cents']));
    addValue(group.thresholdTransactions, firstDefined(fact, ['thresholdTransactionCount', 'threshold_transaction_count', 'thresholdTransactions', 'threshold_transactions']));
    addValue(group.results, firstDefined(fact, ['result', 'nexusResult', 'nexus_result', 'label']));
    groups.set(state, group);
  }
  const lines = [csvRow([
    'state',
    'gross_sales_cents',
    'transaction_count',
    'taxable_sales_cents',
    'shipping_cents',
    'collected_tax_cents',
    'rule_version_effective_date',
    'registration_state',
    'thresholds',
    'result',
    'disclaimer'
  ])];
  for (const group of [...groups.values()].sort((left, right) => left.state.localeCompare(right.state))) {
    lines.push(csvRow([
      group.state,
      metric(group, 'grossSalesCents'),
      metric(group, 'transactionCount'),
      metric(group, 'taxableSalesCents'),
      metric(group, 'shippingCents'),
      metric(group, 'collectedTaxCents'),
      ruleDescription(group),
      joined(group.registrationStates),
      thresholdDescription(group),
      joined(group.results, 'monitoring_only'),
      NEXUS_DISCLAIMER
    ]));
  }
  return `${lines.join('\n')}\n`;
}

export const nexusCsv = taxCsv;
