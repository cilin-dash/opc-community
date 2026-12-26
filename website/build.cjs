'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { header, footer, pages, destination } = require('./src/views/parts.cjs');
const views = {
  portfolio: require('./src/views/showcase.cjs').publicProfile,
  ...require('./src/views/public.cjs'),
  ...require('./src/views/account.cjs'),
};
const career = require('./src/data/career.cjs');
const projects = require('./src/data/portfolio.cjs').map(
  ([image, field, name, description, unit, ref]) => ({
    image,
    field,
    name,
    description,
    unit,
    url: destination(ref),
  })
);
const root = path.join(__dirname, 'dist');
const write = (name, content) => fs.writeFileSync(path.join(root, name), content);
const source = (name) => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
const bundle = (names) => names.map((name) => source('client/' + name + '.js')).join('\n');
fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
for (const name of fs.readdirSync(path.join(__dirname, 'media'))) {
  if (!/^[\w-]+\.(?:jpg|png|webp|svg)$/.test(name) && name !== 'lucide-LICENSE.txt') continue;
  fs.copyFileSync(path.join(__dirname, 'media', name), path.join(root, 'assets', name));
}
const css = ['shared', 'public', 'private', 'mobile', 'refine', 'controls', 'showcase', 'network', 'likes', 'finder', 'teaching']
  .map((n) => source('styles/' + n + '.css'))
  .join('\n');
write('assets/site.css', css);
write(
  'assets/favicon.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#be1128"/><path fill="none" stroke="white" stroke-width="8" transform="skewX(-10)" d="M31 46V18h12a9 9 0 0 1 0 18H31"/></svg>'
);
write('assets/site.js', bundle(['state', 'browse', 'showcase']));
const demo = require('./src/data/catalog.cjs');
write('assets/sample-chat.js', "(() => {\nconst catalog = " + JSON.stringify(demo) + ";\n" +
      source('shared/sample-query.js') + "\n" + source('client/sample-chat.js') + "\n})();\n");
fs.mkdirSync(path.join(root, 'data'), { recursive: true });
write('data/catalog.json', JSON.stringify(demo, null, 2) + '\n');
const { ico } = require('./src/views/parts.cjs');
const likeData = require('./src/data/likes.cjs');
const marks = Object.fromEntries(
  ['ThumbsUp', 'ChevronDown', 'ChevronRight', 'Building2', 'UsersRound', 'X'].map((name) => [
    name,
    ico(name, 17),
  ])
);
write(
  'assets/likes.js',
  "'use strict';\n(() => {\nconst library=" +
    JSON.stringify(likeData) +
    ';\nconst marks=' +
    JSON.stringify(marks) +
    ';\n' +
    bundle(['likes', 'like-panel']) +
    '\n})();\n'
);
const catalog = { ...career, projects, jobs: career.openings };
write(
  'assets/center.js',
  "'use strict';\n(() => {\nconst catalog = " +
    JSON.stringify(catalog) +
    ';\n' +
    bundle([
      'matching',
      'common',
      'goals',
      'finder',
      'actions',
      'directory',
      'inbox',
      'student',
      'cv',
      'profile',
      'hiring',
      'consent',
      'center',
    ]) +
    '\n})();\n'
);
const policy =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'";
for (const [id, title, section] of pages) {
  const html = [
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">',
    '<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow">',
    '<title>' + title + ' - 北京高校 OPC 社区</title>',
    '<link rel="icon" href="assets/favicon.svg"><link rel="stylesheet" href="assets/site.css">',
    '</head><body class="page-' + id + '" data-page="' + id + '">',
    '<a class="skip" href="#content">跳至正文</a>' + header(section, id),
    '<main id="content">' + views[id]() + '</main>' + footer(),
    '<script src="assets/site.js"></script>',
    section >= 5 ? '<script src="assets/center.js"></script>' : '',
    ['student', 'portfolio', 'index', 'works'].includes(id)
      ? '<script src="assets/likes.js"></script>'
      : '',
    '<script src="assets/sample-chat.js"></script>',
    '</body></html>',
  ].join('\n');
  write(id + '.html', html);
}
write('gym.html', require('./src/views/gym.cjs')(policy));
write('assets/gym.css', source('styles/gym.css'));
write('assets/gym.js', bundle(['gym-state', 'gym']));
console.log('Built ' + (pages.length + 1) + ' pages. Local entry point: dist/index.html');
