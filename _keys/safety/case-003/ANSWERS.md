# Answers: Case 003, FGF-Restore

## The case in one line

A guide designed against *FGFR3* is an exact 20/20 match inside *FGFR1*, because
both sites lie in the tyrosine kinase domain, the most conserved region of the
FGFR family. Loss of FGFR1 causes hypogonadotropic hypogonadism with anosmia,
which is the adverse event reported.

## What the reagent actually does

**Two** perfect-match sites, both with a valid NGG PAM, for protospacer
`TGGAGATGATGAAGATGATC`, with zero mismatches at either site. A student who finds only one has probably searched the *FGFR3* locus rather than the genome, the
same mistake the company made, though an unsuitable search setting or reference could also hide
the second site.

There are two ways to find it.

![Benchling's off-target search. *FGFR1* and *FGFR3* both score 100 with a `GGG`
PAM, on opposite strands. *FGFR2* follows at 41.7 with one
mismatch.](figures/case-003-offtargets.png){width=13cm}

![Or BLAST the 20-mer. It returns both *FGFR3* and *FGFR1* at 100% identity and
100% query cover, across many species. Hits in two paralogues across many organisms indicate that the sequence sits in a conserved
domain. Cross-species matches do not by themselves demonstrate off-target activity in human
cells.](figures/case-003-blast.png){width=13cm}

## What is at the second site

***FGFR1***, **exon 12 of 18**, protospacer over residues **532 to 538**, cut
after residue **537**. The intended *FGFR3* site is also **exon 12 of 18**,
residues **526 to 532**, cut after **531**. Both sit inside a single exon, so
neither is a spliced-CDS artefact. Both sites fall in homologous regions of the two genes, for the reason set out below.

## Accounting for the adverse event

**Yes.** *FGFR1* loss of function causes **hypogonadotropic hypogonadism, with or without anosmia**. The
anosmic form is Kallmann syndrome; *FGFR1* variants also cause normosmic hypogonadotropic
hypogonadism. ClinVar held 164 pathogenic *FGFR1* SNVs when this case was built, 40% of them truncating, from
the GRCh38 release retrieved on 22 November 2026. These counts may change as ClinVar is updated, so re-check them before reuse.

| Report | Consistent with FGFR1 loss |
|---------------------------------|---------------------------------------------------|
| No puberty at 13 | consistent with hypogonadotropic hypogonadism, not diagnostic alone |
| Cannot identify any test odour | anosmia, the Kallmann component |
| Low gonadotropins, prepubertal testosterone | the defect is central, not gonadal |
| Blunted GnRH stimulation | hypothalamic-pituitary, not testicular |
| Structurally normal pituitary MRI | no mass or structural malformation |
| 46,XY | makes a common sex-chromosome aneuploidy unlikely |

## Was this foreseeable?

**Why the sequences are identical.** Both sites sit in the **tyrosine kinase
domain**. FGFR1 to FGFR4 arose by duplication and their kinase domains are under
strong purifying selection, so a 20-mer picked there is not unique to one
paralogue.

**The design rule.** Conserved functional domains are a common source of
off-targets. A guide placed in sequence encoding a kinase domain, a DNA-binding domain or an ATP-binding
pocket should be assumed to hit paralogues until a genome-wide search says otherwise. Credit answers that generalise past
FGFR.

**Redesign.** Move the guide somewhere unique to *FGFR3*: the 5′ UTR, exon 1, or
the juxtamembrane and linker sequences, which diverge across the family. Then
re-run the search **genome-wide**, not locus-restricted, and inspect *FGFR1*,
*FGFR2* and *FGFR4* out to 3 mismatches.

## Determination and corrective actions

**Clinical hold pending redesign.** The defect is intrinsic to the reagent. No dose, schedule or delivery change makes a 20/20 match
in *FGFR1* go away.
"Continue with added monitoring" is defensible only if the student argues the
benefit already realised outweighs the risk, and it still requires all of:

- A **genome-wide** specificity assessment. The submitted one was, in the
  company's own words, "restricted to the *FGFR3* locus". That restriction is the
  regulatory failure here.
- **Empirical** off-target data, not prediction alone: a cell-based assay such as GUIDE-seq in a
  relevant cell type, supported by a cell-free assay such as CIRCLE-seq.
- A redesigned guide with no FGFR-family hits, validated the same way.
- Sequencing of *FGFR1* in dosed participants, plus endocrine and olfactory
  follow-up for the whole cohort, who were dosed as infants and are only now
  reaching the age at which this shows up.

