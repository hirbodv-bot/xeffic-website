/* Free-trial request form (trial.html). Sends the form to the trial site,
   which checks the Turnstile token, validates and stores the request. */
(function () {
  const form = document.getElementById('trial-form');
  if (!form) return;
  const status = document.getElementById('trial-status');
  const button = form.querySelector('button[type="submit"]');
  const say = (text, state) => { status.textContent = text; status.dataset.state = state || ''; };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const value = (name) => (form.elements[name] && form.elements[name].value || '').trim();
    const body = {
      name: value('name'), company: value('company'), email: value('email'), intended_use: value('intended_use'),
      accept_terms: form.elements.accept_terms.checked, accept_privacy: form.elements.accept_privacy.checked,
      terms_version: value('terms_version'), privacy_version: value('privacy_version'),
      website: value('website'), turnstile_token: value('cf-turnstile-response'),
    };
    if (!body.name || !body.company || !body.email || !body.intended_use) return say('Please fill in every field.', 'error');
    if (!form.elements.email.checkValidity()) return say('Please enter a valid business email address.', 'error');
    if (!body.accept_terms || !body.accept_privacy) return say('Please accept the trial terms and confirm you have read the privacy notice.', 'error');
    if (!body.turnstile_token) return say('Please complete the security check.', 'error');
    button.disabled = true;
    say('Sending…');
    try {
      const response = await fetch(form.dataset.endpoint, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      const reply = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(reply.detail || 'The request could not be sent.');
      form.reset();
      say(reply.message || 'Thank you. We will be in touch by email.', 'success');
    } catch (error) {
      say(error.message + ' If this keeps happening, email Hirbod@xeffic.com.', 'error');
    } finally {
      button.disabled = false;
      if (window.turnstile) window.turnstile.reset();  // a token can be used once
    }
  });
})();
