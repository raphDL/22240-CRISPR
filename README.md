# 22240 CRISPR Exercises

Hands-on gene editing design exercises for DTU course 22240, hosted as a single static site on
GitHub Pages at <https://raphdl.github.io/22240-CRISPR/>. Each exercise is self-contained: its own
case, its own downloadable sequence files, its own Formspree form. The root `index.html` is a hub
linking to each one.

## Structure

Three folders at the root, one per kind of thing:

```
22240-CRISPR/
├── index.html                  the hub
├── _config.yml                 what GitHub Pages publishes and what it does not
│
├── exercises/
│   ├── base-editing/           CRYGD, ABE
│   ├── prime-editing/          INS, prime editing
│   ├── crispri/                PCSK9, dCas9-KRAB
│   └── safety/                 three regulatory cases on one page
│
├── feedback/
│   ├── lectures-1-2/
│   └── lectures-3-4/
│
├── _links/                     short links and old URLs, one file each
└── _keys/                      answer material, not published
```

Every exercise folder holds an `index.html`, the sequence file(s) students download, and an
`assets/` folder where there is media. No answer material lives alongside them.

## Links

`_links/` holds one small file per URL that is not where its page lives. Each file sets its own
`permalink` and redirects, so `_links/be.html` is served at `/be/` without a `be/` folder at the
root. Two kinds live there:

- **Short links** handed out in class: `/be/`, `/pe/`, `/cri/`, `/c1/`, `/c2/`, `/c3/`, `/fb/`,
  `/fb2/`. The case links keep their anchor, so `/c2/` still lands on case 002.
- **Old URLs** from before the reorganisation, among them `/base-editing/astante-family/`,
  `/crispri/high-ldl/`, `/safety/`, `/safety/case-001/` and `/feedback2/`. Anything already shared
  on Learn or printed on a slide keeps working.

Adding a link means adding one file; copy `_links/be.html` and change the `permalink` and the
target. The target is relative, so count the `../` to match the permalink's depth.

## Answer keys

Answer material lives in `_keys/`, mirroring `exercises/`, two files per exercise:

- **`ANSWERS.md`**, the student-facing key, which can be handed out as is.
- **`INSTRUCTOR_NOTES.md`**, with the rubric, the Formspree field names and the notes on what each
  page deliberately withholds.

Keep instructor material out of `ANSWERS.md`. The printable handouts are built straight from those
files, so anything in them reaches students.

These are practice exercises and the keys are not treated as secret. `_config.yml` still keeps
`_keys/` out of the published site, not for secrecy but because a raw `.md` served over HTTP reads
poorly; hand out the generated PDFs instead. The files are browsable here in the repository.

## Adding a new exercise

1. Create `exercises/<name>/` with an `index.html`, the download file(s), and `assets/` if needed.
2. Create `_keys/<name>/` with `ANSWERS.md` plus `INSTRUCTOR_NOTES.md`.
3. Give the form its own Formspree endpoint, so submissions do not land in another exercise's inbox.
4. Add a card to `index.html`, and a short link in `_links/` if you want one.

## Current exercises

| Path | Short link | Case | Technique |
|------|------------|------|-----------|
| `exercises/base-editing/` | `/be/` | Cure the Astante Family | ABE, bystander editing |
| `exercises/prime-editing/` | `/pe/` | Cure the Reyes Family | prime editing, in-frame deletion |
| `exercises/crispri/` | `/cri/` | Patient with high LDL | dCas9-KRAB, no variant to correct |
| `exercises/safety/` | `/c1/` `/c2/` `/c3/` | Three CRISPR stories | regulatory review, three cases |

## Hosting

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.

## Provenance

The safety cases were found by a screening pipeline over ClinVar and Ensembl. That pipeline used to
live in `crispr-safety/` here; it is a research project rather than course material, and it now
belongs in its own repository.
