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
├── be/ pe/ cri/ c1/ c2/ c3/ fb/ fb2/    short-link redirects
│
└── _keys/                         NOT PUBLISHED. Answer keys and instructor notes.
    ├── base-editing/astante-family/{ANSWERS.md, INSTRUCTOR_NOTES.md, figures/}
    ├── prime-editing/reyes-family/{ANSWERS.md, INSTRUCTOR_NOTES.md, figures/}
    ├── crispri/high-ldl/{ANSWERS.md, INSTRUCTOR_NOTES.md, figures/}
    └── safety/case-001|case-002|case-003/{ANSWERS.md, INSTRUCTOR_NOTES.md, figures/}
```

Every student-facing folder holds an `index.html`, the sequence file(s) students download, and an
`assets/` folder where there is media. No answer material lives alongside them.

## Answer keys

Each exercise has exactly two key files in `_keys/`, and the split is load-bearing:

- **`ANSWERS.md`** is the student-facing key. It can be handed out as is.
- **`INSTRUCTOR_NOTES.md`** is yours: rubric, the Formspree field names, and the notes on what each
  page deliberately withholds.

Keep instructor material out of `ANSWERS.md`. The handouts are built straight from those files, so
anything in them reaches students.

### Why `_keys/` and not a normal folder

GitHub Pages serves every file in the repository, so `.../base-editing/astante-family/ANSWERS.md`
used to return HTTP 200 to anyone who guessed it. Jekyll skips directories whose name starts with
an underscore, and `_config.yml` lists `_keys/` explicitly as well.

**This stops the public site serving them. It does not hide them from the repository itself.**
This repo is public, so anyone browsing it on github.com can still read `_keys/`. If that matters,
move `_keys/` to a private repository.

## Adding a new exercise

1. Create `<category>/<exercise-name>/` with an `index.html`, the download file(s), and `assets/`
   if needed.
2. Create `_keys/<category>/<exercise-name>/` with `ANSWERS.md` and `INSTRUCTOR_NOTES.md`.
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
