# Utopia landing page

The public Cloudflare landing endpoint is served by
`cloudflare/landing-worker.mjs` and reads this repository's `main` branch.
The Windows installer and `downloads/release.json` must always be updated as
the same release; never publish an installer that was built from different
desktop source.
