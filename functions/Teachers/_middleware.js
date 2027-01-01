// Canonical teacher navigation on the student deployment. Do not redirect
// imports, fetched HTML fragments, embeds, or non-navigation methods.
export async function onRequest(context) {
  const request = context.request;
  const url = new URL(request.url);
  if (url.hostname !== 'students.willenaenglish.com' ||
      !/^\/Teachers(?:\/|$)/.test(url.pathname) ||
      !['GET','HEAD'].includes(request.method)) return context.next();

  const dest = request.headers.get('Sec-Fetch-Dest');
  const mode = request.headers.get('Sec-Fetch-Mode');
  if (dest && dest !== 'document') return context.next();
  if (mode && mode !== 'navigate') return context.next();

  // Non-browser clients may omit Fetch Metadata. Only redirect document-like
  // paths, not JavaScript, CSS, image, audio, font or JSON requests.
  const tail = url.pathname.split('/').filter(Boolean).at(-1) || '';
  if (/\.[^/]+$/.test(tail) && !/\.html?$/i.test(tail)) return context.next();

  const accept = request.headers.get('Accept') || '';
  if (!dest && accept && !/text\/html|application\/xhtml\+xml|\*\/\*/i.test(accept)) return context.next();

  // The shared teacher dashboard is at /Teachers/ (the dashboard-v2 shell
  // itself used an intermediate redirect). Preserve actual tool paths.
  if (/^\/Teachers(?:\/index(?:\.html)?|\/dashboard-v2(?:\/index(?:\.html)?)?)?\/?$/.test(url.pathname)) {
    url.pathname = '/Teachers/';
  }
  url.protocol = 'https:';
  url.hostname = 'teachers.willenaenglish.com';
  url.port = '';
  return new Response(null, {status:302, headers:{Location:url.href,'Cache-Control':'no-store'}});
}
