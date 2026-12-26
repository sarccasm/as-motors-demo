const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const menuIcon = menuButton.querySelector('use');
const compactLayout = window.matchMedia('(max-width: 800px)');

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  menuIcon.setAttribute('href', open ? '#close' : '#menu');
}

function updateLayout() {
  menuButton.hidden = !compactLayout.matches;
  setMenu(false);
}

header.classList.add('enhanced');
updateLayout();
compactLayout.addEventListener('change', updateLayout);
menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', (event) => {
  if (!compactLayout.matches || !event.target.closest('a')) return;
  setMenu(false);
  const target = document.querySelector(event.target.closest('a').hash);
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !navigation.classList.contains('open')) return;
  setMenu(false);
  menuButton.focus();
});

function updateCurrentLink() {
  const location = window.location.hash || '#accueil';
  for (const link of navigation.querySelectorAll('a')) {
    if (link.hash === location) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

updateCurrentLink();
window.addEventListener('hashchange', updateCurrentLink);

const form = document.querySelector('#enquiry-form');
const heading = document.querySelector('#enquiry-title');
const status = form.querySelector('.form-status');
const feedback = document.querySelector('#demo-feedback');
const fields = Array.from(form.querySelectorAll('input, select, textarea'));
const vehicle = document.querySelector('#vehicle');
const topic = document.querySelector('#topic');
const requiredErrors = {
  name: 'Indiquez votre nom.',
  'phone-number': 'Indiquez votre numéro de téléphone.',
  vehicle: 'Sélectionnez un type de véhicule.',
  model: 'Indiquez la marque et le modèle.',
  topic: 'Sélectionnez un motif.',
  'message-text': 'Décrivez votre demande.'
};

function validationMessage(field) {
  const value = field.value.trim();
  if (field.required && !value) return requiredErrors[field.id];
  if (field.validity.typeMismatch) return 'Indiquez une adresse e-mail valide.';
  if (field.type === 'tel') {
    const digits = value.replace(/\D/g, '');
    if (!/^\+?[\d\s().-]+$/.test(value) || digits.length < 8 || digits.length > 15) {
      return 'Indiquez un numéro de téléphone valide, avec 8 à 15 chiffres.';
    }
  }
  return '';
}

function renderError(field, message) {
  const errorId = field.id + '-error';
  let error = document.getElementById(errorId);
  if (!message) {
    error?.remove();
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    return;
  }
  if (!error) {
    error = document.createElement('p');
    error.id = errorId;
    error.className = 'field-error';
    field.after(error);
  }
  error.textContent = message;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', errorId);
}

for (const field of fields) {
  field.addEventListener('input', () => {
    status.replaceChildren();
    if (field.hasAttribute('aria-invalid')) renderError(field, validationMessage(field));
  });
}

for (const link of document.querySelectorAll('[data-vehicle], [data-topic]')) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const field = link.dataset.vehicle ? vehicle : topic;
    field.value = link.dataset.vehicle || link.dataset.topic;
    renderError(field, '');
    status.replaceChildren();
    requestAnimationFrame(() => heading.focus({ preventScroll: true }));
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  status.replaceChildren();
  let firstInvalid;
  for (const field of fields) {
    const message = validationMessage(field);
    renderError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }
  status.append(feedback.content.cloneNode(true));
  status.scrollIntoView({ block: 'nearest' });
});

form.noValidate = true;
form.querySelector('button[type="submit"]').disabled = false;
