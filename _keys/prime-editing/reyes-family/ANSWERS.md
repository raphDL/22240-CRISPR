# Answers: Cure the Reyes Family

Short key. The full reasoning, the verification and the grading notes are in
`INSTRUCTOR_NOTES.md`.

## 1. Which gene is this?

**INS** (insulin), `NM_000207.3`.

BLAST the patient FASTA against the core nucleotide database.

![Two hits tie at the top: the INS RefSeqGene `NG_007114.1` and the INS-IGF2 readthrough locus
`NG_050578.1`, which contains the same region. INS is the gene that matters. Identity is 99.83%
over 100% of a 1,748 bp query, which is exactly a three-base
deletion.](figures/blast-ins.png){width=16cm}

Preproinsulin, 110 aa, made in pancreatic beta cells and cleaved to mature insulin, which lowers
blood glucose. That matches the case. Severe, persistent hyperglycaemia in the first weeks of life raises
permanent neonatal diabetes, which the further findings would need to confirm, and INS is one of
its established causes. The variant in this exercise is invented; the gene, the sequence and the
disease mechanism are real.

## 2. Bring it into Benchling

Practical step; no written answer required.

## 3. Find the variant

| | |
|-------------------------------|-----------------------------------------------------|
| Type of change | **Deletion** |
| Affected amino acid | **Val** |
| Position | **42** (B18 in mature B-chain numbering) |

Three bases, `GTG`, are missing: `c.124_126del`, `p.Val42del`. It is **in frame**, so the reading
frame survives and everything downstream is still translated. In the patient FASTA the junction sits between nt 447 and 448.

![The patient aligned to the reference, with the three-base gap marked. The translation above
reads A L Y L **V** C G E R; below it the patient reads A L Y L C G E R, so Val drops out and
the frame continues unbroken. The template here is the INS-IGF2 readthrough transcript, whose
residue numbering matches preproinsulin across this
region.](figures/alignment-deletion.png){width=16cm}

Why it is problematic: insulin's three disulfide bonds use the cysteines at residues 31, 43, 95,
96, 100 and 109. Val42 sits immediately before Cys43 (B19). Removing one residue immediately before a bonding
cysteine would be expected to shift the local backbone, which plausibly prevents that cysteine
pairing correctly as proinsulin folds. This is a reasonable inference from the position, not a
demonstrated mechanism for this variant. Misfolded proinsulin triggers ER stress and beta cell dysfunction, which is a
real, well-established route to permanent neonatal diabetes.

## 4. Choose your editor

**Prime editor.**

A CBE and an ABE install substitutions only: C to T, or A to G, or their strand complements.
They can convert more than one base inside the editing window, but they cannot restore deleted
nucleotides. Nothing here has been substituted: three bases are absent, so there is no base for
a deaminase to act on. Only an editor that can
write new sequence applies, which means prime editing (or HDR).

In the Astante case a base editor was the right answer and the question was which one. Here no
base editor applies.

## 5 and 6. Design the pegRNA, one per strand

There is no single correct answer: prime editing tolerates a range of nick-to-edit distances and
works from either strand, so many spacer and PAM choices near the deletion are legitimate. The nick should land reasonably close to the deletion. About 15 nt is a working guideline rather
than a limit, and efficiency falls off gradually with distance. The PBS and RTT together have to
write `GTG` back, or `CAC` if they worked on the minus strand.

Two designs, on plus-strand coordinates of the patient FASTA. All oligonucleotides are written
5′ to 3′. The PBS anneals to the nicked strand and primes synthesis; the RTT is the template
that encodes the intended edit.

### Plus strand

| | |
|---------------------------------|---------------------------------------------------|
| Spacer | `GTGGAAGCTCTCTACCTATG` (nt 430-449) |
| PAM | `CGG` (nt 450-452) |
| Nick | between nt 446 and 447, immediately at the deletion |
| PBS, 10 nt | `AGGTAGAGAG` |
| RTT, 16 nt | `TCGTTCCCCGCACACT` |
| pegRNA 3′ extension (RTT + PBS) | `TCGTTCCCCGCACACTAGGTAGAGAG` |

Read forward from the nick, the RTT encodes the one base already present and unaffected (`A`),
then the restored codon `GTG`, then a 12 nt homology arm matching the sequence just downstream.
The RTT you write is the reverse complement of that.

### Minus strand

| | |
|--------------------------|----------------------------------------------------------|
| Spacer | `AGAAGCCTCGTTCCCCGCAT` (plus-strand nt 447-466) |
| PAM | `AGG` (the plus strand reads `CCT` at nt 444-446) |
| PBS, 10 nt | `CGGGGAACGA` |
| RTT, 17 nt | `GCTCTCTACCTAGTGTG` |
| pegRNA 3′ extension | `GCTCTCTACCTAGTGTGCGGGGAACGA` |

![The design A 3′ extension, reverse complemented, aligned back to the reference. The 26 nt
oligo `CTCTCTACCTAGTGTGCGGGGAACGA` matches with zero mismatches, because the RTT encodes the corrected sequence rather than the
patient's.](figures/pbs-rtt-alignment.png){width=15cm}

Both designs were validated in silico: applying each one's PBS and RTT at its nick rebuilds the
wild-type sequence base for base, on both strands independently.

**Expected edit**, plus strand: `...CTCTCTACCTA---TGCGGGG...` becomes
`...CTCTCTACCTA`**`GTG`**`TGCGGGG...`, with the three restored bases marked. On the minus strand the
same correction reads as inserting `CAC`. Your own flanking sequence will differ if you chose a
different PAM.

A base editor needs a base of the right identity already present on the strand it reads. A prime
editor writes the sequence itself, so neither strand is ruled out on chemistry, although the two
designs will not necessarily edit with equal efficiency.

## 7. Successful therapy?

**Maybe.** There is no single unavoidable caveat here, as there was in the Astante case, so a
good answer names real limitations, including those beyond the editing chemistry:

- **Delivery to beta cells.** The target tissue is pancreatic beta cells, and getting a large
  editor into them at useful efficiency is the hardest part of the proposal. A Cas9 and reverse
  transcriptase fusion plus a pegRNA exceeds the packaging limit of AAV.
- **Editing efficiency.** Prime editing is generally less efficient than base editing, and the
  fraction of beta cells that would have to be corrected to restore insulin secretion is not known
  from anything in the case.
- **Outcome distribution.** Correct edit against indel against unedited has to be measured at this
  site rather than assumed, and the unintended outcomes include indels at the nick.
- **Functional readout.** Whether corrected cells fold proinsulin properly and secrete insulin in response to glucose.

An unqualified **Yes** is insufficient.
