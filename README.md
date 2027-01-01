# Kawtar Surprise

Two independent, frontend-only experiences built with React, Vite, GSAP, and Canvas:

- `/` - the New Year surprise
- `/letter.html` - the personal letter

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The result is written to `dist/` and includes `index.html` and `letter.html`.

The letter page uses a quiet, original ambient sound synthesized in the browser. It starts only after the envelope is opened and can be paused or resumed; no music file is required.

## GitHub Pages

This project uses `base: './'`, so built assets are relative and both pages work under a repository subpath.

1. Push the repository to GitHub.
2. Open **Settings > Pages**.
3. Set **Source** to **GitHub Actions**.
4. In **Actions**, run **Deploy to GitHub Pages** (or push a new commit) and confirm both jobs succeed.
5. Once deployed, share:
   - `https://USERNAME.github.io/REPOSITORY/`
   - `https://USERNAME.github.io/REPOSITORY/letter.html`
