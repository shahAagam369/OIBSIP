const display = document.querySelector('output');
const formula = document.querySelector('#formula');
const list = document.querySelector('ol');
const erase = document.querySelector('#erase');
const empty = document.querySelector('#empty');
const keys = [...document.querySelectorAll('.keys button')];
const operators = ['+', '−', '×', '÷'];
let tokens = [];
let entry = '';
let finished = false;
let error = '';

function reset() {
  tokens = [];
  entry = '';
  finished = false;
  error = '';
}

function render() {
  if (!finished) formula.textContent = tokens.join(' ');
  display.textContent = error || entry || '0';
  display.classList.toggle('long', display.textContent.length > 8);
  for (const line of [formula, display]) line.scrollLeft = line.scrollWidth;
}

// Accumulate signed terms, finishing multiplication and division before addition.
function calculate(parts) {
  let total = 0;
  let term = Number(parts[0]);
  for (let i = 1; i < parts.length; i += 2) {
    const next = Number(parts[i + 1]);
    switch (parts[i]) {
      case '+':
      case '−':
        total += term;
        term = parts[i] === '+' ? next : -next;
        break;
      case '×': term *= next; break;
      case '÷':
        if (next === 0) throw new Error('Cannot divide by 0');
        term /= next;
        break;
    }
  }
  const answer = total + term;
  if (!Number.isFinite(answer)) throw new Error('Out of range');
  return String(Number(answer.toPrecision(12)));
}

function record(expression, result) {
  const row = document.createElement('li');
  const value = document.createElement('strong');
  value.textContent = '= ' + result;
  row.append(expression, value);
  list.prepend(row);
  if (list.children.length > 30) list.lastElementChild.remove();
  list.scrollTop = 0;
  erase.disabled = false;
  empty.hidden = true;
}

function input(key) {
  if (key === 'C') return reset();
  if (error && key === 'Backspace') { error = ''; return; }
  if (error) reset();
  if (finished) {
    if (key === '±') {
      entry = String(-Number(entry));
      formula.textContent = '';
      return;
    }
    if (operators.includes(key)) finished = false;
    else reset();
  }
  if (key === 'Backspace') {
    if (entry) entry = entry.slice(0, -1);
    else if (tokens.length) {
      tokens.pop();
      entry = tokens.pop();
    }
  } else if (key === '±') {
    entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
  } else if (operators.includes(key)) {
    if (!entry && key === '−' && !tokens.length) entry = '-';
    else if (entry && entry !== '-') {
      tokens.push(entry, key);
      entry = '';
    } else if (tokens.length) {
      tokens[tokens.length - 1] = key;
      entry = '';
    }
  } else if (key === '=') {
    if (!entry || entry === '-' || !tokens.length) return;
    const parts = [...tokens, entry];
    try {
      entry = calculate(parts);
      formula.textContent = parts.join(' ') + ' =';
      record(parts.join(' '), entry);
      tokens = [];
      finished = true;
    } catch (exception) {
      error = exception.message;
      entry = '';
    }
  } else if (key === '.') {
    if (!entry.includes('.')) entry += entry === '' || entry === '-' ? '0.' : '.';
  } else if (/^\d$/.test(key) && entry.replace(/\D/g, '').length < 12) {
    entry = entry.replace(/^(-?)0$/, '$1') + key;
  }
}

const shortcuts = { '*':'×', '/':'÷', '-':'−', Enter:'=', Escape:'C', Delete:'Backspace', c:'C' };
const buttons = new Map();
for (const button of keys) {
  const key = button.dataset.key || button.textContent;
  buttons.set(key, button);
  button.addEventListener('click', () => { input(key); render(); });
}
let tabbing = false;
document.addEventListener('pointerdown', () => { tabbing = false; });
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Tab') tabbing = true;
  if (event.key === 'Enter' && tabbing && event.target.matches('button')) return;
  const button = buttons.get(shortcuts[event.key] || event.key);
  if (!button) return;
  tabbing = false;
  event.preventDefault();
  button.click();
  button.classList.add('pressed');
  setTimeout(() => button.classList.remove('pressed'), 120);
});
erase.addEventListener('click', () => {
  list.replaceChildren();
  erase.disabled = true;
  empty.hidden = false;
});
