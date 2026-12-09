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
let viewedRun = -1;
let responses = {};
try {
  const saved = JSON.parse(sessionStorage.getItem("virtual-crispr-lab") ?? "{}");
  history = (saved.history ?? []).filter(id => candidates.some(guide => guide.id === id));
  responses = saved.responses ?? {};
} catch {}

function persist() {
  try { sessionStorage.setItem("virtual-crispr-lab", JSON.stringify({history, responses})); } catch {}
}

const difference = value => value === 100 ? "0%" : (value < 100 ? "−" : "+") + Math.abs(value - 100) + "%";

const chart = byId("ldl-chart");
const chartTip = document.createElement("span");
chartTip.className = "chart-tip";
chartTip.id = "ldl-chart-tip";
chartTip.setAttribute("role", "tooltip");
chartTip.hidden = true;
document.body.append(chartTip);

function showChartTip(anchor, guide) {
  chartTip.textContent = "Simulated editing efficiency: " + guide.efficiency + "% · Remaining PCSK9 activity: " + guide.activity + "%";
  chartTip.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const x = Math.min(innerWidth - chartTip.offsetWidth - 8, Math.max(8, rect.left + rect.width/2 - chartTip.offsetWidth/2));
  chartTip.style.left = x + "px";
  chartTip.style.top = Math.max(5, rect.top - chartTip.offsetHeight - 4) + "px";
}

function hideChartTip() { chartTip.hidden = true; }
addEventListener("scroll", hideChartTip, {capture:true, passive:true});
addEventListener("resize", hideChartTip, {passive:true});

function renderHistory(fresh = false) {
  hideChartTip();
  byId("empty").hidden = !!history.length;
  byId("finish").disabled = !history.length || running;
  chart.replaceChildren();
  const entries = [{name:"Baseline", ldl:100, index:-1},
    ...history.map((id,index) => ({...candidates.find(guide => guide.id === id), index})).reverse()];
  for (const entry of entries) {
    const {index, ldl} = entry;
    const baseline = index < 0;
    const item = document.createElement("div");
    item.className = "chart-item" + (baseline ? " baseline" : index === 0 ? " latest" + (fresh ? " fresh" : "") : "");
    const column = document.createElement(baseline ? "div" : "button");
    column.className = "chart-column";
    const track = document.createElement("span");
    track.className = "chart-track";
    const value = document.createElement("strong");
    value.className = "chart-value";
    value.textContent = ldl + "%";
    const fill = document.createElement("span");
    fill.className = "chart-fill";
    fill.style.setProperty("--remaining", ldl);
    track.append(value, fill);
    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = baseline ? "Baseline" : entry.id;
    if (!baseline) {
      const reduction = document.createElement("small");
      reduction.textContent = difference(ldl) + (index === 0 ? " · Latest" : "");
      label.append(reduction);
      column.type = "button";
      column.disabled = running;
      column.setAttribute("aria-label", entry.id + ", run " + (history.length-index) + ": " + ldl + "% LDL remaining, " + (100-ldl) + "% reduction" + (index===0 ? ", latest run" : ""));
      column.setAttribute("aria-pressed", String(index === viewedRun));
      column.setAttribute("aria-describedby", chartTip.id);
      column.addEventListener("pointerenter", () => showChartTip(column, entry));
      column.addEventListener("pointerleave", hideChartTip);
      column.addEventListener("focus", () => showChartTip(column, entry));
      column.addEventListener("blur", hideChartTip);
      column.addEventListener("click", () => {
        if (running) return;
        viewedRun = index;
        for (const button of chart.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button === column));
        showResult(entry);
        showChartTip(column, entry);
      });
    }
    column.append(track, label);
    item.append(column);
    chart.append(item);
  }
  if (fresh) chart.scrollLeft = chart.scrollWidth;
}

function updateReadout(id, value, suffix = "") {
  byId(id).textContent = "100% → " + value + "%" + suffix;
}

function resetScene() {
  const editor = byId("editor-protein");
  editor.style.removeProperty("--editor-x");
  editor.style.removeProperty("--editor-y");
  byId("edit-mark").setAttribute("visibility", "hidden");
  document.querySelectorAll(".inactive, .cleared, .binding").forEach(node => node.classList.remove("inactive", "cleared", "binding"));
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

function showEdit(guide) {
  byId("editor-protein").style.setProperty("--editor-x", (guide.position - 300) + "px");
  byId("editor-protein").style.setProperty("--editor-y", "63px");
  byId("edit-mark").setAttribute("transform", "translate(" + guide.position + " 0)");
  byId("edit-mark").setAttribute("visibility", "visible");
}

function updateProtein(guide) {
  const shown = Math.max(1, Math.round(guide.activity/25));
  document.querySelectorAll(".pcsk9-protein").forEach((node,i)=>node.classList.toggle("inactive", i >= shown));
  updateReadout("protein-value", guide.activity);
}

function updateReceptors(guide) {
  const shown = Math.min(7, Math.round(guide.receptors/25));
  document.querySelectorAll(".surface-receptor").forEach((node,i)=>node.classList.toggle("unused", i >= shown));
  updateReadout("receptor-value", guide.receptors);
}

function updateLdl(guide, animate) {
  const cleared = Math.round((100-guide.ldl)/10);
  const available = [...document.querySelectorAll(".surface-receptor:not(.unused)")];
  document.querySelectorAll(".ldl-particle").forEach((node,i) => {
    const isCleared = i >= 10-cleared;
    if (isCleared && animate) {
      const px = Number(node.dataset.x);
      const py = Number(node.dataset.y);
      const receptor = available.reduce((nearest, item) =>
        Math.abs(Number(item.dataset.x) - px) < Math.abs(Number(nearest.dataset.x) - px) ? item : nearest);
      const y = Number(receptor.dataset.y);
      node.style.setProperty("--uptake-x", (Number(receptor.dataset.x) - px) + "px");
      node.style.setProperty("--bind-y", (y + 22 - py) + "px");
      node.style.setProperty("--uptake-y", (y - 31 - py) + "px");
      node.style.setProperty("--delay", (i % 3 * 38) + "ms");
    }
    node.classList.toggle("binding", isCleared && animate);
    node.classList.toggle("cleared", isCleared && !animate);
  });
  document.querySelector(".cell-scene").classList.add("uptake");
  updateReadout("ldl-value", guide.ldl, " (" + difference(guide.ldl) + ")");
}

function showResult(guide) {
  resetScene();
  select(guide, Array.from(byId("guides").children).find(button => button.textContent === guide.id));
  showEdit(guide);
  updateProtein(guide);
  updateReceptors(guide);
  updateLdl(guide, false);
  byId("scene-state").textContent = "Saved run";
  byId("run-status").textContent = guide.id + " · Showing the selected result.";
  byId("next-guide").hidden = false;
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
      showEdit(guide);
      setStage("Illustrative edit", "An example DNA letter changes at the selected target.");
    },
    () => {
      updateProtein(guide);
      setStage("Protein activity", "Compare PCSK9 activity with the unedited baseline.");
    },
    () => {
      updateReceptors(guide);
      setStage("Receptor availability", "Compare LDL receptor availability at the cell surface.");
    },
    () => {
      updateLdl(guide, !reducedMotion.matches);
      setStage("LDL uptake", "LDL particles bind receptors, then enter the liver cell.");
    }
  ];
  let stage = 0;
  function advance() {
    if (stage === stages.length) {
      history.unshift(guide.id);
      viewedRun = 0;
      running = false;
      renderHistory(true);
      persist();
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
  viewedRun = -1;
  renderHistory();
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
  viewedRun = -1;
  responses = {};
  byId("discussion").close();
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

byId("finish").addEventListener("click", () => {
  if (!running && history.length) byId("discussion").showModal();
});

resetScene();
renderHistory();
