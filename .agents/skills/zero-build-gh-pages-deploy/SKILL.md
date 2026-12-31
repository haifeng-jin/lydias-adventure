---
name: zero-build-gh-pages-deploy
description: >-
  Use this skill when preparing releases, bumping cache-busting asset versions,
  committing rollback-safe revisions, or pushing Lydia's Adventure to GitHub
  Pages.
---

# Zero-Build GitHub Pages Deployment

## Repository Requirements

- Pure HTML/CSS/JS — no bundler or build step required.
- Keep `.nojekyll` at the repository root so GitHub Pages serves every asset directly.
- Keep `manifest.webmanifest`, `favicon.ico`, and `icons/` referenced with relative paths (compatible with subpath hosting like `/lydias-adventure/`).

## Cache-Busting Checklist

Browser and iOS Home Screen caches hold onto static `.js`, `.css`, and icon files aggressively. On **every** deployed revision:

1. Bump **all** `?v=YYYYMMDD-NN` query strings uniformly in [index.html](../../../index.html) (CSS, every `<script>`, icons, and `manifest.webmanifest`).
2. Remind the user to tap the in-app **刷新** button if their browser is still running an older cached version.

## Clean Commit & Push Workflow

1. Run `git status` and `git diff --stat` to confirm:
   - Only intended source files and required `audio/*.wav` / `icons/*` assets are modified/added.
   - No temporary test scripts, scratch logs, or generated reference concept-art images leaked into the repo.
2. Keep commits focused and descriptive so art or feature experiments can be rolled back cleanly if needed.
3. Verify relevant test suites and screenshots **before** committing and pushing to `origin/main`.
4. If `git push` hits sandbox DNS errors, retry only `git push` with network access enabled.
