/* ── State ──────────────────────────────────── */
const screen     = document.getElementById('screen');
const expression = document.getElementById('expression');
const display    = document.getElementById('display');

let current     = '0';
let operand     = null;
let operator    = null;
let freshResult = false;

/* ── Display Helpers ────────────────────────── */

/**
 * Update the main number screen.
 * Automatically shrinks font for long numbers.
 */
function updateScreen(val) {
  screen.textContent = val;
  const len = String(val).length;
  screen.classList.remove('shrink', 'shrink2');
  if (len > 12)     screen.classList.add('shrink2');
  else if (len > 8) screen.classList.add('shrink');
}

/**
 * Parse the current display string to a float.
 */
function getNumeric() {
  return parseFloat(current.replace(/,/g, ''));
}

/**
 * Format a number for display (commas + precision cap).
 */
function formatNum(n) {
  if (!isFinite(n)) return 'Error';
  const s      = parseFloat(n.toPrecision(10)).toString();
  const [int, dec] = s.split('.');
  const intF   = parseInt(int).toLocaleString('en');
  return dec !== undefined ? `${intF}.${dec}` : intF;
}

/* ── Core Calculation ───────────────────────── */

/**
 * Apply an arithmetic operator to two numbers.
 */
function calculate(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
  }
}

/* ── Button Handlers ────────────────────────── */

function handleNum(v) {
  if (freshResult) {
    current     = v;
    freshResult = false;
  } else if (current === '0') {
    current = v;
  } else if (current.replace('-', '').length < 14) {
    current += v;
  }
  updateScreen(current);
}

function handleOp(op) {
  if (operator && !freshResult) {
    // Chain operations: calculate running total first
    const res = calculate(operand, operator, getNumeric());
    if (!isFinite(res)) { showError(); return; }
    operand = res;
    updateScreen(formatNum(res));
  } else {
    operand = getNumeric();
  }
  operator    = op;
  freshResult = true;
  expression.textContent = `${formatNum(operand)} ${op}`;
}

function handleEquals() {
  if (operator === null || operand === null) return;
  const b = getNumeric();
  expression.textContent = `${formatNum(operand)} ${operator} ${current} =`;
  const res = calculate(operand, operator, b);
  if (!isFinite(res)) { showError(); return; }
  current     = formatNum(res);
  operand     = null;
  operator    = null;
  freshResult = true;
  updateScreen(current);
}

function handleClear() {
  current     = '0';
  operand     = null;
  operator    = null;
  freshResult = false;
  updateScreen('0');
  expression.textContent = '';
}

function handleSign() {
  const n = getNumeric() * -1;
  current = String(n);
  updateScreen(current);
}

function handlePercent() {
  const n = getNumeric() / 100;
  current = String(n);
  updateScreen(formatNum(n));
}

function handleDecimal() {
  if (freshResult) { current = '0'; freshResult = false; }
  if (!current.includes('.')) current += '.';
  updateScreen(current);
}

function handleBackspace() {
  if (freshResult) return;
  if (current.length > 1) {
    current = current.slice(0, -1);
  } else {
    current = '0';
  }
  updateScreen(current);
}

/* ── Error State ────────────────────────────── */

function showError() {
  updateScreen('Error');
  display.classList.remove('error-shake');
  void display.offsetWidth; // force reflow to restart animation
  display.classList.add('error-shake');
  setTimeout(handleClear, 800);
}

/* ── Ripple Effect ──────────────────────────── */

function spawnRipple(btn, e) {
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `
    width:  ${size}px;
    height: ${size}px;
    left:   ${e.clientX - rect.left - size / 2}px;
    top:    ${e.clientY - rect.top  - size / 2}px;
  `;
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

/* ── Button Click Events ────────────────────── */

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', e => {
    spawnRipple(btn, e);
    const action = btn.dataset.action;
    if (action === 'num')     handleNum(btn.dataset.val);
    if (action === 'op')      handleOp(btn.dataset.op);
    if (action === 'equals')  handleEquals();
    if (action === 'clear')   handleClear();
    if (action === 'sign')    handleSign();
    if (action === 'percent') handlePercent();
    if (action === 'decimal') handleDecimal();
  });
});

/* ── Keyboard Support ───────────────────────── */

document.addEventListener('keydown', e => {
  if ('0123456789'.includes(e.key)) {
    handleNum(e.key);
  } else if (e.key === '+') {
    handleOp('+');
  } else if (e.key === '-') {
    handleOp('−');
  } else if (e.key === '*') {
    handleOp('×');
  } else if (e.key === '/') {
    e.preventDefault();
    handleOp('÷');
  } else if (e.key === 'Enter' || e.key === '=') {
    handleEquals();
  } else if (e.key === 'Backspace') {
    handleBackspace();
  } else if (e.key === 'Escape') {
    handleClear();
  } else if (e.key === '.') {
    handleDecimal();
  } else if (e.key === '%') {
    handlePercent();
  }
});
