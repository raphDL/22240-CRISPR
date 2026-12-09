"use strict";

const byId = id => document.getElementById(id);
const {cohorts, participants, genes} = JSON.parse(byId("kuru-data").textContent);
const key = "dtu-kuru-expedition";
const empty = () => ({recruited: [], gene: "", variant: "", analysed: false, notes: {}, revealed: false});
let state = empty();
try { state = {...state, ...JSON.parse(localStorage.getItem(key))}; } catch {}
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}

function node(tag, value) {
  const item = document.createElement(tag);
  if (value !== undefined) item.textContent = value;
  return item;
}

const tools = [...document.querySelectorAll(".tool")];
const navButtons = [...document.querySelectorAll(".tool-nav button")];
function openTool(id) {
  for (const tool of tools) tool.hidden = tool.id !== id;
  for (const button of navButtons) {
    if (button.dataset.tool === id) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  byId(id).querySelector("h2").focus({preventScroll: true});
  window.scrollTo(0, 0);
}
document.querySelectorAll("[data-tool]").forEach(button => {
  button.addEventListener("click", () => openTool(button.dataset.tool));
});

const ambience = new Audio("kuru-ambience.wav");
ambience.preload = "none";
ambience.loop = true;
const sound = byId("sound");
sound.hidden = false;
function updateSound() {
  sound.textContent = ambience.paused ? "Forest ambience off" : "Forest ambience on";
  sound.setAttribute("aria-pressed", String(!ambience.paused));
}
sound.addEventListener("click", async () => {
  if (ambience.paused) {
    try { await ambience.play(); } catch { sound.textContent = "Forest ambience unavailable"; return; }
  } else ambience.pause();
  updateSound();
});
byId("begin").addEventListener("click", () => {
  ambience.pause();
  updateSound();
  byId("opening").hidden = true;
  byId("workstation").hidden = false;
  openTool("samples");
});

function dots(people, variant) {
  const group = node("span");
  group.className = "dots";
  for (const person of people) {
    const dot = node("span");
    dot.className = "person";
    const carrier = person.carriers.includes(variant);
    if (carrier) dot.classList.add("carrier");
    dot.title = person.id + (carrier ? " · carrier" : " · non-carrier");
    group.append(dot);
  }
  group.setAttribute("aria-hidden", "true");
  return group;
}

const gene = byId("gene");
for (const name of Object.keys(genes)) gene.append(new Option(name, name));
const registry = byId("registry");
const record = byId("record");
const recruit = byId("recruit");
const recruitAll = byId("recruit-all");
recruitAll.textContent = "Recruit all " + participants.length + " participants";
const cohortFor = person => cohorts.find(cohort => cohort.id === person.group);
let inspected = null;

function isRecruited(person) {
  return state.recruited.includes(person.id);
}

function showRecord(person) {
  inspected = person;
  const cohort = cohortFor(person);
  byId("record-heading").textContent = "Medical record · " + person.id;
  byId("record-empty").hidden = true;
  byId("record-detail").hidden = false;
  const fields = byId("record-fields");
  fields.replaceChildren();
  for (const [label, value] of [
    ["Age", person.age + " years"],
    ["Exposure history", cohort.id === "comparison" ? "No known exposure" : "Known exposure"],
    ["Clinical outcome", cohort.id === "cases" ? "Developed kuru" : "No kuru observed"],
    ["DNA sample", person.dna ? "Available" : "Unavailable · excluded from genetic analysis"]
  ]) fields.append(node("dt", label), node("dd", value));
  recruit.textContent = isRecruited(person) ? "Remove from study" : "Recruit into study";
  for (const button of registry.children) button.setAttribute("aria-expanded", String(button.dataset.person === person.id));
}

function inspect(person) {
  showRecord(person);
  byId("record-heading").focus({preventScroll: true});
  if (matchMedia("(max-width: 760px)").matches) record.scrollIntoView({block: "nearest"});
}

function participantButton(person, inStudy = false) {
  const button = node("button");
  button.type = "button";
  button.dataset.person = person.id;
  button.setAttribute("aria-controls", "record");
  button.setAttribute("aria-label", "View medical record " + person.id + ", " + cohortFor(person).short);
  button.style.setProperty("--cohort", cohortFor(person).color);
  if (!inStudy) {
    const silhouette = node("span");
    silhouette.className = "silhouette";
    silhouette.setAttribute("aria-hidden", "true");
    button.append(silhouette);
  }
  button.append(node("span", person.id));
  button.addEventListener("click", () => inspect(person));
  return button;
}

for (const person of participants) registry.append(participantButton(person));
for (const cohort of cohorts) {
  const item = node("li", cohort.short);
  item.style.setProperty("--cohort", cohort.color);
  byId("registry-legend").append(item);
}

recruit.addEventListener("click", () => {
  state.recruited = isRecruited(inspected) ? state.recruited.filter(id => id !== inspected.id) : [...state.recruited, inspected.id];
  updateStudy();
  updateAnalysis();
});

recruitAll.addEventListener("click", () => {
  state.recruited = participants.map(person => person.id);
  updateStudy();
  updateAnalysis();
});

function studyPopulation() {
  return participants.filter(isRecruited);
}

function updateStudy() {
  const population = studyPopulation();
  recruitAll.disabled = population.length === participants.length;
  const sampled = population.filter(person => person.dna).length;
  byId("study-total").textContent = population.length + " recruited · " + sampled + " DNA samples";
  const counts = byId("study-counts");
  counts.replaceChildren();
  const labels = ["Exposed survivors", "Kuru patients", "No known exposure"];
  for (const [index, cohort] of cohorts.entries()) {
    counts.append(node("dt", labels[index]), node("dd", population.filter(person => person.group === cohort.id).length));
  }
  byId("recruited").replaceChildren(...population.map(person => participantButton(person, true)));
  for (const [index, button] of Array.from(registry.children).entries()) {
    const person = participants[index];
    const selected = isRecruited(person);
    button.classList.toggle("recruited", selected);
    button.setAttribute("aria-label", "View medical record " + person.id + ", " + cohortFor(person).short + (selected ? ", recruited into study" : ""));
    button.setAttribute("aria-expanded", String(inspected?.id === button.dataset.person));
  }
  if (inspected) showRecord(inspected);
}

function selectedCohorts() {
  const sampled = studyPopulation().filter(person => person.dna);
  return cohorts.map(cohort => ({
    ...cohort,
    members: sampled.filter(person => person.group === cohort.id)
  })).filter(cohort => cohort.members.length);
}

const results = byId("results");
const chart = byId("chart");
const people = byId("people");
const variantOptions = byId("variant-picker").querySelector(".variant-options");

function updateVariantOptions() {
  const variants = genes[state.gene];
  if (!variants.includes(state.variant)) state.variant = variants[0];
  variantOptions.replaceChildren();
  for (const variant of variants) {
    const button = node("button", variant);
    button.type = "button";
    button.setAttribute("aria-pressed", String(variant === state.variant));
    button.addEventListener("click", () => {
      state.variant = variant;
      for (const option of variantOptions.children) option.setAttribute("aria-pressed", String(option === button));
      drawChart();
      save();
    });
    variantOptions.append(button);
  }
}

function drawChart() {
  const variant = state.variant;
  const figure = node("figure");
  figure.className = "chart-figure";
  const caption = node("figcaption", variant + " carriers by group");
  caption.tabIndex = -1;
  figure.append(caption);
  const plot = node("div");
  plot.className = "plot";
  const axis = node("div");
  axis.className = "axis";
  axis.setAttribute("aria-hidden", "true");
  for (const value of [100, 75, 50, 25, 0]) axis.append(node("span", value + "%"));
  const columns = node("div");
  columns.className = "columns";
  const detail = node("p", "Select a bar to see its cohort and carrier count.");
  detail.className = "note bar-detail";
  detail.setAttribute("aria-live", "polite");
  people.replaceChildren(node("p", "Filled symbol: carrier. Open symbol: non-carrier."));
  for (const cohort of selectedCohorts()) {
    const total = cohort.members.length;
    const n = cohort.members.filter(person => person.carriers.includes(variant)).length;
    const percent = Number((n * 100 / total).toFixed(1));
    const column = node("div");
    column.className = "chart-column";
    column.style.setProperty("--cohort", cohort.color);
    const bar = node("button");
    bar.type = "button";
    bar.className = "bar";
    if (percent >= 90) bar.dataset.high = "";
    bar.style.setProperty("--value", percent + "%");
    bar.setAttribute("aria-label", `${variant}, ${cohort.short}, ${n} of ${total} carriers, ${percent}%`);
    const amount = node("span", percent + "%");
    amount.setAttribute("aria-hidden", "true");
    const describe = () => { detail.textContent = `${variant} · ${cohort.short} · ${n} of ${total} carriers (${percent}%)`; };
    bar.addEventListener("focus", describe);
    bar.addEventListener("pointerenter", describe);
    bar.addEventListener("click", describe);
    bar.append(amount);
    const label = node("div", cohort.short);
    label.className = "bar-label";
    label.append(node("small", `${n} of ${total} carriers`));
    column.append(bar, label);
    columns.append(column);
    const row = node("div");
    row.className = "individual-row";
    row.style.setProperty("--cohort", cohort.color);
    row.append(node("span", `${cohort.short} · ${n} of ${total} carriers`), dots(cohort.members, variant));
    people.append(row);
  }
  plot.append(axis, columns);
  figure.append(plot, detail);
  chart.replaceChildren(figure);
}

const analyse = byId("analyse");
const copy = byId("copy-comparison");
function updateAnalysis() {
  gene.value = state.gene;
  const population = studyPopulation();
  const sampled = population.filter(person => person.dna).length;
  const enough = sampled > 0;
  byId("analysis-cohorts").textContent = population.length + " recruited · " + sampled + " with DNA available. Only participants with DNA contribute to the chart.";
  analyse.disabled = !(enough && state.gene);
  byId("analysis-status").textContent = !enough ? "Recruit at least one participant with a DNA sample." : selectedCohorts().length < 2 ? "Recruit from another group to compare outcomes." : "";
  results.hidden = analyse.disabled || !state.analysed;
  copy.disabled = results.hidden;
  if (!results.hidden) {
    updateVariantOptions();
    drawChart();
  }
  save();
}
gene.addEventListener("change", () => {
  state.gene = gene.value;
  state.variant = "";
  updateAnalysis();
});
analyse.addEventListener("click", () => {
  state.analysed = true;
  updateAnalysis();
  byId("analysis-status").textContent = "Showing simulated results for " + state.gene + ".";
  chart.querySelector("figcaption").focus({preventScroll: true});
  if (matchMedia("(max-width: 610px)").matches) results.scrollIntoView({block: "start"});
});

const fields = [...document.querySelectorAll("[data-field]")];
function updateNotebook() {
  for (const field of fields) field.value = state.notes[field.dataset.field] || "";
  byId("research").hidden = !state.revealed;
  byId("reveal").hidden = state.revealed;
}
for (const field of fields) {
  field.addEventListener("input", () => {
    state.notes[field.dataset.field] = field.value;
    save();
  });
}
copy.addEventListener("click", () => {
  state.notes.populations = selectedCohorts().map(cohort => cohort.short + " (n = " + cohort.members.length + ")").join(", ");
  state.notes.gene = state.gene;
  updateNotebook();
  save();
});
byId("reveal").addEventListener("click", () => {
  state.revealed = true;
  updateNotebook();
  save();
  byId("research").querySelector("h3").focus();
});
byId("reflect").addEventListener("click", () => openTool("reflection"));
byId("reset").addEventListener("click", () => {
  if (!confirm("Reset this investigation and clear your notebook?")) return;
  state = empty();
  inspected = null;
  byId("record-heading").textContent = "Medical record";
  byId("record-empty").hidden = false;
  byId("record-detail").hidden = true;
  updateStudy();
  chart.replaceChildren();
  people.replaceChildren();
  byId("individuals").open = false;
  document.querySelectorAll(".hint").forEach(hint => { hint.open = false; });
  updateNotebook();
  updateAnalysis();
  byId("workstation").hidden = true;
  byId("opening").hidden = false;
  byId("begin").focus();
  window.scrollTo(0, 0);
});
updateStudy();
updateNotebook();
updateAnalysis();
