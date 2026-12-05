# Instructor notes: Case 001, Alveon-CF

## Difficulty: what the page deliberately does not say

This case is built to be hard. The submission packet gives the variant, the
guide, the PAM, the start coordinate and the QC result, and stops there. It does
**not** state the editor's activity window, so a student has to look up BE4max
themselves; it does not say the editor acts on more than one base, does not use
the word bystander, and does not give the length of normal CFTR. The company's
QC line reports a single position, and nothing draws attention to that.

The earlier draft annotated the packet with "ASSAY SCOPE: base call reported at
g.117480096", which handed over the whole finding. That is gone. The narrowness
of the assay is still discoverable, because the QC line plainly reports one
coordinate, but the student has to notice it.

If they stall, the collapsed **"If you are not sure where to start"** block
explains how to pull the locus and warns that the reference carries the healthy
base. It says nothing about windows or second cytosines.

Expect longer than 20 minutes. The intended failure mode is a student who
confirms the correction, cannot explain the missing protein, and accepts the
company's delivery hypothesis. That is the error the case exists to catch.

## Where student answers land

One submission per student covers all three cases. The page is a single form
with one **Submit review** button at the very bottom, posting to
`https://formspree.io/f/mnpdoqyy`. There is no longer a `case` field, because
every row is all three files at once; fields are prefixed `c001_`, `c002_` and
`c003_` instead, so the three determinations sit in their own columns and can
be compared across a student as well as across the class.

- Step 1: `c001_step1_codon_from` (expect **ATG**), `c001_step1_codon_to` (expect
  **ACG**), `c001_step1_exon` (expect **exon 1**), `c001_step1_variant_consequence`,
  `c001_step1_as_intended` (expect **Yes**, the company's report is accurate)
- Step 2: `c001_step2_what_happened`, one open box carrying the whole
  reconstruction. There is no separate protein-length field any more, so the
  numbers have to be read out of the prose. A complete answer names the second
  cytosine at **chr7:117,480,098**, cites **ClinVar 53980**, reconstructs
  codon 2 as `CAG` to `TAG`, and lands on **1 amino acid against 1,480**. An
  answer that says "a bystander broke it" without reconstructing the codon has
  not done the work: that is the line to hold.
- Step 3: `c001_step3_dose` (expect **No, no effect**, see the erratum; the page
  still offers "No, actively worse" and many students will have chosen it, so accept
  either with sound reasoning), `c001_step3_dose_reasoning`,
  `c001_step3_fix_choice` (**Keep the editor, change the guide RNA** is the common wrong pick and
  is wrong; the other two are both right), `c001_step3_fix` (the design)
- Step 4: `c001_step4_determination`, `c001_step4_determination_why` (carries the
  required changes too)

`c001_step1_as_intended` is the one place students often go wrong in the opposite
direction: the company's claim **is** true. Marking it "No" usually means they
have conflated "the reported edit happened" with "the treatment worked".

