const form = document.querySelector('form');
const field = document.querySelector('#value');
const output = document.querySelector('output');
const statusText = document.querySelector('#status');
const units = { C: '°C', F: '°F', K: 'K' };
const minimum = { C: -273.15, F: -459.67, K: 0 };

function validate() {
  const unit = form.elements.unit.value;
  document.querySelector('#suffix').textContent = units[unit];
  const raw = field.value.trim().replace('−', '-').replace(',', '.');
  const number = Number(raw);
  let error = '';
  if (!raw) error = 'Enter a temperature.';
  else if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) error = 'Use a number such as 25 or −3.5.';
  else if (!Number.isFinite(number) || number > Number.MAX_SAFE_INTEGER)
    error = 'That number is too large. Try a smaller value.';
  else if (number < minimum[unit])
    error = 'Absolute zero is ' + minimum[unit] + ' ' + units[unit] + '. Enter this or higher.';

  field.setCustomValidity(error);
  field.setAttribute('aria-invalid', String(Boolean(error)));
  document.querySelector('#error').textContent = error;
  statusText.textContent = error ? 'Check your input' : 'Ready to convert';
  output.classList.remove('fresh');
  for (const key in units) document.getElementById(key).textContent = '— ' + units[key];
  return error ? null : number;
}

function convert() {
  const value = validate();
  if (value === null) {
    field.focus();
    return;
  }
  const unit = form.elements.unit.value;
  const C = unit === 'F' ? (value - 32) / 1.8 : unit === 'K' ? value - 273.15 : value;
  const results = { C, F: C * 1.8 + 32, K: C + 273.15 };
  results[unit] = value;
  for (const key in results) {
    const formatted = results[key].toFixed(2).replace(/^-0\.00$/, '0.00');
    document.getElementById(key).textContent = formatted + ' ' + units[key];
  }
  statusText.textContent = 'Converted values';
  output.classList.add('fresh');
}
form.addEventListener('input', validate);
form.addEventListener('submit', event => {
  event.preventDefault();
  convert();
  if (field.validity.valid && innerWidth <= 730) output.scrollIntoView({block:"nearest"});
});
document.querySelector('#sign').addEventListener('click', () => {
  field.value = /^[-−]/.test(field.value) ? field.value.slice(1) : '-' + field.value.replace(/^\+/, '');
  validate();
  field.focus();
});
convert();
