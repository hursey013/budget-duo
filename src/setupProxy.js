const { createProxyMiddleware } = require('http-proxy-middleware');

const authRoutes = new Set([
  '/www.googleapis.com/identitytoolkit/v3/relyingparty/getAccountInfo',
  '/www.googleapis.com/identitytoolkit/v3/relyingparty/signupNewUser',
  '/www.googleapis.com/identitytoolkit/v3/relyingparty/verifyPassword',
  '/securetoken.googleapis.com/v1/token'
]);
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
};

module.exports = app => {
  if (
    process.env.REACT_APP_USE_FIREBASE_EMULATORS !== 'true' ||
    process.env.REACT_APP_FIREBASE_EMULATOR_PROXY !== 'true'
  ) {
    return;
  }

  const settings = {
    changeOrigin: true,
    on: { proxyReq: removePreviewCookies }
  };

  app.use(
    createProxyMiddleware({
      ...settings,
      target: 'http://127.0.0.1:9099',
      pathFilter: (path, request) =>
        request.method === 'POST' && authRoutes.has(path)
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
};
