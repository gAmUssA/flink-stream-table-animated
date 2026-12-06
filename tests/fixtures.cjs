// @ts-check
// Every spec runs offline from the playground: requests to sql.selectstar.stream (the Live SQL
// embed) get a stub page, so no test depends on, or opens a session on, the live playground.
const base = require('@playwright/test');

const PLAYGROUND_ORIGIN = 'https://sql.selectstar.stream';
const STUB_HTML = '<!doctype html><html><body><p id="playground-stub">playground embed stub</p></body></html>';

const test = base.test.extend({
  playgroundRequests: [async ({ context }, use) => {
    const requests = [];
    await context.route(`${PLAYGROUND_ORIGIN}/**`, route => {
      requests.push(route.request().url());
      return route.fulfill({ status: 200, contentType: 'text/html', body: STUB_HTML });
    });
    await use(requests);
  }, { auto: true }],
});

module.exports = { test, expect: base.expect, PLAYGROUND_ORIGIN };
