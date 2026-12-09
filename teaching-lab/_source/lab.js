"use strict";

const byId = id => document.getElementById(id);
const candidates = JSON.parse(byId("lab-data").textContent);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 760px)");
const responseFields = ["q1", "q2", "q3"];
let selected;
let runTimeout;
let followTimeout;
let running = false;
let history = [];
let responses = {};
try {
  const saved = JSON.parse(sessionStorage.getItem("virtual-crispr-lab") ?? "{}");
  history = [...new Set((saved.history ?? []).filter(id => candidates.some(guide => guide.id === id)))];
  responses = saved.responses ?? {};
} catch {}

function persist() {
  try { sessionStorage.setItem("virtual-crispr-lab", JSON.stringify({history, responses})); } catch {}
}

const difference = value => value === 100 ? "0%" : (value < 100 ? "−" : "+") + Math.abs(value - 100) + "%";

function renderHistory() {
  byId("history").hidden = !history.length;
  byId("empty").hidden = !!history.length;
  const body = byId("history").tBodies[0];
  body.replaceChildren();
  history.forEach(id => {
    const guide = candidates.find(candidate => candidate.id === id);
    const row = body.insertRow();
    for (const value of [guide.id, guide.efficiency+"%", guide.activity+"%", difference(guide.ldl)]) row.insertCell().textContent = value;
  });
}

function updateReadout(id, value, suffix = "") {
  byId(id).textContent = "100% → " + value + "%" + suffix;
}

function resetScene() {
  const editor = byId("editor-protein");
  editor.style.removeProperty("--editor-x");
  editor.style.removeProperty("--editor-y");
  byId("edit-mark").setAttribute("visibility", "hidden");
  document.querySelectorAll(".inactive, .cleared").forEach(node => node.classList.remove("inactive", "cleared"));
  document.querySelectorAll(".surface-receptor").forEach((node,i) => node.classList.toggle("unused", i >= 4));
  document.querySelector(".cell-scene").classList.remove("uptake");
  for (const id of ["protein-value", "receptor-value", "ldl-value"]) byId(id).textContent = "100%";
  byId("scene-state").textContent = "Unedited baseline";
}

function select(guide, button) {
  selected = guide;
  for (const candidate of byId("guides").children) candidate.setAttribute("aria-pressed", String(candidate === button));
  byId("target-band").setAttribute("x", guide.position - 25);
  byId("target-band").setAttribute("visibility", "visible");
  const info = byId("guide-info");
  info.style.setProperty("--target-x", (guide.position/6) + "%");
  const notch = guide.position < 200 ? "41%" : guide.position > 420 ? "60%" : "50%";
  info.style.setProperty("--notch", notch);
  info.hidden = false;
  byId("guide-hint").hidden = true;
  byId("guide-name").textContent = guide.id;
  byId("guide-fragment").textContent = guide.fragment;
  byId("guide-efficiency").textContent = guide.efficiency + "%";
  byId("guide-region").textContent = guide.region;
  byId("run").disabled = false;
}

renderMolecularArt();
renderCellArt();
for (const guide of candidates) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "target";
  button.textContent = guide.id;
  button.style.left = (guide.position/6) + "%";
  button.setAttribute("aria-pressed","false");
  button.setAttribute("aria-controls","guide-info");
  button.addEventListener("click", () => select(guide, button));
  byId("guides").append(button);
}

function animateRun(guide) {
  const editor = byId("editor-protein");
  editor.style.setProperty("--editor-x", (guide.position - 300) + "px");
  editor.style.setProperty("--editor-y", "63px");
  byId("scene-state").textContent = "Editing DNA";
  const setStage = (title, status) => {
    byId("scene-state").textContent = title;
    byId("run-status").textContent = guide.id + " · " + status;
  };
  const stages = [
    () => {
      byId("edit-mark").setAttribute("transform", "translate(" + guide.position + " 0)");
      byId("edit-mark").setAttribute("visibility", "visible");
      setStage("Illustrative edit", "An example DNA letter changes at the selected target.");
    },
    () => {
      const shown = Math.max(1, Math.round(guide.activity/25));
      document.querySelectorAll(".pcsk9-protein").forEach((node,i)=>node.classList.toggle("inactive", i >= shown));
      updateReadout("protein-value", guide.activity);
      setStage("Protein activity", "Compare PCSK9 activity with the unedited baseline.");
    },
    () => {
      const shown = Math.min(7, Math.round(guide.receptors/25));
      document.querySelectorAll(".surface-receptor").forEach((node,i)=>node.classList.toggle("unused", i >= shown));
      updateReadout("receptor-value", guide.receptors);
      setStage("Receptor availability", "Compare LDL receptor availability at the cell surface.");
    },
    () => {
      const cleared = Math.round((100-guide.ldl)/10);
      document.querySelectorAll(".ldl-particle").forEach((node,i) => node.classList.toggle("cleared", i >= 10-cleared));
      document.querySelector(".cell-scene").classList.add("uptake");
      updateReadout("ldl-value", guide.ldl, " (" + difference(guide.ldl) + ")");
      setStage("LDL uptake", "Watch LDL move from the blood toward the liver cell.");
    }
  ];
  let stage = 0;
  function advance() {
    if (stage === stages.length) {
      history = [guide.id, ...history.filter(id => id !== guide.id)];
      renderHistory();
      persist();
      running = false;
      byId("run").disabled = false;
      for (const button of byId("guides").children) button.disabled = false;
      byId("next-guide").hidden = false;
      setStage("Run complete", "Compare results or test another guide.");
      return;
    }
    stages[stage++]();
    if (reducedMotion.matches) advance();
    else runTimeout = setTimeout(advance, 690);
  }
  if (reducedMotion.matches) advance();
  else runTimeout = setTimeout(advance, 670);
}

byId("run").addEventListener("click", () => {
  if (!selected || running) return;
  running = true;
  byId("run").disabled = true;
  for (const button of byId("guides").children) button.disabled = true;
  resetScene();
  byId("next-guide").hidden = true;
  byId("run-status").textContent = selected.id + " · Editor approaching the target.";
  animateRun(selected);
  if (narrow.matches && !reducedMotion.matches) {
    // Let phone users see the editor land before bringing the cell into view.
    followTimeout = setTimeout(() => {
      if (!running) return;
      byId("observe").focus({preventScroll:true});
      byId("observations").scrollIntoView({block:"start",behavior:"smooth"});
    }, 850);
  } else if (narrow.matches) {
    byId("observations").scrollIntoView({block:"start"});
  }
});

byId("next-guide").addEventListener("click", () => {
  byId("molecular-title").scrollIntoView({block:"start",behavior:reducedMotion.matches?"auto":"smooth"});
  byId("guides").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
});

for (const id of responseFields) {
  const field = byId(id);
  field.value = responses[id] ?? "";
  field.addEventListener("input", () => { responses[id] = field.value; persist(); });
}

const lecturer = byId("lecturer");
const reveal = byId("reveal");
if (lecturer) {
  lecturer.hidden = new URLSearchParams(location.search).get("view") !== "lecturer" && location.hash !== "#lecturer";
  if (!lecturer.hidden) for (const link of document.querySelectorAll(".lab-nav a:not([aria-current])")) link.href += "?view=lecturer";
}
reveal?.addEventListener("click", () => {
  byId("feedback").hidden = false;
  reveal.setAttribute("aria-expanded", "true");
  byId("feedback").scrollIntoView({block:"nearest"});
});

const timer = createActivityClock({
  duration:240,
  onTick(seconds) {
    const phase = seconds > 210 ? "Understand the challenge" : seconds > 90 ? "Test and observe" :
      seconds > 30 ? "Compare the results" : seconds ? "Lecturer feedback" : "Time is up";
    if (byId("phase").textContent !== phase) byId("phase").textContent = phase;
    if (reveal && seconds <= 30) {
      reveal.disabled = false;
      byId("feedback-hint").hidden = true;
    }
  }
});

function resetFeedback() {
  if (!reveal) return;
  reveal.disabled = true;
  reveal.setAttribute("aria-expanded", "false");
  byId("feedback").hidden = true;
  byId("feedback-hint").hidden = false;
}

byId("start").addEventListener("click", () => {
  resetFeedback();
  byId("clock").hidden = false;
  timer.start();
  byId("guides").firstElementChild.focus();
});

byId("reset").addEventListener("click", () => {
  clearTimeout(runTimeout);
  clearTimeout(followTimeout);
  running = false;
  selected = undefined;
  history = [];
  responses = {};
  persist();
  renderHistory();
  resetScene();
  resetFeedback();
  timer.reset();
  byId("clock").hidden = true;
  byId("target-band").setAttribute("visibility","hidden");
  byId("guide-info").hidden = true;
  byId("guide-hint").hidden = false;
  byId("next-guide").hidden = true;
  byId("run").disabled = true;
  byId("run-status").textContent = "Baseline · 100% in each measurement";
  for (const button of byId("guides").children) {
    button.disabled = false;
    button.setAttribute("aria-pressed","false");
  }
  for (const id of responseFields) byId(id).value = "";
  byId("guides").firstElementChild.focus();
});

resetScene();
renderHistory();
