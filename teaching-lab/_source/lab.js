"use strict";

const byId = id => document.getElementById(id);
const {months, guides, exon, control} = JSON.parse(byId("lab-data").textContent);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const dna = byId("dna");
const track = document.querySelector(".cas-track");
const experiment = byId("dna-experiment");
const barChart = byId("efficiency-chart");
const lineChart = byId("chart");
const pair = {A:"T",T:"A",G:"C",C:"G",N:"N"};
const timers = [];
let completed = [];
let prediction = "";
const comparison = byId("comparison");
const checkComparison = byId("check-comparison");
const comparisonFeedback = byId("comparison-feedback");
let running = false;
try {
  const saved = JSON.parse(sessionStorage.getItem("virtual-crispr-knockout") ?? "{}");
  completed = [...new Set((saved.completed ?? []).filter(id => guides.some(guide => guide.id === id)))];
  prediction = saved.prediction ?? "";
  comparison.value = saved.comparison ?? "";
} catch {}

function persist() {
  try { sessionStorage.setItem("virtual-crispr-knockout", JSON.stringify({completed, prediction, comparison: comparison.value})); } catch {}
}

function svg(tag, attrs, label) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
  if (label) node.textContent = label;
  return node;
}

const signed = value => String(value).replace("-", "−");
const rows = () => [control, ...completed.map(id => guides.find(guide => guide.id === id))];
const latest = () => completed.at(-1);
function frame(chart, descriptionId, description) {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return null;
  chart.setAttribute("viewBox", "0 0 "+width+" "+height);
  chart.replaceChildren(svg("title",{id:descriptionId},description));
  return {left:38, right:width-13, top:15, bottom:height-27, height};
}

function yAxis(chart, bounds, scale, ticks) {
  const {left,right,top,bottom}=bounds;
  chart.append(svg("path",{d:"M"+left+" "+top+"V"+bottom+"H"+right,stroke:"#50575a",fill:"none"}));
  for (const v of ticks) {
    const gy=scale(v);
    chart.append(svg("line",{x1:left-4,x2:left,y1:gy,y2:gy,stroke:"#50575a"}),
      svg("text",{x:left-7,y:gy+4,"text-anchor":"end"}, signed(v)+"%"));
  }
}

function renderBars() {
  const experiments = rows();
  const bounds = frame(barChart,"efficiency-description","Simulated cutting and functional knockout. " +
    experiments.map(g=>g.id+": "+g.cutting+"% cutting, "+g.knockout+"% knockout.").join(" "));
  if (!bounds) return;
  const {left,right,top,bottom}=bounds;
  const y = value => bottom-value/100*(bottom-top);
  yAxis(barChart,bounds,y,[0,25,50,75,100]);
  const slot = (right-left)/experiments.length;
  const size = Math.min(20,slot*.29);
  for (const [index,guide] of experiments.entries()) {
    const center = left+slot*(index+.5);
    const group = svg("g",{opacity:guide.id===latest() || guide===control ? 1 : .77,"data-guide":guide.id});
    for (const [i,value] of [guide.cutting,guide.knockout].entries()) {
      const x = center+(i===0?-size-3:3);
      if (value) {
        group.append(svg("rect",{x,y:y(value),width:size,height:bottom-y(value),fill:i===0?guide.color:"#fff",stroke:guide.color,"stroke-width":1.25}));
      }
      const label = svg("text",{x:x+size/2,y:y(value)-4,"text-anchor":"middle"}, String(value));
      label.append(svg("title",{},guide.id+" · "+(i===0?"cutting: ":"functional knockout: ")+value+"%"));
      group.append(label);
    }
    group.append(svg("text",{x:center,y:bottom+15,"text-anchor":"middle"},guide.id));
    barChart.append(group);
  }
}

function renderLines() {
  const experiments = rows();
  const bounds = frame(lineChart,"chart-description","Simulated LDL change over illustrative follow-up months. "+
    experiments.map(g=>g.id+": "+signed(g.ldl.at(-1))+"% at month 12.").join(" "));
  if (!bounds) return;
  const {left,right,top,height}=bounds;
  const bottom=height-38;
  const x = month=>left+month/12*(right-left);
  const y = value=>top-value/60*(bottom-top);
  yAxis(lineChart,{...bounds,bottom},y,[0,-15,-30,-45,-60]);
  for (const m of [0,3,6,9,12]) {
    const gx=x(m);
    lineChart.append(svg("line",{x1:gx,x2:gx,y1:bottom,y2:bottom+4,stroke:"#50575a"}),
      svg("text",{x:gx,y:bottom+16,"text-anchor":"middle"}, String(m)));
  }
  lineChart.append(svg("text",{x:(left+right)/2,y:height-4,"text-anchor":"middle",class:"axis-title"},"Illustrative follow-up (months)"));
  for (const guide of experiments) {
    const emphasis = guide.id===latest();
    const series = svg("g",{class:"series",opacity:emphasis || guide===control ? 1 : .74,"data-guide":guide.id});
    series.append(svg("polyline",{points:months.map((m,i)=>x(m)+","+y(guide.ldl[i])).join(" "),
      fill:"none",stroke:guide.color,"stroke-width":emphasis ? 2.25 : 1.65,"stroke-dasharray":guide.dash||"none"}));
    if (guide!==control) months.forEach((m,i)=>{
      const dot=svg("circle",{cx:x(m),cy:y(guide.ldl[i]),r:emphasis ? 3 : 2.6,fill:guide.color,stroke:"#fff","stroke-width":.6});
      dot.append(svg("title",{},guide.id+" · month "+m+": "+signed(guide.ldl[i])+"% (simulated)"));
      series.append(dot);
    });
    lineChart.append(series);
  }
}

function renderResults() {
  renderBars();
  renderLines();
  const legend = byId("legend");
  legend.replaceChildren();
  for (const guide of rows()) {
    const item = document.createElement("span");
    item.className = "legend-entry";
    const line = svg("svg",{viewBox:"0 0 24 12","aria-hidden":"true"});
    line.append(svg("line",{x1:1,x2:23,y1:6,y2:6,stroke:guide.color,"stroke-width":guide.id===latest()?2:1.5,"stroke-dasharray":guide.dash||"none"}));
    item.append(line,document.createTextNode(guide.id));
    legend.append(item);
  }
  byId("prediction").hidden = completed.length !== 1;
  byId("discussion").hidden = completed.length < 2;
  const lecturerFeedback = byId("lecturer");
  if (lecturerFeedback) lecturerFeedback.hidden = !lecturerView || completed.length !== guides.length;
}

function renderDna(container = dna, sequences = exon) {
  container.replaceChildren();
  for (const sequence of sequences) {
    const region = document.createElement("div");
    region.className = "dna-region";
    sequence.forEach(base => {
      const cell=document.createElement("span");
      cell.className="base-pair";
      const top=document.createElement("span");
      const bottom=document.createElement("span");
      top.className="base top";
      bottom.className="base bottom";
      top.textContent=base;
      bottom.textContent=pair[base];
      cell.append(top,document.createElement("i"),bottom);
      region.append(cell);
    });
    container.append(region);
  }
}

function setControls() {
  byId("guides").querySelectorAll("button").forEach(button => button.disabled = running);
}

function later(delay, fn) {
  timers.push(setTimeout(fn, reducedMotion.matches ? Math.round(delay/8) : delay));
}

function renderCloseup(sequence, cutAt, repairAt) {
  const closeup = byId("closeup-dna");
  renderDna(closeup,[sequence.slice(0,cutAt),sequence.slice(cutAt)]);
  const halves = [...closeup.children];
  halves[0].classList.add("dna-half","left-half");
  halves[1].classList.add("dna-half","right-half");
  for (const half of halves) half.style.gridTemplateColumns = "repeat("+half.children.length+",minmax(0,1fr))";
  if (repairAt !== undefined) Array.from(closeup.querySelectorAll(".base-pair"))[repairAt]?.classList.add("repair-base");
}

function runGuide(guide,index,button) {
  if (running) return;
  running = true;
  setControls();
  renderDna();
  dna.children[index].classList.add("selected");
  const zoom = byId("closeup-dna");
  zoom.classList.remove("split","repaired");
  byId("target-view").classList.remove("repaired");
  renderCloseup(guide.target,10);
  for (const candidate of byId("guides").querySelectorAll("button")) candidate.setAttribute("aria-pressed",String(candidate===button));
  experiment.style.setProperty("--accent",guide.color);
  const closeup = byId("closeup");
  closeup.style.setProperty("--accent",guide.color);
  closeup.hidden=false;
  byId("closeup-title").textContent=guide.id+" · "+(guide.strand==="upper" ? "+" : "−")+" strand · 20-nt guide";
  byId("target-view").classList.toggle("lower",guide.strand==="lower");
  const fragment=byId("guide-fragment");
  const orientation=guide.strand==="upper" ? ["3′","5′"] : ["5′","3′"];
  fragment.replaceChildren();
  for (const [i,text] of [orientation[0],...guide.rna,orientation[1]].entries()) {
    const letter=document.createElement("span");
    letter.textContent=text;
    if (i===0 || i===21) letter.className="sequence-end";
    fragment.append(letter);
  }
  fragment.setAttribute("aria-label","20-nucleotide fictional guide RNA: "+guide.rna.join(" "));
  const written = guide.strand==="upper" ? [...guide.rna].reverse() : guide.rna;
  const blocks = Array.from({length:4}, (_,i)=>written.slice(i*5,i*5+5).join(""));
  byId("guide-readout").textContent="20 nt · 5′–"+blocks.join(" ")+"–3′";
  track.classList.remove("approach");
  track.classList.add("active");
  byId("run-status").textContent = guide.id + " · Target selected";
  later(160, () => {
    track.classList.add("approach");
    byId("run-status").textContent = "Cas9 approaching the symbolic target";
  });
  later(720, () => {
    zoom.classList.add("split");
    byId("run-status").textContent = "Symbolic cut · DNA fragments move apart";
  });
  later(1450, () => {
    track.classList.remove("active","approach");
    zoom.classList.remove("split");
    byId("run-status").textContent = "Rejoining the DNA fragments";
  });
  later(1750, () => {
    const repaired = [...guide.target];
    const inserted = guide.repair.kind === "insertion";
    repaired.splice(10, inserted ? 0 : 1, ...(inserted ? [guide.repair.base] : []));
    renderCloseup(repaired,10,inserted ? 10 : undefined);
    byId("target-view").classList.add("repaired");
    zoom.classList.add("repaired");
    byId("run-status").textContent = inserted ? "Illustrative repair · one base pair inserted" : "Illustrative repair · one base pair deleted";
  });
  later(2180, () => {
    timers.length=0;
    completed = [...completed.filter(id=>id!==guide.id),guide.id];
    persist();
    running = false;
    setControls();
    renderResults();
    byId("run-status").textContent = guide.id+" · "+(guide.repair.kind === "insertion" ? "+1 bp insertion" : "−1 bp deletion")+" · "+completed.length+" of "+guides.length+" tested";
    // Re-enable keyboard progression after the temporary lock used during the cut.
    if (document.activeElement===document.body) button.focus({preventScroll:true});
  });
}

renderDna();
for (const [index,guide] of guides.entries()) {
  const button=document.createElement("button");
  button.type="button";
  button.className="target";
  button.style.setProperty("--guide",guide.color);
  button.textContent=guide.id;
  button.setAttribute("aria-pressed","false");
  button.addEventListener("click",()=>runGuide(guide,index,button));
  button.style.gridColumn=String(index+1);
  byId("guides-"+guide.strand).append(button);
}

for (const option of byId("prediction").querySelectorAll("input")) {
  option.checked = option.value === prediction;
  option.addEventListener("change", () => {
    prediction = option.value;
    persist();
  });
}

function updateComparison() {
  checkComparison.disabled = !comparison.value.trim();
  comparisonFeedback.hidden = true;
  checkComparison.setAttribute("aria-expanded", "false");
}
comparison.addEventListener("input", () => {
  updateComparison();
  persist();
});
checkComparison.addEventListener("click", () => {
  comparisonFeedback.hidden = false;
  checkComparison.setAttribute("aria-expanded", "true");
  comparisonFeedback.focus();
});
updateComparison();

const lecturer=byId("lecturer");
const lecturerView = new URLSearchParams(location.search).get("view") === "lecturer" || location.hash === "#lecturer";
const reveal=byId("reveal");
if (lecturer) {
  if (lecturerView) for (const link of document.querySelectorAll(".lab-nav a:not([aria-current])")) link.href+="?view=lecturer";
}
reveal?.addEventListener("click",()=>{
  byId("feedback").hidden=false;
  reveal.setAttribute("aria-expanded","true");
});

const timer=createActivityClock({
  duration:180,
  onTick(seconds) {
    const phase=seconds>90?"Test guides":seconds>60?"Compare":seconds?"Discuss":"Time is up";
    if (byId("phase").textContent!==phase) byId("phase").textContent=phase;
    if (reveal && seconds<=60) reveal.disabled=false;
  }
});

function resetFeedback() {
  if (!reveal) return;
  reveal.disabled=true;
  reveal.setAttribute("aria-expanded","false");
  byId("feedback").hidden=true;
}

byId("start").addEventListener("click",()=>{
  resetFeedback();
  byId("clock").hidden=false;
  timer.start();
  byId("guides").querySelector("button").focus();
});

byId("reset").addEventListener("click",()=>{
  timers.forEach(clearTimeout);
  timers.length=0;
  running=false;
  completed=[];
  prediction = "";
  comparison.value = "";
  for (const option of byId("prediction").querySelectorAll("input")) option.checked = false;
  updateComparison();
  persist();
  renderDna();
  track.classList.remove("active","approach");
  resetFeedback();
  timer.reset();
  byId("clock").hidden=true;
  byId("run-status").textContent="No guide tested yet.";
  setControls();
  byId("closeup").hidden=true;
  for (const button of byId("guides").querySelectorAll("button")) button.setAttribute("aria-pressed","false");
  renderResults();
  byId("guides").querySelector("button").focus();
});

const resize=new ResizeObserver(()=>{renderBars();renderLines();});
resize.observe(barChart);
resize.observe(lineChart);
renderResults();
