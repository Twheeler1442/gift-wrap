# Gift Wrap

[**Open both guides**](https://twheeler1442.github.io/gift-wrap/)

[![Open Wrap Measure](https://img.shields.io/badge/OPEN-Wrap_Measure-50293e?style=for-the-badge)](https://twheeler1442.github.io/gift-wrap/quick/)
[![Open Wrap Studio](https://img.shields.io/badge/OPEN-Wrap_Studio-214f40?style=for-the-badge)](https://twheeler1442.github.io/gift-wrap/studio/)

## [Wrap Measure · Quick guide](https://twheeler1442.github.io/gift-wrap/quick/)

Enter the length, width and height of your gift, the roll width and the seam allowance in inches or centimeters. See how far to unroll, where to put the box and how to fold it. Print the guide to take to the wrapping table.

| Classic box | Japanese 45° | Japanese kimono |
| --- | --- | --- |
| ![Folded ends](quick/classic-5.webp) | ![Diamond fold](quick/diagonal-5.webp) | ![Layered collar](quick/kimono-5.webp) |

Also includes accordion pleats and a joined-sheet plan (2 to 6 panels) for oversized boxes. The pictures are AI-generated examples. Use the scaled drawing for placement and dry-fit decorative wraps before trimming.

## [Wrap Studio · Interactive guide](https://twheeler1442.github.io/gift-wrap/studio/)

**Guided** shows one move at a time. Drag the gold flap, tap it, or press the button. Drag anywhere else to turn the gift. **Watch** plays the whole wrap.

- The box wrap runs on real folding geometry sized to your box: 4 folds for the long sides, then 6 moves for each end.
- The other 19 techniques use a simplified practice diagram that keeps your finished folds on screen.
- **Free folding** has the full toolset: custom creases, corner tucks, exact angles, gift placement.
- Send a box from Wrap Measure to Wrap Studio and back. Your setup and progress stay in your browser.

End tucks and contact are approximate. Paper thickness and crumpling are not modeled.

## Run locally

Download and extract the repository or clone it. From the repository root, run:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The studio loads JavaScript modules and a local JSON file, so serve it over HTTP. No build or package installation is required.

Run the geometry checks with `node --test tests/*.mjs` (Node 20 or newer).

GitHub Pages serves the repository root on `main`. The launcher is `index.html`, the calculator is under `quick/`, and the practice app is under `studio/`.
