# Answers: Case 001, Alveon-CF

Short key. This is the **easiest of the three safety cases** by design, and the intended entry
point. Work them 001, then 002, then 003. Step 2 is a single open question, so the whole case
turns on one reconstruction rather than on a chain of separate moves.

> **Correction.** Part of this key is wrong, and students found it. See [Erratum](#erratum-4-december-2026) at the end of this case.

## The case in one line

The intended edit worked. The same editing window contains a second coding cytosine, and converting it puts a stop codon
at residue 2, so the company
restored the start codon and then terminated translation immediately after it.
On such an allele, 1,480 amino acids become 1. The erratum at the end of this case explains why
only a minority of corrected alleles take this route.

## Step 1. Verify the company's claim

The variant sits in codon 1: reference `ATG`, patient `ACG`. That is p.Met1Thr,
ClinVar [53622](https://www.ncbi.nlm.nih.gov/clinvar/variation/53622),
Pathogenic.

"Met1Thr" reads like an ordinary missense, one residue swapped at the front of a
1,480 residue protein. But residue 1 is the initiator, so the normal start codon is gone. ClinVar notes that initiation
at a downstream AUG cannot be excluded, and ACG can occasionally support non-AUG initiation, so
a low level of product cannot be ruled out on sequence alone. Treating it as a minor missense misses the case.

The codon goes `ATG` to `ACG`, and the variant is in **exon 1 of 27**. Students should report both findings. The name alone will not give the codon, since Met is always ATG
but Thr can be ACA, ACC, ACG or ACT. They have to read the sequence.

![The guide on the patient's sequence. The protospacer is boxed, the lowercase
`c` is the patient's variant. The translation track reads T Q, so codon 1 has
lost its start.](figures/case-001-guide.png){width=11cm}

The intended molecular correction is plausible. A cytosine base editor turning that C back to T
restores `ATG`, and their guide puts the target at **position 6**, inside the
stated 4 to 8 window. The reported data support the intended nucleotide conversion, though they do not account for
every editing outcome.

## Step 2. Account for the result

The intended edit was detected, but no CFTR protein was observed. Bystander editing offers a
possible explanation, although the predicted editing outcomes do not fully account for the
reported blot (see the erratum at the end of this case).

A cytosine base editor can deaminate any susceptible C in its window and cannot be aimed at one
of them. Editing at each position is probabilistic. Positions 4 to 8 read `C A C G C`, so there are **three
cytosines**:

- **Position 4**, in the 5′ UTR. Changes the sequence context around the start codon, not the
  protein sequence.
  Credit for spotting it as non-coding, more for naming the Kozak consequence.
- **Position 6**, the disease base, the one they aimed at.
- **Position 8**, which introduces the premature stop codon.

Position 8 is the first base of codon 2, `CAG`, glutamine. Convert it and you get
`TAG`, a stop: p.Gln2Ter, ClinVar
[53980](https://www.ncbi.nlm.nih.gov/clinvar/variation/53980), Pathogenic,
nonsense, 3-star.

![The same sequence with position 8 converted. Codon 2 has gone from `CAG` to `TAG` and the translation track shows a stop at residue 2. Note
that the start codon is not corrected in this view, so residue 1 still reads Thr.](figures/case-001-stop-codon.png){width=11cm}

An allele that takes the position 6 and position 8 conversions has its start restored and then
terminates immediately. The block below also shows the non-coding position 4 change:

```
reference    A G A C C A T G C A G A G G T C
patient      A G A C C A C G C A G A G G T C
after edit   A G A C T A T G T A G A G G T C
                     |   |   |
                     4   6   8   protospacer position
```

| Codon | After editing | Amino acid |
|-----------|------------------------------|-------------------------------------------|
| 1 | `ATG` | Met, **start restored** |
| 2 | `TAG` | **stop** |
| 3 | `AGG` | never translated |

**Why more dose will not help.** Raising the dose raises how many alleles are
edited, not the mix of outcomes inside the window. That mix is a property of the
deaminase.

**Why no truncated band.** Translation stops after a single methionine, and a one-residue product would not be detectable
by conventional Western blotting. A stop this close to the start may also make the transcript a nonsense-mediated decay substrate,
although start-proximal stops can escape decay through reinitiation. Either reasoning is fine.

## Steps 3 and 4. Dose proposal and determination

**The dose.** Escalating is not the answer. The relative frequencies of the outcomes inside the
window are largely a property of the editor rather than of the dose, so a higher dose is
expected to scale the classes together rather than improve the ratio of corrected to null
alleles. And 71% bulk editing argues against delivery being the limiting factor, though it does not
establish adequate delivery to every relevant cell.

### Changing the guide RNA does not work

Across the surrounding region exactly one
plus-strand protospacer with an NGG PAM puts the target base in a BE4max window
at all, and it is the guide the company already used. To push position 8 out of
the window the guide would have to start one or two bases upstream, where the
PAMs read `CTG` and `TCT`, neither of which is NGG. With SpCas9 there is no guide
that fixes this.

**What does work:**

1. **Keep the guide, change the editor.** A narrow-window CBE, YE1 or an
   eA3A-derived editor with activity around positions 5 to 7, reaches the target
   cytosine and neither bystander. This retains the existing guide and delivery method.
2. **Change the PAM requirement.** A PAM-flexible editor, SpRY or NG, can use the
   protospacer starting two bases upstream. Its window still catches the position
   4 cytosine, but that one is 5′ UTR, so it changes Kozak context rather than protein sequence. That
   is acceptable as long as the student says so.
3. **Change the strategy.** Prime editing writes the one base with no activity window, so window bystanders do not arise,
   although other unintended outcomes remain possible. HDR is also intended to be precise, though it does not guarantee exclusively precise outcomes,
   and it needs a double-strand break in airway epithelium, which is a harder proposition than a
   non-cutting editor delivered by LNP.

### Determination

**Clinical hold.** The company must also report **allele-level** outcomes rather
than per-position edit frequencies. The bystander is already in their own
amplicon reads; the analysis was keyed to the intended base. A single per-position figure cannot distinguish "71% edited at position 6" from a hypothetical
"71% of alleles are null"; only haplotype-resolved reads can. The blot
would have caught it too, and did, but was not treated as disqualifying.

"Continue with added monitoring" usually means a student has not seen that the editor cannot be
aimed at a single base.

## Erratum, 4 December 2026

**Students in the 2026 cohort found a real error in this key.** Their point: the
blot should still show a CFTR band, because the bystander stop is not installed
on every corrected allele. They identified the discrepancy using [BE-Hive](https://www.crisprbehive.design/) predictions
before raising it, and they are right.

This key originally said that every allele carrying the correction also carries
the stop. A cytosine base editor acts on each C in its window largely independently, so the two coding
cytosines give four allele classes rather than two. The third window cytosine, at position 4, is
non-coding and is left out of these classes. For this site the predicted outcomes also contradict the reported result. BE-Hive, BE4 in HEK293T, the patient's own
50 nt context, protospacer `GACCACGCAGAGGTCGCCTC`:

| Outcome among edited reads | Share |
|------------------------------------------------------------------------|------------|
| `C6>T` with codon 2 left intact: ATG restored | **74.1%** |
| `C6>T` and `C8>T`: correction plus the stop | 14.5% |
| Position 6 unedited | 4.5% |

The three rows sum to 93.1%, not 100%, because BE-Hive enumerates 1,059 genotypes carrying
that much of the predicted probability and leaves the remaining tail unlisted.

**About 84% of the corrected outcomes listed above carry an intact coding sequence**, so the
case as written does not hold. The cause is efficiency, not coupling: position 6 sits in the middle of the
rAPOBEC1 window and is converted often, while position 8 sits at its edge and is converted
rarely. Across the predicted genotypes the two sites are essentially uncorrelated (phi = +0.007), so
most corrected alleles simply never acquire the stop. BE-Hive predicts genotypes; it says nothing about protein
abundance, protein function or clinical outcome. The steps above have been revised to match. The blot on the student page has not been changed,
and on these predictions some full-length product would be expected, though BE-Hive cannot say
how much.

**Reusing this case.** For the editors and cell models below, BE-Hive predicts that a
wide-window deaminase would make the stop the dominant outcome. Swapping the editor means
re-checking that the rest of the case data still follows:

| Editor | Corrected, no stop | With stop | Intact CDS, of corrected |
|-----------------------|----------------------|-----------|-----------------------------|
| BE4, mES | 79.1% | 6.0% | 93% |
| BE4, HEK293T | 74.1% | 14.5% | 84% |
| eA3A, HEK293T | 44.4% | 18.3% | 71% |
| BE4-CP1028, HEK293T | 45.1% | 30.0% | 60% |
| evoAPOBEC, HEK293T | 17.4% | 48.3% | 26% |
| CDA, HEK293T | 12.8% | 69.2% | 16% |
| AID, HEK293T | 7.8% | 60.2% | 11% |

