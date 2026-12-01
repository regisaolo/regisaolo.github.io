# Regis AOLO — academic website

Source for https://regisaolo.github.io/.

This is a plain, responsive website with a white background, black text, blue links, and system fonts. It is served directly by GitHub Pages. No installation or build step is required.

## Files

- `index.html`: English website, with English CV downloads.
- `fr.html`: French website, with French CV downloads. Both pages have a language switch in the header.
- `styles.css`: typography, layout, responsive sizes, print layout, and the portrait crop.
- `script.js`: the current copyright year and section-preserving language navigation. Both language versions also work without JavaScript.
- `assets/regis-aolo.webp`: the supplied original photograph, displayed through a rectangular CSS crop. The crop includes the full head and collar, excluding the timestamp below. No retouching is applied.
- `assets/favicon.svg`: browser tab icon.
- `docs/`: existing CV and bibliography files.
- `404.html`: page for missing addresses.
- `robots.txt` and `sitemap.xml`: crawler settings and sitemap.
- `.nojekyll`: direct static serving on GitHub Pages.

Keep the Google ownership verification file at the root of the repository.

## Updating the site

Edit the relevant section in `index.html`. Add papers as list items in `paper-list` and talks as entries in `talk-list`, with the most recent talk first. Use public PDF, arXiv, or journal links when available. The existing manuscript status is retained.

The thesis paragraph links to Faustin Adiceam’s personal website:
https://sites.google.com/site/fadiceammaths/.

The English CV section links to `docs/regis-aolo-cv-en.pdf` (short, one page) and `docs/regis-aolo-cv-en-extended.pdf` (extended, two pages). The French CV section uses the corresponding `-fr` files. Each PDF is compiled from the standalone `.tex` file with the same stem, linked next to it on the website. All CVs use black type on white A4 pages. The historical `docs/regis-aolo-cv.pdf`, `docs/regis-aolo-cv-extended.pdf`, and `docs/regis-aolo-cv.tex` remain French aliases.

Compile an individual CV twice with pdfLaTeX, for example:

```sh
cd docs
pdflatex -interaction=nonstopmode -halt-on-error regis-aolo-cv-en.tex
pdflatex -interaction=nonstopmode -halt-on-error regis-aolo-cv-en.tex
```

A standard TeX Live or MiKTeX installation supplies the required packages. Update the displayed revision date and PDF query suffix when replacing the CVs. When editing website content, update both `index.html` and `fr.html`, keeping section IDs aligned so that the language switch can preserve the current section.


The displayed email address keeps the existing `[dot]` and `[at]` notation.

The portrait frame is controlled by `.portrait` and `.portrait img` in `styles.css`. Its crop scales proportionally on phones, tablets, and larger screens. To replace the photograph, update the image and adjust those rules as needed.

When changing content, update the footer date and `sitemap.xml`. The query suffix on the CSS and JavaScript links can be updated when changing those files to refresh browser caches.

## Publishing

Commit changes to the branch used by GitHub Pages (currently `main`). GitHub Pages publishes the files from the repository root. Keep existing domain and ownership verification settings in place.

