"use strict";

const byId = id => document.getElementById(id);
const candidates = JSON.parse(byId("lab-data").textContent);
const baseline = {activity:100, receptors:100, ldl:100};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 740px)");
const steps = ["dna", "protein", "cell", "blood"];
let selected;
let runTimeout;
let running = false;
let history = [];
let responses = {};
const responseFields = ["q1", "q2", "q3"];
try {
  const saved = JSON.parse(sessionStorage.getItem("virtual-crispr-lab") ?? "{}");
  history = (saved.history ?? []).filter(id => candidates.some(candidate => candidate.id === id));
  responses = saved.responses ?? {};
} catch {}

function persist() {
  try { sessionStorage.setItem("virtual-crispr-lab", JSON.stringify({history, responses})); } catch {}
}

function picture(id, art) {
  byId(id + "-art").innerHTML = '<svg viewBox="0 0 250 98" aria-hidden="true">' + art + '</svg>';
}

function dna(edited) {
  picture("dna", '<g class="dna-bases"><path d="M22 31h206m-206 36h206" stroke="#286d60" stroke-width="4" stroke-linecap="round"/>' +
    [40,68,96,124,152,180,208].map(x => '<path d="M'+x+' 34v30" stroke="'+(x===124 && edited ? "#a9661c" : "#8ab7ac")+'" stroke-width="'+(x===124 && edited ? 5 : 2)+'"/>').join("") +
    (edited ? '<rect x="109" y="16" width="31" height="28" rx="8" fill="#f3d996" stroke="#9e6d34"/><text x="124" y="35" text-anchor="middle">G</text>' : '') + '</g>');
}

const protein = '<path d="M-22 4q-3-15 10-19 10-6 16 6 7 11 15 1 11-2 14 9 2 15-12 17-11 0-19-8-6 2-13 8-11 4-11-14Z" fill="#a899ce" stroke="#68548d" stroke-width="1.7"/><path d="M-13 1q2-9 9-6m12 11q6 8 15 3" fill="none" stroke="#e4dcf0" stroke-width="2.8" stroke-linecap="round"/>';
const receptor = '<path d="M-9-2q-8-12-2-19 5-7 11-1 6-7 12 0 5 7-2 20l-4 9v20q-6 4-12 0V7Z" fill="#6ba68b" stroke="#32614e" stroke-width="1.4"/><path d="M-8-14q-1-6 3-6M1 7v15" fill="none" stroke="#cae6d8" stroke-width="2" stroke-linecap="round"/>';
const particle = '<circle r="10" fill="#f0c77d" stroke="#93612e" stroke-width="1.4"/><circle r="6" fill="#f9dda0"/><path d="M-2-2h1m4 0h1m-4 4h1" fill="none" stroke="#b48141" stroke-width="1.5" stroke-linecap="round"/>';
const placed = (shape, x, y, state = "") => '<g transform="translate('+x+' '+y+')"><g class="'+state+'">'+shape+'</g></g>';

function proteins(value) {
  const count = Math.max(1, Math.round(value/25));
  picture("protein", [41,93,145,197].map((x,i) => placed(protein,x,49,i>=count ? "molecule-fade" : "")).join(""));
}

function liver(value) {
  const count = Math.min(7, Math.round(value/25));
  picture("cell", '<path d="M8 57q60-15 117 0t117 0v34H8Z" fill="#dbece6"/><path d="M8 56q60-15 117 0t117 0v9q-60 15-117 0T8 65Z" fill="#9fc6b6" stroke="#5f8c7d"/>' +
    [33,63,93,123,153,183,213].slice(0,count).map((x,i)=>placed(receptor,x,47+(i%3)*3,i>=4?"molecule-arrive":"")).join(""));
}

function blood(value) {
  const count = Math.max(1, Math.round(10*value/100));
  const points = [[29,51],[51,66],[73,42],[95,59],[119,46],[144,64],[165,48],[185,63],[209,42],[225,64]];
  picture("blood", '<path d="M8 27q58 10 117 0t117 0v49q-60-10-117 0T8 76Z" fill="#f8dfdb"/><path d="M8 26q58 10 117 0t117 0m-234 51q58 10 117 0t117 0" fill="none" stroke="#be7a7c" stroke-width="7"/>' +
    points.map(([x,y],i)=>placed(particle,x,y,i>=count?"molecule-fade":"")).join(""));
}

function difference(value) {
  return value === 100 ? "0%" : (value < 100 ? "−" : "+") + Math.abs(value-100) + "%";
}

function renderHistory() {
  byId("history").hidden = !history.length;
  byId("empty").hidden = !!history.length;
  const body = byId("history").tBodies[0];
  body.replaceChildren();
  history.forEach(id => {
    const entry = candidates.find(guide => guide.id === id);
    const row = body.insertRow();
    for (const value of [entry.id, entry.efficiency+"%", entry.activity+"%", difference(entry.ldl)]) row.insertCell().textContent = value;
  });
}

function clearStages() {
  steps.forEach(name => byId(name+"-step").classList.remove("current"));
  for (const id of ["protein-value","receptor-value","ldl-value"]) byId(id).textContent = "100% of baseline";
  byId("dna-outcome").textContent = "Both strands shown; no edit yet.";
  dna(false);
  proteins(baseline.activity);
  liver(baseline.receptors);
  blood(baseline.ldl);
}

function select(guide, button) {
  selected = guide;
  for (const candidate of byId("guides").children) candidate.setAttribute("aria-pressed", String(candidate === button));
  byId("target").setAttribute("x", guide.position-23);
  byId("target").setAttribute("visibility", "visible");
  byId("guide-info").hidden = false;
  byId("guide-name").textContent = guide.id;
  byId("guide-fragment").textContent = guide.fragment + " (N = unspecified)";
  byId("guide-efficiency").textContent = guide.efficiency+"%";
  byId("guide-region").textContent = guide.region;
  byId("run").disabled = false;
}

for (const guide of candidates) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = guide.id;
  button.setAttribute("aria-pressed","false");
  button.addEventListener("click", () => select(guide, button));
  byId("guides").append(button);
}

function animateRun(guide) {
  const stages = [
    () => { dna(true); byId("dna-outcome").textContent = guide.region + " · example letter change A → G. Both strands remain intact in this schematic."; },
    () => { proteins(guide.activity); byId("protein-value").textContent = "100% → " + guide.activity + "% of baseline"; },
    () => { liver(guide.receptors); byId("receptor-value").textContent = "100% → " + guide.receptors + "% of baseline"; },
    () => { blood(guide.ldl); byId("ldl-value").textContent = "100% → " + guide.ldl + "% of baseline (" + difference(guide.ldl) + ")"; }
  ];
  let stage = 0;
  function advance() {
    steps.forEach((name, index) => byId(name+"-step").classList.toggle("current", index===stage));
    if (stage === stages.length) {
      history.unshift(guide.id);
      renderHistory();
      persist();
      running = false;
      byId("run").disabled = false;
      for (const button of byId("guides").children) button.disabled = false;
      byId("run-status").textContent = guide.id + " complete. Compare its results or run another guide.";
      return;
    }
    stages[stage++]();
    if (reduceMotion.matches) advance();
    else runTimeout = setTimeout(advance, 520);
  }
  advance();
}

byId("run").addEventListener("click", () => {
  if (!selected || running) return;
  running = true;
  byId("run").disabled = true;
  for (const button of byId("guides").children) button.disabled = true;
  clearStages();
  byId("run-status").textContent = "Running " + selected.id + "…";
  if (narrow.matches) {
    byId("observe").focus({preventScroll:true});
    byId("observations").scrollIntoView({block:"start",behavior:reduceMotion.matches?"auto":"smooth"});
  }
  animateRun(selected);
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
    const phase = seconds > 210 ? "Understand the challenge." : seconds > 90 ? "Test different guides and observe their effects." :
      seconds > 30 ? "Compare the results and formulate a conclusion." : seconds ? "Lecturer feedback." : "Time is up.";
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
  running = false;
  selected = undefined;
  history = [];
  responses = {};
  persist();
  renderHistory();
  clearStages();
  resetFeedback();
  timer.reset();
  byId("clock").hidden = true;
  byId("target").setAttribute("visibility","hidden");
  byId("guide-info").hidden = true;
  byId("run").disabled = true;
  byId("run-status").textContent = "Unedited baseline. Choose a guide and run it to see the changes.";
  for (const button of byId("guides").children) {
    button.disabled = false;
    button.setAttribute("aria-pressed","false");
  }
  for (const id of responseFields) byId(id).value = "";
  byId("guides").firstElementChild.focus();
});

clearStages();
renderHistory();
