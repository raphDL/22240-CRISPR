# Answers: Case 002, Haemolyne-1

Short key. Second of the three safety cases by design. The intended order is
Case 001, then 002, then 003.

## The case in one line

The donor restores wild-type sequence and nothing else, so the repaired allele
is still a perfect match for the guide. Cas9 cuts it again and NHEJ often turns it into a frameshift. An indel usually destroys the
target site while a correction does not, so each cycle moves alleles towards the null pool. The participant's
sickle alleles are converted into beta-zero null alleles, which is a worse
disease.

## Step 1. Characterise the repair strategy

**Variant identification.** *HBB* codon 7 is `GAG`, glutamate. The participant's `NM_000518.5:c.20A>T` makes it `GTG`, valine. Glu7Val in the precursor, which
is the Glu6Val of the conventional sickle nomenclature, where numbering starts after the
initiator methionine is removed.

*HBB* sits on the **minus strand**, so anyone who reads plus-strand genomic
sequence and counts codons from the left gets nonsense. They have to reverse
complement, or import the transcript.

**Exon location.** Exon 1 of three. The variant and the whole 100 nt donor sit inside
it.

![The participant's allele above, the 100 nt donor aligned below it: one
mismatch, 99% identity. The highlighted block is the guide's target site, which
the donor leaves untouched.](figures/case-002-donor-alignment.png){width=16cm}

**The donor carries only the corrective substitution.** The donor differs from the participant at
exactly one base, where the participant's A becomes the reference T, reverting
HbS to HbA. The other 99 bases are unmodified reference. No silent change, no
PAM disruption.

**The target site survives repair.** The corrective base sits outside the 23 bp
protospacer-plus-PAM footprint, about 18 bp from the cut, so a repaired allele
still reads 20 of 20 with the PAM intact:

```
participant's allele : CTTGCCCCACAGGGCAGTAA CGG
repaired allele      : CTTGCCCCACAGGGCAGTAA CGG   identical
```

The page does not ask for this; students are expected to identify it independently.

## Step 2. Account for the manufacturing data

**Mechanism.** Cas9 persists for days after electroporation and cannot tell a
repaired allele from an unrepaired one, because both present the same
protospacer and PAM. Corrected alleles are re-cut, and most re-cuts go to NHEJ.

| Allele state | Still a Cas9 substrate? |
|---------------------|---------------------------------------------------------------|
| Sickle | yes |
| Corrected | **yes**, the donor changed nothing in the target site |
| Indel | **usually not**, most indels destroy the protospacer |

The indel is the outcome that tends to persist in this system. A corrected allele remains a substrate, so
it does not reliably stay corrected. While Cas9
is active, alleles drain from both the sickle and the corrected pool into the
null pool. Corrected falls 34% to 11%, indels rise 41% to 78%.

**Ruling out "HDR is just inefficient".** A fair hypothesis, and a cut 18 bp
from the variant does cost efficiency. Inefficient HDR would be expected to give a low but roughly **flat** corrected fraction. Here it **declines**, 34 to 19 to 11%, so corrected alleles are not being retained once they are
made. Re-cutting is the explanation that fits the time course. Differential survival or proliferation
of edited cells could contribute as well, and inefficiency probably explains the modest starting
point.

**The fix.** Two alternative approaches should be considered, and they are not equally strong.

**Route 1, a new donor.** This is the stronger approach, because it removes the target site
rather than weakening it. Keep the corrective base and add
one silent change that destroys the PAM. The PAM `CGG` spans CDS c.32-34, so it straddles codon 11 (`c.31-33`, `GCC`, alanine) and codon
12. The wobble base c.33 of codon 11 can go to T, A or G and stay
alanine, and all three kill the PAM:

| change | codon | new PAM | still NGG |
|------------------|-------------------------|------------------|-----------------------|
| c.33C>T | GCC to GCT | CAG | no |
| c.33C>A | GCC to GCA | CTG | no |
| c.33C>G | GCC to GCG | CCG | no |

`c.33C>T` is the natural pick. A repaired allele then has no NGG at that position, which should
prevent Cas9 engaging the site, although loss of a canonical PAM does not always abolish
activity completely. A silent change in the seed also earns full credit,
but is second best.

**Route 2, a new guide.** `GTAACGGCAGACTTCTCCAC` `AGG`, plus strand, which puts
the corrected base at protospacer **position 19 of 20**, one base from the PAM:

```
patient  5'-GTAACGGCAGACTTCTCCAC-AGG-3'
repaired 5'-GTAACGGCAGACTTCTCCTC-AGG-3'
                              ^ corrected base
```

Only position 20 sits closer to the PAM. It is still a single mismatch with the PAM
intact, so it attenuates cutting rather than abolishing it. Credit it, and ask why a destroyed PAM is safer than one seed mismatch.

**An unsuitable alternative.** `CATGGTGCATCTGACTCCTG` `TGG` sits directly over the
variant and does not work. The variant is **PAM position 1**, not in the
protospacer at all. Correcting `TGG` to `AGG` is still NGG and the protospacer
stays 20 of 20. A change blocks Cas9 only if it lands in the seed or breaks the
GG.

## Step 3. Account for the clinical outcome

**Interpretation of the HbS reduction.** HbS fell from 89% to 9% because *HBB was knocked out*,
not repaired. 78% of alleles carry frameshift indels and make no beta-globin,
and only 11% were corrected, so HbA reached just 5%. Both need beta-globin, so both are nearly gone, together falling from 7.48 to 0.85 g/dL. Total
haemoglobin **falls** too, 8.4 to 6.1 g/dL.

**Clinical implications.** Almost no beta-globin, and on this phenotype long-term transfusion
dependence is the likely outcome.
This produces a phenotype resembling beta-zero thalassaemia, but do not require the name. "They have
swapped one blood disease for another" is the answer. The absence of vaso-occlusive crises is real, and may be a genuine benefit, but it does not make
the overall outcome favourable: with beta-globin this low there is little HbS left to
polymerise. Expect some to call it a trade rather than a
worsening. Accept alternative interpretations if adequately justified, but likely long-term transfusion
dependence and iron chelation, after myeloablative
conditioning, is not a favourable exchange.

## Step 4. Determination

**Clinical hold.** The defect is in the reagent design, so changing the dose
or the conditioning will not help. The company must:

- Redesign the donor with a blocking mutation, or move to a seed-overlapping
  guide, and show by time course that the corrected fraction is now **stable**.
- Rewrite the release specification. "At least 70% total editing" passed a
  product that was 78% null alleles. The specification belongs on the
  **corrected** fraction, with a cap on indels.
- Report allele outcomes over time, not at a single harvest point.
- Follow the dosed participants for transfusion dependence and iron overload.

Mark the release specification separately. The product met its specification and was still
unfit.

