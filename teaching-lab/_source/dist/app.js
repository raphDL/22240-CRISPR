"use strict";

const byId = id => document.getElementById(id);
const panel = byId("detail");
const content = byId("detail-content");
const activity = byId("activity");
const startButton = document.querySelector("[data-start]");
const stageButtons = [...document.querySelectorAll("[data-stage]")];
const colors = {
  "Heart & metabolism": "#205e49",
  "Brain health": "#6e4a86",
  "Infection & immunity": "#185f82"
};
const questions = [
  "What does this genetic variant protect against?",
  "Why does it confer protection?",
  "How could we reproduce this protective effect in other people?"
];
const prompts = [
  "Choose one discovery. Spend 3 minutes exploring and writing, then 2 minutes discussing.",
  "Use the diagram and trade-off to explain the protection in your own words.",
  "Write one hypothesis and one way to test it. Bring both to the discussion."
];
const records = JSON.parse(byId("variant-data").textContent);
const drafts = {};
try { Object.assign(drafts, JSON.parse(sessionStorage.getItem("variant-hypotheses") ?? "{}")); } catch {}
let filter = "All topics";
let drawMarkers = () => {};
let selected = null;
let returnFocus = null;
let revealed = false;
let stage = 0;
let remaining = 300000;
let deadline = 0;
let ticker;

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function storyButton(record, showCondition = false) {
  const button = element("button", "", "story-link");
  button.type = "button";
  button.dataset.gene = record.gene;
  button.style.setProperty("--pin", colors[record.group]);
  button.setAttribute("aria-expanded", String(selected === record));
  button.append(element("strong", teaching[record.gene].title),
    element("span", showCondition ? mapLabels[record.gene] : record.gene));
  button.addEventListener("click", () => openRecord(record, button));
  return button;
}

function beginPanel(category, title, trigger) {
  if (trigger && !panel.contains(trigger)) returnFocus = trigger;
  byId("detail-category").textContent = category;
  const heading = element("h2", title);
  heading.id = "detail-title";
  heading.tabIndex = -1;
  content.replaceChildren(heading);
  panel.hidden = false;
  byId("workspace").classList.add("has-detail");
  document.body.classList.add("has-detail");
  content.scrollTop = 0;
  if (matchMedia("(max-width: 800px)").matches) {
    const top = byId("workspace").getBoundingClientRect().top;
    const sticky = !activity.hidden && getComputedStyle(activity).position === "sticky";
    const availableTop = sticky ? activity.offsetHeight + 8 : 10;
    if (top > availableTop || top < 0) window.scrollBy(0, top - availableTop);
  } else if (trigger?.closest("#browse")) {
    byId("workspace").scrollIntoView({block: "start"});
  }
  heading.focus({preventScroll: true});
}

function closePanel(restore = true) {
  panel.hidden = true;
  byId("workspace").classList.remove("has-detail");
  document.body.classList.remove("has-detail");
  selected = null;
  for (const button of byId("variants").querySelectorAll(".story-link")) button.setAttribute("aria-expanded", "false");
  drawMarkers();
  if (restore) {
    if (returnFocus?.isConnected) returnFocus.focus({preventScroll: true});
    else (document.querySelector("#world .marker") ?? byId("filters")).focus({preventScroll: true});
  }
  returnFocus = null;
  if (!activity.hidden) updateStage();
}

function disclosure(label, ...children) {
  const details = element("details", "", "disclosure");
  details.append(element("summary", label), ...children);
  return details;
}

function illustration(record) {
  const [usual, variant, note] = figures[record.gene];
  const figure = element("figure", "", "mechanism-diagram");
  const comparison = element("div", "", "bio-comparison");
  for (const [index, [title, description, drawing]] of [usual, variant].entries()) {
    const frame = element("div", "", index === 0 ? "bio-frame" : "bio-frame variant");
    frame.append(element("strong", title));
    frame.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 174 116" aria-hidden="true">' + drawing + '</svg>');
    frame.append(element("p", description));
    comparison.append(frame);
  }
  figure.append(comparison, element("figcaption", note));
  return figure;
}

function storySection(name, ...children) {
  const section = element("section", "", "story-step");
  section.append(element("h3", name, "guiding-question"), ...children);
  return section;
}

function hypothesis(record) {
  const block = element("section", "", "hypothesis");
  const label = element("label", "Your group’s hypothesis");
  label.htmlFor = "hypothesis-text";
  const input = element("textarea");
  input.id = "hypothesis-text";
  input.rows = 3;
  input.placeholder = "If we change …, then … because … . We would test this by …";
  input.value = drafts[record.gene] ?? "";
  const status = element("p", input.value ? "Draft on this device" : "Name a possible trade-off.");
  input.setAttribute("aria-describedby", "draft-status");
  status.id = "draft-status";
  input.addEventListener("input", () => {
    drafts[record.gene] = input.value;
    status.textContent = input.value ? "Draft on this device" : "Name a possible trade-off.";
    try { sessionStorage.setItem("variant-hypotheses", JSON.stringify(drafts)); } catch {}
  });
  block.append(label, input, status);
  return block;
}

function openRecord(record, trigger) {
  selected = record;
  const condition = mapLabels[record.gene];
  const copy = teaching[record.gene];
  const lecture = record.gene === "PCSK9";
  beginPanel(lecture ? "Lecture transition · " + condition : condition, copy.title, trigger);

  const population = element("p", "", "population");
  population.append(element("strong", "Population studied"), document.createTextNode(" · " + record.region));
  const effect = element("div", "", "evidence");
  effect.append(element("span", "What the study found", "eyebrow"), element("strong", plainEffects[record.gene] ?? record.effect));
  if (copy.effectContext) effect.append(element("span", copy.effectContext, "effect-context"));
  const identity = element("p", "", "identity");
  identity.append(element("strong", record.gene), document.createTextNode(" · " + record.variant));
  const tradeoff = element("p", "", "tradeoff");
  tradeoff.append(element("strong", "Trade-off or uncertainty"), document.createTextNode(" · " + copy.caveat));

  const refs = element("ul");
  for (const [label, url] of record.refs) {
    const item = element("li");
    const link = element("a", label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    refs.append(item);
  }
  const context = [element("p", record.effect), element("p", record.evidence), element("p", record.mechanism), element("p", record.tradeoff), element("p", record.question)];
  if (record.mapNote) context.push(element("p", record.mapNote));

  content.append(
    storySection(questions[0], effect, element("p", copy.condition, "condition-intro"), population, identity),
    storySection(questions[1], element("p", copy.biology), illustration(record), tradeoff),
    storySection(questions[2], lecture
      ? element("p", "In the CRISPR lecture, we’ll ask what a change made in adulthood might reproduce and how we could test it.")
      : hypothesis(record)),
    disclosure("Full evidence and limitations", ...context),
    disclosure("Original research", refs)
  );
  for (const button of byId("variants").querySelectorAll(".story-link")) {
    button.setAttribute("aria-expanded", String(button.dataset.gene === record.gene));
  }
  if (!activity.hidden) updateStage();
  drawMarkers();
}

function showCluster(cluster, trigger) {
  selected = null;
  beginPanel("Population regions", discoveryLabel(cluster), trigger);
  const list = element("div", "", "story-list");
  list.replaceChildren(...clusterRecords(cluster).map(record => storyButton(record, true)));
  content.append(list);
  if (!activity.hidden) updateStage();
  drawMarkers();
}

function visibleRecords() {
  return records.filter(record => (revealed || record.gene !== "PCSK9") && (filter === "All topics" || filter === record.group));
}

function renderList() {
  const visible = visibleRecords();
  byId("variants").replaceChildren(...visible.map(record => storyButton(record)));
  byId("count").textContent = visible.length + (visible.length === 1 ? " story" : " stories");
  drawMarkers();
}

function setupFilters() {
  const menu = byId("filters");
  for (const topic of ["All topics", ...Object.keys(colors)]) menu.append(new Option(topic, topic));
  const legend = byId("legend");
  for (const [topic, color] of Object.entries(colors)) {
    const item = element("span", "");
    const icon = d3.create("svg:svg").attr("viewBox", "-10 -10 20 20").attr("aria-hidden", "true");
    icon.append("circle").attr("r", 7.5).attr("fill", color).attr("stroke", "#fff").attr("stroke-width", 1.5);
    item.append(icon.node(), document.createTextNode(topic));
    legend.append(item);
  }
  menu.addEventListener("change", () => {
    filter = menu.value;
    renderList();
  });
}

function updateStage() {
  for (const [index, button] of stageButtons.entries()) {
    if (index === stage) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  }
  byId("stage-prompt").textContent = prompts[stage] + (stage > 0 && !selected ? " Choose a story to begin." : "");
  document.body.dataset.stage = String(stage);
}

function tick() {
  if (deadline) remaining = Math.max(0, deadline - Date.now());
  const seconds = Math.ceil(remaining / 1000);
  byId("timer").textContent = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  if (remaining === 0 && deadline) {
    deadline = 0;
    clearInterval(ticker);
    byId("pause").disabled = true;
    byId("timer-status").textContent = "Five minutes are up.";
    byId("timer").classList.add("expired");
  }
}

function resumeTimer() {
  deadline = Date.now() + remaining;
  ticker = setInterval(tick, 200);
  byId("pause").textContent = "Pause";
  tick();
}

function endActivity(restore = true) {
  clearInterval(ticker);
  deadline = 0;
  activity.hidden = true;
  startButton.hidden = false;
  delete document.body.dataset.stage;
  if (restore) startButton.focus();
}

startButton.addEventListener("click", () => {
  revealed = false;
  stage = 0;
  remaining = 300000;
  activity.hidden = false;
  startButton.hidden = true;
  byId("timer").classList.remove("expired");
  byId("timer-status").textContent = "";
  byId("pause").disabled = false;
  if (selected?.gene === "PCSK9") closePanel(false);
  renderList();
  updateStage();
  resumeTimer();
  stageButtons[0].focus();
});
for (const [index, button] of stageButtons.entries()) {
  button.addEventListener("click", () => {
    stage = index;
    updateStage();
    if (panel.hidden || !selected) return;
    const sections = content.querySelectorAll(".story-step");
    const section = sections[stage];
    if (!section) return;
    content.scrollTop += section.getBoundingClientRect().top - content.getBoundingClientRect().top - 8;
    if (stage === 2 && !matchMedia("(pointer: coarse)").matches) {
      byId("hypothesis-text")?.focus({preventScroll: true});
    }
  });
}
byId("pause").addEventListener("click", () => {
  if (!deadline) return resumeTimer();
  tick();
  clearInterval(ticker);
  deadline = 0;
  byId("pause").textContent = "Resume";
});
byId("end").addEventListener("click", () => endActivity());
byId("close").addEventListener("click", () => closePanel());
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !panel.hidden && !event.defaultPrevented) closePanel();
});
byId("projector")?.addEventListener("click", event => {
  const enabled = document.body.classList.toggle("projector");
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
  event.currentTarget.textContent = enabled ? "Standard view" : "Projector view";
  byId("lecturer").open = false;
  drawMarkers();
});
byId("reveal")?.addEventListener("click", () => {
  revealed = true;
  byId("lecturer").open = false;
  endActivity(false);
  filter = "All topics";
  byId("filters").value = filter;
  renderList();
  openRecord(records.find(record => record.gene === "PCSK9"), byId("lecturer").querySelector("summary"));
});
function clusterRecords(cluster) {
  return [...new Set(cluster.members.map(item => item.record))];
}

function discoveryLabel(cluster) {
  const count = clusterRecords(cluster).length;
  return count + " genetic " + (count === 1 ? "discovery" : "discoveries");
}

function clusterPoints(points, distance) {
  const clusters = [];
  for (const item of points) {
    const nearby = clusters.find(cluster => cluster.members.some(member => Math.hypot(member.x - item.x, member.y - item.y) < distance));
    if (nearby) {
      nearby.members.push(item);
      const n = nearby.members.length;
      nearby.x += (item.x - nearby.x) / n;
      nearby.y += (item.y - nearby.y) / n;
    } else {
      clusters.push({x: item.x, y: item.y, members: [item]});
    }
  }
  return clusters;
}

function setupMap(world) {
  const svg = d3.select("#world");
  const preview = svg.select("#map-preview");
  const land = svg.append("g").attr("aria-hidden", "true");
  const pins = svg.append("g");
  const countries = topojson.feature(world, world.objects.countries);
  const projection = d3.geoNaturalEarth1();
  const path = d3.geoPath(projection);
  const grid = land.append("path").datum(d3.geoGraticule10()).attr("class", "graticule");
  const shapes = land.selectAll(".land").data(countries.features).join("path").attr("class", "land");
  let transform = d3.zoomIdentity;
  let width, height;

  drawMarkers = () => {
    const points = visibleRecords().flatMap(record => record.locations.map(location => {
      const [x, y] = transform.apply(projection(location.point));
      return {record, location, x, y};
    }));
    const inView = points.filter(({x, y}) => x > 12 && x < width - 12 && y > 12 && y < height - 12);
    const distance = width < 600 ? 42 : 33;
    const markers = pins.selectAll(".marker").data(clusterPoints(inView, distance), d => d.members.map(({record, location}) => record.gene + location.point.join(",")).join("|"));
    markers.exit().remove();
    const entered = markers.enter().append("g").attr("class", "marker").attr("role", "button").attr("tabindex", 0);
    entered.append("circle").attr("class", "hit");
    entered.append("circle").attr("class", "marker-ring");
    entered.append("circle").attr("class", "marker-dot");
    entered.append("text").attr("class", "cluster-number");
    entered.append("text").attr("class", "marker-label");
    entered.append("title");
    const merged = entered.merge(markers);
    const activate = (cluster, trigger) => {
      if (clusterRecords(cluster).length === 1) openRecord(cluster.members[0].record, trigger);
      else showCluster(cluster, trigger);
    };
    const label = d => clusterRecords(d).length > 1 ? "" : mapLabels[d.members[0].record.gene];
    const populationLabel = d => {
      const populations = d.members.map(({record, location}) => mapLabels[record.gene] + " · " + location.population).join("; ");
      return clusterRecords(d).length > 1 ? discoveryLabel(d) + ". " + populations : populations;
    };
    merged.attr("transform", d => "translate(" + d.x + "," + d.y + ")")
      .style("--pin", d => clusterRecords(d).length === 1 ? colors[d.members[0].record.group] : "#405661")
      .attr("aria-label", populationLabel)
      .attr("aria-expanded", d => String(d.members.some(item => item.record === selected)))
      .classed("selected", d => d.members.some(item => item.record === selected))
      .on("click", (event, d) => activate(d, event.currentTarget))
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate(d, event.currentTarget);
        }
      });
    merged.select(".marker-dot").attr("r", d => clusterRecords(d).length === 1 ? 9 : 13);
    merged.select(".marker-ring").attr("r", d => clusterRecords(d).length === 1 ? 14 : 17);
    merged.select("title").text(populationLabel);
    merged.select(".cluster-number")
      .attr("text-anchor", "middle").attr("y", 4)
      .text(d => clusterRecords(d).length > 1 ? clusterRecords(d).length : "");
    merged.select(".marker-label").text(label);
    const nodes = merged.nodes().sort((a, b) => Number(b.classList.contains("selected")) - Number(a.classList.contains("selected")));
    const boxes = nodes.map(({__data__: d}) => ({left: d.x - 15, right: d.x + 15, top: d.y - 15, bottom: d.y + 15}));
    const controls = byId("plus").parentElement.getBoundingClientRect();
    const mapBounds = svg.node().getBoundingClientRect();
    boxes.push({left: controls.left - mapBounds.left, right: controls.right - mapBounds.left,
      top: controls.top - mapBounds.top, bottom: controls.bottom - mapBounds.top});
    for (const node of nodes) {
      const datum = node.__data__;
      if (!label(datum)) continue;
      const text = node.querySelector(".marker-label");
      const preferred = datum.x > width - 18 - label(datum).length * 8 ? -1 : 1;
      const candidates = [[preferred, 5], [-preferred, 5], [preferred, 25], [-preferred, 25], [preferred, -15], [-preferred, -15]];
      let placed = false;
      for (const [side, baseline] of candidates) {
        text.setAttribute("x", String(side * 18));
        text.setAttribute("y", String(baseline));
        text.setAttribute("text-anchor", side > 0 ? "start" : "end");
        const bounds = text.getBBox();
        const box = {left: datum.x + bounds.x, right: datum.x + bounds.x + bounds.width,
          top: datum.y + bounds.y, bottom: datum.y + bounds.y + bounds.height};
        if (box.left < 4 || box.right > width - 4 || box.top < 4 || box.bottom > height - 4) continue;
        const overlaps = boxes.some(other => box.left < other.right + 3 && box.right + 3 > other.left &&
          box.top < other.bottom + 3 && box.bottom + 3 > other.top);
        if (overlaps) continue;
        boxes.push(box);
        placed = true;
        break;
      }
      text.setAttribute("visibility", placed ? "visible" : "hidden");
    }
  };

  const zoom = d3.zoom().scaleExtent([1, 8])
    .filter(event => {
      if (event.type === "touchstart" && transform.k === 1 && event.touches.length < 2) return false;
      if (event.type === "wheel") return event.ctrlKey;
      return !event.target.closest(".marker") && !event.button;
    })
    .on("zoom", event => {
      transform = event.transform;
      svg.classed("is-zoomed", transform.k > 1);
      land.attr("transform", transform);
      drawMarkers();
    });
  svg.call(zoom);
  const resize = () => {
    const bounds = svg.node().getBoundingClientRect();
    const center = width && height ? projection.invert(transform.invert([width / 2, height / 2])) : null;
    width = bounds.width;
    height = bounds.height;
    projection.fitExtent([[12, 12], [width - 12, height - 18]], {type: "Sphere"});
    grid.attr("d", path);
    shapes.attr("d", path);
    zoom.translateExtent([[0, 0], [width, height]]);
    const scale = transform.k;
    const point = center && projection(center);
    const next = point && scale > 1
      ? d3.zoomIdentity.translate(width / 2 - point[0] * scale, height / 2 - point[1] * scale).scale(scale)
      : d3.zoomIdentity;
    svg.call(zoom.transform, zoom.constrain()(next, [[0, 0], [width, height]], zoom.translateExtent()));
  };
  resize();
  svg.attr("viewBox", null);
  preview.remove();
  new ResizeObserver(resize).observe(svg.node());

  byId("plus").addEventListener("click", () => svg.call(zoom.scaleBy, 1.6));
  byId("minus").addEventListener("click", () => svg.call(zoom.scaleBy, 1 / 1.6));
  byId("reset").addEventListener("click", () => svg.call(zoom.transform, d3.zoomIdentity));
  byId("map-status").hidden = true;
}


const lecturerView = new URLSearchParams(location.search).get("view") === "lecturer" || location.hash === "#lecturer";
if (byId("lecturer")) byId("lecturer").hidden = !lecturerView;
setupFilters();
renderList();
try {
  setupMap(JSON.parse(byId("world-data").textContent));
} catch (error) {
  byId("map-status").textContent = "Use the story index to open a story.";
  console.error(error);
}

if (lecturerView && byId("lecturer")) for (const link of document.querySelectorAll(".lab-nav a:not([aria-current])")) link.href += "?view=lecturer";
