// Original teaching schematics. Shapes are illustrative, not molecular structures.
const membrane = '<path class="cell-fill" d="M7 67q39-8 80 0t80 0v38H7Z"/><path class="membrane-band" d="M7 67q39-8 80 0t80 0v10q-40 8-80 0t-80 0Z"/><path class="membrane-heads" d="M10 68q37-7 77 0t77 0M10 76q37-7 77 0t77 0"/>';
const receptor = '<path class="protein-green" d="M-9 4q-5-7 0-13 4-6 10-1 6-5 10 1 4 7-2 13l-2 6 1 13q0 4-5 4h-6q-5 0-5-4l1-13Z"/><path class="protein-highlight" d="M-6 2q-4-7 2-9m3 17v12"/>';
const ribbon = '<path class="protein-ribbon" d="M-21 7q-9-17 3-23 11-5 15 7t14 5q8-11 17-2 10 11-2 18-13 6-21-5-5-6-12 5t-14-5Z"/><path class="protein-highlight" d="M-22 0q1-13 11-10m11 10q8 11 22 4"/>';
const rbc = '<path class="red-cell" d="M-27 4q-7-13 8-22 15-8 33-4 18 5 18 17 1 13-16 21-19 10-36 0-5-3-7-12Z"/><ellipse class="red-cell-dimple" cx="1" cy="-2" rx="14" ry="7" transform="rotate(-12)"/><path class="cell-highlight" d="M-21-5q7-13 27-12"/>';
const particle = '<circle class="lipid-shell" r="13"/><circle class="lipid-core" r="8"/><path class="lipid-grain" d="M-3-2h1m4 0h1m-2 4h1m-5 0h1"/>';
const virus = '<path class="virus-shell" d="M0-15 13-8 13 8 0 15-13 8-13-8Z"/><path class="virus-center" d="m-5-4 5-3 5 3v7l-5 3-5-3Z"/><path class="virus-spikes" d="M0-15v-5m13 12 5-3m-5 19 5 3M0 15v5M-13 8l-5 3m5-19-5-3"/>';
const hiv = '<circle class="virus-shell" r="15"/><circle class="virus-envelope" r="11"/><path class="virus-center" d="M-5-7H5L2 7h-4Z"/><path class="virus-spikes" d="M0-15v-5m10 9 4-4m1 15h5m-9 10 4 4M0 15v5m-10-9-4 4m-1-15h-5m9-10-4-4"/>';
const parasite = '<path class="parasite" d="M-20 1q14-17 39-2-9 7-21 10-13 4-18-8Z"/><ellipse class="parasite-core" cx="2" cy="0" rx="5" ry="3"/>';
const glycan = '<path class="glycan" d="M0 10V-2l-7-7m7 7 7-7"/><circle class="glycan-tip" cx="-7" cy="-10" r="3"/><circle class="glycan-tip" cx="7" cy="-10" r="3"/>';
const granule = '<circle class="granule" cx="101" cy="59" r="31"/><circle class="granule-inner" cx="101" cy="59" r="26"/><path class="granule-insulin" d="m92 53 6-5 5 5-5 5Zm12 13 6-4 5 4-5 5ZM84 68l5-4 5 4-5 5Z"/>';
const vessel = '<path class="vessel-wall" d="M6 22q41 6 81 0t81 0v12q-41-6-81 0T6 34Zm0 66q41 6 81 0t81 0v12q-41-6-81 0T6 100Z"/><path class="vessel-lumen" d="M6 34q41 6 81 0t81 0v54q-41-6-81 0T6 88Z"/>';
const sevenPass = '<path class="protein-helix" d="M48 51v36m12-36v36m12-36v36m12-36v36m12-36v36m12-36v36m12-36v36"/><path class="helix-link" d="M48 85q6 13 12 0m0-31q6-13 12 0m0 31q6 13 12 0m0-31q6-13 12 0m0 31q6 13 12 0m0-31q6-13 12 0"/>';
const rna = '<path class="rna-thread" d="M17 66h140"/>';
const exon = '<rect class="rna-exon" x="-14" y="-7" width="28" height="14" rx="4"/>';
const dna = '<path class="dna-strand" d="M16 28q17-13 34 0t34 0 34 0 34 0m-136 0q17 13 34 0t34 0 34 0 34 0"/><path class="dna-rungs" d="M24 24v8m9-11v14m9-11v8m16-8v8m9-11v14m9-11v8m16-8v8m9-11v14m9-11v8m16-8v8m9-11v14m9-11v8"/>';
const at = (shape, x, y, scale = 1) => '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + shape + '</g>';
const arrow = (x1, y1, x2, y2, weak = false) => {
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return '<path class="bio-arrow' + (weak ? ' weak' : '') + '" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/><path class="bio-arrow-head" d="M-5-3l5 3-5 3" transform="translate(' + x2 + ' ' + y2 + ') rotate(' + angle + ')"/>';
};
const zinc = '<circle class="zinc-ion" r="3.1"/>';
const dot = (x, y) => at(zinc, x, y);
const figures = {
  APP: [
    ["Usual APP", "Cutting APP releases amyloid-forming fragments.", membrane + at(receptor, 53, 56, 1.1) + arrow(72, 50, 105, 50) + at(ribbon, 124, 36, .51) + at(ribbon, 132, 59, .42) + at(ribbon, 110, 67, .35)],
    ["APP A673T", "Less cutting at one site yields fewer fragments.", membrane + at(receptor, 53, 56, 1.1) + arrow(72, 50, 105, 50, true) + at(ribbon, 124, 43, .48)],
    "Conceptual schematic. Fragment production was measured in laboratory assays."
  ],
  HBB: [
    ["Infected red cell", "An infected red cell can stick to a vessel wall.", vessel + at(rbc, 87, 72) + at(parasite, 86, 69, .42) + '<path class="attachment" d="M81 87v7m9-7v7m9-7v7"/>'],
    ["Infected cell with HbAS", "Less sticking or earlier clearance may contribute.", vessel + at(rbc, 76, 62) + at(parasite, 76, 60, .42) + arrow(108, 61, 143, 61, true)],
    "Conceptual schematic of one proposed route. Several mechanisms may contribute."
  ],
  PRNP: [
    ["Usual prion protein", "A misfolded protein can trigger another to refold.", at(ribbon, 42, 58, 1.0) + '<g class="misfolded">' + at(ribbon, 126, 58, .92) + '</g>' + arrow(73, 58, 97, 58)],
    ["With G127V", "The variant protein resists conversion in experiments.", '<g class="misfolded">' + at(ribbon, 40, 58, .95) + '</g>' + arrow(73, 58, 101, 58, true) + at(ribbon, 128, 58, 1)],
    "Conceptual protein shapes. These are not solved structures; resistance depends on the prion type."
  ],
  ACKR1: [
    ["Duffy present", "The parasite can use Duffy to enter red cells.", membrane + at(receptor, 88, 59) + at(parasite, 78, 27, 1.1) + arrow(86, 38, 89, 49)],
    ["Duffy-null", "Red cells lack this docking site.", membrane + at(parasite, 78, 27, 1.1) + arrow(86, 38, 89, 56, true)],
    "Conceptual schematic of a common entry route. Vivax malaria can still occur in Duffy-null people."
  ],
  GPR75: [
    ["Working GPR75", "A receptor crosses the cell membrane and relays signals.", membrane + sevenPass + arrow(85, 24, 85, 42) + arrow(85, 91, 85, 104)],
    ["Reduced GPR75 function", "Protein-truncating variants can reduce receptor function.", membrane + '<g class="faded-protein">' + sevenPass + '</g>' + arrow(85, 91, 85, 104, true)],
    "Conceptual receptor schematic. How reduced GPR75 activity affects body weight remains unknown."
  ],
  SLC30A8: [
    ["Usual ZnT8", "ZnT8 transports zinc into an insulin granule.", granule + at(receptor, 69, 60, .7) + arrow(32, 60, 84, 60) + dot(38, 48) + dot(47, 53) + dot(91, 43) + dot(109, 52) + dot(120, 67)],
    ["Reduced ZnT8 function", "Less working transporter means less zinc transport.", granule + '<g class="faded-protein">' + at(receptor, 69, 60, .7) + '</g>' + arrow(32, 60, 76, 60, true) + dot(38, 48) + dot(47, 53) + dot(57, 48) + dot(107, 53)],
    "Conceptual schematic. How the change in zinc transport leads to lower diabetes odds remains unresolved."
  ],
  ASGR1: [
    ["Usual RNA processing", "Sections of RNA are joined to make an ASGR1 message.", dna + arrow(87, 39, 87, 55) + rna + at(exon, 39, 66) + at(exon, 87, 66) + at(exon, 135, 66)],
    ["With the deletion", "RNA processing changes, reducing ASGR1 function.", dna + '<rect class="dna-change" x="76" y="19" width="19" height="18" rx="4"/>' + arrow(87, 39, 87, 55) + rna + at(exon, 39, 66) + at(exon, 135, 66) + '<path class="rna-altered" d="M65 64q22 25 44 0"/>'],
    "Conceptual DNA and RNA schematic. Segment shapes do not represent the actual sequence. How ASGR1 lowers cholesterol remains unresolved."
  ],
  APOC3: [
    ["Usual APOC3 activity", "APOC3 helps keep triglyceride-rich particles in blood longer.", vessel + at(particle, 40, 58, .75) + at(particle, 79, 70, .83) + at(particle, 114, 55, .81) + at(particle, 144, 71, .66)],
    ["Reduced APOC3 activity", "The particles are removed from circulation faster.", vessel + at(particle, 54, 60, .82) + at(particle, 108, 64, .75) + arrow(123, 64, 151, 64)],
    "Conceptual schematic. The numbers and sizes of particles are illustrative."
  ],
  TYK2: [
    ["Usual TYK2 signalling", "IL-23 binding starts a signal inside an immune cell.", membrane + at(receptor, 86, 58) + at(ribbon, 86, 34, .6) + at(particle, 84, 91, .55) + arrow(98, 92, 130, 92)],
    ["With P1104A", "TYK2 relays the IL-23 signal less strongly.", membrane + at(receptor, 86, 58) + at(ribbon, 86, 34, .6) + at(particle, 84, 91, .55) + arrow(98, 92, 130, 92, true)],
    "Conceptual schematic of one immune signal. This does not depict every effect of the variant."
  ],
  FUT2: [
    ["Surface sugars present", "Some noroviruses can attach to these sugars.", membrane + at(glycan, 53, 55) + at(glycan, 88, 55) + at(glycan, 125, 57) + at(virus, 85, 23, .79) + arrow(86, 36, 87, 43)],
    ["FUT2 nonsecretor", "Certain attachment sugars are missing.", membrane + at(virus, 85, 23, .79) + arrow(87, 36, 87, 57, true)],
    "Conceptual schematic of attachment at the gut lining. The protection varies by strain."
  ],
  CCR5: [
    ["CCR5 present", "Some HIV-1 strains use CCR5 to enter immune cells.", membrane + at(receptor, 87, 59) + at(hiv, 86, 25, .9) + arrow(86, 40, 87, 48)],
    ["Two CCR5-Δ32 copies", "Functional CCR5 is absent from the cell surface.", membrane + at(hiv, 86, 25, .9) + arrow(86, 41, 87, 59, true)],
    "Conceptual schematic of the CCR5-dependent entry route. Other HIV-1 strains can use a different route."
  ]
};
