import {opaqueId} from './bytes.js';
import {SWITCHES} from './constants.js';
import {HttpError} from './errors.js';

export function createSandboxTeam(db, spec) {
  if (SWITCHES.ALLOW_PRODUCTIVE_WORK_ASSIGNMENT) throw new HttpError(409, 'productive_work_gate');
  const id = opaqueId('team');
  db.run('INSERT INTO teams(id, package_id, name, status) VALUES (?, ?, ?, ?)', [
    id, spec.packageId, spec.name, 'sandbox_nonproductive'
  ]);
  return id;
}

export function addSandboxMember(db, spec) {
  db.run('INSERT INTO team_memberships(id, team_id, provider_subject, role, status) VALUES (?, ?, ?, ?, ?)', [
    opaqueId('mem'), spec.teamId, spec.subject, spec.role, 'sandbox_nonproductive'
  ]);
}

export function membership(db, teamId, subject) {
  return db.get('SELECT * FROM team_memberships WHERE team_id = ? AND provider_subject = ? AND status = ?', [
    teamId, subject, 'sandbox_nonproductive'
  ]);
}

export function addDeliverable(db, spec) {
  const member = membership(db, spec.teamId, spec.authorSubject);
  if (!member) throw new HttpError(404, 'not_found');
  const id = opaqueId('del');
  db.run('INSERT INTO deliverables(id, task_id, team_id, title, impact, author_subject, status, version) VALUES (?, ?, ?, ?, ?, ?, ?, 1)', [
    id, spec.taskId, spec.teamId, spec.title, spec.impact || 'ordinary', spec.authorSubject, 'draft'
  ]);
  db.run('INSERT INTO deliverable_versions(id, deliverable_id, version, body_text, author_subject, created_at) VALUES (?, ?, 1, ?, ?, ?)', [
    opaqueId('dlv'), id, spec.body, spec.authorSubject, spec.now
  ]);
  return id;
}

export function reviewDeliverable(db, spec) {
  const member = membership(db, spec.teamId, spec.reviewerSubject);
  if (!member || member.role !== 'team_lead') throw new HttpError(403, 'forbidden');
  const deliverable = db.get('SELECT * FROM deliverables WHERE id = ? AND team_id = ?', [spec.deliverableId, spec.teamId]);
  if (!deliverable) throw new HttpError(404, 'not_found');
  if (deliverable.author_subject === spec.reviewerSubject) throw new HttpError(403, 'forbidden');
  db.run('INSERT INTO reviews(id, deliverable_id, version, reviewer_subject, decision, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    opaqueId('rev'), deliverable.id, deliverable.version, spec.reviewerSubject, spec.decision, spec.now
  ]);
  if (deliverable.impact === 'high' && spec.decision === 'accept') {
    const accepts = db.all('SELECT reviewer_subject FROM reviews WHERE deliverable_id = ? AND version = ? AND decision = ?', [
      deliverable.id, deliverable.version, 'accept'
    ]);
    if (new Set(accepts.map((row) => row.reviewer_subject)).size < 2) return {accepted: false, code: 'two_person_review_required'};
  }
  if (spec.decision === 'accept') {
    db.run('UPDATE deliverables SET status = ? WHERE id = ?', ['accepted_sandbox', deliverable.id]);
    return {accepted: true, productive: false};
  }
  return {accepted: false, productive: false};
}

export function commentOnTask(db, spec) {
  const member = membership(db, spec.teamId, spec.authorSubject);
  if (!member) throw new HttpError(404, 'not_found');
  db.run('INSERT INTO comments(id, task_id, team_id, author_subject, body_text, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    opaqueId('cmt'), spec.taskId, spec.teamId, spec.authorSubject, spec.body.slice(0, 1000), spec.now
  ]);
}

export function updatePackage(db, spec) {
  if (spec.role !== 'project_manager') throw new HttpError(403, 'forbidden');
  const updated = db.run('UPDATE work_packages SET objective = ?, version = version + 1 WHERE id = ? AND version = ?', [
    spec.objective, spec.packageId, spec.expectedVersion
  ]);
  if (updated.changes !== 1) {
    db.run('INSERT INTO collaboration_events(id, package_id, team_id, outcome, reason_code, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
      opaqueId('col'), spec.packageId, spec.teamId || '', 'conflict', 'version_conflict', spec.now
    ]);
    throw new HttpError(409, 'version_conflict');
  }
}

export function revokeMember(db, teamId, subject) {
  db.run('UPDATE team_memberships SET status = ? WHERE team_id = ? AND provider_subject = ?', ['revoked', teamId, subject]);
}

export function placeBlockedAssignment(db, spec) {
  const id = opaqueId('asg');
  db.run('INSERT INTO assignments(id, task_id, team_id, applicant_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    id, spec.taskId, spec.teamId, spec.applicantId || null, 'blocked_pending_gates', spec.now
  ]);
  return {id, status: 'blocked_pending_gates', accessGranted: false};
}
