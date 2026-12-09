"use strict";

const artAt = (markup, x, y, scale = 1, angle = 0) =>
  '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+markup+'</g>';

const proteinFold = '<path d="M-25 5c-10-12-5-28 9-30 9-2 14 9 22 6 8-3 15-7 24-1 10 7 11 22 4 30-7 9-18 6-24 13-7 7-22 8-27-4-2-5-4-10-8-14Z" fill="url(#fold)" stroke="#654b80" stroke-width="1.5"/><path d="M-20 1c8-16 17 10 28-2s18-7 21 1M-10 15c7-8 13 3 21-4" fill="none" stroke="#e9ddf5" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
const receptorShape = '<path d="M-12-9c-9-5-13-13-7-21 5-7 12-6 19 1 5-9 14-8 20-2 6 8 0 17-8 22l-5 9v20q-7 5-14 0V0Z" fill="url(#receptor)" stroke="#286956" stroke-width="1.5"/><path d="M-15-23q4-6 10-1m13 14 1 14" stroke="#c1e1ce" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
const lipidParticle = '<circle r="13" fill="url(#ldl)" stroke="#9b6536" stroke-width="1.5"/><circle r="8" fill="#f3cd7d" stroke="#bf8b50" stroke-width=".8"/><path d="M-4-2h1m6 0h1m-4 5h1m-5 1h1" fill="none" stroke="#a77844" stroke-width="2" stroke-linecap="round"/>';
const redCell = '<path d="M-31 1c-1-12 15-21 32-19 18 2 32 9 30 20-2 12-16 18-33 16C-17 17-30 12-31 1Z" fill="url(#rbc)" stroke="#ae6668" stroke-width="1.3"/><ellipse cx="1" cy="-2" rx="14" ry="6" fill="#b97070" opacity=".62"/><path d="M-20-4q12-11 30-7" fill="none" stroke="#f8c5bd" stroke-width="2.5" stroke-linecap="round"/>';
const mitochondrion = '<path d="M-25-3c5-14 19-17 37-10 14 5 19 13 12 23-7 9-20 8-32 4-13-3-21-9-17-17Z" fill="#e1ae76" stroke="#ac8058" stroke-width="1.4"/><path d="M-15-2c1-8 8-6 8 0s7 12 8 1 7-9 8-3 7 10 10 5" fill="none" stroke="#f6dbc0" stroke-width="2.6" stroke-linecap="round"/>';
const vesicle = '<circle r="9" fill="#cfe5cc" stroke="#7ea696" stroke-width="1.2"/><circle cx="-2" cy="-2" r="3" fill="#e8f4e2"/>';
const ldlCoordinates = [[47,267],[142,249],[158,282],[214,260],[265,282],[312,243],[368,267],[423,247],[486,277],[530,254]];

function renderMolecularArt() {
  const bases = Array.from({length:34}, (_, i) => {
    const x = 25+i*16.65;
    const wave = Math.sin(i*.22)*6;
    const top = 171+wave;
    const bottom = 205-wave;
    const colors = [["#debf77","#8cbcad"],["#8fb7ca","#b7a3d3"]];
    const [upper,lower] = colors[i%2];
    return '<path d="M'+x+' '+(top+3)+'V'+(bottom-3)+'" stroke="#73948e" stroke-width="1.3" stroke-dasharray="2 2"/>'+
      '<rect x="'+(x-3.5)+'" y="'+(top+2)+'" width="7" height="9" rx="2.4" fill="'+upper+'"/>'+
      '<rect x="'+(x-3.5)+'" y="'+(bottom-11)+'" width="7" height="9" rx="2.4" fill="'+lower+'"/>';
  }).join("");
  const strand = (base, sign) => Array.from({length:34}, (_,i)=> (i?"L":"M")+(25+i*16.65)+" "+(base+Math.sin(i*.22)*sign*6)).join("");
  document.getElementById("molecular-art").innerHTML =
    '<svg viewBox="0 0 600 345" preserveAspectRatio="none" role="img" aria-labelledby="molecule-label"><title id="molecule-label">Fictional double-stranded DNA with paired bases and an RNA-guided editor above it</title><defs>'+
    '<linearGradient id="scope" x2="1" y2="1"><stop stop-color="#173a45"/><stop offset="1" stop-color="#10272d"/></linearGradient>'+
    '<radialGradient id="protein-light" cx=".28" cy=".2"><stop stop-color="#c5aee4"/><stop offset=".67" stop-color="#9b81c0"/><stop offset="1" stop-color="#6f5b98"/></radialGradient>'+
    '<pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#6b9292" stroke-opacity=".055"/></pattern>'+
    '<filter id="scope-shadow" x="-.25" y="-.25" width="1.5" height="1.6"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#07191f" flood-opacity=".56"/></filter></defs>'+
    '<rect width="600" height="345" fill="url(#scope)"/><rect width="600" height="345" fill="url(#grid)"/>'+
    '<path d="M16 33V14h22m524 0h22v19M16 312v19h22m524 0h22v-19" fill="none" stroke="#8dafad" stroke-opacity=".6"/>'+
    '<text x="570" y="43" fill="#b6d2c9" font-size="12" text-anchor="end">Double-stranded DNA</text>'+
    '<g id="editor-carriage" transform="translate(300 95)"><g id="editor-protein" filter="url(#scope-shadow)">'+
    '<path d="M-69 7c-11-18 0-43 21-48 12-1 18 10 29 3 15-15 38-15 52 3 13-1 37 2 43 23 5 19-8 40-28 43-16 8-31-9-44-2-13 12-35 15-45 0-18 4-33-4-28-22Z" fill="url(#protein-light)" stroke="#d7c3ed" stroke-opacity=".75"/>'+
    '<path d="M-59 8c0-22 25-2 31-20s32-13 38 1 30-7 42 2m-99 31c9 3 15-8 24-8s17 14 32 7 20-14 36-9" fill="none" stroke="#ddcbed" stroke-opacity=".58" stroke-width="5" stroke-linecap="round"/>'+
    '<path d="M-60-8q18 5 33-5c13-12 25 6 34 8s17-2 22-10c6-11 15-12 21-6 6 7-2 16-8 14l-11-3m-2 2Q49 8 86 5" fill="none" stroke="#78e0bc" stroke-width="4" stroke-linecap="round"/>'+
    '</g></g>'+
    '<path d="M33 95h13" stroke="#bdabe3" stroke-width="4" stroke-linecap="round"/><path d="M481 115h13" stroke="#78e0bc" stroke-width="4" stroke-linecap="round"/>'+
    '<text x="52" y="100" fill="#edf6ee" font-size="14">Base editor</text><text x="500" y="120" fill="#99e2ca" font-size="14">Guide RNA</text>'+
    '<rect id="target-band" x="127" y="156" width="50" height="67" rx="8" fill="#f1ca74" fill-opacity=".12" stroke="#e6c782" stroke-dasharray="4 4" visibility="hidden"/>'+
    bases+'<path d="'+strand(171,1)+strand(205,-1)+'" fill="none" stroke="#98c9bc" stroke-width="3"/>'+
    '<g id="edit-mark" visibility="hidden"><rect x="-21" y="158" width="42" height="28" rx="8" fill="#f1d78f"/><text x="0" y="177" fill="#263e3c" font-size="13" font-weight="800" text-anchor="middle">A → G</text></g>'+
    [152,254,356,458].map(x=>'<path d="M'+x+' 210v20" stroke="#a5c1b9" stroke-dasharray="3 3"/>').join("")+
    '</svg>';
}

function renderCellArt() {
  const lipids = Array.from({length:40},(_,i) => {
    const x = 29+i*14;
    const y = 201+8*Math.sin(i/7);
    return '<circle cx="'+x+'" cy="'+y+'" r="2.2" fill="#f3f5d9" opacity=".83"/><circle cx="'+x+'" cy="'+(y+6)+'" r="2.1" fill="#e6ecd5" opacity=".85"/>';
  }).join("");
  const pcsk9 = [[95,185],[210,190],[336,182],[469,181]];
  const receptors = [66,115,171,226,283,342,402];
  document.getElementById("cell-art").innerHTML =
    '<svg viewBox="0 0 600 302" preserveAspectRatio="none" role="img" aria-labelledby="cell-label"><title id="cell-label">Schematic liver cell surface adjacent to a blood vessel, with PCSK9 proteins, LDL receptors and lipid particles</title><defs>'+
    '<linearGradient id="cell-bg" x2="0" y2="1"><stop stop-color="#edf4e5"/><stop offset="1" stop-color="#d0e7dc"/></linearGradient>'+
    '<radialGradient id="nucleus"><stop stop-color="#d4c7e4"/><stop offset="1" stop-color="#ab9bc9"/></radialGradient>'+
    '<linearGradient id="fold" x2="1" y2="1"><stop stop-color="#bda6d9"/><stop offset="1" stop-color="#8568a6"/></linearGradient>'+
    '<linearGradient id="receptor" x2="1" y2="1"><stop stop-color="#93c5a8"/><stop offset="1" stop-color="#4c927b"/></linearGradient>'+
    '<radialGradient id="ldl" cx=".35" cy=".3"><stop stop-color="#ffe3a2"/><stop offset="1" stop-color="#dba85c"/></radialGradient>'+
    '<radialGradient id="rbc"><stop stop-color="#df9592"/><stop offset="1" stop-color="#ce7b7d"/></radialGradient>'+
    '<linearGradient id="blood-fill" x2="0" y2="1"><stop stop-color="#f8ddd2"/><stop offset="1" stop-color="#eebdbc"/></linearGradient></defs>'+
    '<rect width="600" height="302" fill="#d0e6dc"/>'+
    '<path d="M0 0h600v183c-63 7-151-8-218 2s-116 26-197 15C118 192 78 191 0 205Z" fill="url(#cell-bg)"/>'+
    '<ellipse cx="120" cy="85" rx="62" ry="49" fill="url(#nucleus)" stroke="#917bac" stroke-width="2"/>'+
    '<ellipse cx="133" cy="87" rx="22" ry="16" fill="#a48cbe"/><path d="M76 85c5-18 24-28 39-29m-36 45q8 20 34 22" fill="none" stroke="#e6d9ef" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M196 60q44-35 104-17m-105 34q41-35 86-25m-90 40q42-27 79-19m93-13q36 7 50 35m-44-44q39 5 59 39m-48-50q32 4 60 41" fill="none" stroke="#7db1a2" stroke-width="5" opacity=".67" stroke-linecap="round"/>'+
    artAt(mitochondrion,226,125,1.05,9)+artAt(mitochondrion,461,64,.85,-17)+artAt(vesicle,325,111)+artAt(vesicle,289,137,.7)+artAt(vesicle,443,108,.8)+artAt(vesicle,71,143,.7)+
    '<path d="M0 196q87-13 170 2t181-4q100-24 249-10v13q-149-14-249 10-98 17-181 4T0 209Z" fill="#80b09b" stroke="#588f80" stroke-width="1.5"/>'+lipids+
    '<path d="M0 226q92-8 175 1t192-5q115-14 233-2v82H0Z" fill="url(#blood-fill)"/>'+
    '<path d="M0 226q92-8 175 1t192-5q115-14 233-2m-600 75q83 6 169-2t197 0q122 11 234 0" fill="none" stroke="#bf817d" stroke-width="6"/>'+
    artAt(redCell,98,271,.82,13)+artAt(redCell,458,258,.8,-14)+artAt(redCell,572,278,.84,4)+
    '<g id="lipid-pool">'+ldlCoordinates.map(([x,y])=>'<g class="ldl-particle" data-x="'+x+'" data-y="'+y+'">'+artAt(lipidParticle,x,y,.59)+'</g>').join("")+'</g>'+
    '<g id="receptor-pool"><title>LDL receptors on the liver cell membrane bind LDL particles for uptake.</title>'+receptors.map((x,i)=>{
      const y = 207-Math.sin(i*.9)*5;
      return '<g class="surface-receptor'+(i>=4?' unused':'')+'" data-x="'+x+'" data-y="'+y+'">'+artAt('<g transform="scale(1 -1)">'+receptorShape+'</g>',x,y,.57)+'</g>';
    }).join("")+'</g>'+
    '<g id="pcsk9-pool"><title>PCSK9 activity influences how many LDL receptors remain available at the cell surface.</title>'+pcsk9.map(([x,y],i)=>'<g class="pcsk9-protein">'+artAt(proteinFold,x,y-(i%2)*4,.42)+'</g>').join("")+'</g>'+
    '<g id="uptake" opacity="0"><path d="M285 250c0-17 17-18 17-39m-5 5 5-6 6 5" fill="none" stroke="#2c755c" stroke-width="2" stroke-linecap="round"/>'+artAt(vesicle,305,158,1.15)+artAt(lipidParticle,305,158,.43)+'</g>'+
    '<g fill="#234439" font-size="14" font-weight="640"><text x="23" y="28">Liver cell</text><text x="448" y="146">LDL receptor</text><text x="488" y="171">PCSK9</text><text x="22" y="249">Blood vessel</text><text id="uptake-label" x="318" y="165" opacity="0">LDL uptake</text></g>'+
    '<path d="M446 149l-37 52m76-33-19 9" stroke="#547c6d" stroke-width="1.1" fill="none"/>'+
    '</svg>';
}
