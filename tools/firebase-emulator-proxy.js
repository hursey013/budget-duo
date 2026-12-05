import { createProxyMiddleware } from 'http-proxy-middleware';

const authPosts = new Set([
  '/identitytoolkit.googleapis.com/v1/accounts:lookup',
  '/identitytoolkit.googleapis.com/v1/accounts:signUp',
  '/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword',
  '/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp',
  '/identitytoolkit.googleapis.com/v1/accounts:sendOobCode',
  '/securetoken.googleapis.com/v1/token'
]);
const authGets = new Set(['/emulator/auth/iframe', '/emulator/auth/handler']);

const removePreviewCookies = proxyRequest =>
  proxyRequest.removeHeader('cookie');

const isDatabasePoll = (path, request) =>
  request.method === 'GET' && path === '/.lp';

const isDatabaseHandshake = (path, request) =>
  isDatabasePoll(path, request) &&
  new URL(request.url, 'http://localhost').searchParams.get('start') === 't';

const relayDatabaseHandshake = (upstream, request, response) => {
  let body = '';
  upstream.setEncoding('utf8');
  upstream.on('data', chunk => {
    body += chunk;
  });
  upstream.on('end', () => {
    // Firebase runs these scripts in an iframe under the app's origin.
    // Keep later polls on that origin even if the gateway rewrites Host.
    const handshake = body.replace(
      /("h"\s*:\s*)"(?:127\.0\.0\.1|0\.0\.0\.0|localhost):9000"/,
      '$1window.parent.location.host'
    );
    const headers = {
      ...upstream.headers,
      'content-length': Buffer.byteLength(handshake)
    };
    delete headers['transfer-encoding'];
    response.writeHead(upstream.statusCode, headers);
    response.end(handshake);
  });
  upstream.on('error', error => response.destroy(error));
}

export function mountEmulatorProxy(app) {
  const settings = {
    changeOrigin: true,
    on: { proxyReq: removePreviewCookies }
  };

  app.use(
    createProxyMiddleware({
      ...settings,
      target: 'http://127.0.0.1:9099',
      pathFilter: (path, request) =>
        (request.method === 'POST' && authPosts.has(path)) ||
        (request.method === 'GET' && authGets.has(path))
    })
  );
  const database = { ...settings, target: 'http://127.0.0.1:9000' };
  app.use(
    createProxyMiddleware({
      ...database,
      pathFilter: isDatabaseHandshake,
      selfHandleResponse: true,
      on: {
        proxyReq: request => {
          removePreviewCookies(request);
          request.setHeader('accept-encoding', 'identity');
        },
        proxyRes: relayDatabaseHandshake
      }
    })
  );
  app.use(createProxyMiddleware({ ...database, pathFilter: isDatabasePoll }));
}
