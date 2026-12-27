# Gift Wrap

[**Open both guides**](https://twheeler1442.github.io/gift-wrap/)

[![Click to use the quick guide](https://img.shields.io/badge/CLICK_TO_USE-Quick_Guide-50293e?style=for-the-badge)](https://twheeler1442.github.io/gift-wrap/quick/)
[![Click to use the interactive guide](https://img.shields.io/badge/CLICK_TO_USE-Interactive_Guide-214f40?style=for-the-badge)](https://twheeler1442.github.io/gift-wrap/studio/)

## [Wrap Measure · Quick guide](https://twheeler1442.github.io/gift-wrap/quick/)

Enter the length, width and height of your gift, the roll width and the seam allowance in inches or centimeters. See how far to unroll, where to put the box and how to fold it. Print the guide to take to the wrapping table.

| Classic box | Japanese 45° | Japanese kimono |
| --- | --- | --- |
| ![Folded ends](quick/classic-5.webp) | ![Diamond fold](quick/diagonal-5.webp) | ![Layered collar](quick/kimono-5.webp) |

Also includes accordion pleats and a two-sheet plan for oversized boxes. The pictures are AI-generated examples. Use the scaled drawing for placement and dry-fit decorative wraps before trimming.

## [Wrap Studio · Interactive guide](https://twheeler1442.github.io/gift-wrap/studio/)

- Pick a shape and dimensions, then follow the highlighted moves or draw your own creases.
- Fold up against a box edge, fold over the top, then choose **Fold in the ends**. Use **Practice ends** to skip ahead on a fresh classic box.
- Drag the handles, snap creases, undo or redo folds, and orbit with the arrow buttons or keyboard. Pan with Space + drag or two fingers.
- Explore 20 techniques with guided exercises, replayable demonstrations and a paper and ribbon preview.

The 3D workspace models hinged paper panels. End tucks and contact are approximate. The walkthroughs use simplified diagrams for individual motions. Completion progress stays in your browser.

## Run locally

Download and extract the repository or clone it. From the repository root, run:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The studio loads JavaScript modules and a local JSON file, so serve it over HTTP. No build or package installation is required.

GitHub Pages serves the repository root on `main`. The launcher is `index.html`, the calculator is under `quick/`, and the practice app is under `studio/`.
