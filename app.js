/* Core calculator state */
const prevEl = document.getElementById("prev");
const currEl = document.getElementById("curr");
const keys = document.querySelector(".keys");
const themeToggle = document.getElementById("themeToggle");

let curr = "0";       // current input as string
let prev = "";        // previous value + op display, e.g., "12 +"
let op = null;        // "+", "−", "×", "÷"
let justEvaluated = false;

function updateDisplay() {
  prevEl.textContent = prev;
  currEl.textContent = curr;
}

function inputNumber(n) {
  if (justEvaluated) { curr = "0"; justEvaluated = false; }
  if (curr === "0") {
    curr = n;
  } else {
    curr += n;
  }
  updateDisplay();
}

function inputDot() {
  if (justEvaluated) { curr = "0"; justEvaluated = false; }
  if (!curr.includes(".")) {
    curr += (curr === "" ? "0." : ".");
  }
  updateDisplay();
}

function clearAll() {
  curr = "0"; prev = ""; op = null; justEvaluated = false;
  updateDisplay();
}

function delOne() {
  if (justEvaluated) { // if result was just shown, treat del as clear current
    curr = "0"; justEvaluated = false; updateDisplay(); return;
  }
  if (curr.length <= 1 || (curr.length === 2 && curr.startsWith("-"))) {
    curr = "0";
  } else {
    curr = curr.slice(0, -1);
  }
  updateDisplay();
}

function toggleSign() {
  if (curr === "0") return;
  curr = curr.startsWith("-") ? curr.slice(1) : "-" + curr;
  updateDisplay();
}

function percent() {
  // Convert current to percentage of 100
  const n = parseFloat(curr || "0");
  curr = String(n / 100);
  updateDisplay();
}

function setOp(nextOp) {
  // If there was a previous op and we have both sides, compute chain
  if (op && prev !== "" && !justEvaluated) {
    equals();
  }
  prev = `${curr} ${nextOp}`;
  op = nextOp;
  curr = "0";
  justEvaluated = false;
  updateDisplay();
}

function safeCompute(a, b, op) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (Number.isNaN(x) || Number.isNaN(y)) return "0";
  switch (op) {
    case "+": return x + y;
    case "−": return x - y;
    case "×": return x * y;
    case "÷": return y === 0 ? "∞" : x / y;
    default:  return y;
  }
}

function equals() {
  if (!op || prev === "") return;
  const left = prev.split(" ")[0]; // number before op
  const result = safeCompute(left, curr, op);

  prev = `${left} ${op} ${curr} =`;
  curr = formatNumber(result);
  op = null;
  justEvaluated = true;
  updateDisplay();
}

function formatNumber(val) {
  if (val === "∞") return "Cannot divide by 0";
  const n = typeof val === "number" ? val : parseFloat(val);
  if (!Number.isFinite(n)) return "Error";
  // Limit precision to avoid long floats like 0.30000000000004
  const rounded = Math.round((n + Number.EPSILON) * 1e12) / 1e12;
  return rounded.toString();
}

/* Click handlers */
keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const num = btn.getAttribute("data-num");
  const action = btn.getAttribute("data-action");
  const operator = btn.getAttribute("data-op");

  if (num !== null) inputNumber(num);
  else if (action === "dot") inputDot();
  else if (action === "clear") clearAll();
  else if (action === "del") delOne();
  else if (action === "sign") toggleSign();
  else if (action === "percent") percent();
  else if (action === "equals") equals();
  else if (operator) setOp(operator);
});

/* Keyboard support */
window.addEventListener("keydown", (e) => {
  const k = e.key;

  if (/\d/.test(k)) inputNumber(k);
  else if (k === ".") inputDot();
  else if (k === "Backspace") delOne();
  else if (k === "Escape") clearAll();
  else if (k === "Enter" || k === "=") equals();
  else if (k === "+" || k === "-" || k === "*" || k === "/") {
    const symbol = k === "+" ? "+" : k === "-" ? "−" : k === "*" ? "×" : "÷";
    setOp(symbol);
  }
});

/* Theme toggle */
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
});
