// Cloudflare's static files ignore Range requests, so players can't skip to a point in a song,
// and the shared table music needs that. This answers them for /music/ only; every other file
// is served directly, without this code.
const BASE = { 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400' };

export default {
  async fetch(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    const file = await env.ASSETS.fetch(new Request(request.url));
    if (file.status !== 200) return file;
    const data = await file.arrayBuffer(), size = data.byteLength;
    const headers = new Headers({ ...BASE, 'Content-Type': file.headers.get('content-type') || 'audio/mpeg' });
    const send = (status, body, length) => {
      headers.set('Content-Length', length);
      return new Response(request.method === 'HEAD' ? null : body, { status, headers });
    };

    // one range only: "bytes=a-b", "bytes=a-" or "bytes=-lastN". Anything else gets the whole file.
    const m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range') || '').trim());
    if (!m || (!m[1] && !m[2]) || (m[1] && m[2] && +m[2] < +m[1])) return send(200, data, size);
    const start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      return send(416, null, 0);
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    return send(206, data.slice(start, end + 1), end - start + 1);
  },
};
