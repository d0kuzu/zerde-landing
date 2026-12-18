(() => {
  const form = document.querySelector('#lead-form');
  if (!form) return;

  const fields = form.querySelector('fieldset');
  const submit = form.querySelector('button[type="submit"]');
  const submitLabel = submit.querySelector('[data-submit-label]');
  const status = document.querySelector('#contact-status');
  const name = form.elements.namedItem('name');
  const fieldNames = ['name', 'email', 'phone', 'business', 'service', 'message', 'website_url'];
  let submissionId = null;
  let pending = false;

  const showStatus = (message, state) => {
    status.textContent = message;
    status.dataset.state = state;
  };

  const onEdit = () => {
    submissionId = null;
    name.setCustomValidity('');
    if (!pending) showStatus('', '');
  };

  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  submit.disabled = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pending) return;

    name.setCustomValidity(name.value.trim() ? '' : 'Please enter your name.');
    if (!form.reportValidity()) return;

    const payload = Object.fromEntries(fieldNames.map((key) => [key, form.elements.namedItem(key).value.trim()]));
    // Reuse the ID when checking or retrying unchanged details.
    submissionId ||= crypto.randomUUID();
    payload.submission_id = submissionId;

    pending = true;
    fields.disabled = true;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Sending…';
    showStatus('Sending your details…', 'pending');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    let succeeded = false;
    let failureMessage = 'We couldn’t confirm your request. Your details are still here — please try again, or book a free consultation above.';

    try {
      const response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        if (result?.code === 'delivery_uncertain') {
          failureMessage = 'We couldn’t confirm delivery. Please book a free consultation above so we can help you.';
        } else if (result?.code === 'submission_pending') {
          failureMessage = 'Your request is still being processed. Please wait a moment before trying again to check its status.';
        } else if (response.status === 429 || result?.code === 'rate_limited') {
          failureMessage = 'Please wait a few minutes before trying again, or book a free consultation above.';
        }
        throw new Error('Submission unsuccessful');
      }

      succeeded = true;
      form.reset();
      submissionId = null;
      showStatus('Thanks! We’ve received your details and will get in touch by email.', 'success');
    } catch {
      showStatus(failureMessage, 'error');
    } finally {
      clearTimeout(timeout);
      pending = false;
      fields.disabled = false;
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      submitLabel.textContent = succeeded ? 'Send another request' : 'Send my details';
      status.focus({ preventScroll: true });
    }
  });
})();
