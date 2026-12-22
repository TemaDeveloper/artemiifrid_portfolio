# Portfolio

The portfolio of Artemii Fridriksen: https://temadeveloper.github.io/artemiifrid_portfolio/

One page of plain HTML, CSS and JavaScript modules. No framework and no build step.

## Run it

```bash
python3 -m http.server 4173 --directory src
```

Then open http://localhost:4173.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/index.html` | All the text. It reads without JavaScript. |
| `src/css/site.css` | Sizes, colours and times named once at the top, then parts, page, motion and settings. |
| `src/js/main.js` | The bar, the drawing that changes as you read, the project row and the panel for the resume and letters. |
| `src/js/pictures.js` | The drawings the dots gather into. |
| `src/js/lib/` | The dot field, the spring, the panel that can be pulled, and small shared pieces. |
| `src/assets/resume.webp` | A picture of the resume PDF. Replace both together. |
| `src/assets/sites/` | Pictures of the live sites, at desktop and phone size. |
| `src/assets/papers/` | Letters and certificates, each with a picture. |

## Publish

A push to `main` publishes `src/` to GitHub Pages.
