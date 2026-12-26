'use strict';
const icons = require('../data/icons.json');
const { creator, corp: employerName } = require('../data/career.cjs');
const data = require('../data/links.cjs');
const vacancy = require('../data/jobs.cjs');
const pages = [
  ['index', '首页', 0],
  ['about', '关于社区', 1],
  ['training', '人才培养', 2],
  ['works', '作品与产品', 3],
  ['portfolio', '样例作品集', 3],
  ['people', '青年人物', 3],
  ['practice', '产业实践', 3],
  ['contest', '创业大赛', 3],
  ['jobs', '实习就业', 4],
  ['startup', '创业服务', 4],
  ['positions', '实习岗位查询', 4],
  ['student', '我的 OPC', 5],
  ['partners', '找伙伴', 5],
  ['units', '找单位', 5],
  ['messages', '意向与投递', 5],
  ['business', '意向与投递', 6],
  ['seek', '求职设置', 5],
  ['employer', '企业工作台', 6],
  ['consent', '简历授权', 5],
  ['requests', '简历申请', 6],
];
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function img(src, alt = '', cls = '') {
  if (!/^[\w-]+\.(png|jpg|webp|svg)$/.test(src)) throw new Error(src);
  return '<img src="assets/' + src + '" alt="' + esc(alt) + '" class="' + cls + '">';
}
function ico(name, size = 21, w = 1.75) {
  if (!icons[name]) throw new Error('Missing icon ' + name);
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="' +
    w +
    '" stroke-linejoin="round" stroke-linecap="round">' +
    icons[name]
      .map(
        ([tag, atts]) =>
          '<' +
          tag +
          ' ' +
          Object.entries(atts)
            .map(([k, v]) => k + '="' + esc(v) + '"')
            .join(' ') +
          '/>'
      )
      .join('') +
    '</svg>'
  );
}
const arr = ico('ChevronRight', 17, 2),
  right = ico('ArrowRight', 18, 2);
function destination(url) {
  let dest = Object.hasOwn(data, url) ? data[url] : url;
  if (/^[a-z0-9-]+(?:#.*)?$/i.test(dest))
    dest = dest.split('#')[0] + '.html' + (dest.includes('#') ? '#' + dest.split('#')[1] : '');
  return dest;
}
function a(url, label, cls = '', more = '') {
  const dest = destination(url);
  return (
    '<a href="' +
    esc(dest) +
    '" ' +
    (dest.startsWith('http') ? 'target="_blank" rel="noopener noreferrer" ' : '') +
    'class="' +
    cls +
    '" ' +
    (cls === 'selected' || cls === 'current' ? 'aria-current="page" ' : '') +
    more +
    '>' +
    label +
    '</a>'
  );
}
const mark = '<span class="mark">OPC</span><span class="site-name">北京高校 OPC 社区</span>';
const av = (n = 3) => img('face' + n + '.jpg', '', 'av av' + n);
const nav = [
  ['index', '首页'],
  ['about', '关于社区'],
  ['training', '人才培养'],
  ['works', '超级个体'],
  ['jobs', '就业创业服务'],
];
const header = (section, id) => {
  let us = section == 5,
    corp = section == 6;
  let access =
    us || corp
      ? a(us ? 'student' : 'employer', us ? av(5) + creator.name : ico('Building2', 16) + esc(employerName)) +
        '<i></i>' +
        a(us ? 'student' : 'employer', us ? '我的 OPC' : '企业工作台') +
        '<i></i>' +
        a('index', '退出')
      : a('student', ico('UserRound', 16) + '个人体验') +
        '<i></i>' +
        a('employer', ico('Building2', 16) + '企业体验');
  return (
    '<header id="top"><div class="thin"><div class="wrap row"><span>北京高校 OPC 社区 · 组内教学样例</span><div class="account">' +
    access +
    '</div></div></div><div class="wrap bar row">' +
    a('index', mark, 'branding') +
    '<nav aria-label="主导航">' +
    nav.map(([key, v], n) => a(key, v, n === section ? 'selected' : '')).join('') +
    '</nav></div></header>'
  );
};
const footer = () =>
  '<footer><div class="wrap row">' +
  a('index', mark, 'branding') +
  '<div>' +
  a('about#services', '社区服务') +
  a('about#partners', '合作单位') +
  a('center', '项目复盘与教学样例') +
  a('#top', '返回顶部' + ico('ArrowUp', 15)) +
  '</div></div></footer>';
const sub = (active, items, cls = '') =>
  '<div class="sub ' +
  cls +
  '">' +
  items.map(([k, v]) => a(k, v, k === active ? 'selected' : '')).join('') +
  '</div>';
const head = (label, extra = '', cls = '') =>
  '<div class="row head ' + cls + '"><h2>' + label + '</h2>' + extra + '</div>';
const more = (url, s = '查看更多') => a(url, s + arr, 'more');
const btn = (u, v, t = 'red') => a(u, v, 'btn ' + t);
const search = (placeholder, id = 'lookup') =>
  '<form role="search" class="search" data-for="' +
  id +
  '">' +
  ico('Search', 19) +
  '<input type="search" maxlength="90" placeholder="' +
  placeholder +
  '" aria-label="' +
  placeholder +
  '"><button>查询</button></form>';
function logoWall() {
  const partners = [
    ['units', 'demo-first.png', '样例技术团队'],
    ['units', 'demo-lab.png', '样例智能实验室'],
    ['partners', 'demo-peer.png', '样例协作网络'],
    ['training', 'demo-course.png', '样例实训小组'],
  ];
  const schools = [
    ['training', 'demo-course.png', '样例高校 A'],
    ['training', 'demo-peer.png', '样例高校 B'],
    ['training', 'demo-first.png', '样例高校 C'],
  ];
  return (
    '<section class="wall" id="partners"><div class="wrap">' +
    head('示例合作单位', more('about#join', '参与社区')) +
    '<div class="logo-grid">' +
    partners
      .map(([url, file, title], i) => a(url, img(file, title), 'lg lg' + i, 'title="' + title + '"'))
      .join('') +
    '</div>' +
    '<h3>高校展示位（样例）</h3><div class="logo-grid unis">' +
    schools
      .map(([url, file, title], i) =>
        a(
          url,
          img(file, title),
          'lg uni' + i,
          'title="' + title + '"'
        )
      )
      .join('') +
    '</div></div></section>'
  );
}
function jobTable(count = vacancy.length) {
  const titles = ['实习岗位', '招聘单位', '工作地点', '计划人数', '发布日期', ''];
  const rows = vacancy.slice(0, count).map(({ title, company, place, quota, posted, url, id, skills }) => {
    const style = quota === '待公布' ? 'muted' : 'count';
    return a(
      url,
      '<strong>' +
        esc(title) +
        '</strong><span>' +
        esc(company) +
        '</span><span>' +
        esc(place) +
        '</span><span class="' +
        style +
        '">' +
        esc(quota) +
        '</span><time>' +
        esc(posted) +
        '</time><em>详情' +
        arr +
        '</em>',
      'jrow filterable',
      'data-job-id="' + esc(id) + '" data-key="' + esc([title, company, place, ...skills].join(' ')) + '"'
    );
  });
  return (
    '<div class="jlist" id="lookup"><div class="jrow lineheading">' +
    titles.map((t) => '<span>' + t + '</span>').join('') +
    '</div>' +
    rows.join('') +
    '<p class="empty" hidden>没有找到匹配的岗位，请更换关键词。</p></div>'
  );
}
module.exports = {
  data,
  destination,
  pages,
  img,
  ico,
  arr,
  right,
  a,
  mark,
  av,
  nav,
  header,
  footer,
  sub,
  head,
  more,
  btn,
  search,
  logoWall,
  vacancy,
  jobTable,
  esc,
};
