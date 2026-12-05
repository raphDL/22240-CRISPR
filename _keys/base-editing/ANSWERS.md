# Answers: Cure the Astante Family

Short key. The full reasoning, the rejected guide candidates and the grading notes are in
`INSTRUCTOR_NOTES.md`.

## 1. Which gene is this?

**CRYGD** (gamma-D crystallin). The transcript accession is `NM_006891.4`; the BLAST hit below
returns the genomic reference `NG_008039.1`.

CRYGD encodes a structural protein present at high concentrations in the lens. Destabilising variants can cause protein aggregation, which clouds the lens. That matches the case, where cataracts
appear in infancy and run through three generations as an
autosomal dominant trait.

Upload `patient_variant.fasta` to BLAST against the core nucleotide database and take the top
hit.

![Megablast against core_nt, with the patient FASTA uploaded
directly.](figures/blast-query.png){width=5.5cm}

![The top hit is CRYGD, 100% query cover at 99.97% identity. On a 2,989 bp query that is a single
mismatched base, which is the variant they are looking
for.](figures/blast-crygd.png){width=16cm}

## 2. Bring it into Benchling

Practical step; no written answer required.

## 3. Find the variant

| | |
|------------------------------------------|------------------------------------------|
| Wild-type amino acid | **Trp** |
| Patient variant | **premature stop codon** |
| Codon position | **69** |

`c.207G>A`, p.Trp69Ter, at position **439** of the FASTA. Codon 69 goes `TGG` (Trp) to `TGA`
(stop).

A nonsense mutation about 40% of the way into a 174 aa protein. The change is expected to
disrupt normal folding and function.

Align the patient against CRYGD-201 and read the translation underneath.

![One mismatched base, highlighted. Codon 69 goes from `TGG` to `TGA`, so the translation track
shows a stop codon instead of Trp. Met70 is unchanged in the patient sequence.](figures/alignment-translation.png){width=14cm}

## 4. Choose your editor

**ABE.**

The patient has an **A** where the wild-type has a **G**, so the fix is A to G. That is an
adenine
base editor. A CBE only converts C to T, so it cannot make this correction.

## 5. Design the guide RNA

| | |
|------------------------------------|------------------------------------------------|
| Protospacer | `GTGAATGGGCCTCAGCGACT` |
| PAM | `CGG` |
| Strand | plus |
| SNP at protospacer position | **4** (inside the 4 to 8 editing window) |

**Possible editing outcome:** `GTG`**`AA`**`TGGG` becomes `GTG`**`GG`**`TGGG`

Two bases can change, not one:

- **Position 4** is the correction. Codon 69 `TGA` goes back to `TGG`, Stop to Trp.
- **Position 5** is a **bystander edit**. Both adenines lie inside the stated window, so an ABE cannot be directed at only one of them,
  although their editing frequencies may differ. Codon 70 `ATG` becomes `GTG`, so Met70 becomes Val70.

Students should identify the potential bystander edit.

### Why not the minus strand

The alternative minus-strand candidate (`GCCCATTCACTGCTGGTGGT`, PAM `CGG`) puts the SNP at position
7,
which is also inside the window. It still does not work, because on the minus strand that
position reads **T** and an ABE needs
an **A**. The target nucleotide on this strand is incompatible with ABE.

Both strands have to be scanned, but only the plus strand permits the required ABE correction.

## Successful therapy?

**Potentially**, but the bystander edit may affect protein function. Trp69 is restored; if
position 5 is also converted, Met70Val is a new substitution in a tightly packed structural
protein, and its effect would have to be tested rather than assumed. An
unqualified “yes” is insufficient.
