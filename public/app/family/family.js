import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

const personForm = document.getElementById('person-form');
const calendarForm = document.getElementById('calendar-form');
const forumForm = document.getElementById('forum-form');
const commentForm = document.getElementById('comment-form');
const relationshipForm = document.getElementById('relationship-form');
const inviteForm = document.getElementById('invite-form');
const reunionForm = document.getElementById('reunion-form');
const locationForm = document.getElementById('location-form');
const reunionRsvpForm = document.getElementById('reunion-rsvp-form');
const expenseForm = document.getElementById('expense-form');
const expenseLedgerForm = document.getElementById('expense-ledger-form');
const proposalForm = document.getElementById('proposal-form');
const ballotForm = document.getElementById('ballot-form');
const ballotVoteForm = document.getElementById('ballot-vote-form');
const archiveForm = document.getElementById('archive-form');
const archiveTypeForm = document.getElementById('archive-type-form');
const mediaForm = document.getElementById('media-form');
const occasionForm = document.getElementById('occasion-form');
const timelineForm = document.getElementById('timeline-form');
const familyPicker = document.getElementById('family-picker');
let selectedFamilyId = '';
let accountSubject = '';

function fillSelect(select, items, valueKey, labelKey) {
  if (!select) return;
  select.replaceChildren();
  for (const item of items) {
    const option = document.createElement('option');
    option.value = item[valueKey];
    option.textContent = item[labelKey];
    select.append(option);
  }
}

function setFamilyId(familyId) {
  selectedFamilyId = familyId || '';
  for (const form of [personForm, calendarForm, forumForm, commentForm, relationshipForm, inviteForm, reunionForm, locationForm, reunionRsvpForm, expenseForm, proposalForm, ballotForm, ballotVoteForm, archiveForm, archiveTypeForm, mediaForm, occasionForm, timelineForm]) {
    if (!form) continue;
    form.hidden = !familyId;
    if (form.elements.family_id) form.elements.family_id.value = familyId || '';
  }
  if (calendarForm?.elements.starts_at && !calendarForm.elements.starts_at.value) {
    const start = new Date(Date.now() + 86400 * 1000);
    start.setMinutes(start.getMinutes() - start.getTimezoneOffset());
    calendarForm.elements.starts_at.value = start.toISOString().slice(0, 16);
  }
}

function rsvpButtons(familyId, eventId, existing = []) {
  if (accountSubject && existing.some((entry) => entry.account_subject === accountSubject)) {
    const note = document.createElement('p');
    note.textContent = 'Your RSVP is recorded.';
    return note;
  }
  const row = document.createElement('div');
  row.className = 'action-row';
  for (const response of ['YES', 'NO', 'MAYBE']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button light';
    button.textContent = `RSVP ${response}`;
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        const {response: http, payload} = await authorizedJson('/api/app/family/rsvp', {
          method: 'POST',
          body: JSON.stringify({
            request_id: requestId('family-rsvp'),
            family_id: familyId,
            event_id: eventId,
            response
          })
        });
        if (!requireSession(http, payload)) return;
        if (!http.ok) {
          renderJourneyState('error', payload?.error || 'The RSVP could not be saved.');
          return;
        }
        await loadFamily();
        if (payload.rsvp_id) await openFamilyRecord('rsvp', payload.rsvp_id);
      } finally {
        button.disabled = false;
      }
    });
    row.append(button);
  }
  return row;
}

async function openFamilyRecord(kind, id) {
  const panels = {
    invitation: document.getElementById('invitation-result'),
    person: document.getElementById('person-result'),
    event: document.getElementById('event-result'),
    post: document.getElementById('post-result'),
    space: document.getElementById('space-result'),
    relationship: document.getElementById('relationship-result'),
    comment: document.getElementById('comment-result'),
    rsvp: document.getElementById('rsvp-result'),
    reunion: document.getElementById('reunion-result'),
    location: document.getElementById('location-result'),
    vote: document.getElementById('vote-result'),
    reunionRsvp: document.getElementById('reunion-rsvp-result'),
    expense: document.getElementById('expense-result'),
    familyProposal: document.getElementById('proposal-result'),
    archive: document.getElementById('archive-result'),
    media: document.getElementById('media-result'),
    occasion: document.getElementById('occasion-result'),
    memorial: document.getElementById('memorial-result'),
    timeline: document.getElementById('timeline-result'),
    ballot: document.getElementById('ballot-result'),
    ballotVote: document.getElementById('ballot-vote-result')
  };
  const panel = panels[kind];
  if (!panel) return;
  const paths = {
    invitation: `/api/app/family/invitation?invitation_id=${encodeURIComponent(id)}`,
    person: `/api/app/family/person?person_id=${encodeURIComponent(id)}`,
    event: `/api/app/family/event?event_id=${encodeURIComponent(id)}`,
    post: `/api/app/family/post?post_id=${encodeURIComponent(id)}`,
    space: `/api/app/family/space?family_id=${encodeURIComponent(id)}`,
    relationship: `/api/app/family/relationship?relationship_id=${encodeURIComponent(id)}`,
    comment: `/api/app/family/comment?comment_id=${encodeURIComponent(id)}`,
    rsvp: `/api/app/family/rsvp?rsvp_id=${encodeURIComponent(id)}`,
    reunion: `/api/app/family/reunion?reunion_id=${encodeURIComponent(id)}`,
    location: `/api/app/family/reunions/location?proposal_id=${encodeURIComponent(id)}`,
    vote: `/api/app/family/reunions/vote?vote_id=${encodeURIComponent(id)}`,
    reunionRsvp: `/api/app/family/reunions/rsvp?rsvp_id=${encodeURIComponent(id)}`,
    expense: `/api/app/family/reunions/expense?expense_id=${encodeURIComponent(id)}`,
    familyProposal: `/api/app/family/proposal?proposal_id=${encodeURIComponent(id)}`,
    archive: `/api/app/family/archive/record?record_id=${encodeURIComponent(id)}`,
    media: `/api/app/family/media/item?media_id=${encodeURIComponent(id)}`,
    occasion: `/api/app/family/occasions/item?notice_id=${encodeURIComponent(id)}`,
    memorial: `/api/app/family/memorial?person_id=${encodeURIComponent(id)}`,
    timeline: `/api/app/family/timeline?person_id=${encodeURIComponent(id)}`,
    ballot: `/api/app/family/ballot?ballot_id=${encodeURIComponent(id)}`,
    ballotVote: `/api/app/family/ballots/vote?vote_id=${encodeURIComponent(id)}`
  };
  paintSurface(panel, 'loading', `Loading family ${kind}…`);
  const detail = await authorizedJson(paths[kind]);
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || `Family ${kind} could not be loaded.`);
    return;
  }
  if (kind === 'invitation') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.display_name} → ${detail.payload.invitee_handle || 'this account'} (pending). Token is not shown. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'person') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.display_name} · ${detail.payload.living_status || 'UNKNOWN'} · ${detail.payload.privacy_level || 'FAMILY_ONLY'}. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'event') {
    const when = detail.payload.starts_at ? new Date(detail.payload.starts_at * 1000).toLocaleString() : 'unscheduled';
    const rsvpText = (detail.payload.rsvps || []).map((entry) => entry.response).join(', ') || 'no RSVPs';
    paintSurface(panel, 'ready', `${detail.payload.title} · ${when} · ${rsvpText}. Faith is never inferred.`);
    return;
  }
  if (kind === 'space') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.display_name} (${detail.payload.role}). Invitation only. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'relationship') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.relationship_type} (${detail.payload.status}) in ${detail.payload.family_name}. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'comment') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.body_text} on ${detail.payload.post_title}. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'rsvp') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.response} for ${detail.payload.event_title}. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'reunion') {
    const locations = (detail.payload.proposals || []).map((item) => item.location_label).filter(Boolean).join(', ') || 'no locations';
    paintSurface(
      panel,
      'ready',
      `${detail.payload.title} · ${detail.payload.status} · ${locations}. Faith is never inferred. No payment runs.`
    );
    return;
  }
  if (kind === 'location') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.location_label} for ${detail.payload.reunion_title} (${detail.payload.status}). Faith is never inferred.`
    );
    return;
  }
  if (kind === 'vote') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.vote_value} on ${detail.payload.location_label} for ${detail.payload.reunion_title}. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'reunionRsvp') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.response} for ${detail.payload.reunion_title}. Guests ${detail.payload.guest_count}. Faith is never inferred. No payment runs.`
    );
    return;
  }
  if (kind === 'expense') {
    const shares = (detail.payload.shares || []).length;
    paintSurface(
      panel,
      'ready',
      `${detail.payload.label} · ${detail.payload.amount_cents} ${detail.payload.currency_code} · ${detail.payload.status} · ${shares} share${shares === 1 ? '' : 's'}. Charged no. Payment is not moved.`
    );
    return;
  }
  if (kind === 'familyProposal') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.title} · ${detail.payload.status}: ${detail.payload.body_summary}. Faith is never inferred. No payment runs.`
    );
    return;
  }
  if (kind === 'archive') {
    const who = detail.payload.person_name ? ` · ${detail.payload.person_name}` : '';
    paintSurface(
      panel,
      'ready',
      `${detail.payload.record_type}${who} · ${detail.payload.title}: ${detail.payload.note}. Metadata only. No file is uploaded.`
    );
    return;
  }
  if (kind === 'media') {
    const youtube = detail.payload.youtube_video_id
      ? ` YouTube ${detail.payload.listing_status} ${detail.payload.youtube_video_id}.`
      : '';
    paintSurface(
      panel,
      'ready',
      `${detail.payload.media_kind} · ${detail.payload.title}: ${detail.payload.note}.${youtube} Metadata only. No file is uploaded. Public YouTube listings are refused.`
    );
    return;
  }
  if (kind === 'occasion') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.occasion_kind} · ${detail.payload.person_name || 'family member'} on ${detail.payload.occurs_on}. In-app only. Live email is off.`
    );
    return;
  }
  if (kind === 'memorial') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.display_name} · memorial · ${detail.payload.living_status}. Metadata only. No file is uploaded. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'timeline') {
    const events = (detail.payload.items || []).map((item) => `${item.record_type} ${item.title}`).join(', ')
      || 'no life events';
    paintSurface(
      panel,
      detail.payload.state === 'empty' ? 'empty' : 'ready',
      detail.payload.state === 'empty'
        ? 'No life event is listed for this person. Metadata only. No file is uploaded.'
        : `${detail.payload.display_name}: ${events}. Metadata only. No file is uploaded. Faith is never inferred.`
    );
    return;
  }
  if (kind === 'ballot') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.title} · ${detail.payload.status} · ${(detail.payload.proposal_ids || []).length} proposal${(detail.payload.proposal_ids || []).length === 1 ? '' : 's'}. Six-month window. Faith is never inferred. No payment runs.`
    );
    return;
  }
  if (kind === 'ballotVote') {
    paintSurface(
      panel,
      'ready',
      `${detail.payload.vote_value} on ${detail.payload.ballot_title || 'ballot'}. Faith is never inferred. No payment runs.`
    );
    return;
  }
  const comments = (detail.payload.comments || []).map((item) => item.body_text).filter(Boolean).join(' / ');
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title}: ${detail.payload.body_text}${comments ? ` · ${comments}` : ''}. Faith is never inferred.`
  );
}

async function renderMemberSurfaces(familyId, node) {
  if (!familyId) return;
  const tree = await authorizedJson(`/api/app/family/tree?family_id=${encodeURIComponent(familyId)}`);
  const calendar = await authorizedJson(`/api/app/family/calendar?family_id=${encodeURIComponent(familyId)}`);
  const forum = await authorizedJson(`/api/app/family/forum?family_id=${encodeURIComponent(familyId)}`);
  const reunions = await authorizedJson(`/api/app/family/reunions?family_id=${encodeURIComponent(familyId)}`);
  const proposals = await authorizedJson(`/api/app/family/proposals?family_id=${encodeURIComponent(familyId)}`);
  const archive = await authorizedJson(`/api/app/family/archive?family_id=${encodeURIComponent(familyId)}`);
  const media = await authorizedJson(`/api/app/family/media?family_id=${encodeURIComponent(familyId)}`);
  const occasions = await authorizedJson(`/api/app/family/occasions?family_id=${encodeURIComponent(familyId)}`);
  const memorials = await authorizedJson(`/api/app/family/memorials?family_id=${encodeURIComponent(familyId)}`);
  const timelines = await authorizedJson(`/api/app/family/timelines?family_id=${encodeURIComponent(familyId)}`);
  const ballots = await authorizedJson(`/api/app/family/ballots?family_id=${encodeURIComponent(familyId)}`);
  fillSelect(relationshipForm?.elements.person_a_id, tree.payload?.people || [], 'person_id', 'display_name');
  fillSelect(relationshipForm?.elements.person_b_id, tree.payload?.people || [], 'person_id', 'display_name');
  fillSelect(commentForm?.elements.post_id, forum.payload?.items || [], 'post_id', 'title');
  fillSelect(locationForm?.elements.reunion_id, reunions.payload?.items || [], 'reunion_id', 'title');
  fillSelect(reunionRsvpForm?.elements.reunion_id, reunions.payload?.items || [], 'reunion_id', 'title');
  fillSelect(expenseForm?.elements.reunion_id, reunions.payload?.items || [], 'reunion_id', 'title');
  fillSelect(expenseLedgerForm?.elements.reunion_id, reunions.payload?.items || [], 'reunion_id', 'title');
  fillSelect(archiveForm?.elements.person_id, tree.payload?.people || [], 'person_id', 'display_name');
  fillSelect(mediaForm?.elements.person_id, tree.payload?.people || [], 'person_id', 'display_name');
  fillSelect(occasionForm?.elements.person_id, tree.payload?.people || [], 'person_id', 'display_name');
  fillSelect(timelineForm?.elements.person_id, tree.payload?.people || [], 'person_id', 'display_name');
  const openProposals = (proposals.payload?.items || []).filter((item) => item.status === 'OPEN');
  fillSelect(ballotForm?.elements.proposal_id, openProposals, 'proposal_id', 'title');
  fillSelect(ballotVoteForm?.elements.ballot_id, ballots.payload?.items || [], 'ballot_id', 'title');
  const selectedBallot = (ballots.payload?.items || []).find((item) => item.ballot_id === ballotVoteForm?.elements.ballot_id.value)
    || (ballots.payload?.items || [])[0];
  const ballotProposalIds = new Set(selectedBallot?.proposal_ids || []);
  fillSelect(
    ballotVoteForm?.elements.proposal_id,
    (proposals.payload?.items || []).filter((item) => ballotProposalIds.has(item.proposal_id)),
    'proposal_id',
    'title'
  );
  if (archiveForm?.elements.person_id) {
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = 'Not linked';
    archiveForm.elements.person_id.prepend(blank);
    archiveForm.elements.person_id.value = '';
  }
  if (relationshipForm) relationshipForm.hidden = !(tree.payload?.people || []).length;
  if (commentForm) commentForm.hidden = !(forum.payload?.items || []).length;
  if (locationForm) locationForm.hidden = !(reunions.payload?.items || []).length;
  if (reunionRsvpForm) reunionRsvpForm.hidden = !(reunions.payload?.items || []).length;
  if (expenseForm) expenseForm.hidden = !(reunions.payload?.items || []).length;
  if (expenseLedgerForm) expenseLedgerForm.hidden = !(reunions.payload?.items || []).length;
  if (timelineForm) timelineForm.hidden = !(tree.payload?.people || []).length;
  if (ballotForm) ballotForm.hidden = !openProposals.length;
  if (ballotVoteForm) ballotVoteForm.hidden = !(ballots.payload?.items || []).length;
  const reunionList = document.getElementById('reunion-list');
  if (reunionList) {
    const kind = reunions.payload?.state === 'empty' || !reunions.response.ok ? (reunions.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      reunionList,
      kind,
      kind === 'ready'
        ? `${(reunions.payload.items || []).map((item) => item.title).join(', ')}. Faith is never inferred. No payment runs.`
        : kind === 'error'
          ? (reunions.payload?.error || 'Family reunions could not be loaded.')
          : 'No family reunion is listed. Faith is never inferred. No payment runs.'
    );
  }
  const expenseList = document.getElementById('expense-list');
  if (expenseList) {
    const expenses = (reunions.payload?.items || []).flatMap((item) => item.expenses || []);
    const kind = !reunions.response.ok ? 'error' : expenses.length ? 'ready' : 'empty';
    paintSurface(
      expenseList,
      kind,
      kind === 'ready'
        ? `${expenses.map((item) => `${item.label} (${item.status})`).join(', ')}. Charged no. Payment is not moved.`
        : kind === 'error'
          ? (reunions.payload?.error || 'Family reunion expenses could not be loaded.')
          : 'No reunion expense is listed. Charged no. Payment is not moved.'
    );
  }
  const proposalList = document.getElementById('proposal-list');
  if (proposalList) {
    const kind = proposals.payload?.state === 'empty' || !proposals.response.ok ? (proposals.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      proposalList,
      kind,
      kind === 'ready'
        ? `${(proposals.payload.items || []).map((item) => item.title).join(', ')}. Faith is never inferred. No payment runs.`
        : kind === 'error'
          ? (proposals.payload?.error || 'Family proposals could not be loaded.')
          : 'No family proposal is listed. Faith is never inferred. No payment runs.'
    );
  }
  const archiveList = document.getElementById('archive-list');
  if (archiveList) {
    const kind = archive.payload?.state === 'empty' || !archive.response.ok ? (archive.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      archiveList,
      kind,
      kind === 'ready'
        ? `${(archive.payload.items || []).map((item) => `${item.record_type} ${item.title}`).join(', ')}. Metadata only. No file is uploaded.`
        : kind === 'error'
          ? (archive.payload?.error || 'Family records could not be loaded.')
          : 'No family record is listed. Metadata only. No file is uploaded.'
    );
  }
  const mediaList = document.getElementById('media-list');
  if (mediaList) {
    const kind = media.payload?.state === 'empty' || !media.response.ok ? (media.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      mediaList,
      kind,
      kind === 'ready'
        ? `${(media.payload.items || []).map((item) => `${item.media_kind} ${item.title}`).join(', ')}. Metadata only. No file is uploaded.`
        : kind === 'error'
          ? (media.payload?.error || 'Family media could not be loaded.')
          : 'No family photograph, video, or YouTube embed is listed. Metadata only. No file is uploaded. Public YouTube listings are refused.'
    );
  }
  const occasionList = document.getElementById('occasion-list');
  if (occasionList) {
    const kind = occasions.payload?.state === 'empty' || !occasions.response.ok ? (occasions.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      occasionList,
      kind,
      kind === 'ready'
        ? `${(occasions.payload.items || []).map((item) => `${item.occasion_kind} ${item.occurs_on}`).join(', ')}. In-app only. Live email is off.`
        : kind === 'error'
          ? (occasions.payload?.error || 'Family occasion notices could not be loaded.')
          : 'No birthday or anniversary notice is listed. In-app only. Live email is off.'
    );
  }
  const memorialList = document.getElementById('memorial-list');
  if (memorialList) {
    const kind = memorials.payload?.state === 'empty' || !memorials.response.ok ? (memorials.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      memorialList,
      kind,
      kind === 'ready'
        ? `${(memorials.payload.items || []).map((item) => item.display_name).join(', ')}. Metadata only. No file is uploaded.`
        : kind === 'error'
          ? (memorials.payload?.error || 'Memorial profiles could not be loaded.')
          : 'No deceased family member is listed. Metadata only. No file is uploaded.'
    );
  }
  const timelineList = document.getElementById('timeline-list');
  if (timelineList) {
    const kind = timelines.payload?.state === 'empty' || !timelines.response.ok ? (timelines.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      timelineList,
      kind,
      kind === 'ready'
        ? `${(timelines.payload.items || []).map((item) => `${item.display_name} (${item.item_count})`).join(', ')}. Metadata only. No file is uploaded.`
        : kind === 'error'
          ? (timelines.payload?.error || 'Life-event timelines could not be loaded.')
          : 'No life-event timeline is listed. Metadata only. No file is uploaded.'
    );
  }
  const ballotList = document.getElementById('ballot-list');
  if (ballotList) {
    const kind = ballots.payload?.state === 'empty' || !ballots.response.ok ? (ballots.response.ok ? 'empty' : 'error') : 'ready';
    paintSurface(
      ballotList,
      kind,
      kind === 'ready'
        ? `${(ballots.payload.items || []).map((item) => item.title).join(', ')}. Six-month window. Faith is never inferred. No payment runs.`
        : kind === 'error'
          ? (ballots.payload?.error || 'Family ballots could not be loaded.')
          : 'No family ballot is listed. Six-month window. Faith is never inferred. No payment runs.'
    );
  }

  const peopleHeading = document.createElement('h3');
  peopleHeading.textContent = 'People';
  const people = document.createElement('ul');
  for (const person of tree.payload?.people || []) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button light';
    button.textContent = person.display_name;
    button.addEventListener('click', () => openFamilyRecord('person', person.person_id));
    row.append(button);
    people.append(row);
  }
  if (!people.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No people yet.';
    people.append(row);
  }
  const relationshipHeading = document.createElement('h3');
  relationshipHeading.textContent = 'Relationships';
  const relationships = document.createElement('ul');
  const peopleById = new Map((tree.payload?.people || []).map((person) => [person.person_id, person.display_name]));
  for (const item of tree.payload?.relationships || []) {
    const row = document.createElement('li');
    const left = peopleById.get(item.person_a_id) || item.person_a_id;
    const right = peopleById.get(item.person_b_id) || item.person_b_id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button light';
    button.textContent = `${left} ${item.relationship_type} ${right} (${item.status})`;
    button.addEventListener('click', () => openFamilyRecord('relationship', item.relationship_id));
    row.append(button);
    relationships.append(row);
  }
  if (!relationships.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No relationships yet.';
    relationships.append(row);
  }
  const calendarHeading = document.createElement('h3');
  calendarHeading.textContent = 'Calendar';
  const events = document.createElement('ul');
  for (const item of calendar.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    const rsvpText = (item.rsvps || []).map((entry) => entry.response).join(', ') || 'no RSVPs';
    title.textContent = `${item.title} · ${rsvpText}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open event';
    open.addEventListener('click', () => openFamilyRecord('event', item.event_id));
    const rsvpOpens = document.createElement('div');
    rsvpOpens.className = 'action-row';
    for (const entry of item.rsvps || []) {
      if (!entry.rsvp_id) continue;
      const rsvpOpen = document.createElement('button');
      rsvpOpen.type = 'button';
      rsvpOpen.className = 'button light';
      rsvpOpen.textContent = `Open RSVP ${entry.response}`;
      rsvpOpen.addEventListener('click', () => openFamilyRecord('rsvp', entry.rsvp_id));
      rsvpOpens.append(rsvpOpen);
    }
    row.append(title, open, rsvpButtons(familyId, item.event_id, item.rsvps || []), rsvpOpens);
    events.append(row);
  }
  if (!events.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No scheduled events yet.';
    events.append(row);
  }
  const forumHeading = document.createElement('h3');
  forumHeading.textContent = 'Forum';
  const posts = document.createElement('ul');
  for (const item of forum.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = `${item.title}: ${item.body_text}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open post';
    open.addEventListener('click', () => openFamilyRecord('post', item.post_id));
    const comments = document.createElement('ul');
    for (const comment of item.comments || []) {
      const commentRow = document.createElement('li');
      const commentButton = document.createElement('button');
      commentButton.type = 'button';
      commentButton.className = 'button light';
      commentButton.textContent = comment.body_text;
      commentButton.addEventListener('click', () => openFamilyRecord('comment', comment.comment_id));
      commentRow.append(commentButton);
      comments.append(commentRow);
    }
    row.append(title, open, comments);
    posts.append(row);
  }
  if (!posts.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No family posts yet.';
    posts.append(row);
  }
  const reunionHeading = document.createElement('h3');
  reunionHeading.textContent = 'Reunions';
  const reunionItems = document.createElement('ul');
  for (const item of reunions.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = `${item.title} · ${item.status}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open reunion';
    open.addEventListener('click', () => openFamilyRecord('reunion', item.reunion_id));
    row.append(title, open);
    for (const proposal of item.proposals || []) {
      const proposalRow = document.createElement('div');
      proposalRow.className = 'action-row';
      const proposalOpen = document.createElement('button');
      proposalOpen.type = 'button';
      proposalOpen.className = 'button light';
      proposalOpen.textContent = `Open ${proposal.location_label}`;
      proposalOpen.addEventListener('click', () => openFamilyRecord('location', proposal.proposal_id));
      proposalRow.append(proposalOpen);
      for (const vote of ['FOR', 'AGAINST', 'ABSTAIN']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = `Vote ${vote}`;
        button.addEventListener('click', async () => {
          button.disabled = true;
          try {
            const {response, payload} = await authorizedJson('/api/app/family/reunions/votes', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('family-reu-vote'),
                proposal_id: proposal.proposal_id,
                vote_value: vote
              })
            });
            if (!requireSession(response, payload)) return;
            if (!response.ok) {
              paintSurface(document.getElementById('vote-result'), 'error', payload?.error || 'The reunion vote could not be saved.');
              return;
            }
            await loadFamily();
            if (payload.vote_id) await openFamilyRecord('vote', payload.vote_id);
          } finally {
            button.disabled = false;
          }
        });
        proposalRow.append(button);
      }
      for (const vote of proposal.votes || []) {
        const voteOpen = document.createElement('button');
        voteOpen.type = 'button';
        voteOpen.className = 'button light';
        voteOpen.textContent = `Open vote ${vote.vote_value}`;
        voteOpen.addEventListener('click', () => openFamilyRecord('vote', vote.vote_id));
        proposalRow.append(voteOpen);
      }
      row.append(proposalRow);
    }
    for (const entry of item.rsvps || []) {
      const rsvpOpen = document.createElement('button');
      rsvpOpen.type = 'button';
      rsvpOpen.className = 'button light';
      rsvpOpen.textContent = `Open reunion RSVP ${entry.response}`;
      rsvpOpen.addEventListener('click', () => openFamilyRecord('reunionRsvp', entry.rsvp_id));
      row.append(rsvpOpen);
    }
    for (const expense of item.expenses || []) {
      const expenseRow = document.createElement('div');
      expenseRow.className = 'action-row';
      const expenseOpen = document.createElement('button');
      expenseOpen.type = 'button';
      expenseOpen.className = 'button light';
      expenseOpen.textContent = `Open ${expense.label}`;
      expenseOpen.addEventListener('click', () => openFamilyRecord('expense', expense.expense_id));
      expenseRow.append(expenseOpen);
      if (expense.status === 'RECORDED') {
        const distribute = document.createElement('button');
        distribute.type = 'button';
        distribute.className = 'button light';
        distribute.textContent = 'Distribute';
        distribute.addEventListener('click', async () => {
          distribute.disabled = true;
          try {
            const {response, payload} = await authorizedJson('/api/app/family/reunions/expenses/distribute', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('family-reu-exp-dist'),
                expense_id: expense.expense_id
              })
            });
            if (!requireSession(response, payload)) return;
            if (!response.ok) {
              paintSurface(document.getElementById('expense-result'), 'error', payload?.error || 'The reunion expense could not be distributed.');
              return;
            }
            await loadFamily();
            if (payload.expense_id) await openFamilyRecord('expense', payload.expense_id);
          } finally {
            distribute.disabled = false;
          }
        });
        expenseRow.append(distribute);
      }
      row.append(expenseRow);
    }
    reunionItems.append(row);
  }
  if (!reunionItems.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No reunions yet.';
    reunionItems.append(row);
  }
  const proposalHeading = document.createElement('h3');
  proposalHeading.textContent = 'Proposals';
  const proposalItems = document.createElement('ul');
  for (const item of proposals.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = `${item.title} · ${item.status}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open proposal';
    open.addEventListener('click', () => openFamilyRecord('familyProposal', item.proposal_id));
    row.append(title, open);
    proposalItems.append(row);
  }
  if (!proposalItems.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No family proposals yet.';
    proposalItems.append(row);
  }
  const archiveHeading = document.createElement('h3');
  archiveHeading.textContent = 'Records';
  const archiveItems = document.createElement('ul');
  for (const item of archive.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = `${item.record_type} · ${item.title}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open record';
    open.addEventListener('click', () => openFamilyRecord('archive', item.record_id));
    row.append(title, open);
    archiveItems.append(row);
  }
  if (!archiveItems.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No family records yet.';
    archiveItems.append(row);
  }
  const mediaHeading = document.createElement('h3');
  mediaHeading.textContent = 'Media';
  const mediaItems = document.createElement('ul');
  for (const item of media.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = `${item.media_kind} · ${item.title}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open media';
    open.addEventListener('click', () => openFamilyRecord('media', item.media_id));
    row.append(title, open);
    mediaItems.append(row);
  }
  if (!mediaItems.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No family media yet.';
    mediaItems.append(row);
  }
  const occasionHeading = document.createElement('h3');
  occasionHeading.textContent = 'Occasions';
  const occasionItems = document.createElement('ul');
  for (const item of occasions.payload?.items || []) {
    const row = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = `${item.occasion_kind} · ${item.occurs_on}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'button light';
    open.textContent = 'Open notice';
    open.addEventListener('click', () => openFamilyRecord('occasion', item.notice_id));
    row.append(title, open);
    occasionItems.append(row);
  }
  if (!occasionItems.children.length) {
    const row = document.createElement('li');
    row.textContent = 'No birthday or anniversary notices yet.';
    occasionItems.append(row);
  }
  node.append(peopleHeading, people, relationshipHeading, relationships, calendarHeading, events, forumHeading, posts, reunionHeading, reunionItems, proposalHeading, proposalItems, archiveHeading, archiveItems, mediaHeading, mediaItems, occasionHeading, occasionItems);
}

function renderSpaces(payload, kind) {
  const families = payload.items || [];
  if (!families.some((item) => item.family_id === selectedFamilyId)) {
    selectedFamilyId = families[0]?.family_id || '';
  }
  setFamilyId(selectedFamilyId);
  const selected = families.find((item) => item.family_id === selectedFamilyId);
  if (inviteForm) inviteForm.hidden = selected?.role !== 'ADMIN';
  if (familyPicker) {
    familyPicker.hidden = families.length === 0;
    fillSelect(familyPicker.elements.family_id, families, 'family_id', 'display_name');
    if (selectedFamilyId) familyPicker.elements.family_id.value = selectedFamilyId;
  }
  renderJourneyState(kind, kind === 'empty' ? 'No family memberships yet.' : 'Family spaces loaded.', async (node) => {
    const heading = document.createElement('h2');
    heading.textContent = kind === 'empty' ? 'No family spaces' : 'Your family spaces';
    const copy = document.createElement('p');
    copy.textContent = `Pending invitations addressed to this account: ${payload.pending?.length || 0}.`;
    node.append(heading, copy);
    if ((payload.pending || []).length) {
      const pendingHeading = document.createElement('h3');
      pendingHeading.textContent = 'Invitations for this account';
      const pending = document.createElement('ul');
      for (const item of payload.pending) {
        const row = document.createElement('li');
        const label = document.createElement('p');
        label.textContent = `${item.display_name} expires ${new Date(item.expires_at * 1000).toLocaleString()}`;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button';
        button.textContent = 'Accept invitation';
        button.addEventListener('click', async () => {
          button.disabled = true;
          try {
            const {response, payload: result} = await authorizedJson('/api/app/family/invitations/accept', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('family-accept-id'),
                invitation_id: item.invitation_id
              })
            });
            if (!requireSession(response, result)) return;
            if (!response.ok) {
              renderJourneyState('error', result?.error || 'The invitation could not be accepted.');
              return;
            }
            selectedFamilyId = result.family_id || selectedFamilyId;
            await loadFamily();
            if (result.family_id) await openFamilyRecord('space', result.family_id);
          } finally {
            button.disabled = false;
          }
        });
        const decline = document.createElement('button');
        decline.type = 'button';
        decline.className = 'button light';
        decline.textContent = 'Decline invitation';
        decline.addEventListener('click', async () => {
          decline.disabled = true;
          try {
            const {response, payload: result} = await authorizedJson('/api/app/family/invitations/decline', {
              method: 'POST',
              body: JSON.stringify({
                request_id: requestId('family-decline-id'),
                invitation_id: item.invitation_id
              })
            });
            if (!requireSession(response, result)) return;
            if (!response.ok) {
              renderJourneyState('error', result?.error || 'The invitation could not be declined.');
              return;
            }
            await loadFamily();
          } finally {
            decline.disabled = false;
          }
        });
        row.append(label, button, decline);
        pending.append(row);
      }
      node.append(pendingHeading, pending);
    }
    if ((payload.outgoing || []).length) {
      const outgoingHeading = document.createElement('h3');
      outgoingHeading.textContent = 'Invitations you sent';
      const outgoing = document.createElement('ul');
      for (const item of payload.outgoing) {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = `${item.display_name} → ${item.invitee_handle || 'member'} (pending)`;
        button.addEventListener('click', () => openFamilyRecord('invitation', item.invitation_id));
        row.append(button);
        outgoing.append(row);
      }
      node.append(outgoingHeading, outgoing);
    }
    if (families.length) {
      const list = document.createElement('ul');
      for (const item of families) {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = `${item.display_name} (${item.role})`;
        button.addEventListener('click', () => openFamilyRecord('space', item.family_id));
        row.append(button);
        list.append(row);
      }
      node.append(list);
      await renderMemberSurfaces(selectedFamilyId, node);
    }
  });
}

async function loadInvitations() {
  const panel = document.getElementById('invitation-list');
  paintSurface(panel, 'loading', 'Loading family invitations…');
  const listed = await authorizedJson('/api/app/family/invitations');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Family invitations could not be loaded.');
    return;
  }
  const pending = listed.payload.pending?.length || 0;
  const outgoing = listed.payload.outgoing?.length || 0;
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No family invitations yet. Tokens are never shown. Faith is never inferred.'
      : `Pending ${pending}. Outgoing ${outgoing}. Tokens are never shown.`
  );
}

async function loadFamily() {
  renderJourneyState('loading', 'Loading FamilyTies…');
  const session = await authorizedJson('/api/app/session');
  if (session.response.ok) accountSubject = session.payload.account_subject || '';
  const {response, payload} = await authorizedJson('/api/app/family');
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'FamilyTies could not be loaded.');
    return;
  }
  renderSpaces(payload, payload.state === 'ready' ? 'ready' : 'empty');
  await loadInvitations();
  const params = new URLSearchParams(location.search);
  if (params.get('invitation_id')) await openFamilyRecord('invitation', params.get('invitation_id'));
  if (params.get('person_id')) await openFamilyRecord('person', params.get('person_id'));
  if (params.get('event_id')) await openFamilyRecord('event', params.get('event_id'));
  if (params.get('post_id')) await openFamilyRecord('post', params.get('post_id'));
  if (params.get('family_id')) await openFamilyRecord('space', params.get('family_id'));
  if (params.get('relationship_id')) await openFamilyRecord('relationship', params.get('relationship_id'));
  if (params.get('comment_id')) await openFamilyRecord('comment', params.get('comment_id'));
  if (params.get('rsvp_id')) await openFamilyRecord('rsvp', params.get('rsvp_id'));
  if (params.get('reunion_id')) await openFamilyRecord('reunion', params.get('reunion_id'));
  if (params.get('proposal_id')) await openFamilyRecord('location', params.get('proposal_id'));
  if (params.get('vote_id')) await openFamilyRecord('vote', params.get('vote_id'));
  if (params.get('reunion_rsvp_id')) await openFamilyRecord('reunionRsvp', params.get('reunion_rsvp_id'));
  if (params.get('expense_id')) await openFamilyRecord('expense', params.get('expense_id'));
  if (params.get('family_proposal_id')) await openFamilyRecord('familyProposal', params.get('family_proposal_id'));
  if (params.get('record_id')) await openFamilyRecord('archive', params.get('record_id'));
  if (params.get('memorial_id')) await openFamilyRecord('memorial', params.get('memorial_id'));
  if (params.get('timeline_person_id')) await openFamilyRecord('timeline', params.get('timeline_person_id'));
  if (params.get('ballot_id')) await openFamilyRecord('ballot', params.get('ballot_id'));
  if (params.get('ballot_vote_id')) await openFamilyRecord('ballotVote', params.get('ballot_vote_id'));
}

document.getElementById('family-tv-room-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Opening TV room…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv'),
        family_id: form.elements.family_id.value,
        title: form.elements.title.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The TV room could not be opened.');
      return;
    }
    paintSurface(panel, 'ready', `${payload.title} is open. Media stays synthetic, live video stays off, and no email was sent.`);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-room-membership-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/membership/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored TV seat read. The household and the room stay hidden. No payment ran.'
        : (payload?.error || 'The stored TV seat could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-room-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored TV room read. The title and family stay hidden. Media stays synthetic and no payment ran.'
        : (payload?.error || 'The stored TV room could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-room-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'TV room read. The title and family stay hidden. Media stays synthetic, live video stays off, and no email was sent.'
        : (payload?.error || 'The TV room could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-invite-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Recording household invite…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/invite', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-invite'),
        room_id: form.elements.room_id.value,
        family_id: form.elements.family_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The household invite could not be recorded.');
      return;
    }
    paintSurface(panel, 'ready', 'Household invite recorded in the app. No email was sent and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-invite-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/invite?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Household invite read. The room and household stay hidden. No email was sent and live video stays off.'
        : (payload?.error || 'The household invite could not be recorded.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-join-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Recording join request…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/join', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-join'),
        room_id: form.elements.room_id.value,
        family_id: form.elements.family_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The join request could not be recorded.');
      return;
    }
    paintSurface(panel, 'ready', 'Join request recorded in the app. No email was sent and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-join-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/join?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Join request read. The room and household stay hidden. No email was sent and live video stays off.'
        : (payload?.error || 'The join request could not be recorded.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-admit-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Recording household admission…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/admit', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-admit'),
        room_id: form.elements.room_id.value,
        family_id: form.elements.family_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The household could not be admitted.');
      return;
    }
    paintSurface(panel, 'ready', 'Household admitted in the app. No media token was issued, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-admit-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/admit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Household admission read. The room, household, and seat stay hidden. No media token was issued, no email was sent, and live video stays off.'
        : (payload?.error || 'The household could not be admitted.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-lock-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Locking TV room…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/lock', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-lock'),
        room_id: form.elements.room_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The TV room could not be locked.');
      return;
    }
    paintSurface(panel, 'ready', 'TV room locked. New joins stay off, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-lock-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/lock?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'TV room lock read. The room stays hidden. New joins stay off, no email was sent, and live video stays off.'
        : (payload?.error || 'The TV room could not be locked.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-close-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Closing TV room…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/close', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-close'),
        room_id: form.elements.room_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The TV room could not be closed.');
      return;
    }
    paintSurface(panel, 'ready', 'TV room closed. New joins stay off, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-close-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/close?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'TV room close read. The room stays hidden. Media grants are revoked, no email was sent, and live video stays off.'
        : (payload?.error || 'The TV room could not be closed.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-remove-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Removing TV household…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/remove', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-remove'),
        room_id: form.elements.room_id.value,
        family_id: form.elements.family_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The household could not be removed.');
      return;
    }
    paintSurface(panel, 'ready', 'Household removed. The seat is cleared, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-remove-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/remove?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Household removal read. The room and household stay hidden. The seat stays cleared, no email was sent, and live video stays off.'
        : (payload?.error || 'The household could not be removed.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-snapshot-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Reading TV room…');
  try {
    const roomId = form.elements.room_id.value;
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/snapshot?room_id=${encodeURIComponent(roomId)}`);
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The TV room could not be read.');
      return;
    }
    paintSurface(panel, 'ready', 'TV room loaded. No email was sent and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-privacy-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Saving TV room privacy…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/privacy', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-privacy'),
        room_id: form.elements.room_id.value,
        captions_enabled: true
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'TV room privacy could not be saved.');
      return;
    }
    paintSurface(panel, 'ready', 'TV room privacy saved. Captions stay available, recording stays off, and no email was sent.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-privacy-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Reading TV room privacy…');
  try {
    const roomId = form.elements.room_id.value;
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/privacy?room_id=${encodeURIComponent(roomId)}`);
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'TV room privacy could not be read.');
      return;
    }
    paintSurface(panel, 'ready', 'TV room privacy loaded. Recording stays off and no email was sent.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-privacy-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/privacy/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored TV privacy read. The room stays hidden. Recording stays off and no payment ran.'
        : (payload?.error || 'The stored TV privacy could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-privacy-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/privacy?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Privacy command read. The room stays hidden. Recording stays off and no email was sent.'
        : (payload?.error || 'TV room privacy could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-caption-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Publishing TV caption…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/captions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-caption'),
        room_id: form.elements.room_id.value,
        language_code: form.elements.language_code.value,
        label: form.elements.label.value,
        track_ref: form.elements.track_ref.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The caption could not be published.');
      return;
    }
    paintSurface(panel, 'ready', 'Caption published. No caption file was stored and no email was sent.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-caption-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/captions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored TV caption read. The room, track, and label stay hidden. No caption file was stored and no payment ran.'
        : (payload?.error || 'The stored TV caption could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-caption-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/captions?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Caption command read. The room, track, and label stay hidden. No caption file was stored and no email was sent.'
        : (payload?.error || 'TV caption could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-caption-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/captions/open${query}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored captions listed. The room, the label, and the track reference stay hidden. No caption file was stored and no email was sent.'
        : (payload?.error || 'Stored captions could not be listed.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-preview-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Saving TV preview marker…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/rooms/recording-preview', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-preview'),
        room_id: form.elements.room_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The preview marker could not be saved.');
      return;
    }
    paintSurface(panel, 'ready', 'Preview marker saved. Live recording stays off and no recording file was stored.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-preview-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const previewStatus = document.getElementById('family-tv-preview-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/recording-preview/open${query}`);
    if (!requireSession(response, payload)) return;
    if (previewStatus) {
      previewStatus.textContent = response.ok
        ? 'Stored recording previews listed. The room stays hidden. Live recording stays off.'
        : (payload?.error || 'Stored recording previews could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-preview-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/recording-preview/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored TV preview read. The room stays hidden. Live recording stays off and no payment ran.'
        : (payload?.error || 'The stored TV preview could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-preview-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/rooms/recording-preview?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Preview marker read. The room stays hidden. Live recording stays off and no recording file was stored.'
        : (payload?.error || 'TV recording preview could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Opening TV pairing challenge…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/pairing', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-pairing'),
        family_id: form.elements.family_id.value,
        device_label: form.elements.device_label.value,
        display_code: form.elements.display_code.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The pairing challenge could not be opened.');
      return;
    }
    paintSurface(panel, 'ready', 'Pairing challenge opened. The code stays on this form, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/pairing?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Pairing command read. The code, family, and device stay hidden. No email was sent and live video stays off.'
        : (payload?.error || 'TV pairing could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Approving TV pairing…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/pairing/approve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-pairing-approve'),
        display_code: form.elements.display_code.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The pairing challenge could not be approved.');
      return;
    }
    paintSurface(panel, 'ready', 'Pairing approved. The code stays on this form, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-approve-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/pairing/approve?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Pairing approval read. The code, family, device, and grant stay hidden. No email was sent and live video stays off.'
        : (payload?.error || 'TV pairing approval could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-revoke-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Revoking TV receiver grant…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/pairing/revoke', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-pairing-revoke'),
        grant_id: form.elements.grant_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The receiver grant could not be revoked.');
      return;
    }
    paintSurface(panel, 'ready', 'Receiver grant revoked. No email was sent and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-revoke-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/pairing/revoke?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Revocation read. The family, device, and grant stay hidden. No email was sent and live video stays off.'
        : (payload?.error || 'TV pairing revocation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-pairing-status-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Reading TV pairing challenge…');
  try {
    const challengeId = form.elements.challenge_id.value;
    const {response, payload} = await authorizedJson(`/api/app/family/tv/pairing/status?challenge_id=${encodeURIComponent(challengeId)}`);
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The pairing challenge could not be read.');
      return;
    }
    paintSurface(panel, 'ready', 'Pairing challenge loaded. The code stays off this page, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-grant-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Issuing TV media grant…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/media/grants', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-media-grant'),
        room_id: form.elements.room_id.value,
        membership_id: form.elements.membership_id.value,
        endpoint_role: form.elements.endpoint_role.value,
        audio_route: form.elements.audio_route.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The media grant could not be issued.');
      return;
    }
    paintSurface(panel, 'ready', 'Synthetic media grant issued. No token was issued, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const grantStatus = document.getElementById('family-tv-media-grant-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/tv/media/grants/open${query}`);
    if (!requireSession(response, payload)) return;
    if (grantStatus) {
      grantStatus.textContent = response.ok
        ? 'Stored media grants listed. The room, the seat, and the grant stay hidden. Live video stays off.'
        : (payload?.error || 'Stored media grants could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-grant-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/media/grants/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored media grant read. The room, seat, and grant stay hidden. No token was issued and no payment ran.'
        : (payload?.error || 'The stored media grant could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-grant-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/media/grants?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Media grant read. The room, seat, and grant stay hidden. No token was issued, no email was sent, and live video stays off.'
        : (payload?.error || 'TV media grant could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-audio-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Setting TV audio route…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/media/audio-route', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-media-audio'),
        grant_id: form.elements.grant_id.value,
        audio_route: form.elements.audio_route.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The audio route could not be set.');
      return;
    }
    paintSurface(panel, 'ready', 'Audio route saved. No token was issued, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-audio-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/media/audio-route?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Audio route read. The room and grant stay hidden. No token was issued, no email was sent, and live video stays off.'
        : (payload?.error || 'TV audio route could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-revoke-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Revoking TV media grant…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/tv/media/revoke', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-tv-media-revoke'),
        grant_id: form.elements.grant_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The media grant could not be revoked.');
      return;
    }
    paintSurface(panel, 'ready', 'Media grant revoked. No token was issued, no email was sent, and live video stays off.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tv-media-revoke-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tv/media/revoke?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Media revocation read. The room and grant stay hidden. No token was issued, no email was sent, and live video stays off.'
        : (payload?.error || 'TV media revocation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-space-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Starting family space…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/space', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-space'),
        display_name: form.elements.display_name.value
      })
    });
    if (!requireSession(response, payload)) return;
    const panel = document.getElementById('space-result');
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The family space could not be started.');
      return;
    }
    paintSurface(panel, 'ready', `${payload.display_name} is invitation only. Faith was not inferred and no email was sent.`);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-membership-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/space/membership/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored family membership read. The family and account stay hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The stored family membership could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-space-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-space-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/spaces/open?membership_role=ADMIN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.role === 'ADMIN' && item.status === 'ACTIVE' && item.invitation_only === true && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family spaces keep the family name hidden.'
        : (payload?.error || 'Visible family spaces could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-space-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/space/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored family space read. The name and account stay hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The stored family space could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-space-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/space?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('space-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Family space read. The name and account stay hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The family space could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accept-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderJourneyState('loading', 'Accepting invitation…');
  try {
    const {response, payload} = await authorizedJson('/api/app/family/invitations/accept', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-accept'),
        invitation_token: form.elements.invitation_token.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'The invitation could not be accepted.');
      return;
    }
    form.reset();
    selectedFamilyId = payload.family_id || selectedFamilyId;
    await loadFamily();
    if (payload.family_id) await openFamilyRecord('space', payload.family_id);
  } catch {
    renderJourneyState('error', 'The invitation could not be accepted.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accept-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/invitations/accept?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('invitation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Invitation acceptance read. The family and account stay hidden. No email was sent and faith was not inferred.'
        : (payload?.error || 'The acceptance could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-invitation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-invitation-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/invitations/open?family_id=${encodeURIComponent(familyId)}&direction=OUTGOING`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PENDING' && item.invitation_only === true && item.live_email_sent === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family invitations keep the invitee and the token hidden.'
        : (payload?.error || 'Visible family invitations could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-invitation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/invitations/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('invitation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored invitation read. The invitation, family, handle, and token stay hidden. No email was sent and faith was not inferred.'
        : (payload?.error || 'The stored invitation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-membership-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-membership-open-status');
  button.disabled = true;
  try {
    const membershipStatus = form.elements.status.value;
    const query = membershipStatus ? `?status=${encodeURIComponent(membershipStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/memberships/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored family memberships listed. The family name stays hidden.'
        : (payload?.error || 'Stored family memberships could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-invitation-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/invitations?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('invitation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Invitation command read. The invitation, family, handle, and token stay hidden. No email was sent and faith was not inferred.'
        : (payload?.error || 'The invitation could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-invitation-decline-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/invitations/decline?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('invitation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Invitation decline read. The invitation, family, and account stay hidden. No email was sent and faith was not inferred.'
        : (payload?.error || 'The decline could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

inviteForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = inviteForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/invitations', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-invite'),
        family_id: inviteForm.elements.family_id.value,
        invitee_handle: inviteForm.elements.invitee_handle.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('invitation-result'), 'error', payload?.error || 'The invitation could not be sent.');
      return;
    }
    inviteForm.elements.invitee_handle.value = '';
    await loadFamily();
    if (payload.invitation_id) await openFamilyRecord('invitation', payload.invitation_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-relationship-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const relationshipStatus = document.getElementById('family-relationship-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/relationships/open${query}`);
    if (!requireSession(response, payload)) return;
    if (relationshipStatus) {
      relationshipStatus.textContent = response.ok
        ? 'Stored family relationships listed. The people and the family stay hidden. Faith is not inferred.'
        : (payload?.error || 'Stored family relationships could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-relationship-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/relationships/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('relationship-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored relationship read. The people and the family stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored relationship could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-relationship-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/relationships?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('relationship-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Relationship command read. The relationship, family, and both people stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The relationship could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-memorial-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-memorial-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/memorials/open?family_id=${encodeURIComponent(familyId)}&privacy_level=FAMILY_ONLY`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.living_status === 'DECEASED' && item.privacy_level === 'FAMILY_ONLY' && item.memorial === true && item.file_uploaded === false && item.live_storage === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family memorials keep the name and the notes hidden.'
        : (payload?.error || 'Visible family memorials could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-member-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-household-member-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/members/open?family_id=${encodeURIComponent(familyId)}&living_status=UNKNOWN`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.living_status === 'UNKNOWN' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible household members keep names hidden.'
        : (payload?.error || 'Visible household members could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-tree-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-tree-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/tree/open?family_id=${encodeURIComponent(familyId)}&living_status=UNKNOWN`);
    if (!requireSession(response, payload)) return;
    const people = Array.isArray(payload?.people) ? payload.people : null;
    const safe = people?.every((person) => person?.living_status === 'UNKNOWN' && person.privacy_level === 'FAMILY_ONLY' && person.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'The visible family tree keeps the name and the notes hidden.'
        : (payload?.error || 'The visible family tree could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-person-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const personStatus = document.getElementById('family-person-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/people/open${query}`);
    if (!requireSession(response, payload)) return;
    if (personStatus) {
      personStatus.textContent = response.ok
        ? 'Stored family people listed. The name and the family stay hidden. Faith is not inferred.'
        : (payload?.error || 'Stored family people could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-person-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/people/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('person-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored person read. The name and family stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored person could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-person-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/people?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('person-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Person command read. The person, family, and display name stay hidden. Faith was not inferred.'
        : (payload?.error || 'The person could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

personForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = personForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/people', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-person'),
        family_id: personForm.elements.family_id.value,
        display_name: personForm.elements.display_name.value,
        living_status: personForm.elements.living_status.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'The person could not be saved.');
      return;
    }
    personForm.elements.display_name.value = '';
    personForm.elements.living_status.value = 'UNKNOWN';
    await loadFamily();
    if (payload.person_id) await openFamilyRecord('person', payload.person_id);
    if (payload.person_id && payload.living_status === 'DECEASED') {
      await openFamilyRecord('memorial', payload.person_id);
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-detail-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-household-detail-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/open?family_id=${encodeURIComponent(familyId)}&household_kind=FAMILY_PRIMARY`);
    if (!requireSession(response, payload)) return;
    const safe = payload?.state === 'ready'
      && payload.household_kind === 'FAMILY_PRIMARY'
      && payload.scope_kind === 'HOUSEHOLD'
      && payload.faith_inferred === false;
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'The visible household keeps the family name hidden.'
        : (payload?.error || 'The visible household could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-household-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/households/open?family_id=${encodeURIComponent(familyId)}&household_kind=FAMILY_PRIMARY`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.household_kind === 'FAMILY_PRIMARY' && item.scope_kind === 'HOUSEHOLD' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family households keep the family name hidden.'
        : (payload?.error || 'Visible family households could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-calendar-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-household-calendar-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/calendar/open?family_id=${encodeURIComponent(familyId)}&timezone=America%2FNew_York`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SCHEDULED' && item.visibility === 'FAMILY_ONLY' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible household events keep the title hidden.'
        : (payload?.error || 'Visible household events could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-calendar-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/calendar/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('calendar-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored household event read. The event, family, household, and title stay hidden. Payments stay off.'
        : (payload?.error || 'The stored household event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-calendar-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/calendar?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('calendar-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Household event read. The event, family, household, and title stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The household event could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-rsvp-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/rsvp/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored family RSVP read. The event, family, and account stay hidden. No email was sent and no payment was taken.'
        : (payload?.error || 'The stored family RSVP could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-rsvp-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/rsvp?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('rsvp-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'RSVP command read. The RSVP, event, family, and account stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The RSVP could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-rsvp-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const responseName = form.elements.namedItem('response').value;
    const query = responseName ? `?response=${encodeURIComponent(responseName)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/rsvp/open${query}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('rsvp-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored RSVPs listed. The event, the family, and the account stay hidden. No email was sent and no payment ran.'
        : (payload?.error || 'Stored RSVPs could not be listed.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-calendar-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-calendar-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/calendar/open?family_id=${encodeURIComponent(familyId)}&timezone=America%2FNew_York`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SCHEDULED' && item.visibility === 'FAMILY_ONLY' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family events keep the title and the start time hidden.'
        : (payload?.error || 'Visible family events could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-calendar-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/calendar/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored family event read. The family and the title stay hidden. No email was sent and no payment was taken.'
        : (payload?.error || 'The stored family event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-calendar-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/calendar?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Event command read. The event, family, and title stay hidden. Faith was not inferred.'
        : (payload?.error || 'The event could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

calendarForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = calendarForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/calendar', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-event'),
        family_id: calendarForm.elements.family_id.value,
        title: calendarForm.elements.title.value,
        starts_at: Math.floor(new Date(calendarForm.elements.starts_at.value).getTime() / 1000),
        timezone: 'America/New_York'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'The event could not be saved.');
      return;
    }
    calendarForm.elements.title.value = '';
    await loadFamily();
    if (payload.event_id) await openFamilyRecord('event', payload.event_id);
  } finally {
    button.disabled = false;
  }
});

relationshipForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = relationshipForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/relationships', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-rel'),
        family_id: relationshipForm.elements.family_id.value,
        person_a_id: relationshipForm.elements.person_a_id.value,
        person_b_id: relationshipForm.elements.person_b_id.value,
        relationship_type: relationshipForm.elements.relationship_type.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'The relationship could not be saved.');
      return;
    }
    await loadFamily();
    if (payload.relationship_id) await openFamilyRecord('relationship', payload.relationship_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-forum-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-forum-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/forum/open?family_id=${encodeURIComponent(familyId)}&post_kind=DISCUSSION`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.post_kind === 'DISCUSSION' && item.visibility === 'FAMILY_ONLY' && item.moderation_state === 'VISIBLE' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.faith_inferred === false && payload.payment_executed === false
        ? 'Visible family posts keep the title and the body hidden.'
        : (payload?.error || 'Visible family posts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-forum-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/forum/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('post-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored post read. The title, body, and family stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored post could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-forum-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/forum?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('post-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Post command read. The post, family, and title stay hidden. Faith was not inferred.'
        : (payload?.error || 'The post could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

forumForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = forumForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/forum', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-forum'),
        family_id: forumForm.elements.family_id.value,
        title: forumForm.elements.title.value,
        body_text: forumForm.elements.body_text.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'The family post could not be saved.');
      return;
    }
    forumForm.elements.title.value = '';
    forumForm.elements.body_text.value = '';
    await loadFamily();
    if (payload.post_id) await openFamilyRecord('post', payload.post_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-reunion-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/open?family_id=${encodeURIComponent(familyId)}&status=PLANNING`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PLANNING' && item.charged === false && item.payment_moved === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.charged === false
        ? 'Visible family reunions keep the title and the expenses hidden.'
        : (payload?.error || 'Visible family reunions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reunion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored reunion read. The reunion, family, and title stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored reunion could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reunion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Reunion command read. The reunion, family, and title stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The reunion could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

reunionForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = reunionForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/reunions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-reunion'),
        family_id: reunionForm.elements.family_id.value,
        title: reunionForm.elements.title.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('reunion-result'), 'error', payload?.error || 'The reunion could not be saved.');
      return;
    }
    reunionForm.elements.title.value = '';
    await loadFamily();
    if (payload.reunion_id) await openFamilyRecord('reunion', payload.reunion_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-location-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/locations/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('location-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored location read. The proposal, reunion, family, and place stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored location could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-location-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/locations?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('location-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Location command read. The proposal, reunion, family, and place stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The location could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-location-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/locations/open${query}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('location-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored locations listed. The place, the reunion, and the family stay hidden. No email was sent and no payment ran.'
        : (payload?.error || 'Stored locations could not be listed.')
    );
  } finally {
    button.disabled = false;
  }
});

locationForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = locationForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/reunions/locations', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-reu-loc'),
        reunion_id: locationForm.elements.reunion_id.value,
        location_label: locationForm.elements.location_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('location-result'), 'error', payload?.error || 'The location proposal could not be saved.');
      return;
    }
    locationForm.elements.location_label.value = '';
    await loadFamily();
    if (payload.proposal_id) await openFamilyRecord('location', payload.proposal_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-vote-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/votes/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('vote-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored vote read. The vote, proposal, reunion, and voter stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored vote could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-vote-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/votes?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('vote-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Vote command read. The vote, proposal, reunion, and voter stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The vote could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-vote-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const voteValue = form.elements.namedItem('vote_value').value;
    const query = voteValue ? `?vote_value=${encodeURIComponent(voteValue)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/votes/open${query}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('vote-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored votes listed. The proposal, the reunion, and the voter stay hidden. No email was sent and no payment ran.'
        : (payload?.error || 'Stored votes could not be listed.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-rsvp-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('family-reunion-rsvp-open-status');
  button.disabled = true;
  try {
    const rsvpStatus = form.elements.status.value;
    const query = rsvpStatus ? `?status=${encodeURIComponent(rsvpStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/rsvps/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored reunion RSVPs listed. The guest count stays hidden.'
        : (payload?.error || 'Stored reunion RSVPs could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-rsvp-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/rsvp/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reunion-rsvp-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored RSVP read. The RSVP, reunion, and account stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored RSVP could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-rsvp-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/rsvp?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reunion-rsvp-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'RSVP command read. The RSVP, reunion, and account stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The RSVP could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

reunionRsvpForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = reunionRsvpForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/reunions/rsvp', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-reu-rsvp'),
        reunion_id: reunionRsvpForm.elements.reunion_id.value,
        response: reunionRsvpForm.elements.response.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('reunion-rsvp-result'), 'error', payload?.error || 'The reunion RSVP could not be saved.');
      return;
    }
    await loadFamily();
    if (payload.rsvp_id) await openFamilyRecord('reunionRsvp', payload.rsvp_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-expense-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-reunion-expense-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/reunions/expenses/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => (item?.status === 'RECORDED' || item?.status === 'DISTRIBUTED' || item?.status === 'CANCELLED') && /^[A-Z]{3}$/.test(item?.currency_code || '') && item?.charged === false && item?.payment_moved === false && item?.live_payment === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.charged === false && payload.identity_verification?.enabled === false
        ? 'Visible expenses keep the amount hidden.'
        : (payload?.error || 'Visible expenses could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-expense-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/expenses/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('expense-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored expense read. The label, reunion, and account stay hidden. Nothing was charged.'
        : (payload?.error || 'The stored expense could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-expense-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/expenses?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('expense-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Expense command read. The expense, reunion, and label stay hidden. No payment ran.'
        : (payload?.error || 'The expense could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-share-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/expenses/shares/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('expense-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored share read. The account, reunion, and label stay hidden. Nothing was charged.'
        : (payload?.error || 'The stored share could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-reunion-distribution-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/reunions/expenses/distribute?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('expense-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Distribution command read. The expense, reunion, label, and accounts stay hidden. No payment ran.'
        : (payload?.error || 'The distribution could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

expenseForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = expenseForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/reunions/expenses', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-reu-exp'),
        reunion_id: expenseForm.elements.reunion_id.value,
        label: expenseForm.elements.label.value,
        amount_cents: Number(expenseForm.elements.amount_cents.value),
        currency_code: expenseForm.elements.currency_code.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('expense-result'), 'error', payload?.error || 'The reunion expense could not be saved.');
      return;
    }
    expenseForm.elements.label.value = '';
    expenseForm.elements.amount_cents.value = '';
    await loadFamily();
    if (payload.expense_id) await openFamilyRecord('expense', payload.expense_id);
  } finally {
    button.disabled = false;
  }
});

expenseLedgerForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = expenseLedgerForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const reunionId = expenseLedgerForm.elements.reunion_id.value;
    const listed = await authorizedJson(
      `/api/app/family/reunions/expenses/ledger?reunion_id=${encodeURIComponent(reunionId)}`
    );
    if (!requireSession(listed.response, listed.payload)) return;
    const panel = document.getElementById('expense-result');
    if (!listed.response.ok) {
      paintSurface(panel, 'error', listed.payload?.error || 'The reunion ledger could not be loaded.');
      return;
    }
    paintSurface(
      panel,
      listed.payload.state === 'empty' ? 'empty' : 'ready',
      listed.payload.state === 'empty'
        ? 'No reunion expenses are on this ledger. Amounts stay hidden.'
        : `${listed.payload.items.length} reunion expenses. Amounts stay hidden and no payment is moved.`
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-proposal-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-proposal-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/proposals/open?family_id=${encodeURIComponent(familyId)}&status=OPEN`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family proposals keep the title and the summary hidden.'
        : (payload?.error || 'Visible family proposals could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-proposal-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/proposals/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('proposal-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored proposal read. The title, summary, family, and account stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored proposal could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-proposal-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/proposals?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('proposal-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Proposal command read. The proposal, family, and title stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The proposal could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

proposalForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = proposalForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/proposals', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-proposal'),
        family_id: proposalForm.elements.family_id.value,
        title: proposalForm.elements.title.value,
        body_summary: proposalForm.elements.body_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('proposal-result'), 'error', payload?.error || 'The family proposal could not be saved.');
      return;
    }
    proposalForm.elements.title.value = '';
    proposalForm.elements.body_summary.value = '';
    await loadFamily();
    if (payload.proposal_id) await openFamilyRecord('familyProposal', payload.proposal_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-ballot-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-ballot-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/ballots/open?family_id=${encodeURIComponent(familyId)}&status=OPEN`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item.six_month === true && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family ballots keep the title and the dates hidden.'
        : (payload?.error || 'Visible family ballots could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-ballot-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/ballots/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ballot-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ballot read. The title, family, and proposals stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored ballot could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-ballot-link-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/ballots/links/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ballot-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ballot link read. The ballot, proposal, and family stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored ballot link could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-ballot-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/ballots?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ballot-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Ballot command read. The ballot, family, and title stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The ballot could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

ballotForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = ballotForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/ballots', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-ballot'),
        family_id: ballotForm.elements.family_id.value,
        title: ballotForm.elements.title.value,
        proposal_ids: [ballotForm.elements.proposal_id.value]
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('ballot-result'), 'error', payload?.error || 'The family ballot could not be saved.');
      return;
    }
    ballotForm.elements.title.value = '';
    await loadFamily();
    if (payload.ballot_id) await openFamilyRecord('ballot', payload.ballot_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-ballot-vote-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/ballots/votes/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ballot-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ballot vote read. The voter, ballot, and proposal stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored ballot vote could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-ballot-vote-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/ballots/votes?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ballot-vote-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Ballot vote read. The vote, ballot, proposal, and voter stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The ballot vote could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

ballotVoteForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = ballotVoteForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/ballots/votes', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-ballot-vote'),
        ballot_id: ballotVoteForm.elements.ballot_id.value,
        proposal_id: ballotVoteForm.elements.proposal_id.value,
        vote_value: ballotVoteForm.elements.vote_value.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('ballot-vote-result'), 'error', payload?.error || 'The ballot vote could not be saved.');
      return;
    }
    await loadFamily();
    if (payload.vote_id) await openFamilyRecord('ballotVote', payload.vote_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-memory-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-household-memory-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/memories/open?family_id=${encodeURIComponent(familyId)}&record_type=CERTIFICATE`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.record_type === 'CERTIFICATE' && item.metadata_only === true && item.file_uploaded === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible household memories keep titles and names hidden.'
        : (payload?.error || 'Visible household memories could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-memory-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/memories/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored household memory read. The record, family, household, title, and note stay hidden. No file was uploaded. Payments stay off.'
        : (payload?.error || 'The stored household memory could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-household-memory-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/household/memories?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Household memory read. The record, family, household, title, and note stay hidden. No file was uploaded. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The household memory could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-archive-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-archive-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/archive/open?family_id=${encodeURIComponent(familyId)}&record_type=CERTIFICATE`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.record_type === 'CERTIFICATE' && item.status === 'ACTIVE' && item.file_uploaded === false && item.live_storage === false);
    if (status) {
      status.textContent = response.ok && safe && payload.file_uploaded === false && payload.payment_executed === false
        ? 'Visible family records keep the title and the person hidden.'
        : (payload?.error || 'Visible family records could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-archive-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/archive/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored family record read. The title, note, and family stay hidden. No file was uploaded. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored family record could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-archive-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/archive?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Archive command read. The record, family, and title stay hidden. No file was uploaded. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The archive record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

archiveForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = archiveForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/archive', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-archive'),
        family_id: archiveForm.elements.family_id.value,
        person_id: archiveForm.elements.person_id.value || null,
        record_type: archiveForm.elements.record_type.value,
        title: archiveForm.elements.title.value,
        note: archiveForm.elements.note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('archive-result'), 'error', payload?.error || 'The family record could not be saved.');
      return;
    }
    archiveForm.elements.title.value = '';
    archiveForm.elements.note.value = '';
    await loadFamily();
    if (payload.record_id) await openFamilyRecord('archive', payload.record_id);
  } finally {
    button.disabled = false;
  }
});

archiveTypeForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = archiveTypeForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const familyId = archiveTypeForm.elements.family_id.value;
    const recordType = archiveTypeForm.elements.record_type.value;
    const listed = await authorizedJson(
      `/api/app/family/archive/by-type?family_id=${encodeURIComponent(familyId)}&record_type=${encodeURIComponent(recordType)}`
    );
    if (!requireSession(listed.response, listed.payload)) return;
    const panel = document.getElementById('archive-list');
    if (!listed.response.ok) {
      paintSurface(panel, 'error', listed.payload?.error || 'The family records could not be loaded.');
      return;
    }
    paintSurface(
      panel,
      listed.payload.state === 'empty' ? 'empty' : 'ready',
      listed.payload.state === 'empty'
        ? 'No family records of this type. Photos and files stay off.'
        : `${listed.payload.items.length} family records of this type. Photos and files stay off.`
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-media-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-media-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/media/open?family_id=${encodeURIComponent(familyId)}&media_kind=PHOTO`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.media_kind === 'PHOTO' && item.listing_status === 'NONE' && item.file_bytes_stored === false && item.live_storage === false);
    if (status) {
      status.textContent = response.ok && safe && payload.file_bytes_stored === false && payload.payment_executed === false
        ? 'Visible family media keeps the title and the file hidden.'
        : (payload?.error || 'Visible family media could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-media-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/media/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('media-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored family media read. The title, note, and family stay hidden. No file was uploaded. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored family media could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-media-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/media?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('media-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Media command read. The media, family, and title stay hidden. No file was uploaded. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The media record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

mediaForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = mediaForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/media', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-media'),
        family_id: mediaForm.elements.family_id.value,
        person_id: mediaForm.elements.person_id.value || null,
        media_kind: mediaForm.elements.media_kind.value,
        title: mediaForm.elements.title.value,
        note: mediaForm.elements.note.value,
        youtube_video_id: mediaForm.elements.youtube_video_id.value || null
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('media-result'), 'error', payload?.error || 'The family media item could not be saved.');
      return;
    }
    mediaForm.elements.title.value = '';
    mediaForm.elements.note.value = '';
    mediaForm.elements.youtube_video_id.value = '';
    await loadFamily();
    if (payload.media_id) await openFamilyRecord('media', payload.media_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-occasion-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-occasion-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/occasions/open?family_id=${encodeURIComponent(familyId)}&occasion_kind=BIRTHDAY`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.occasion_kind === 'BIRTHDAY' && item.channel === 'IN_APP' && item.live_email_sent === false && item.live_push_sent === false);
    if (status) {
      status.textContent = response.ok && safe && payload.live_email_sent === false && payload.payment_executed === false
        ? 'Queued family occasions keep the person and the date hidden.'
        : (payload?.error || 'Queued family occasions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-occasion-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/occasions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('occasion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored occasion notice read. The person, family, and notice stay hidden. Live email and push stayed off. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored occasion notice could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-occasion-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/occasions?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('occasion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Occasion notice read. The notice, family, and person stay hidden. Live email and push stayed off. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The occasion notice could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

occasionForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = occasionForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/occasions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-occasion'),
        family_id: occasionForm.elements.family_id.value,
        person_id: occasionForm.elements.person_id.value,
        occasion_kind: occasionForm.elements.occasion_kind.value,
        occurs_on: occasionForm.elements.occurs_on.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('occasion-result'), 'error', payload?.error || 'The occasion notice could not be queued.');
      return;
    }
    await loadFamily();
    if (payload.notice_id) await openFamilyRecord('occasion', payload.notice_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-timeline-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-timeline-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/timelines/open?family_id=${encodeURIComponent(familyId)}&living_status=UNKNOWN`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.living_status === 'UNKNOWN' && item.item_count >= 1 && item.file_uploaded === false && item.live_storage === false && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family timelines keep the name and the title hidden.'
        : (payload?.error || 'Visible family timelines could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-timeline-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/timeline/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('timeline-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored timeline event read. The record, family, person, title, and note stay hidden. No file was uploaded. Payments stay off.'
        : (payload?.error || 'The stored timeline event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-timeline-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/timeline?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('timeline-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Timeline command read. The record, family, person, and title stay hidden. No file was uploaded. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The timeline event could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

timelineForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = timelineForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/timeline', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-timeline'),
        family_id: timelineForm.elements.family_id.value,
        person_id: timelineForm.elements.person_id.value,
        record_type: timelineForm.elements.record_type.value,
        title: timelineForm.elements.title.value,
        note: timelineForm.elements.note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('timeline-result'), 'error', payload?.error || 'The life event could not be saved.');
      return;
    }
    timelineForm.elements.title.value = '';
    timelineForm.elements.note.value = '';
    await loadFamily();
    if (payload.person_id) await openFamilyRecord('timeline', payload.person_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-comment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('family-comment-open-status');
  button.disabled = true;
  try {
    const familyId = form.elements.namedItem('family_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/comments/open?family_id=${encodeURIComponent(familyId)}&moderation_state=VISIBLE`);
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.moderation_state === 'VISIBLE' && item.faith_inferred === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'Visible family comments keep the comment and the author hidden.'
        : (payload?.error || 'Visible family comments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-comment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/comments/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('comment-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored comment read. The comment, post, and family stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The stored comment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('family-comment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/family/comments?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('comment-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Comment command read. The comment, post, and family stay hidden. Faith was not inferred.'
        : (payload?.error || 'The comment could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

commentForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = commentForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/family/comments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('family-comment'),
        family_id: commentForm.elements.family_id.value,
        post_id: commentForm.elements.post_id.value,
        body_text: commentForm.elements.body_text.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'The comment could not be saved.');
      return;
    }
    commentForm.elements.body_text.value = '';
    await loadFamily();
    if (payload.comment_id) await openFamilyRecord('comment', payload.comment_id);
  } finally {
    button.disabled = false;
  }
});

familyPicker?.elements.family_id.addEventListener('change', async () => {
  selectedFamilyId = familyPicker.elements.family_id.value;
  const {response, payload} = await authorizedJson('/api/app/family');
  if (!requireSession(response, payload) || !response.ok) return;
  renderSpaces(payload, payload.state === 'ready' ? 'ready' : 'empty');
});

loadFamily();
