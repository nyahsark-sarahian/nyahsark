export const css = `
:root{--ink:#3a1d2d;--wine:#8b1e52;--paper:#fff7fb;--muted:#5c4652;--line:#e4bfd0;--focus:#8a1d54}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Georgia,serif;line-height:1.6}
a{color:var(--wine)}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--focus);outline-offset:3px}
.skip{position:absolute;left:1rem;top:-4rem;background:#fff;padding:.5rem}.skip:focus{top:1rem}
.wrap{width:min(760px,calc(100% - 2rem));margin:auto;padding:2rem 0 4rem}
.banner{background:#fff4c2;color:#3a1d2d;border:2px solid #8a1d54;padding:1rem;font-family:Arial,sans-serif}
h1{font-weight:normal;font-size:2.2rem;line-height:1.2}h2{font-weight:normal;font-size:1.5rem}
label{display:block;margin:1rem 0 .3rem;font-family:Arial,sans-serif}
input,select,button,textarea{font:1rem Arial,sans-serif;padding:.7rem;min-height:44px}
button{background:var(--wine);color:#fff;border:1px solid var(--wine);cursor:pointer}
.note{color:var(--muted)}.status{border-left:4px solid var(--wine);padding:.2rem 1rem}
fieldset{border:1px solid var(--line);margin:1rem 0}ul{padding-left:1.2rem}
@media (max-width:700px){.wrap{width:calc(100% - 1.5rem)}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
`;

export const script = `
const status = document.querySelector('#status');
function say(text){ if(status) status.textContent = text; }
const form = document.querySelector('#synthetic-form');
if(form){
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.adultConfirmed = form.adultConfirmed.checked === true;
    data.confirmSynthetic = form.confirmSynthetic.checked === true;
    data.consents = [...form.querySelectorAll('input[name="consents"]:checked')].map((node) => node.value);
    if (data.adultConfirmed !== true) delete data.adultConfirmed;
    if (!data.consents.length) delete data.consents;
    if (!data.consents || !data.consents.includes('faith_motivation')) delete data.motivation;
    try {
      const response = await fetch('/api/local/synthetic-application', {
        method: 'POST',
        headers: {'content-type':'application/json','x-requested-by':'nyahsark-contribute'},
        body: JSON.stringify(data)
      });
      const body = await response.json();
      if(!response.ok){ say(body.code === 'registration_closed' ? 'Applications are not open.' : 'The request could not be completed.'); return; }
      say('Synthetic local draft only. This is not a real application and not a verification.');
    } catch {
      say('The request could not be completed.');
    }
  });
}
`;

const shell = (title, main) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${title}</title>
<link rel="stylesheet" href="/contribute/app.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<main id="main" class="wrap">
${main}
</main>
<script src="/contribute/app.js"></script>
</body>
</html>`;

export const publicHtml = shell("Nyah's Ark Contributor Application", `
<p class="banner">Local information draft. Not an invitation to apply. Not a volunteer, employment, or contractor offer.</p>
<h1>Nyah's Ark Contributor Application</h1>
<p>This page describes a future way to express interest in the Sarahian Rosary and later approved projects. Public copy, the legal entity, and worker classification are pending qualified counsel and the project owner.</p>
<h2>What is being prepared</h2>
<p>The Sarahian Rosary is the first project template. Its scope, acceptance criteria, and work packages are not approved. Nothing on this page authorizes productive work.</p>
<h2>How a future application would work</h2>
<ol>
<li>Read the notices and choose separate consents.</li>
<li>Share only the information needed for the current stage.</li>
<li>A person reviews qualifications. Software does not accept or reject anyone.</li>
<li>Project access is a separate decision after legal gates.</li>
</ol>
<h2>Classification</h2>
<p>Worker classification is <strong>pending legal review</strong>. A signature, a faith statement, or a waiver on this site would not decide employment status.</p>
<h2>Privacy</h2>
<p>Real applicant information is not being collected. The shortest retention schedule is not approved yet. Do not send identity documents, government numbers, or background information by email.</p>
<h2>Accessibility</h2>
<p>The intended target is WCAG 2.2 AA. A camera, a phone, or an automated check is not required. Support contact details are pending the privacy owner.</p>
<p><a href="/contribute/applicant">Application portal</a> · <a href="/contribute/admin">Review administration</a> · <a href="/contribute/team">Project workspace</a></p>
`);

export const applicantHtml = shell('Application portal', `
<p class="banner">SYNTHETIC / NOT A REAL VERIFICATION. Real registration is closed. Do not enter information about a real person.</p>
<h1>Application portal</h1>
<p class="note">Faith or mission motivation is optional, is not used for ranking, and is stored apart from skills review when a synthetic draft is created.</p>
<form id="synthetic-form">
<label for="email">Synthetic email</label>
<input id="email" name="email" type="email" autocomplete="off" placeholder="synthetic+local-demo@example.test" required>
<label for="jurisdiction">Jurisdiction</label>
<select id="jurisdiction" name="jurisdiction"><option value="OTHER">Other or unspecified</option><option value="US-IL">US-IL</option><option value="US-TX">US-TX</option><option value="US-WA">US-WA</option></select>
<fieldset>
<legend>Adult confirmation</legend>
<label><input name="adultConfirmed" type="checkbox"> I confirm the synthetic subject is described as 18 or older. There is no path for minors.</label>
</fieldset>
<fieldset>
<legend>Optional motivation, not used for eligibility</legend>
<label for="motivation">Motivation</label>
<select id="motivation" name="motivation"><option value="prefer_not_to_say">Prefer not to say</option><option value="experience">Experience</option><option value="faith">Faith</option><option value="both">Both</option></select>
</fieldset>
<fieldset>
<legend>Separate consents</legend>
<label><input name="consents" type="checkbox" value="privacy_notice"> I have read the draft privacy notice.</label>
<label><input name="consents" type="checkbox" value="application_processing"> I agree to local synthetic processing of this draft.</label>
<label><input name="consents" type="checkbox" value="faith_motivation"> Optionally record the motivation answer. This is off unless checked.</label>
</fieldset>
<label><input name="confirmSynthetic" type="checkbox"> This is the labeled local synthetic draft, not a real person.</label>
<button type="submit">Start labeled synthetic local draft</button>
</form>
<div id="status" class="status" role="status" aria-live="polite"></div>
<h2>Your choices</h2>
<ul>
<li>Save and resume are available only to a synthetic local session.</li>
<li>Identity proofing has a manual alternative. Facial comparison is off.</li>
<li>You can ask for correction, appeal, export, or deletion. A legal hold can pause deletion.</li>
<li>Session timeout on a future released system will warn you and offer an extension. This local draft keeps no durable browser session.</li>
</ul>
`);

export const adminHtml = shell('Review administration', `
<p class="banner">SYNTHETIC / NOT A REAL VERIFICATION. No real applicant file is loaded.</p>
<h1>Review administration</h1>
<p>Reviewers see only what their role allows. Skills review does not include identity images, background material, religious notes, or signatures. Project managers do not receive vetting files. Auditors are read-only.</p>
<p>Privileged actions require a provider session, a replaced temporary password, authenticator assurance, and a recent sign-in. The last superadmin role cannot be removed.</p>
<p class="note">Support and counsel contacts are pending. This screen does not send email or SMS.</p>
`);

export const teamHtml = shell('Project workspace', `
<p class="banner">Sandbox only. Productive assignment is off. This is not access to applicant vetting.</p>
<h1>Project workspace</h1>
<p>The Sarahian Rosary template has no approved scope. Teams can hold isolated sandbox drafts, but those drafts are not productive work and they do not publish, deploy, or merge anything.</p>
<p>A person remains accountable for any future package. High-impact sandbox acceptance needs two reviewers. Nothing here shows identification, background, references, agreements, or résumés.</p>
`);
