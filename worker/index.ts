// KyrosHub on Cloudflare Workers.
//
// The Express server is gone: the hub is a static link page, so there
// is nothing for a server to do. The built client is served as static
// assets (wrangler.toml [assets]); every request falls through to the
// asset binding, which serves index.html for the SPA routes
// (not_found_handling = "single-page-application").
//
// The four cards on the page link out to the other Kyros apps. Only
// KyrosMindmap has a live home so far
// (kyrosmindmap.nomadthegrey71.workers.dev); the other three still
// point at their old Replit addresses, which 404 since Replit shut
// those deployments down. Repoint each card when its app moves.

interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return env.ASSETS.fetch(request);
  },
};
