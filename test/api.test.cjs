const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const test = require('node:test');

const concierge = require('../api/concierge.js');
const search = require('../api/search.js');

function responseRecorder() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    ended: false,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    end() { this.ended = true; return this; },
  };
}

test('concierge matches a known Skill and returns upstream metadata only', async () => {
  const req = { method: 'POST', body: { query: '帮我处理 PDF 表格' } };
  const res = responseRecorder();

  await concierge(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.skill, 'pdf');
  assert.equal(res.body.sourceUrl, 'https://github.com/anthropics/skills/tree/main/skills/pdf');
  assert.equal(res.body.installCmd, 'npx skills add anthropics/skills --skill pdf');
  assert.deepEqual(Object.keys(res.body).sort(), ['desc', 'installCmd', 'name', 'note', 'skill', 'sourceUrl']);
});

test('concierge rejects missing, unknown, and oversized queries', async () => {
  for (const [body, statusCode] of [
    [{}, 400],
    [{ query: '完全无法匹配的需求' }, 404],
    [{ query: 'a'.repeat(501) }, 400],
  ]) {
    const res = responseRecorder();
    await concierge({ method: 'POST', body }, res);
    assert.equal(res.statusCode, statusCode);
  }
});

test('API handlers reject invalid JSON', async () => {
  for (const handler of [concierge, search]) {
    const req = Readable.from(['{']);
    req.method = 'POST';
    const res = responseRecorder();
    await handler(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Invalid JSON');
  }
});

test('search returns an install command only for a concrete SKILL.md result', { concurrency: false }, async () => {
  const originalFetch = global.fetch;
  global.fetch = async url => {
    assert.match(String(url), /api\.github\.com\/search\/code/);
    return {
      ok: true,
      async json() {
        return {
          items: [{
            path: 'skills/frontend-design/SKILL.md',
            html_url: 'https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md',
            repository: {
              name: 'skills',
              full_name: 'anthropics/skills',
              description: 'Public repository',
            },
          }],
        };
      },
    };
  };

  try {
    const res = responseRecorder();
    await search({ method: 'POST', body: { query: '前端设计' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.total, 1);
    assert.equal(res.body.results[0].resultType, 'skill');
    assert.equal(res.body.results[0].installCmd, 'npx skills add anthropics/skills --skill frontend-design');
  } finally {
    global.fetch = originalFetch;
  }
});

test('repository fallback does not invent an install command', { concurrency: false }, async () => {
  const originalFetch = global.fetch;
  let requestCount = 0;
  global.fetch = async url => {
    requestCount += 1;
    if (String(url).includes('/search/code')) {
      return { ok: true, async json() { return { items: [] }; } };
    }
    return {
      ok: true,
      async json() {
        return {
          items: [{
            name: 'example-skill',
            full_name: 'example/example-skill',
            description: 'Candidate repository',
            stargazers_count: 42,
            html_url: 'https://github.com/example/example-skill',
          }],
        };
      },
    };
  };

  try {
    const res = responseRecorder();
    await search({ method: 'POST', body: { query: 'unusual workflow' } }, res);
    assert.equal(requestCount, 2);
    assert.equal(res.body.results[0].resultType, 'repository');
    assert.equal(res.body.results[0].installCmd, null);
  } finally {
    global.fetch = originalFetch;
  }
});

test('repository fallback retries without a rejected GitHub token', { concurrency: false }, async () => {
  const originalFetch = global.fetch;
  const originalToken = process.env.GITHUB_TOKEN;
  const requests = [];
  process.env.GITHUB_TOKEN = 'expired-token';
  global.fetch = async (url, options) => {
    requests.push({ url: String(url), authorization: options.headers.Authorization });
    if (requests.length < 3) return { ok: false, status: 401 };
    return {
      ok: true,
      async json() {
        return {
          items: [{
            name: 'public-skill',
            full_name: 'example/public-skill',
            description: 'Public repository',
            stargazers_count: 7,
            html_url: 'https://github.com/example/public-skill',
          }],
        };
      },
    };
  };

  try {
    const res = responseRecorder();
    await search({ method: 'POST', body: { query: 'public workflow' } }, res);
    assert.equal(res.body.total, 1);
    assert.equal(requests.length, 3);
    assert.equal(requests[1].authorization, 'Bearer expired-token');
    assert.equal(requests[2].authorization, undefined);
  } finally {
    global.fetch = originalFetch;
    if (originalToken === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = originalToken;
  }
});
