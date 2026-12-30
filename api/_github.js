// Shared helpers: talk to the GitHub Contents API.
// Every write commits to the repo, which makes Vercel redeploy the site.

const API = 'https://api.github.com';

function config() {
  // trim: values pasted or piped into Vercel often carry a trailing newline
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim(); // "username/repo-name"
  const branch = process.env.GITHUB_BRANCH?.trim() || 'main';

  if (!token || !repo) {
    throw new Error('GITHUB_TOKEN and GITHUB_REPO must be set in Vercel.');
  }

  return { token, repo, branch };
}

function checkAuth(req) {
  const expected = process.env.ADMIN_PASSWORD;
  const sent = (req.headers.authorization || '').replace(/^Bearer /, '');

  if (!expected) throw new Error('ADMIN_PASSWORD is not set in Vercel.');
  if (!sent || sent !== expected) {
    const err = new Error('Not logged in.');
    err.status = 401;
    throw err;
  }
}

async function gh(path, options = {}) {
  const { token, repo } = config();

  const response = await fetch(`${API}/repos/${repo}/contents/${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {})
    }
  });

  return response;
}

// Read a file's JSON content + its blob sha (needed to update it)
async function readJson(path) {
  const { branch } = config();
  const response = await gh(`${path}?ref=${branch}`);

  if (response.status === 404) return { data: [], sha: null };

  if (!response.ok) {
    throw new Error(`GitHub read failed (${response.status}): ${await response.text()}`);
  }

  const file = await response.json();
  const text = Buffer.from(file.content, 'base64').toString('utf8');
  return { data: JSON.parse(text), sha: file.sha };
}

// Create or update a file. `contentBase64` for binary, `text` for text.
async function writeFile({ path, text, contentBase64, message, sha }) {
  const { branch } = config();

  const body = {
    message,
    branch,
    content: contentBase64 || Buffer.from(text, 'utf8').toString('base64')
  };

  if (sha) body.sha = sha;

  const response = await gh(path, {
    method: 'PUT',
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`GitHub write failed (${response.status}): ${await response.text()}`);
  }

  return response.json();
}

async function deleteFile({ path, message }) {
  const { branch } = config();
  const head = await gh(`${path}?ref=${branch}`);

  if (head.status === 404) return; // already gone, nothing to do
  if (!head.ok) throw new Error(`GitHub lookup failed (${head.status})`);

  const file = await head.json();

  const response = await gh(path, {
    method: 'DELETE',
    body: JSON.stringify({ message, branch, sha: file.sha })
  });

  if (!response.ok) {
    throw new Error(`GitHub delete failed (${response.status}): ${await response.text()}`);
  }
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'laptop';
}

export { checkAuth, readJson, writeFile, deleteFile, slugify };
