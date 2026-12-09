import {authorizedJson, renderJourneyState, requestId, requireSession} from '../journey.js';

async function respond(assignmentId, action) {
  const {response, payload} = await authorizedJson('/api/app/artisan/assignments/respond', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('artisan-respond'),
      assignment_id: assignmentId,
      action
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The assignment could not be updated.');
    return;
  }
  await loadWorkspace();
}

function assignmentActions(item) {
  const row = document.createElement('div');
  row.className = 'action-row';
  const offered = item.status === 'OFFERED';
  const actions = offered
    ? [['ACCEPT', 'Accept'], ['DECLINE', 'Decline'], ['REQUEST_HELP', 'Request help']]
    : [['REQUEST_HELP', 'Request help']];
  for (const [action, label] of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button light';
    button.textContent = label;
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await respond(item.assignment_id, action);
      } finally {
        button.disabled = false;
      }
    });
    row.append(button);
  }
  return row;
}

async function loadWorkspace() {
  renderJourneyState('loading', 'Loading artisan workspace…');
  const {response, payload} = await authorizedJson('/api/app/artisan/workspace');
  if (!requireSession(response, payload)) return;
  if (response.status === 403) {
    renderJourneyState('error', payload?.error || 'Maker permission required for this workspace.');
    return;
  }
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The artisan workspace could not be loaded.');
    return;
  }
  const idv = payload.identity_verification?.enabled ? 'enabled' : 'disabled';
  if (payload.state === 'empty') {
    renderJourneyState('empty', 'No private artisan profile is linked yet.', (node) => {
      const heading = document.createElement('h2');
      heading.textContent = 'Private workspace is empty';
      const copy = document.createElement('p');
      copy.textContent = `Identity verification is ${idv}. No public roster is shown.`;
      node.append(heading, copy);
    });
    return;
  }
  renderJourneyState('ready', 'Private artisan workspace loaded.', (node) => {
    const heading = document.createElement('h2');
    heading.textContent = payload.participant?.display_name || 'Private workspace';
    const copy = document.createElement('p');
    copy.textContent = `Privacy ${payload.participant?.privacy_level || 'PRIVATE'}. Identity verification is ${idv}.`;
    const assignmentHeading = document.createElement('h3');
    assignmentHeading.textContent = 'Assignments';
    const list = document.createElement('ul');
    for (const item of payload.assignments || []) {
      const row = document.createElement('li');
      const title = document.createElement('p');
      title.textContent = `${item.title} (${item.status}${item.support_needed ? ', help requested' : ''})`;
      row.append(title, assignmentActions(item));
      list.append(row);
    }
    if (!list.children.length) {
      const row = document.createElement('li');
      row.textContent = 'No assignments yet.';
      list.append(row);
    }
    const submissionHeading = document.createElement('h3');
    submissionHeading.textContent = 'Submissions';
    const submissions = document.createElement('ul');
    for (const item of payload.submissions || []) {
      const row = document.createElement('li');
      row.textContent = `${item.status} v${item.version}${item.note ? `: ${item.note}` : ''}`;
      submissions.append(row);
    }
    if (!submissions.children.length) {
      const row = document.createElement('li');
      row.textContent = 'No submissions yet.';
      submissions.append(row);
    }
    const timeHeading = document.createElement('h3');
    timeHeading.textContent = 'Time entries';
    const times = document.createElement('ul');
    for (const item of payload.time_entries || []) {
      const row = document.createElement('li');
      const ended = item.ended_at ? new Date(item.ended_at * 1000).toLocaleString() : 'open';
      row.textContent = `${item.status} · ${new Date(item.started_at * 1000).toLocaleString()} → ${ended}`;
      times.append(row);
    }
    if (!times.children.length) {
      const row = document.createElement('li');
      row.textContent = 'No time entries yet.';
      times.append(row);
    }
    const openAssignment = (payload.assignments || []).find((item) => item.status === 'ACCEPTED' || item.status === 'IN_PROGRESS');
    if (openAssignment) {
      const form = document.createElement('form');
      form.className = 'panel';
      const label = document.createElement('label');
      label.textContent = 'Submission note';
      const input = document.createElement('input');
      input.name = 'note';
      input.required = true;
      input.minLength = 1;
      input.maxLength = 2000;
      label.append(input);
      const submit = document.createElement('button');
      submit.className = 'button';
      submit.type = 'submit';
      submit.textContent = 'Record sandbox submission';
      form.append(label, submit);
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        submit.disabled = true;
        try {
          const {response, payload: result} = await authorizedJson('/api/app/artisan/submissions', {
            method: 'POST',
            body: JSON.stringify({
              request_id: requestId('artisan-sub'),
              assignment_id: openAssignment.assignment_id,
              note: input.value
            })
          });
          if (!requireSession(response, result)) return;
          if (!response.ok) {
            renderJourneyState('error', result?.error || 'The submission could not be saved.');
            return;
          }
          await loadWorkspace();
        } finally {
          submit.disabled = false;
        }
      });
      node.append(heading, copy, assignmentHeading, list, submissionHeading, submissions, timeHeading, times, form);
      return;
    }
    node.append(heading, copy, assignmentHeading, list, submissionHeading, submissions, timeHeading, times);
  });
}

loadWorkspace();
