import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const zip = 'neon-fist-offline.zip';
const notes = 'RELEASE_NOTES.md';
const start = '<!-- release:start -->';
const end = '<!-- release:end -->';

function run(command, args, input) {
  return execFileSync(command, args, { encoding: 'utf8', input, maxBuffer: 64 * 1024 * 1024 });
}
const git = (...args) => run('git', args);
const text = value => value.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
  .replace(/([\\`*_[\]~|])/g, '\\$1').replaceAll('@', '&#64;');

export function updateReadme(source, block) {
  const a = source.indexOf(start);
  const b = source.indexOf(end);
  if (a < 0 || b <= a || a !== source.lastIndexOf(start) || b !== source.lastIndexOf(end)) {
    throw new Error('README.md 缺少唯一的版本区域，请检查 release:start 和 release:end');
  }
  return source.slice(0, a + start.length) + '\n' + block + '\n' + source.slice(b);
}

export function describe(tag, releases, url) {
  const ref = 'refs/tags/' + tag;
  const head = git('rev-parse', 'HEAD').trim();
  if (git('rev-parse', '--verify', ref + '^{commit}').trim() !== head) {
    throw new Error('标签与检出的提交不一致，停止发布');
  }
  // 只统计本次新增的历史，跳过草稿、当前版本及其他分支的发布。
  const tags = new Set(git('for-each-ref', '--merged=HEAD', '--format=%(refname:strip=2)', 'refs/tags').split('\n'));
  const previous = releases.filter(r => !r.draft && r.tag_name !== tag && tags.has(r.tag_name))
    .sort((a, b) => b.published_at.localeCompare(a.published_at))[0]?.tag_name;
  const range = previous ? 'refs/tags/' + previous + '..HEAD' : 'HEAD';
  const log = git('log', '-z', '--format=%H%x00%s%x00%b', range, '--').split('\0');
  const commits = [];
  for (let i = 0; i + 2 < log.length; i += 3) {
    const [sha, subject, body] = log.slice(i, i + 3);
    const line = '- [' + sha.slice(0, 7) + '](' + url + '/commit/' + sha + ') ' + text(subject);
    commits.push({ line, body: body.trim() });
  }
  const annotation = git('cat-file', '-t', ref).trim() === 'tag'
    ? git('cat-file', 'tag', ref).split('\n\n').slice(1).join('\n\n').split('-----BEGIN ')[0].trim()
    : '';
  const scope = previous ? '自 ' + text(previous) + ' 以来' : '完整历史';
  const count = scope + ' · ' + commits.length + ' 次提交';
  const highlights = commits.filter(c => !c.line.includes('docs: sync release ')).slice(0, 3);
  const summary = [count, ...highlights.map(c => c.line.slice(0, 320))].join('\n');
  const quote = s => s.split('\n').map(line => '  > ' + text(line)).join('\n');
  const details = commits.map(c => c.line + (c.body ? '\n' + quote(c.body) : '')).join('\n');
  const full = ['## ' + text(tag), annotation && quote(annotation), count,
    '下载 ' + zip + '，解压后双击 index.html 即可离线游玩。',
    '### 全部变更', details || '与上一次发布指向同一提交。'].filter(Boolean).join('\n\n');
  return { summary, full };
}

export function publish(env, gh = (args, input) => run('gh', args, input)) {
  const { GITHUB_REF_NAME: tag, GITHUB_REPOSITORY: repo, DEFAULT_BRANCH: branch } = env;
  if (!tag || !repo || !branch || env.GITHUB_REF_TYPE !== 'tag') throw new Error('需要标签事件');
  const api = 'repos/' + repo;
  const url = 'https://github.com/' + repo;
  const list = () => JSON.parse(gh(['api', '--paginate', '--slurp', api + '/releases?per_page=100'])).flat();
  let releases = list();
  let release = releases.find(r => r.tag_name === tag);
  if (release?.draft) throw new Error('已有同名草稿，请检查附件并处理草稿后重试');
  const { summary, full } = describe(tag, releases, url);
  if (!release) {
    git('archive', '--format=zip', '--output=' + zip, 'HEAD', '--', 'index.html', 'LICENSE');
    writeFileSync(notes, full + '\n');
    const body = full.length < 120000 ? full : summary + '\n\n完整记录见附件 ' + notes;
    writeFileSync('release-body.md', body);
    gh(['release', 'create', '--repo', repo, '--verify-tag', '--latest', '--title', tag,
      '--notes-file', 'release-body.md', '--', tag, zip, notes]);
    releases = list();
    release = releases.find(r => r.tag_name === tag);
  }
  const asset = release?.assets.find(a => a.name === zip && a.state === 'uploaded');
  if (!asset || !release.assets.some(a => a.name === notes && a.state === 'uploaded')) {
    throw new Error('发布附件不完整，请检查 Releases 后重试');
  }
  // 重跑旧任务时保留首页上更新的版本。
  if (JSON.parse(gh(['api', api + '/releases/latest'])).id !== release.id) return;
  const block = '**[最新版本 ' + text(tag) + '](' + release.html_url + ')** · [下载离线 ZIP](' +
    asset.browser_download_url + ')\n\n' + summary;
  const path = api + '/contents/README.md';
  const file = JSON.parse(gh(['api', path + '?ref=' + encodeURIComponent(branch)]));
  const source = Buffer.from(file.content, 'base64').toString();
  const updated = updateReadme(source, block);
  if (source === updated) return;
  // 通过文件 SHA 检测并发编辑，冲突时可以直接重跑，无需重新发版。
  gh(['api', path, '--method', 'PUT', '--input', '-'], JSON.stringify({
    branch, sha: file.sha, message: 'docs: sync release ' + tag,
    content: Buffer.from(updated).toString('base64')
  }));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) publish(process.env);
