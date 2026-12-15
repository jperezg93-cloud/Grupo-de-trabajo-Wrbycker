"use strict";

const doors = document.getElementById("espacios");
const balance = document.getElementById("balance");

function adjustDoors() {
  const delta = balance.valueAsNumber - 50;
  doors.style.setProperty("--balance", delta / 10 + "%");
  doors.style.setProperty("--shift", -delta * 0.08 + "px");
}

balance.addEventListener("input", adjustDoors);
balance.closest(".seam").hidden = false;
adjustDoors();

// Sin JavaScript ambos textos siguen disponibles y los controles quedan ocultos.
const shape = document.getElementById("shape");
const purposeSwitch = document.querySelector(".switch");
const buttons = purposeSwitch.querySelectorAll("button");

function showPurpose(mode) {
  for (const button of buttons) {
    const selected = button.id === mode;
    button.setAttribute("aria-pressed", String(selected));
    document.getElementById("purpose-" + button.id).hidden = !selected;
  }
  shape.dataset.mode = mode;
}

for (const button of buttons) {
  button.addEventListener("click", () => showPurpose(button.id));
}
showPurpose(shape.dataset.mode);
purposeSwitch.hidden = false;
