const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const d3 = require("./dist/d3.min.js");
const topojson = require("./dist/topojson.min.js");

const root = __dirname;
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const worldJson = read("dist/world.json");
const studentOutput = process.argv[2] === "--student" ? process.argv[3] : null;
const sourceVariants = JSON.parse(read("dist/variants.json"));
const variants = studentOutput ? sourceVariants.filter(record => record.gene !== "PCSK9") : sourceVariants;
const variantsJson = JSON.stringify(variants);
const world = JSON.parse(worldJson);
const projection = d3.geoNaturalEarth1().fitExtent([[6, 8], [1094, 548]], {type: "Sphere"});
const geoPath = d3.geoPath(projection);
const countries = topojson.feature(world, world.objects.countries);
const land = countries.features.map(country => '<path class="land" d="' + geoPath(country) + '"/>');
const markers = variants.flatMap(variant => variant.locations).map(location => {
  const [x, y] = projection(location.point);
  return '<circle class="preview-pin" cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="6"/>';
});
const preview = '<g id="map-preview"><path class="graticule" d="' + geoPath(d3.geoGraticule10()) + '"/>' + land.join("") + markers.join("") + '</g>';
const data = (id, json) => '<script type="application/json" id="' + id + '">' + json.replaceAll("<", "\\u003c") + '</script>';
const editorialSource = read("dist/editorial.js");
const studentEditorial = () => {
  const sources = vm.runInNewContext(editorialSource + "\n" + read("dist/figures.js") + "\n({mapLabels, teaching, figures, plainEffects})");
  return Object.entries(sources).map(([name, values]) => {
    delete values.PCSK9;
    return "const " + name + " = " + JSON.stringify(values) + ";";
  }).join("\n");
};
const scripts = ["dist/d3.min.js", "dist/topojson.min.js", "dist/editorial.js", ...(studentOutput ? [] : ["dist/figures.js"]), "dist/app.js"]
  .map(file => file === "dist/editorial.js" && studentOutput ? studentEditorial() : read(file))
  .map(code => "<script>\n" + code.replace(/<\/script/gi, "<\\/script") + "\n</script>");
const template = read("index.template.html");
const html = (studentOutput ? template.replace(/<!-- LECTURER START -->[\s\S]*?<!-- LECTURER END -->/, "") : template)
  .replace("<!-- STYLES -->", () => "<style>\n" + read("dist/style.css") + read("mysteries.css") + "</style>")
  .replace("<!-- MAP -->", () => preview)
  .replace("<!-- APPLICATION -->", () => [data("variant-data", variantsJson), data("world-data", worldJson), data("mystery-data", read("mysteries.json")), ...scripts].join("\n"));
const out = studentOutput ? path.resolve(studentOutput) : path.join(root, "dist/index.html");
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, html);

for (const module of ["clinical", "lab"]) {
  const tag = module.toUpperCase();
  const source = read(module + ".template.html");
  const lecturerMarkup = new RegExp("<!-- " + tag + " LECTURER START -->[\\s\\S]*?<!-- " + tag + " LECTURER END -->");
  const page = (studentOutput ? source.replace(lecturerMarkup, "") : source)
    .replace("<!-- " + tag + " STYLES -->", () => "<style>\n" + read("dist/style.css") + read(module + ".css") + "</style>")
    .replace("<!-- " + tag + " APPLICATION -->", () =>
      data(module + "-data", read(module + "-data.json")) + "\n<script>\n" +
      (read("activity-clock.js") + "\n" + read(module + ".js")).replace(/<\/script/gi, "<\\/script") + "\n</script>");
  fs.writeFileSync(path.join(path.dirname(out), module + ".html"), page);
}

const kuru = read("kuru.template.html")
  .replace("<!-- KURU STYLES -->", () => "<style>\n" + read("kuru.css") + "</style>")
  .replace("<!-- KURU APPLICATION -->", () => data("kuru-data", read("kuru-data.json")) + "\n<script>\n" + read("kuru.js") + "\n</script>");
const kuruDir = path.dirname(out);
fs.writeFileSync(path.join(kuruDir, "kuru.html"), kuru);
for (const asset of ["kuru-highlands.jpg", "kuru-ambience.wav"]) {
  const target = path.join(kuruDir, asset);
  fs.copyFileSync(path.join(root, "assets", asset), target);
}
