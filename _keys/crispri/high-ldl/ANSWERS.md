# Answers: Patient with high LDL

Short key. The full reasoning, the scoring model and the grading notes are in
`INSTRUCTOR_NOTES.md`.

## 1. Which gene is this?

**PCSK9**, `NM_174936.4`. BLAST the contig against the core nucleotide database.

![The top hit is PCSK9 transcript variant 1, `NM_174936.4`, 100% identity over 100% of the
query.](figures/blast-pcsk9.png){width=13cm}

PCSK9 binds the LDL receptor at the cell surface and sends it for degradation instead of letting it
recycle. Increased PCSK9 reduces LDL receptor abundance and so reduces LDL clearance. Loss-of-function variants lower LDL, which
is why PCSK9 inhibitors exist.

It fits because the patient's LDL stays high despite the maximum tolerated statin dose, while
this transcript is over-abundant. Excess PCSK9 is promoting degradation of the receptors the statin is trying to raise. Additional credit for mentioning statin-induced PCSK9 expression through SREBP-2.

The file they were given is a **transcript**, so it has no promoter. The genomic region is therefore required for step 3.

## 2. Which system?

**dCas9-KRAB.**

- No pathogenic sequence variant has been identified, so there is no disease-associated variant
  requiring correction. A nuclease could reduce expression by disrupting the gene, but not
  reversibly.
- The brief asks for something **reversible**. Indels and base edits alter the DNA sequence. dCas9 is catalytically dead, so repression is expected to be reversible, although its duration
  depends on the system and the cellular context.
- **dCas9-VPR is the activator**, and would push expression the wrong way.

"CRISPRi is the knockdown tool" is true but does not say what ruled the others out, which is what
the question asks.

## 3. Design your guides

### The window

The targeting window used in this exercise is **-50 to +300** relative to the TSS, a 351 bp
window. This is the region the exercise asks them to scan, not a universal biological boundary.

### Finding the TSS

**The TSS is where exon 1 of the imported transcript starts.** In `target_gene_grch38.gb` that is
position **1,104**. Two other annotated positions may be mistaken for the TSS:

- **Not the `gene` feature**, which starts at 1,001. That box spans every isoform, so it begins wherever the earliest one does. Different transcripts
  of the same gene can have different TSSs.
- **Not the ATG**, at 1,394. The 5′ UTR is 290 nt, and transcription starts before translation.

The contig alignment confirms the TSS position, with its first base at 1,104.

![The line is the start of `PCSK9-201 Exon 1`, the TSS. The orange `PCSK9` gene track runs straight
through it, because the gene box begins 103 bp earlier. The first base to the right of the line is
also the contig's first base.](figures/tss-exon1.png){width=12.5cm}

| Landmark | GenBank import | In the window |
|-------------------------------------|------------------------|-----------------------|
| Window start, TSS -50 | 1,054 | 1 |
| **TSS, exon 1 start** | **1,104** | **51** |
| ATG | 1,394 | 341 |
| Window end, TSS +300 | 1,404 | 351 |

Anyone working from `NG_009061.1` lands 72 bp off, because it annotates the older `NM_174936.3`.
The two windows overlap heavily, so the same guides remain available as candidates, but they are
scored against the wrong origin and the ranking changes: all ten of the top guides from the
correct window fall to ranks 23 to 28 in the shifted one. Check the window they built before
grading their picks.

### The guides

69 protospacers, 30 on the plus strand and 39 on the minus strand, scoring 48 to 100. The top
scorers cluster at offsets **+65 to +87**:

| Protospacer | PAM | Strand | Offset |
|-----------------------------------------------------|--------|------------|------------|
| `TGAGCCTGGAGGAGTGAGCC` | `AGG` | + | +65 |
| `ACTGCCTGGCTCACTCCTCC` | `AGG` | - | +72 |
| `AGTGAGCCAGGCAGTGAGAC` | `TGG` | + | +77 |

The lowest scorers are at the far downstream end and are the most GC-rich, at 85%. Candidate GC
runs from 55% to 85%, so both terms of the model contribute to the spread.

There is no single right set of picks. A strong justification should address the following:

- Picks from the high-scoring cluster, within the first ~150 bp downstream.
- **Notices that the top bars overlap each other** and spreads the picks out, so that two or three near-identical footprints are not treated as independent attempts.
- Says what the score misses: chromatin accessibility, nucleosome positioning, off-targets
  elsewhere in the genome.
- Notes that dCas9-KRAB works from either strand, so there is no strand constraint here.

Guide scores alone are insufficient justification.

The score is a teaching model, **not** a published predictor. It has three terms: position
peaking at +75, GC flat between 35% and 75%, and a `TTTT` penalty. The poly-T penalty is not applied here, because none of the 69 candidate guides contains a run
of four T's.

## 4. Did it work?

The table is built from their own picks, so there is no fixed conclusion. 

**The results support the window used.** References A (-632) and C (+848) sit outside it and
both measure 100% of control, although two outside-window controls do not establish the exact
boundaries.

However, the predicted ranking is not consistently supported by the measurements. Reference B, `TCAGGAGCAGGGCGCGTGAA` `GGG` at offset **+168**,
scores **90** and only reaches **66%**. Reference B is included regardless of which guides the student selected.

| Offset zone | Score | Measured | Agreement |
|------------------------|------------|------------|-----------------------------------|
| Outside the window | 0 | 100% | no effect |
| -26 to +92 | 80 to 100 | 13 to 41% | strong repression |
| **+112 to +186** | **86 to 98** | **44 to 72%** | **scored well, barely worked** |
| +200 to +291 | 48 to 82 | 56 to 75% | roughly agree |

The results between **+112 and +186** illustrate a limitation of the scoring model. The model does not account for chromatin accessibility, so it rates that stretch on position and
GC content alone, and the measurements there are consistent with limited accessibility.

Students should avoid overinterpreting differences such as 13% against 21% between two of their
own picks. That gap is within the
per-guide variation built into the model; whether it is within experimental noise would depend
on the replicate variability, which this exercise does not supply.

### What to measure next

| Option | Yes/No | What it establishes |
|-----------------------------|-----|----------------------------------------------------|
| The target protein in blood | yes | Confirms that reduced transcript abundance translates into reduced protein. Secreted PCSK9 is the circulating drug target. |
| LDL receptor levels on hepatocytes | yes | Tests the proposed therapeutic mechanism: less PCSK9, receptors spared. |
| Whether repression fades after the CRISPRi components are no longer active | yes | Tests whether the intervention meets the brief, which asked for something stoppable. |
| The target gene's DNA sequence | no | CRISPRi is not intended to alter the sequence. Sequencing could confirm the absence of unintended changes, but it does not measure repression. |

The chain is PCSK9 down, receptors spared, more receptors at the surface, more LDL cleared. Protein
and receptor levels sit at different points on it.

More than one measurement can reasonably be prioritised. Receptor levels test the mechanism the
therapy rests on, protein gives a direct confirmation of reduced PCSK9, and durability was a
stated condition of the study. Any of
the three is fine with an argument. Students should prioritise a measurement and justify the
choice.
