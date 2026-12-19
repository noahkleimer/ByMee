# Deploying ByMe to Netlify
1. Open https://app.netlify.com/start and sign in.
2. Import from GitHub: `noahkleimer/ByMee`, branch `claude/determined-dirac-u9qpqe` (or merge to main first).
3. Settings come from `netlify.toml`: build `npm run build`, publish `dist`.
4. Site settings, Change site name, to pick your `*.netlify.app` URL.
5. Optional env var: `VITE_GENERATOR_URL` (see `.env.example`).
