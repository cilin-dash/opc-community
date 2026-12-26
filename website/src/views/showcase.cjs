'use strict';
const { a, img, av, more, ico, esc } = require('./parts.cjs');
const author = require('../data/creator.cjs');

const adlabCover = () =>
  '<div class="shot adlab-pair">' +
  img('adlab-3.webp', '样例资料整理界面') +
  img('adlab-2.webp', '样例回答与资料对照') +
  '</div>';
function cover(item) {
  const photo = (n) => img(item.id + '-' + n + '.webp', item.labels[n - 1]);
  if (item.id === 'adlab') return adlabCover();
  if (['hlime', 'xiangqi'].includes(item.id))
    return (
      '<div class="app-cover mobile-cover ' + item.id + '">' + item.order.map(photo).join('') + '</div>'
    );
  return '<div class="app-cover">' + photo(1) + '</div>';
}

function identity(owner) {
  const actions = owner
    ? a('portfolio', '查看个人主页' + ico('ArrowUpRight', 16), 'more') +
      '<button class="btn outline" data-action="my-cv">' +
      ico('FileText', 16) +
      '我的简历</button>'
    : a('works', '浏览其他作品' + ico('ArrowUpRight', 17), 'btn outline');
  const heading = owner ? 'h2' : 'h1';
  return (
    '<div class="identity">' +
    av(5) +
    '<div class="bio"><div class="id-heading"><' +
    heading +
    '>' +
    author.name +
    '</' +
    heading +
    '><span>' +
    author.focus +
    '</span></div>' +
    '<p>' +
    [author.school, author.major, author.year].join('　') +
    '</p>' +
    (owner ? '<p id="student-intent">' + author.availability + '</p>' : '') +
    '</div><div class="id-cta">' +
    actions +
    '</div></div>'
  );
}
function workspace() {
  const tiles = author.works
    .map(
      (item) =>
        '<div class="own-block">' +
        a(
          'portfolio#' + item.id,
          cover(item) + '<b>' + item.name + '</b><span>' + item.short + '</span>',
          'own-tile'
        ) +
        '<button type="button" data-total="' +
        item.id +
        '" class="work-total" aria-controls="received-likes"></button></div>'
    )
    .join('');
  return (
    identity(true) +
    '<section class="my-gallery"><div class="row"><h2 class="major">我的作品 <small id="collection-total">5</small></h2>' +
    more('student#portfolio', '管理作品') +
    '</div><div class="own-list">' +
    tiles +
    '</div><div class="like-panel received" id="received-likes" data-likes="adlab"></div></section>'
  );
}
function story(item, index) {
  const picture = (n) => item.id + '-' + n + '.webp';
  const gallery = item.order
    .map(
      (n, i) =>
        '<button type="button" data-figure="' +
        picture(n) +
        '" aria-pressed="' +
        (i === 0) +
        '">' +
        esc(item.labels[n - 1]) +
        '</button>'
    )
    .join('');
  const first = item.order[0];
  const live = item.live ? a(item.live, item.action + ico('ArrowUpRight', 17), 'btn red') : '';
  return (
    '<article class="show-story" data-project="' +
    item.id +
    '"' +
    (index ? ' hidden' : '') +
    '>' +
    '<div class="story-media">' +
    '<button class="big-shot scene-' +
    item.id +
    '" type="button" aria-label="放大查看当前图片">' +
    img(picture(first), item.labels[first - 1]) +
    '<span>' +
    ico('ScanSearch', 18) +
    ' 查看大图</span></button>' +
    '<div class="figure-nav" role="group" aria-label="切换项目图片">' +
    gallery +
    '</div></div>' +
    '<div class="story-text"><p class="story-meta">' +
    (index ? '独立开发' : '项目负责人　/　三人团队') +
    '</p>' +
    '<h2>' +
    item.name +
    '<span>' +
    item.title +
    '</span></h2><p class="story-desc">' +
    item.brief +
    '</p>' +
    '<h3>我的工作</h3><p>' +
    item.detail +
    '</p>' +
    '<p class="project-note">' +
    ico(index ? 'Boxes' : 'GraduationCap', 20) +
    item.note +
    '</p>' +
    '<div class="story-links">' +
    live +
    a(item.repo, '返回作品目录' + ico('ArrowUpRight', 17), 'btn outline') +
    '</div><div class="like-panel project-likes" data-likes="' +
    item.id +
    '"></div></div></article>'
  );
}
function publicProfile() {
  return (
    '<div class="wrap creator"><div class="trail">' +
    a('works', ico('ArrowLeft', 16) + ' 作品与产品') +
    '<span>个人主页</span></div>' +
    identity(false) +
    '<p class="creator-intro">' +
    author.intro +
    '</p>' +
    '<div class="project-switch" role="group" aria-label="样例学员的作品">' +
    author.works
      .map((p, i) => '<span id="' + p.id + '" hidden></span>' + a('#' + p.id, p.name, i ? '' : 'selected'))
      .join('') +
    '</div>' +
    '<div class="project-display">' +
    author.works.map(story).join('') +
    '</div>' +
    '<dialog class="magnify" aria-labelledby="figure-caption"><div class="row"><h2 id="figure-caption">项目图片</h2><button type="button" class="close" aria-label="关闭图片">' +
    ico('X') +
    '</button></div><figure></figure></dialog></div>'
  );
}
module.exports = { adlabCover, workspace, publicProfile };
