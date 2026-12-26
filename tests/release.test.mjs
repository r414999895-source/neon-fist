import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, publish, updateReadme } from '../scripts/release.mjs';

test('tag release includes only new commits and safely retries README sync', () => {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), 'game-release-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Test', '-c',
    'user.email=test@example.invalid', '-c', 'commit.gpgSign=false', '-c', 'tag.gpgSign=false', ...args]);
  try {
    process.chdir(dir);
    git('init', '-q');
    for (const path of ['index.html', 'LICENSE']) writeFileSync(path, path);
    git('add', '.');
    git('commit', '-qm', 'initial version');
    git('tag', 'v1');
    git('commit', '--allow-empty', '-qm', '修复跳跃', '-m', '落地后可以再次起跳');
    git('tag', '-a', 'v2', '-m', '第二版');
    assert.match(describe('v2', [], 'url').full, /initial version/);
    assert.throws(() => describe('v1', [], 'url'));
    assert.throws(() => updateReadme('no markers', 'test'));

    const env = { GITHUB_REF_NAME: 'v2', GITHUB_REF_TYPE: 'tag',
      GITHUB_REPOSITORY: 'owner/game', DEFAULT_BRANCH: 'main' };
    const releases = [{ tag_name: 'v1', published_at: '2025-01-01' }];
    let file = 'intro\n<!-- release:start -->\nold\n<!-- release:end -->\nfooter';
    let writes = 0;
    const gh = (args, input) => {
      if (args[0] === 'release') {
        assert.equal(releases.length, 1);
        const notes = readFileSync('RELEASE_NOTES.md', 'utf8');
        assert.match(notes, /第二版[\s\S]*修复跳跃[\s\S]*落地后可以再次起跳/);
        assert.doesNotMatch(notes, /initial version/);
        assert.equal(readFileSync('neon-fist-offline.zip').subarray(0, 2).toString(), 'PK');
        releases.push({ id: 2, tag_name: 'v2', html_url: 'url', assets:
          args.slice(-2).map(name => ({ name, state: 'uploaded', browser_download_url: 'download' })) });
        return;
      }
      if (args.includes('--paginate')) return JSON.stringify([releases]);
      if (args[1].endsWith('/latest')) return '{"id":2}';
      if (!input) return JSON.stringify({ sha: 'current', content: Buffer.from(file).toString('base64') });
      const change = JSON.parse(input);
      assert.equal(change.sha, 'current');
      file = Buffer.from(change.content, 'base64').toString();
      writes++;
    };
    publish(env, gh);
    publish(env, gh);
    assert.equal(writes, 1);
    assert.match(file, /^intro[\s\S]*v2[\s\S]*download[\s\S]*修复跳跃[\s\S]*footer$/);
  } finally {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  }
});
