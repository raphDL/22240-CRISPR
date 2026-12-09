"use strict";

const byId = id => document.getElementById(id);
const {months, guides} = JSON.parse(byId("lab-data").textContent);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 720px)");
const chart = byId("chart");
const discussion = byId("discussion");
let selected;
let pending;
let inspected;
let completed = [];
let response = "";

try {
  const saved = JSON.parse(sessionStorage.getItem("virtual-crispr-knockout") ?? "{}");
  completed = [...new Set((saved.completed ?? []).filter(id => guides.some(guide => guide.id === id)))];
  response = saved.response ?? "";
} catch {}

function persist() {
  try { sessionStorage.setItem("virtual-crispr-knockout", JSON.stringify({completed, response})); } catch {}
}

function svg(tag, attrs = {}, label) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
  if (label) node.textContent = label;
  return node;
}

const signed = value => String(value).replace("-", "−");

function renderChart() {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const left = width < 410 ? 38 : 45;
  const right = width - 18;
  const top = 23;
  const bottom = height - 46;
  const x = month => left + month/12*(right-left);
  const y = value => top - value/60*(bottom-top);
  const shown = completed.map(id => guides.find(guide => guide.id === id));
  const title = "Simulated LDL change over illustrative follow-up months. " +
    (shown.length ? shown.map(g => g.id + ": " + signed(g.ldl.at(-1)) + "% at month 12.").join(" ") : "No completed runs.");
  chart.setAttribute("viewBox", "0 0 "+width+" "+height);
  chart.replaceChildren(svg("title", {id:"chart-description"}, title));
  chart.append(svg("line",{x1:left,x2:right,y1:y(0),y2:y(0),stroke:"#70787b","stroke-dasharray":"4 4","stroke-width":1}));
  chart.append(svg("path",{d:"M"+left+" "+top+"V"+bottom+"H"+right,stroke:"#4d5558",fill:"none"}));
  for (const v of [0,-15,-30,-45,-60]) {
    const gy = y(v);
    chart.append(svg("line",{x1:left-4,x2:left,y1:gy,y2:gy,stroke:"#4d5558"}),
      svg("text",{x:left-7,y:gy+4,"text-anchor":"end"}, signed(v)+"%"));
  }
  for (const month of [0,3,6,9,12]) {
    const gx = x(month);
    chart.append(svg("line",{x1:gx,x2:gx,y1:bottom,y2:bottom+4,stroke:"#4d5558"}),
      svg("text",{x:gx,y:bottom+18,"text-anchor":"middle"}, String(month)));
  }
  chart.append(svg("text",{x:(left+right)/2,y:height-7,"text-anchor":"middle",class:"axis-title"},"Illustrative follow-up (months)"));
  for (const [i,guide] of shown.entries()) {
    const latest = i === shown.length-1;
    const emphasis = guide.id === inspected || (!inspected && latest);
    const series = svg("g",{class:"series",opacity:emphasis ? 1 : latest ? .88 : .74,"data-guide":guide.id});
    series.append(svg("polyline",{points:months.map((m,j)=>x(m)+","+y(guide.ldl[j])).join(" "),
      fill:"none",stroke:guide.color,"stroke-width":emphasis ? 2.4 : 1.8,"stroke-dasharray":guide.dash||"none"}));
    months.forEach((m,j) => {
      const marker = svg("circle",{cx:x(m),cy:y(guide.ldl[j]),r:emphasis ? 3.2 : 2.8,fill:guide.color,stroke:"#fff","stroke-width":.6});
      marker.append(svg("title",{},guide.id+" · month "+m+": "+signed(guide.ldl[j])+"% (simulated)"));
      series.append(marker);
    });
    chart.append(series);
  }
}

function renderLegend() {
  const shown = completed.map(id => guides.find(guide => guide.id === id));
  const legend = byId("legend");
  legend.replaceChildren();
  if (!shown.length) {
    const empty = document.createElement("p");
    empty.textContent = "Run a guide to plot its simulated trajectory.";
    legend.append(empty);
  }
  for (const [i,guide] of shown.entries()) {
    const item = document.createElement("button");
    item.type = "button";
    item.setAttribute("aria-pressed", String(guide.id === (inspected ?? completed.at(-1))));
    item.setAttribute("aria-label", "Inspect " + guide.id + (i===shown.length-1 ? ", latest run" : ""));
    item.addEventListener("click", () => {
      inspected = guide.id;
      for (const entry of legend.querySelectorAll("button")) entry.setAttribute("aria-pressed", String(entry === item));
      showResults();
      renderChart();
    });
    item.className = "legend-entry" + (i===shown.length-1 ? " latest" : "");
    const key = svg("svg",{viewBox:"0 0 24 12","aria-hidden":"true"});
    key.append(svg("line",{x1:1,x2:23,y1:6,y2:6,stroke:guide.color,"stroke-width":1.5,"stroke-dasharray":guide.dash||"none"}),
      svg("circle",{cx:12,cy:6,r:2.5,fill:guide.color}));
    item.append(key, document.createTextNode(guide.id + (i === shown.length-1 ? " · Latest" : "")));
    legend.append(item);
  }
}

function showResults() {
  const last = guides.find(guide => guide.id === (inspected ?? completed.at(-1)));
  byId("result-guide").textContent = last ? last.id + (last.id === completed.at(-1) ? " · Latest run" : " · Previous run") : "No completed run";
  document.querySelector(".result-numbers").style.setProperty("--candidate", last?.color ?? "#66757d");
  byId("cutting-value").textContent = last ? last.cutting+"%" : "—";
  byId("knockout-value").textContent = last ? last.knockout+"%" : "—";
  byId("cutting-bar").style.width = (last?.cutting ?? 0)+"%";
  byId("knockout-bar").style.width = (last?.knockout ?? 0)+"%";
  byId("finish").disabled = !last;
}

function select(guide, button) {
  selected = guide;
  for (const node of byId("guides").children) node.setAttribute("aria-pressed", String(node===button));
  byId("target-band").setAttribute("x", guide.position*5.4-24);
  byId("target-band").setAttribute("visibility","visible");
  byId("gene-schematic").style.setProperty("--candidate",guide.color);
  byId("sequence-view").classList.remove("cut");
  byId("guide-info").style.setProperty("--candidate",guide.color);
  byId("guide-info").hidden = false;
  byId("guide-hint").hidden = true;
  byId("guide-name").textContent = guide.id;
  byId("guide-region").textContent = "Symbolic region "+guide.region;
  const base = guide.fragment.match(/[ACGT]/)[0];
  const complement = {A:"T",C:"G",G:"C",T:"A"}[base];
  byId("dna-upper-left").textContent = "… N "+base;
  byId("dna-upper-right").textContent = "N …";
  byId("dna-lower-left").textContent = "… N "+complement;
  byId("dna-lower-right").textContent = "N …";
  byId("guide-fragment").textContent = "… N "+base.replace("T","U")+" N …";
  byId("run").disabled = false;
  byId("run-status").textContent = "Ready to cut the selected region.";
}

for (const guide of guides) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "target";
  button.style.left = guide.position+"%";
  button.style.setProperty("--candidate",guide.color);
  button.textContent = guide.id;
  button.setAttribute("aria-pressed","false");
  button.setAttribute("aria-controls","guide-info");
  button.addEventListener("click", () => select(guide,button));
  byId("guides").append(button);
}

byId("run").addEventListener("click", () => {
  if (!selected || pending) return;
  const guide = selected;
  byId("run").disabled = true;
  for (const button of byId("guides").children) button.disabled = true;
  const fragment = byId("sequence-view");
  fragment.classList.remove("cut");
  fragment.getBoundingClientRect();
  fragment.classList.add("cut");
  byId("run-status").textContent = "Cutting "+guide.id+" at its symbolic target.";
  pending = setTimeout(() => {
    pending = undefined;
    completed = [...completed.filter(id => id !== guide.id), guide.id];
    inspected = undefined;
    showResults();
    renderLegend();
    renderChart();
    persist();
    byId("run-status").textContent = "Run complete. Compare the simulated results.";
    byId("run").disabled = false;
    for (const button of byId("guides").children) button.disabled = false;
    if (narrow.matches) {
      byId("analyse-title").focus({preventScroll:true});
      byId("observations").scrollIntoView({block:"start",behavior:reducedMotion.matches?"auto":"smooth"});
    }
  }, reducedMotion.matches ? 0 : 230);
});

const lecturer = byId("lecturer");
const reveal = byId("reveal");
if (lecturer) {
  lecturer.hidden = new URLSearchParams(location.search).get("view") !== "lecturer" && location.hash !== "#lecturer";
  if (!lecturer.hidden) for (const link of document.querySelectorAll(".lab-nav a:not([aria-current])")) link.href += "?view=lecturer";
}
reveal?.addEventListener("click", () => {
  byId("feedback").hidden = false;
  reveal.setAttribute("aria-expanded","true");
});

const timer = createActivityClock({
  duration:180,
  onTick(seconds) {
    const phase = seconds > 90 ? "Test and observe" : seconds > 60 ? "Compare" : seconds ? "Discuss" : "Time is up";
    if (byId("phase").textContent !== phase) byId("phase").textContent = phase;
    if (reveal && seconds <= 60) {
      reveal.disabled = false;
      byId("feedback-hint").hidden = true;
    }
  }
});

function resetFeedback() {
  if (!reveal) return;
  reveal.disabled = true;
  reveal.setAttribute("aria-expanded","false");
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
  clearTimeout(pending);
  pending = undefined;
  selected = undefined;
  completed = [];
  inspected = undefined;
  response = "";
  byId("q1").value = "";
  if (discussion.open) discussion.close();
  persist();
  resetFeedback();
  timer.reset();
  byId("clock").hidden = true;
  byId("target-band").setAttribute("visibility","hidden");
  byId("sequence-view").classList.remove("cut");
  byId("guide-info").hidden = true;
  byId("guide-hint").hidden = false;
  byId("run").disabled = true;
  byId("run-status").textContent = "No experiment run yet.";
  for (const button of byId("guides").children) {
    button.disabled = false;
    button.setAttribute("aria-pressed","false");
  }
  showResults();
  renderLegend();
  renderChart();
  byId("guides").firstElementChild.focus();
});

byId("q1").value = response;
byId("q1").addEventListener("input", event => { response = event.target.value; persist(); });
byId("finish").addEventListener("click", () => discussion.showModal());

new ResizeObserver(renderChart).observe(chart);
showResults();
renderLegend();
renderChart();
