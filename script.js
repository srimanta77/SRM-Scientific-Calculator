const display = document.getElementById("display");
const historyList = document.getElementById("historyList");

let memory = 0;
let angleMode = "DEG"; // DEG or RAD

/* =========================
   BASIC INPUT FUNCTIONS
========================= */

function appendValue(val) {
    display.value += val;
}

function appendFunc(func) {
    display.value += func + "(";
}

function clearDisplay() {
    display.value = "";
}

function deleteLast() {
    display.value = display.value.slice(0, -1);
}

/* =========================
   SCIENTIFIC OPERATIONS
========================= */

function square() {
    let val = parseFloat(display.value);
    if (isNaN(val)) return display.value = "Error";
    display.value = val * val;
}

function sqrt() {
    let val = parseFloat(display.value);
    if (isNaN(val) || val < 0) return display.value = "Error";
    display.value = Math.sqrt(val);
}

function factorial() {
    let num = parseInt(display.value);
    if (isNaN(num) || num < 0) return display.value = "Error";
    let result = 1;
    for (let i = 2; i <= num; i++) result *= i;
    display.value = result;
}

/* =========================
   MEMORY FUNCTIONS
========================= */

function memoryStore() {
    memory = parseFloat(display.value) || 0;
}

function memoryRecall() {
    display.value += memory;
}

function memoryClear() {
    memory = 0;
}

/* =========================
   ANGLE MODE TOGGLE
========================= */

function toggleAngleMode() {
    angleMode = angleMode === "DEG" ? "RAD" : "DEG";
    alert("Angle Mode: " + angleMode);
}

function toRadians(value) {
    return angleMode === "DEG"
        ? value * (Math.PI / 180)
        : value;
}

/* =========================
   SAFE EVALUATION ENGINE
========================= */

function calculate() {
    try {
        let result = safeEvaluate(display.value);
        addHistory(display.value + " = " + result);
        display.value = result;
    } catch (error) {
        display.value = "Error";
    }
}

function safeEvaluate(expr) {

    // Replace power operator
    expr = expr.replace(/\^/g, "**");

    // Replace constants
    expr = expr.replace(/π/g, Math.PI);
    expr = expr.replace(/e/g, Math.E);

    // Replace scientific functions
    expr = expr.replace(/sin\(([^)]+)\)/g, (_, val) =>
        Math.sin(toRadians(safeEvaluate(val)))
    );

    expr = expr.replace(/cos\(([^)]+)\)/g, (_, val) =>
        Math.cos(toRadians(safeEvaluate(val)))
    );

    expr = expr.replace(/tan\(([^)]+)\)/g, (_, val) =>
        Math.tan(toRadians(safeEvaluate(val)))
    );

    expr = expr.replace(/log\(([^)]+)\)/g, (_, val) =>
        Math.log10(safeEvaluate(val))
    );

    expr = expr.replace(/ln\(([^)]+)\)/g, (_, val) =>
        Math.log(safeEvaluate(val))
    );

    // Security whitelist
    if (!/^[0-9+\-*/().%* ]+$/.test(expr)) {
        throw "Invalid Expression";
    }

    return Function('"use strict"; return (' + expr + ')')();
}

/* =========================
   HISTORY
========================= */

function addHistory(entry) {
    let li = document.createElement("li");
    li.textContent = entry;
    historyList.prepend(li);
}

/* =========================
   KEYBOARD SUPPORT
========================= */

document.addEventListener("keydown", function (e) {

    if (!isNaN(e.key) || "+-*/().".includes(e.key)) {
        appendValue(e.key);
    }

    if (e.key === "Enter") {
        calculate();
    }

    if (e.key === "Backspace") {
        deleteLast();
    }

    if (e.key === "Escape") {
        clearDisplay();
    }
});
