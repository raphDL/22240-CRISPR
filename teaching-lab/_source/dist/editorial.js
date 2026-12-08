const mapLabels = {
  APP: "Alzheimer’s", HBB: "Severe malaria", PRNP: "Kuru", ACKR1: "Vivax malaria",
  GPR75: "Obesity", SLC30A8: "Type 2 diabetes", ASGR1: "Coronary artery disease",
  APOC3: "Coronary heart disease", TYK2: "Autoimmune disease", FUT2: "Norovirus",
  CCR5: "HIV-1"
};

// Short teaching copy. The full estimates, qualifications and sources remain in variants.json.
const teaching = {
  APP: {
    title: "What if the brain made less amyloid?",
    condition: "Alzheimer’s disease gradually damages the brain, affecting memory and everyday thinking.",
    biology: "APP is a protein that cells cut into smaller pieces. This variant makes one cut less likely, so the cell makes fewer pieces that can form amyloid deposits.",
    caveat: "The variant is rare, so estimates of protection and possible harms are uncertain."
  },
  HBB: {
    title: "The red blood cell that changes malaria",
    condition: "Severe falciparum malaria occurs when mosquito-borne parasites multiply in red blood cells and cause serious complications.",
    biology: "With one HbS copy, infected red cells behave differently. They may stick less to blood vessel walls or be cleared sooner. Several processes may contribute.",
    caveat: "One HbS copy can protect against severe malaria. Two copies cause sickle cell disease."
  },
  PRNP: {
    title: "A protein that resists the wrong fold",
    condition: "Kuru is a fatal brain disease in which misfolded proteins, called prions, cause other proteins to misfold.",
    biology: "In experiments, the G127V version resists being pulled into the abnormal shape and can slow the chain reaction.",
    caveat: "Protection in models depends on the type of prion. The rare variant gives limited human safety data."
  },
  ACKR1: {
    title: "What happens when a parasite loses its doorway?",
    condition: "Vivax malaria is caused by a mosquito-borne parasite that must reach red blood cells to sustain infection.",
    biology: "Many vivax parasites use the Duffy protein as a docking point. Red cells with the Duffy-null variant lack that docking point.",
    caveat: "Vivax infections can still occur. Duffy-null is also linked to lower counts of circulating neutrophils."
  },
  GPR75: {
    title: "A broken signal, a clue to body weight",
    condition: "Obesity involves excess body fat that can affect health. Many biological and environmental factors shape body weight.",
    biology: "These variants shorten a cell-surface receptor involved in signalling. The link between its activity and body weight is still being worked out.",
    caveat: "Most evidence concerns people with one altered copy. The effects of blocking more of the receptor’s activity are uncertain."
  },
  SLC30A8: {
    title: "The diabetes clue inside an insulin granule",
    condition: "In type 2 diabetes, the body struggles to regulate blood sugar because insulin is less effective or too little is released.",
    biology: "ZnT8 moves zinc into the compartments that store insulin. Variants that reduce ZnT8 activity are linked to lower diabetes odds, but the steps connecting the two are still uncertain.",
    caveat: "A lifelong genetic change gives limited evidence about completely blocking the transporter."
  },
  ASGR1: {
    title: "A tiny DNA deletion with a heart clue",
    condition: "Coronary artery disease develops when plaque builds up in the arteries that supply the heart.",
    biology: "The deletion changes how the cell joins pieces of ASGR1 RNA. This reduces the function of a liver receptor, although how that lowers cholesterol is still uncertain.",
    caveat: "Carriers also had higher alkaline phosphatase and vitamin B12 levels."
  },
  APOC3: {
    title: "When fat-carrying particles leave the blood faster",
    condition: "Coronary heart disease occurs when narrowed heart arteries limit blood flow and can lead to a heart attack.",
    biology: "APOC3 normally slows the clearance of triglyceride-rich particles. Lower activity means the particles are removed faster.",
    caveat: "Most carriers in the study had one altered copy. The effects of complete inhibition are uncertain."
  },
  TYK2: {
    title: "Turning down immunity has a price",
    condition: "In autoimmune disease, the immune system mistakenly attacks the body’s own tissues.",
    biology: "TYK2 relays messages inside immune cells. This variant weakens one of those messages, called IL-23, which helps explain both effects on inflammation and defence against tuberculosis.",
    caveat: "Two copies were linked to higher tuberculosis odds. The size of that increase is uncertain."
  },
  FUT2: {
    title: "The gut sugars some noroviruses need",
    condition: "Norovirus is a common cause of sudden vomiting and diarrhoea.",
    biology: "FUT2 helps put certain sugars on the gut lining. With two inactive copies, those sugars are missing, making it harder for some norovirus strains to attach.",
    caveat: "Protection varies by strain. Nonsecretor status has also been linked to higher odds of type 1 diabetes."
  },
  CCR5: {
    title: "When HIV loses a way into the cell",
    condition: "HIV-1 attacks immune cells. Over time, untreated infection can weaken the body's ability to fight disease.",
    biology: "Some HIV-1 strains use CCR5 to enter immune cells. Two copies of the deletion remove working CCR5 from the cell surface, closing that route.",
    caveat: "Protection depends on the strain. Two copies are also linked to more symptomatic illness after West Nile infection."
  }
};

const plainEffects = {

  APP: "About 81% lower estimated odds of Alzheimer’s disease",
  HBB: "85% lower odds of severe malaria in the Kilifi study",
  ACKR1: "Vivax infection in 4.8% of Duffy-negative and 8.9% of Duffy-positive participants",
  SLC30A8: "About 66% lower odds of type 2 diabetes in the pooled analysis"
};
