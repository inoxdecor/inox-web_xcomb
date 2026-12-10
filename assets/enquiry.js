(() => {
  'use strict';
  const form = document.querySelector('#f'), message = document.querySelector('#fm');
  if (!form || !message) return;
  const button = form.querySelector('[type=submit]');
  const popup = document.createElement('dialog');
  popup.className = 'enquiry-confirmation';
  popup.setAttribute('aria-labelledby', 'enquiry-confirmation-title');
  popup.setAttribute('aria-describedby', 'enquiry-confirmation-description');
  popup.innerHTML = `<div class="enquiry-confirmation-icon" aria-hidden="true">&#10003;</div><h2 id="enquiry-confirmation-title">Thank you!</h2><p id="enquiry-confirmation-description">Your enquiry has been saved.<br>We'll connect with you soon.</p><form method="dialog"><button type="submit" autofocus>Done</button></form>`;
  document.body.append(popup);
  popup.addEventListener('click', event => {
    if (event.target !== popup) return;
    const box = popup.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) popup.close();
  });
  popup.addEventListener('close', () => button.focus({ preventScroll: true }));
  button.disabled = false;
  let busy = false;
  for (const [name, max] of Object.entries({name:120,email:254,phone:30,loc:160,msg:3000})) form.elements.namedItem(name).maxLength = max;
  form.elements.namedItem('name').minLength = 2;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.website || !form.reportValidity()) return;
    if (!data.phone.trim() && !data.email.trim()) {
      message.textContent = 'Please enter your phone number or email address.';
      form.elements.namedItem('phone').focus(); return;
    }
    busy = true; button.disabled = true; message.textContent = 'Sending your enquiry...';
    try {
      const endpoint = form.dataset.endpoint;
      const response = await fetch(endpoint, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json().catch(() => { throw new Error('Unable to send your enquiry right now. Please try again or contact INOX by phone.'); });
      if (!response.ok || !result.id) throw new Error(result.message || 'Unable to send your enquiry. Please try again.');
      form.reset(); message.textContent = result.message;
      popup.showModal();
    } catch (error) { message.textContent = error instanceof Error ? error.message : 'Unable to send your enquiry. Please try again.'; }
    finally { busy = false; button.disabled = false; }
  });
})();
