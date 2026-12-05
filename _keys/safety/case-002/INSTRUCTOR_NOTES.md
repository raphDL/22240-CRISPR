# Instructor notes: Case 002, Haemolyne-1

## Difficulty: what the page deliberately does not say

The page states the trial, the reagent, the full donor sequence and the data,
and nothing else. It does not say the target site survives repair, does not use
the words re-cutting or blocking mutation, does not mention seed regions, and
does not name thalassaemia. Headings are neutral.

Where this sits: the discovery is a sequence comparison with no database
lookup, and the page hands over all three sequences needed to make it. What
puts it above Case 001 is that nothing is handed over as a single open
question: they have to align three sequences, read a time course, rule out a
competing explanation and then design a replacement reagent. Case 003 requires
a genome-wide search and an expression argument on top.

The intended failure mode is a student who accepts the 90% HbS reduction as
success and attributes the transfusion requirement to conditioning, exactly as
the company does.

## Where student answers land

One submission per student covers all three cases. The page is a single form
with one **Submit review** button at the very bottom, posting to
`https://formspree.io/f/mnpdoqyy`. There is no longer a `case` field, because
every row is all three files at once; fields are prefixed `c001_`, `c002_` and
`c003_` instead, so the three determinations sit in their own columns and can
be compared across a student as well as across the class.

- Step 1: `c002_step1_codon_from` (expect **GAG**), `c002_step1_codon_to` (expect
  **GTG**), `c002_step1_exon` (expect **exon 1**), `c002_step1_n_changes` (expect **1**)
- Step 2: `c002_step2_mechanism`, `c002_step2_alternative_ruled_out`, `c002_step2_fix_choice`
  (**Design a new guide RNA** / **Design a new donor**, both defensible, donor
  is stronger), `c002_step2_fix` (a sequence, graded against the two routes above)
- Step 3: `c002_step3_claim` (expect **Technically true but misleading**),
  `c002_step3_globin_fate`
- Step 4: `c002_step4_determination`, `c002_step4_determination_why`

`c002_step3_globin_fate` carries both halves, where the beta-globin went and
what that means for the participant, and `c002_step4_determination_why` carries
both the justification and the required changes. No case has a separate
company-actions box any more.

