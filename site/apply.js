'use strict';

// Set this to the application's JSON POST endpoint when it is available.
const APPLY_ENDPOINT = "https://europe-west3-protonmob-studio.cloudfunctions.net/publishingApply";

(() => {
  const form = document.getElementById('application-form');
  if (!form) return;
  const button = document.getElementById('submit-application');
  const status = document.getElementById('form-status');
  const notice = document.getElementById('endpoint-notice');
  const fields = ['name', 'email', 'app-link', 'stage', 'message'].map(id => document.getElementById(id));
  const buttonContent = button.innerHTML;
  let submitting = false;
  let completed = false;
  button.disabled = false;
  if (!APPLY_ENDPOINT && notice) {
    notice.replaceChildren(document.createTextNode('The online form is not accepting applications yet. Please email your app link, stage and introduction to '));
    const contact = document.createElement('a');
    contact.href = 'mailto:hello@protonmob.com';
    contact.textContent = 'hello@protonmob.com';
    notice.append(contact, document.createTextNode('.'));
    notice.hidden = false;
  }

  function errorFor(field) {
    const value = field.value.trim();
    if (!value) return ({name: 'Enter your name.', email: 'Enter your email address.', 'app-link': 'Enter a link to your app.', stage: 'Select your app’s stage.', message: 'Tell us a little about your app.'})[field.id];
    if (field.validity.tooLong) return 'Please shorten this entry.';
    if (field.id === 'email' && field.validity.typeMismatch) return 'Enter a valid email address.';
    if (field.id === 'app-link') {
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error('Invalid link');
      } catch (_) { return 'Enter a full web address, starting with https:// or http://.'; }
    }
    if (field.id === 'stage' && !['Live', 'In testing', 'In development'].includes(value)) return 'Select your app’s stage.';
    return '';
  }
  function validate(field) {
    const message = errorFor(field);
    const error = document.getElementById(field.id + '-error');
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  }
  fields.forEach(field => {
    field.addEventListener('blur', () => { if (field.value || field.hasAttribute('aria-invalid')) validate(field); });
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) validate(field);
      if (!submitting && !completed && !status.hidden) status.hidden = true;
    });
    field.addEventListener('change', () => { if (field.hasAttribute('aria-invalid')) validate(field); });
  });
  function showStatus(state, text, contact = false) {
    status.replaceChildren(document.createTextNode(text));
    if (contact) {
      const link = document.createElement('a');
      link.href = 'mailto:hello@protonmob.com';
      link.textContent = 'hello@protonmob.com';
      status.append(link, document.createTextNode('.'));
    }
    status.dataset.state = state;
    status.hidden = false;
    status.focus();
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting || completed) return;
    // Quietly reject automated submissions without making a network request.
    if (form.elements.website.value) return;
    const valid = fields.map(validate);
    if (valid.includes(false)) {
      status.hidden = true;
      fields[valid.indexOf(false)].focus();
      return;
    }
    if (!APPLY_ENDPOINT) {
      showStatus('unavailable', 'Your application has not been sent. The online form is not accepting applications yet. Please email your app link, stage and introduction to ' , true);
      return;
    }
    const payload = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      appLink: form.elements.appLink.value.trim(),
      stage: form.elements.stage.value,
      message: form.elements.message.value.trim()
    };
    submitting = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    status.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(APPLY_ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify(payload),
        signal: controller.signal,
        credentials: 'omit'
      });
      if (!response.ok) throw new Error('Application request failed');
      completed = true;
      form.reset();
      fields.forEach(field => { field.disabled = true; });
      button.textContent = 'Application received';
      showStatus('success', 'Your application has been received. We’ll review it and contact you at the email address you provided if we’d like to discuss a publishing partnership.');
    } catch (_) {
      showStatus('error', 'We couldn’t confirm that your application was received. Your entries are still here. Try again, or email ' , true);
    } finally {
      clearTimeout(timeout);
      submitting = false;
      form.removeAttribute('aria-busy');
      if (!completed) {
        button.disabled = false;
        button.innerHTML = buttonContent;
      }
    }
  });
})();
