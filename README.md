# 22240 CRISPR Exercises

Hands-on gene editing design exercises for DTU course 22240, hosted as a single static site on
GitHub Pages at <https://raphdl.github.io/22240-CRISPR/>. Each exercise is self-contained: its own
case, its own downloadable sequence files, its own Formspree form. The root `index.html` is a hub
linking to each one.

## Structure

```
22240-CRISPR/
├── index.html                     the hub
├── _config.yml                    tells GitHub Pages what not to publish
│
├── base-editing/astante-family/   CRYGD, ABE          student-facing
├── prime-editing/reyes-family/    INS, prime editing  student-facing
├── crispri/high-ldl/              PCSK9, dCas9-KRAB   student-facing
├── safety/                        three cases on one page
├── feedback/  feedback2/          lecture feedback forms
│
└── be/ pe/ cri/ c1/ c2/ c3/ fb/ fb2/    short-link redirects
```

Every student-facing folder holds an `index.html`, the sequence file(s) students download, and an
`assets/` folder where there is media. No answer material lives alongside them.

## Answer keys

**No answer material lives in this repository.** Answer keys, instructor notes and their figures
are kept outside it, because this repo is public and GitHub Pages serves every file in it.

The keys are organised as two files per exercise:

- **`ANSWERS.md`**, the student-facing key, which can be handed out as is.
- **`INSTRUCTOR_NOTES.md`**, with the rubric, the Formspree field names and the notes on what each
  page deliberately withholds.

Keep instructor material out of `ANSWERS.md`. The printable handouts are built straight from those
files, so anything in them reaches students.

`_config.yml` still excludes `_keys/`, and `.git/info/exclude` lists it locally. Both are guards:
if a key folder is ever recreated here by accident, neither Pages nor `git add` will pick it up.

### A caveat about history

Answer files were committed to this repository from 24 September 2026 and removed on 5 December
2026. Removing them from the current tree does not remove them from git history, and this repo is
public, so earlier versions remain recoverable by anyone who looks. Erasing them properly means
rewriting history and force-pushing, which breaks existing clones. Worth doing only if it matters.

## Adding a new exercise

1. Create `<category>/<exercise-name>/` with an `index.html`, the download file(s), and `assets/`
   if needed.
2. Create the key outside this repo, as `ANSWERS.md` plus `INSTRUCTOR_NOTES.md`.
3. Give the form its own Formspree endpoint, so submissions do not land in another exercise's inbox.
4. Add a card to `index.html`, and a short-link folder at the root if you want one. Copy the
   meta-refresh pattern in `be/index.html`.

## Current exercises

| Path | Case | Technique |
|------|------|-----------|
| `base-editing/astante-family/` | Cure the Astante Family | ABE, bystander editing |
| `prime-editing/reyes-family/` | Cure the Reyes Family | prime editing, in-frame deletion |
| `crispri/high-ldl/` | Patient with high LDL | dCas9-KRAB, no variant to correct |
| `safety/` | Three CRISPR stories | regulatory review, three cases |

## Hosting

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.

## Provenance

The safety cases were found by a screening pipeline over ClinVar and Ensembl. That pipeline used to
live in `crispr-safety/` here; it is a research project rather than course material, and it now
belongs in its own repository.
