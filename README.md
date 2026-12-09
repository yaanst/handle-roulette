# Handle Roulette

Generates a fresh AdjectiveNoun username (IdealSquid, RagingFork, FabulousTeapot) so you never reuse one identity across sites.

- Static page: `index.html`, `app.js`, `style.css`, `words.js`. No build step.
- Randomness from `crypto.getRandomValues` with rejection sampling (no modulo bias).
- No tracking, no cookies, no external requests (enforced by a Content-Security-Policy). History lives in memory only.
- Edit `words.js` to add or remove words.

Deployed to GitHub Pages by `.github/workflows/pages.yml` (Settings, Pages, Source: **GitHub Actions**).

When you change `app.js`, `style.css` or `words.js`, bump the `?v=` number on their tags in `index.html` so browsers fetch the new version.
