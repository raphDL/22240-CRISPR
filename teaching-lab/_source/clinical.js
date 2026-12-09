"use strict";

const byId = id => document.getElementById(id);
const data = JSON.parse(byId("clinical-data").textContent);
const charts = ["#206653", "#724887"];
const chart = byId("chart");
const number = value => String(value).replace("-", "−");
const svg = (tag, attrs = {}, label) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (label) node.textContent = label;
  return node;
};

function pointDescription(group, [month, change, low, high]) {
  const interval = low === undefined ? "" : " Approximate mean ± SD range " + number(low) + "% to " + number(high) + "%.";
  return group.name + " · " + (month ? "≈" + month + " months" : "baseline") + ": " +
    (month ? "≈" : "") + number(change) + "% from baseline." + interval;
}

function drawChart() {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const left = width < 430 ? 47 : 67;
  const right = width - 18;
  const top = 29;
  const bottom = height - 53;
  const x = t => left + t / 18 * (right - left);
  const y = v => top - v / 80 * (bottom - top);
  chart.replaceChildren();
  chart.setAttribute("viewBox", "0 0 " + width + " " + height);
  for (const v of [0, -20, -40, -60, -80]) {
    const gy = y(v);
    chart.append(svg("line", {x1:left, x2:right, y1:gy, y2:gy, stroke:v===0 ? "#889d98" : "#dce6e2", "stroke-dasharray":v===0 ? "4 3" : "none"}),
      svg("text", {x:left-8, y:gy+4, "text-anchor":"end"}, number(v)+"%"));
  }
  for (const t of width < 430 ? [0, 3, 6, 9, 12, 18] : [0, 1, 2, 3, 6, 9, 12, 18]) {
    chart.append(svg("line", {x1:x(t),x2:x(t),y1:bottom,y2:bottom+5,stroke:"#5d7870"}),
      svg("text", {x:x(t),y:bottom+19,"text-anchor":"middle"}, String(t)));
  }
  chart.append(svg("path", {d:"M"+left+" "+top+"V"+bottom+"H"+right, fill:"none",stroke:"#5d7870"}));
  chart.append(svg("text", {x:left, y:17}, "LDL change from baseline (%)"),
    svg("text", {x:(left+right)/2, y:height-10,"text-anchor":"middle"}, "Months after treatment"));
  data.groups.forEach((group, index) => {
    const color = charts[index];
    for (const [month, change, low, high] of group.points) {
      if (low === undefined) continue;
      const gx = x(month);
      chart.append(svg("path", {d:"M"+gx+" "+y(low)+"V"+y(high)+"m-3 0h6M"+(gx-3)+" "+y(low)+"h6", stroke:color, "stroke-opacity":.66, fill:"none", "aria-hidden":"true"}));
    }
    chart.append(svg("polyline", {points:group.points.map(([t,v])=>x(t)+","+y(v)).join(" "),
      fill:"none",stroke:color,"stroke-width":2.5,"stroke-dasharray":index ? "7 4" : "none","aria-hidden":"true"}));
    for (const point of group.points) {
      const [month, change] = point;
      if (index && !month) continue;
      const description = pointDescription(group, point);
      const mark = svg("g", {class:"chart-point",transform:"translate("+x(month)+" "+y(change)+")",
        role:"button",tabindex:0,"aria-label":description});
      mark.append(svg("circle",{r:7,fill:"transparent",class:"point-ring"}));
      mark.append(index ? svg("rect",{x:-3.5,y:-3.5,width:7,height:7,rx:1,fill:color}) : svg("circle",{r:4,fill:color}));
      const show = () => {
        chart.querySelector(".active")?.classList.remove("active");
        mark.classList.add("active");
        byId("point-detail").textContent = description;
      };
      mark.addEventListener("pointerenter", show);
      mark.addEventListener("focus", show);
      mark.addEventListener("click", show);
      mark.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); show(); }
      });
      chart.append(mark);
    }
  });
}

function setupData() {
  for (const [index, group] of data.groups.entries()) {
    const item = document.createElement("div");
    const swatch = document.createElement("i");
    swatch.className = "legend-line" + (index ? " dashed" : "");
    swatch.style.setProperty("--series", charts[index]);
    const title = document.createElement("strong");
    title.textContent = group.name;
    const note = document.createElement("span");
    note.textContent = group.summary;
    item.append(swatch, title, note);
    byId("legend").append(item);
    const table = document.createElement("table");
    table.createCaption().textContent = group.name + " · approximate digitised values";
    const head = table.createTHead().insertRow();
    for (const label of ["Month", "LDL change", "Mean ± SD range"]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const [month, change, low, high] of group.points) {
      const row = body.insertRow();
      row.insertCell().textContent = String(month);
      row.insertCell().textContent = number(change) + "%";
      row.insertCell().textContent = low === undefined ? "—" : number(low) + "% to " + number(high) + "%";
    }
    byId("data-tables").append(table);
  }
  drawChart();
  new ResizeObserver(drawChart).observe(chart);
}

const tabs = [...document.querySelectorAll("[data-step]")];
const steps = tabs.map(button => byId(button.getAttribute("aria-controls")));
function showStep(index) {
  tabs.forEach((button, i) => {
    steps[i].hidden = i !== index;
    if (i === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  steps[index].querySelector("[tabindex]")?.focus({preventScroll:true});
  if (steps[index].getBoundingClientRect().top < 0 || steps[index].getBoundingClientRect().top > innerHeight - 120) {
    steps[index].scrollIntoView({block:"start"});
  }
}
tabs.forEach((button, index) => button.addEventListener("click", () => showStep(index)));
document.querySelectorAll("[data-next]").forEach(button => button.addEventListener("click", () => showStep(Number(button.dataset.next))));
const form = byId("responses");
const fields = [...form.querySelectorAll("textarea")];
try {
  const saved = JSON.parse(sessionStorage.getItem("heart1-investigation") ?? "{}");
  for (const field of fields) field.value = saved[field.id] ?? "";
  for (const option of form.elements.interpretation) option.checked = option.value === saved.interpretation;
} catch {}
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", () => {
  try {
    sessionStorage.setItem("heart1-investigation", JSON.stringify({
      ...Object.fromEntries(fields.map(field => [field.id, field.value])),
      interpretation: form.elements.interpretation.value
    }));
  } catch {}
});

const lecturer = byId("lecturer");
if (lecturer) lecturer.hidden = new URLSearchParams(location.search).get("view") !== "lecturer" && location.hash !== "#lecturer";
const reveal = byId("reveal");
const start = byId("start");
const pause = byId("pause");
let remaining = 240000;
let deadline = 0;
let timer;
function tick() {
  if (deadline) remaining = Math.max(0, deadline - Date.now());
  const seconds = Math.ceil(remaining / 1000);
  byId("time").textContent = Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2, "0");
  const phase = seconds > 180 ? "Observe the clinical data." : seconds > 60 ? "Discuss and evaluate the evidence." :
    seconds ? "Share your conclusions and discuss feedback." : "Time is up.";
  if (byId("phase").textContent !== phase) byId("phase").textContent = phase;
  if (reveal && seconds <= 60 && reveal.disabled) {
    reveal.disabled = false;
    byId("reveal-hint").hidden = true;
  }
  if (!seconds) {
    clearInterval(timer);
    deadline = 0;
    pause.disabled = true;
    start.hidden = false;
    start.textContent = "Restart activity";
  }
}
function resume() {
  deadline = Date.now() + remaining;
  timer = setInterval(tick, 150);
  pause.textContent = "Pause";
  tick();
}
start.addEventListener("click", () => {
  remaining = 240000;
  start.hidden = true;
  byId("clock").hidden = false;
  pause.disabled = false;
  if (reveal) {
    reveal.disabled = true;
    reveal.hidden = false;
    reveal.setAttribute("aria-expanded", "false");
    byId("reveal-hint").hidden = false;
    byId("interpretation").hidden = true;
    byId("safety-detail").hidden = true;
    byId("safety").setAttribute("aria-expanded", "false");
  }
  resume();
  showStep(0);
});
pause.addEventListener("click", () => {
  if (!deadline) return resume();
  tick();
  clearInterval(timer);
  deadline = 0;
  if (remaining) pause.textContent = "Resume";
});
reveal?.addEventListener("click", () => {
  byId("interpretation").hidden = false;
  reveal.setAttribute("aria-expanded", "true");
  byId("interpretation").scrollIntoView({block:"nearest"});
});
byId("safety")?.addEventListener("click", event => {
  const detail = byId("safety-detail");
  detail.hidden = !detail.hidden;
  event.currentTarget.setAttribute("aria-expanded", String(!detail.hidden));
  if (!detail.hidden) detail.scrollIntoView({block:"nearest"});
});

const atlasLink = document.querySelector('.lab-nav a');
if (lecturer && !lecturer.hidden) atlasLink.href = "index.html?view=lecturer";
setupData();
