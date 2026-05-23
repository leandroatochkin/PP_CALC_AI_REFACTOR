document.addEventListener("DOMContentLoaded", () => {
    // 1. Estado de la aplicación (Encapsulado)
    const state = {
        firstOperand: "",
        secondOperand: "",
        operator: "",
        shouldResetScreen: false
    };

    // 2. Selectores del DOM
    const displayOps = document.querySelector("#screen-operations");
    const displayResult = document.querySelector("#result");
    const buttonContainer = document.querySelector("#button-container");

    // 3. Diccionario de Operaciones Matemáticas puras
    const math = {
        "+": (a, b) => a + b,
        "-": (a, b) => a - b,
        "*": (a, b) => a * b,
        "/": (a, b) => b === 0 ? "Err" : a / b
    };

    // 4. Controlador de Teclado Físico
    document.addEventListener("keydown", (e) => {
        const button = document.querySelector(`[data-key~="${e.code}"]`);
        if (button) {
            e.preventDefault();
            button.click();
        }
    });

    // 5. Delegación de Eventos (Un solo Listener para todos los botones)
    buttonContainer.addEventListener("click", (e) => {
        const target = e.target;
        if (!target.matches("button")) return;

        if (target.classList.contains("num")) inputNumber(target.value);
        if (target.classList.contains("op")) inputOperator(target.value);
        if (target.classList.contains("equal")) calculate();
        if (target.dataset.action === "clear") resetCalculator();
        if (target.dataset.action === "delete") deleteDigit();

        updateDisplay();
    });

    // 6. Lógica de Negocio / Mutaciones de Estado
    function inputNumber(num) {
        if (state.shouldResetScreen) {
            state.firstOperand = num;
            state.shouldResetScreen = false;
            return;
        }

        if (!state.operator) {
            if (num === "." && state.firstOperand.includes(".")) return;
            state.firstOperand += num;
        } else {
            if (num === "." && state.secondOperand.includes(".")) return;
            state.secondOperand += num;
        }
    }

    function inputOperator(nextOperator) {
        // Permitir número negativo al inicio o después de un operador
        if (!state.operator && state.firstOperand === "" && nextOperator === "-") {
            state.firstOperand = "-";
            return;
        }
        if (state.operator && state.secondOperand === "" && nextOperator === "-") {
            state.secondOperand = "-";
            return;
        }

        if (state.firstOperand && state.secondOperand) {
            calculate();
        }

        if (state.firstOperand && state.firstOperand !== "-") {
            state.operator = nextOperator;
        }
    }

    function calculate() {
        if (!state.operator || !state.firstOperand || !state.secondOperand) return;
        if (state.secondOperand === "-") return; // Evita cálculos con signo incompleto

        const op1 = parseFloat(state.firstOperand);
        const op2 = parseFloat(state.secondOperand);
        
        const rawResult = math[state.operator](op1, op2);
        
        // Manejo de precisión flotante (ej: 0.1 + 0.2)
        const finalResult = typeof rawResult === "number" 
            ? Symbol.all 
                ? Number(rawResult.toFixed(8)).toString() 
                : parseFloat(rawResult.toFixed(8)).toString()
            : rawResult;

        state.firstOperand = finalResult;
        state.secondOperand = "";
        state.operator = "";
        state.shouldResetScreen = true;
    }

    function deleteDigit() {
        if (state.secondOperand) {
            state.secondOperand = state.secondOperand.slice(0, -1);
        } else if (state.operator) {
            state.operator = "";
        } else if (state.firstOperand) {
            state.firstOperand = state.firstOperand.slice(0, -1);
        }
    }

    function resetCalculator() {
        state.firstOperand = "";
        state.secondOperand = "";
        state.operator = "";
        state.shouldResetScreen = false;
    }

    // 7. Renderizado / Actualización de UI
    function updateDisplay() {
        const operationString = `${state.firstOperand} ${state.operator} ${state.secondOperand}`.trim();
        displayOps.textContent = operationString || "0";
        displayResult.textContent = state.firstOperand || "0";

        // Ajuste dinámico de fuente basado en CSS moderno (opcional, pero mantenido de tu lógica)
        if (displayResult.textContent.length >= 10) {
            displayResult.style.fontSize = "28px";
        } else {
            displayResult.style.fontSize = "48px";
        }
    }
});