# Render deployment

Deploy this Next.js app as a **Node web service**, with the repository's `main` branch as its source.

- Build command: `npm ci --include=dev && npm run build`
- Start command: `npm start`
- Health check path: `/`
- Automatic deployments: enabled for the connected GitHub repository.

The start script binds to `0.0.0.0`; Next.js reads Render's `PORT` environment variable. Set `NODE_VERSION` to a compatible supported Node release (the existing production build uses Node 26).

Render supplies `RENDER_EXTERNAL_URL`, which the app uses for metadata, sitemap and robots. Set `NEXT_PUBLIC_SITE_URL` only if overriding this with your final custom domain. Do not copy the Vercel production origin into the Render service.

For contact email delivery, configure `RESEND_API_KEY`, `EMAIL_FROM`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` directly in the Render environment settings. Enquiries are addressed to `company.email` in `src/data/site.ts`. Without provider credentials, the site works but the form reports that email delivery is unavailable.

No database or persistent disk is required for the website itself. A public repository URL alone may not enable automatic deployment; connect the intended GitHub account in Render for Git-backed deployments.
