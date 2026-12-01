# Regis AOLO — academic website

Source for https://regisaolo.github.io/.

This is a plain, responsive website with a white background, black text, blue links, and system fonts. It is served directly by GitHub Pages. No installation or build step is required.

## Files

- `index.html`: biography, thesis, papers, talks, teaching, CV link, and contact details.
- `styles.css`: typography, layout, responsive sizes, print layout, and the portrait crop.
- `script.js`: the current copyright year. All content and navigation work without it.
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

The CV section links to `docs/regis-aolo-cv.pdf` (short, one page) and `docs/regis-aolo-cv-extended.pdf` (extended, two pages). Both are in French and use black type on white A4 pages. The original CV URL remains valid. Update the displayed revision date and the download query suffix when replacing the PDFs.


The displayed email address keeps the existing `[dot]` and `[at]` notation.

The portrait frame is controlled by `.portrait` and `.portrait img` in `styles.css`. Its crop scales proportionally on phones, tablets, and larger screens. To replace the photograph, update the image and adjust those rules as needed.

When changing content, update the footer date and `sitemap.xml`. The query suffix on the CSS and JavaScript links can be updated when changing those files to refresh browser caches.

## Publishing

Commit changes to the branch used by GitHub Pages (currently `main`). GitHub Pages publishes the files from the repository root. Keep existing domain and ownership verification settings in place.
