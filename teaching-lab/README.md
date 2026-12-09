# Nature’s Genetic Experiments

Open the [public Teaching Lab activity](https://raphdl.github.io/22240-CRISPR/teaching-lab/). The [alternate student link](https://natures-genetic-experiments-dtu-student.comfortingbadger64.chatgpt.site/) and its [existing QR code](https://natures-genetic-experiments-dtu-student.comfortingbadger64.chatgpt.site/student-qr.png) also work without sign-in.

The standalone `index.html` includes the world map, 11 discovery stories and the five-minute group activity. It also opens directly in a browser for offline use. The lecturer edition is hosted separately.

## Clinical investigation

Open the [four-minute HEART-1 activity](https://raphdl.github.io/22240-CRISPR/teaching-lab/clinical.html). It uses approximate values digitised from the original 2024 ESGCT presentation. The student edition contains the graph, timer and response fields. Lecturer reveals are hosted separately.

## Virtual CRISPR Lab

Open the [three-minute fictional PCSK9 simulation](https://raphdl.github.io/22240-CRISPR/teaching-lab/lab.html). The lab works offline and saves runs and discussion notes in the current browser tab. Lecturer feedback is hosted separately.

## Edit and build

From `teaching-lab/`, run `node _source/build.cjs --student index.html` to rebuild the atlas and both investigations. Node.js is the only build requirement.

- `_source/dist/variants.json` contains the evidence and original references.
- `_source/dist/editorial.js` contains story titles and summaries.
- `_source/dist/figures.js` contains the schematic illustrations.
- `_source/dist/style.css`, `_source/dist/app.js` and `_source/index.template.html` define the interface.

D3, TopoJSON Client and Natural Earth boundaries via world-atlas are bundled. Their license notices are in `_source/dist/`.

## The Kuru Mystery

[Open the public activity](https://raphdl.github.io/22240-CRISPR/teaching-lab/kuru.html). Participant records and carrier frequencies are fictional teaching data.
