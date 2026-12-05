// ===== Basic Calculator JavaScript =====

// HTML ke elements
var calc = document.getElementById("calc");
var screenBox = document.getElementById("screen");
var valueEl = document.getElementById("value");
var exprEl = document.getElementById("expr");
var keys = document.getElementById("keys");
var historyBox = document.getElementById("history");
var histList = document.getElementById("histList");

// Calculator ki memory
var current = "0";      // screen par abhi jo number hai
var previous = "";      // pehla number
var operator = "";      // + − × ÷
var newNumber = false;  // agla digit naya number shuru karega ya nahi
var calcHistory = [];       // purane hisaab


function formatNumber(text) {
  if (text.indexOf("e") !== -1) { return text; }
  var parts = text.split(".");
  var whole = Number(parts[0]).toLocaleString("en-US");
  if (parts[0] === "-0") { whole = "-0"; }
  if (parts.length > 1) { return whole + "." + parts[1]; }
  return whole;
}

// Screen update + animation
function updateScreen(animationName) {
  var text = formatNumber(current);
  valueEl.textContent = text;

  if (text.length > 11) { valueEl.style.fontSize = "2rem"; }
  else if (text.length > 8) { valueEl.style.fontSize = "2.6rem"; }
  else { valueEl.style.fontSize = ""; }

  if (previous !== "") { exprEl.textContent = formatNumber(previous) + " " + operator; }
  else { exprEl.innerHTML = "&nbsp;"; }

  // operator button highlight
  var opButtons = document.querySelectorAll(".op");
  for (var i = 0; i < opButtons.length; i++) {
    if (operator !== "" && newNumber && opButtons[i].dataset.v === operator) {
      opButtons[i].classList.add("active");
    } else {
      opButtons[i].classList.remove("active");
    }
  }

  if (animationName) {
    valueEl.classList.remove("pop");
    valueEl.classList.remove("result");
    void valueEl.offsetWidth;   // animation dobara chalane ki trick
    valueEl.classList.add(animationName);
  }
}

// Number button
function pressNumber(digit) {
  if (newNumber) {
    current = "0";
    newNumber = false;
    if (operator === "") { previous = ""; }
  }
  if (current.length >= 15) { return; }
  if (current === "0") { current = digit; }
  else { current = current + digit; }
  updateScreen("pop");
}

// Dot button
function pressDot() {
  if (newNumber) { current = "0"; newNumber = false; }
  if (current.indexOf(".") === -1) { current = current + "."; }
  updateScreen("pop");
}

// Operator button
function pressOperator(op) {
  if (operator !== "" && newNumber === false) {
    if (!calculate()) { return; }
  }
  previous = current;
  operator = op;
  newNumber = true;
  updateScreen();
}

// Asli hisaab
function calculate() {
  var a = Number(previous);
  var b = Number(current);
  var answer = 0;

  if (operator === "+") { answer = a + b; }
  if (operator === "−") { answer = a - b; }
  if (operator === "×") { answer = a * b; }
  if (operator === "÷") {
    if (b === 0) { showError(); return false; }
    answer = a / b;
  }

  // 0.1 + 0.2 jaisi galti theek karne ke liye round
  answer = Math.round(answer * 10000000000) / 10000000000;

  calcHistory.unshift({ expr: a + " " + operator + " " + b, result: String(answer) });
  showHistory();

  current = String(answer);
  previous = "";
  operator = "";
  newNumber = true;
  return true;
}

// = button
function pressEqual() {
  if (operator === "") { return; }
  var text = formatNumber(previous) + " " + operator + " " + formatNumber(current) + " =";
  if (calculate()) {
    updateScreen("result");
    exprEl.textContent = text;
  }
}

// 0 se divide karne par error
function showError() {
  valueEl.textContent = "Can't ÷ by 0";
  valueEl.style.fontSize = "1.7rem";
  screenBox.classList.remove("shake");
  void screenBox.offsetWidth;
  screenBox.classList.add("shake");
  current = "0"; previous = ""; operator = ""; newNumber = false;
  setTimeout(function () { updateScreen(); }, 1200);
}

function pressPercent() { current = String(Number(current) / 100); updateScreen("pop"); }

function pressNegative() {
  if (current === "0") { return; }
  if (current.charAt(0) === "-") { current = current.slice(1); }
  else { current = "-" + current; }
  updateScreen("pop");
}

function pressDelete() {
  if (newNumber) { return; }
  current = current.slice(0, -1);
  if (current === "" || current === "-") { current = "0"; }
  updateScreen("pop");
}

function pressClear() {
  current = "0"; previous = ""; operator = ""; newNumber = false;
  updateScreen("pop");
}


// ----- History -----
function showHistory() {
  if (calcHistory.length === 0) {
    histList.innerHTML = '<li class="empty">Abhi koi hisaab nahi.<br>Jo calculate karoge yahan dikhega.</li>';
    return;
  }
  var html = "";
  for (var i = 0; i < calcHistory.length; i++) {
    html += '<li data-i="' + i + '"><small>' + calcHistory[i].expr + "</small><span>" +
            formatNumber(calcHistory[i].result) + "</span></li>";
  }
  histList.innerHTML = html;
}

histList.addEventListener("click", function (e) {
  var li = e.target.closest("li[data-i]");
  if (!li) { return; }
  current = calcHistory[li.dataset.i].result;
  previous = ""; operator = ""; newNumber = true;
  historyBox.classList.remove("open");
  updateScreen("result");
});

document.getElementById("histBtn").onclick = function () { historyBox.classList.toggle("open"); };
document.getElementById("clearHist").onclick = function () { calcHistory = []; showHistory(); };

// Dark / Light theme
document.getElementById("themeBtn").onclick = function () {
  var html = document.documentElement;
  html.dataset.theme = (html.dataset.theme === "dark") ? "light" : "dark";
};


// ----- Button click -----
keys.addEventListener("click", function (e) {
  var btn = e.target.closest("button");
  if (!btn) { return; }
  var action = btn.dataset.a;
  var value = btn.dataset.v;

  if (action === "num") { pressNumber(value); }
  else if (action === "dot") { pressDot(); }
  else if (action === "op") { pressOperator(value); }
  else if (action === "eq") { pressEqual(); }
  else if (action === "percent") { pressPercent(); }
  else if (action === "neg") { pressNegative(); }
  else if (action === "del") { pressDelete(); }
  else if (action === "clear") { pressClear(); }
});

// Ripple (click par lehar)
keys.addEventListener("pointerdown", function (e) {
  var btn = e.target.closest("button");
  if (!btn) { return; }
  var box = btn.getBoundingClientRect();
  var size = Math.max(box.width, box.height) * 2;
  var ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.width = size + "px";
  ripple.style.height = size + "px";
  ripple.style.left = (e.clientX - box.left - size / 2) + "px";
  ripple.style.top = (e.clientY - box.top - size / 2) + "px";
  btn.appendChild(ripple);
  setTimeout(function () { ripple.remove(); }, 600);
});

// Keys ek-ek karke aayengi
for (var k = 0; k < keys.children.length; k++) {
  keys.children[k].style.setProperty("--i", k);
}


// ----- Keyboard se chalana -----
document.addEventListener("keydown", function (e) {
  var key = e.key;
  var btn = null;

  if (key >= "0" && key <= "9") { btn = keys.querySelector('[data-a="num"][data-v="' + key + '"]'); }
  else if (key === "+") { btn = keys.querySelector('[data-v="+"]'); }
  else if (key === "-") { btn = keys.querySelector('[data-v="−"]'); }
  else if (key === "*") { btn = keys.querySelector('[data-v="×"]'); }
  else if (key === "/") { btn = keys.querySelector('[data-v="÷"]'); }
  else if (key === ".") { btn = keys.querySelector('[data-a="dot"]'); }
  else if (key === "%") { btn = keys.querySelector('[data-a="percent"]'); }
  else if (key === "Enter" || key === "=") { btn = keys.querySelector('[data-a="eq"]'); }
  else if (key === "Backspace") { btn = keys.querySelector('[data-a="del"]'); }
  else if (key === "Escape") { btn = keys.querySelector('[data-a="clear"]'); }

  if (btn) {
    e.preventDefault();
    btn.classList.add("pressed");
    setTimeout(function () { btn.classList.remove("pressed"); }, 130);
    btn.click();
  }
});

// Shuru
showHistory();
updateScreen();
