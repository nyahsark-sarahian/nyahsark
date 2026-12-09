import {opaqueId} from './bytes.js';
import {RUBRIC, SKILL_TERMS, SWITCHES} from './constants.js';
import {HttpError} from './errors.js';

export function suggestSkills(input) {
  if (SWITCHES.ALLOW_AI_ROUTING) throw new HttpError(409, 'ai_disabled');
  const text = String(input?.sanitizedText || '').toLowerCase();
  const suggestions = Object.entries(SKILL_TERMS)
    .filter(([, terms]) => terms.some((term) => text.includes(term)))
    .map(([skillId]) => ({
      skillId,
      unverified: true,
      label: 'unverified suggestion',
      source: 'deterministic_terms',
      rubricVersion: RUBRIC.version
    }))
    .sort((left, right) => left.skillId.localeCompare(right.skillId));
  return {
    rubric: RUBRIC,
    suggestions,
    finalDecision: null,
    aiInvoked: false
  };
}

export function rankForPackage(suggestions, requiredSkillIds) {
  const present = new Set(suggestions.map((item) => item.skillId));
  const matched = requiredSkillIds.filter((id) => present.has(id)).sort();
  return {
    matched,
    score: matched.length,
    status: 'unverified_suggestion',
    assignsWork: false
  };
}

export function storeRecommendation(db, spec) {
  const id = opaqueId('rte');
  db.run('INSERT INTO routing_recommendations(id, application_id, rubric_version, suggestion_json, status, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    id, spec.applicationId, RUBRIC.version, JSON.stringify({suggestions: spec.suggestions, exclusions: RUBRIC.exclusions}),
    'unverified_suggestion', spec.now
  ]);
  return id;
}
