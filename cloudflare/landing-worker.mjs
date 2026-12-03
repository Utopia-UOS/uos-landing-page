// Cloudflare-hosted entry point for the public landing page. The source of
// truth remains this repository's main branch, so it can be edited from any
// development environment with GitHub access.
const SOURCE = 'https://raw.githubusercontent.com/Eshgin10/uos-landing-page/main/';
const METHODS = new Set(['GET', 'HEAD']);

function safePath(url) {
  try {
    const path = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    if (!path || path.split('/').some(part => part === '.' || part === '..')) return null;
    return path;
  } catch {
    return null;
  }
}

export default {
  async fetch(request) {
    if (!METHODS.has(request.method)) {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const path = safePath(new URL(request.url));
    if (!path) return new Response('Not found', { status: 404 });

    const upstream = await fetch(new URL(path, SOURCE), {
      headers: { 'User-Agent': 'Utopia-Landing/1.0' }
    });
    if (!upstream.ok) return new Response('Not found', { status: upstream.status === 404 ? 404 : 502 });

    const headers = new Headers();
    for (const name of ['content-type', 'content-length', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    headers.set('Cache-Control', path === 'index.html' ? 'no-cache' : 'public, max-age=3600');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(request.method === 'HEAD' ? null : upstream.body, { status: 200, headers });
  }
};
