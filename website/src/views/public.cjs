'use strict';
const portfolio = require('../data/portfolio.cjs');
const { events } = require('../data/catalog.cjs');
const { applicants } = require('../data/career.cjs');
const {
  data,
  vacancy,
  img,
  ico,
  arr,
  right,
  a,
  btn,
  sub,
  head,
  more,
  search,
  logoWall,
  jobTable,
  esc,
} = require('./parts.cjs');
const book = [
  ['works', '作品与产品'],
  ['people', '青年人物'],
  ['practice', '产业实践'],
  ['contest', '创业大赛'],
];
const strip = (src, cls = '', alt = '') => '<div class="shot ' + cls + '">' + img(src, alt) + '</div>';
const { cards } = require('../data/likes.cjs');
const card = ([src, k, n, detail, org, url, cls], index) =>
  '<article class="work-entry filterable" id="work-' + cards[index] + '" data-key="' +
  esc([k, n, detail, org].join(' ')) +
  '">' +
  a(
    url,
    (cls === 'adlab' ? require('./showcase.cjs').adlabCover() : strip(src, cls, n)) +
      '<div class="cardbody"><span>' +
      k +
      '</span><h3>' +
      n +
      '</h3><p>' +
      detail +
      '</p><div class="row byline"><span>' +
      org +
      '</span>' +
      ico('ArrowUpRight', 19) +
      '</div></div>',
    'workcard'
  ) +
  '<div class="like-panel compact" data-likes="' +
  cards[index] +
  '"></div></article>';
const insight = (src, tag, title, url, cls = '') =>
  a(url, img(src, '') + '<div><span>' + tag + '</span><h3>' + title + '</h3></div>', 'newsphoto ' + cls);
const smallNews = (list) =>
  '<div class="newsline">' +
  list.map(([dt, name, url]) => a(url, '<time>' + dt + '</time><span>' + name + '</span>' + arr)).join('') +
  '</div>';
const links = [
  ['MonitorPlay', '参加实训', 'training'],
  ['FileUp', '提交作品', 'student#publish'],
  ['BriefcaseBusiness', '找岗位', 'jobs'],
  ['UserRoundSearch', '找人才', 'employer'],
  ['ClipboardPenLine', '提需求', 'employer#demand'],
  ['Sprout', '创业孵化', 'startup'],
];
function home() {
  return (
    '<div class="wrap"><h1 class="sr">北京高校 OPC 社区</h1><section class="lead">' +
    insight('bj01.jpg', '产业实践', '从实际任务到可验证的作品', 'practice', 'mainpic') +
    '<div>' +
    insight('iot7.jpg', '人才培养', '用一个实例看实训怎么做', 'training') +
    insight('robo4.jpg', '社区动态', '认识北京高校 OPC 社区实训项目', 'about', 'revealpic') +
    '</div></section>' +
    '<section class="shortcuts">' +
    links.map(([icon, name, href]) => a(href, ico(icon, 37, 1.45) + name)).join('') +
    '</section></div>' +
    '<section class="pale pad"><div class="wrap">' +
    head('超级个体', more('works', '更多作品')) +
    '<div class="three">' +
    portfolio.slice(0, 3).map(card).join('') +
    '</div></div></section>' +
    '<section class="wrap pad two home-news"><div>' +
    head('社区动态', more('about', '关于社区')) +
    smallNews([
      ['12.11', '课程安排与报名状态样例', 'guide'],
      ['09.13', '实训项目的社区定位', 'reveal'],
      ['09.10', '样例作品展示与验收', 'contest'],
    ]) +
    '</div><div>' +
    head('就业创业服务', more('jobs', '查看岗位')) +
    '<div class="two">' +
    insight('sc-job0.jpg', '', '实习就业', 'jobs') +
    insight('train7.jpg', '', '创业服务', 'startup') +
    '</div></div></section>'
  );
}
function about() {
  const items = [
    ['ScanSearch', 'OPC 人才发现', '通过创业大赛发现有实践成果的青年。', 'people'],
    ['GraduationCap', 'AI 原生能力培养', '跟随实训课程学习企业 AI 应用开发。', 'training'],
    ['Factory', '真实产业场景验证', '带着原型进入企业，试用后继续改进。', 'practice'],
    ['Sprout', '创业孵化', '查看创业园入驻条件和孵化项目。', 'startup'],
    ['Handshake', '资源对接', '对接企业需求、实践项目和导师。', 'join'],
    ['ScrollText', '政策承接', '了解北京和海淀的 OPC 创业政策。', 'startup#resources'],
  ];
  const join = [
    ['train1.jpg', '高校参与', '组织学生参赛、推荐项目', 'notice'],
    ['bj08.jpg', '企业参与', '发布产业需求、寻找人才', 'employer'],
    ['train9.jpg', '导师参与', '参与项目辅导与产业评审', 'camp'],
  ];
  return (
    '<section class="wrap intro"><div><h1 class="page-title">北京高校 OPC 社区</h1><p>这一页复现第 1 组的网站信息架构，各栏目可作为不同项目的页面模板。</p><p>学生可以查实训、看作品、找实习。企业可以体验人才筛选、合作意向与材料授权。全部人物、岗位和互动均为教学样例。</p>' +
    more('reveal', '了解社区缘起') +
    '</div>' +
    img('bj02.jpg', '高校创新交流插图') +
    '</section>' +
    '<section id="services" class="pale pad"><div class="wrap">' +
    head('社区服务', more('city', '北京市 OPC 政策')) +
    '<div class="three services">' +
    items
      .map(([ic, title, desc, url]) =>
        a(
          url === 'join' ? '#join' : url,
          ico(ic, 34, 1.5) + '<div><h3>' + title + '</h3><p>' + desc + '</p></div>'
        )
      )
      .join('') +
    '</div></div></section>' +
    '<section class="wrap pad" id="join">' +
    head('参与社区') +
    '<div class="three">' +
    join.map(([src, n, b, u]) => insight(src, b, n, u)).join('') +
    '</div></section>' +
    logoWall()
  );
}
function training() {
  return '<section class="wrap padB"><div class="heading row"><h1 class="page-title">人才培养</h1>' +
    '<p class="muted">这里的课程时间、地点和状态均为填报样例。</p></div>' +
    events.map((event) =>
      '<article class="course" id="' + esc(event.id) + '">' +
      img('iot7.jpg', '实训练习插图') +
      '<div><div class="redtext label">' + esc(event.status) + '</div><h2>' +
      esc(event.title) + '</h2><p>' + esc(event.description) + '</p><dl>' +
      [['时间', event.date], ['地点', event.place], ['对象', event.audience], ['参与方式', event.action]]
        .map(([label, value]) => '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>')
        .join('') + '</dl></div></article>'
    ).join('') + '</section>';
}
function top(id) {
  return (
    '<div class="heading row"><h1>超级个体</h1>' +
    (id === 'works' ? search('搜索作品、作者、学校或领域') : '') +
    btn('student#publish', ico('Plus', 19) + '提交作品') +
    '</div>' +
    sub(id, book)
  );
}
function works() {
  return (
    '<section class="wrap padB">' +
    top('works') +
    '<div class="three" id="lookup">' +
    portfolio.map(card).join('') +
    '<p class="empty" hidden>没有找到相关作品，请更换关键词。</p></div></section>'
  );
}
function people() {
  const names = [
    ['profile-a', '样例学员 02', '样例高校 A · 信息管理', '给活动通知做一份可查的索引', '把分散的课程时间、面向对象和报名状态放进统一的条目，并用实际提问检验检索。'],
    ['profile-b', '样例学员 03', '样例高校 B · 人机交互', '用三个任务检查手机页面', '把浏览、筛选和打开详情拆成独立任务，记录每一步的结果。'],
  ];
  return (
    '<section class="wrap padB">' +
    top('people') +
    '<section class="peers-preview">' +
    head('寻找合作伙伴', more('partners', '全部伙伴')) +
    '<div class="member-mini">' +
    applicants.slice(1, 7)
      .map((p) => {
        return (
          '<a href="partners.html?q=' +
          encodeURIComponent(p.n) +
          '">' +
          img('face' + p.pic + '.jpg', '', 'av') +
          '<div><h3>' +
          p.n +
          '</h3><p>' +
          p.education +
          '</p><small>' +
          p.w +
          ' · 寻找' +
          p.need +
          '</small></div></a>'
        );
      })
      .join('') +
    '</div></section>' +
    head('人物报道') +
    '<div class="two profiles">' +
    names
      .map(([cls, name, uni, h, desc]) =>
        a(
          data.ucasStory,
          strip('pub-grad0.jpg', cls, name) +
            '<div class="portraitcopy"><h2>' +
            name +
            '</h2><small>' +
            uni +
            '</small><h3>' +
            h +
            '</h3><p>' +
            desc +
            '</p><span class="more">人物报道' +
            arr +
            '</span></div>'
        )
      )
      .join('') +
    '</div>' +
    '<div class="reading">' +
    img('robo3.jpg', 'OPC 新星成果读本') +
    '<div><h3>样例项目如何被选入作品集</h3><p>作品展示应能回答要解决什么问题、做了哪些尝试、有什么可核对的成果。</p></div>' +
    more('final', '了解读本') +
    '</div></section>'
  );
}
function practice() {
  const records = [
    ['sc-factory2.png', '智能制造', '如何整理设备预约？', '样例制造项目组', '记录设备、时间和人数并校验余位，用重复预约测试检查结果。', 'gym'],
    ['pub-grad0.jpg', '运营实践', '怎样让活动信息更容易核实？', '样例数据项目组', '按活动、地点、状态和来源组织数据，再用查得到和查不到两组问题验收。', 'training'],
  ];
  return (
    '<section class="wrap padB">' +
    top('practice') +
    '<div class="cases">' +
    records
      .map(
        ([pic, tag, title, team, desc, url], i) =>
          '<article>' +
          strip(pic, i ? 'guo' : '', title) +
          '<div><span class="label">' +
          tag +
          '</span><h2>' +
          title +
          '</h2><h4>' +
          team +
          '</h4><p>' +
          desc +
          '</p>' +
          more(url, '阅读案例') +
          '</div></article>'
      )
      .join('') +
    '</div>' +
    '<div class="practice-links">' +
    a('hd', '浏览项目协作机会' + arr) +
    a('employer#demand', '发布产业需求' + right) +
    '</div></section>'
  );
}
function contest() {
  const rec = [
    ['iot4.jpg', '06.14', '复赛现场能力测试', 'lab'],
    ['train5.jpg', '07.14 — 07.16', 'OPC 进化营', 'camp'],
    ['bj06.jpg', '09.10', '决赛与成果展示', 'final'],
  ];
  return (
    '<section class="wrap padB">' +
    top('contest') +
    '<div class="feature contest">' +
    img('bj05.jpg', '创业大赛决赛会场') +
    '<div><span>组内教学　·　赛事展示示例</span><h2>创新应用展示<br>赛事页面练习</h2>' +
    a('news', '决赛回顾' + right, 'white-link') +
    '</div></div>' +
    '<div class="metrics">' +
    [
      ['6', '个申报项目'],
      ['3', '位样例参与者'],
      ['2', '个样例场景'],
      ['1', '轮项目验收'],
    ]
      .map(([n, k]) => '<div><b>' + n + '</b>' + k + '</div>')
      .join('') +
    '</div>' +
    head('赛事历程', more('notice', '大赛通知')) +
    '<div class="three conteststories">' +
    rec.map(([pic, dt, name, url]) => insight(pic, '2026.' + dt, name, url)).join('') +
    '</div></section>'
  );
}
const res = [
  ['Building2', '入驻创业园', '用清单说明申请条件、项目推荐和所需材料。', 'incubate'],
  ['UsersRound', '创业孵化', '展示孵化、创业实训和园区交流的示例入口。', 'base'],
  ['Scale', '北京市 OPC 政策', '查看人工智能 OPC 成长社区、训练资源和应用场景支持政策。', 'city'],
  ['Landmark', '海淀区创业支持', '了解人才安居、创业空间和金融服务等支持措施。', 'district'],
];
function jobs(start = false) {
  const vis = start ? 'startup' : 'jobs';
  const choices = sub(
    vis,
    [
      ['jobs', '实习就业'],
      ['startup', '创业服务'],
    ],
    'jobtabs'
  );
  const hero =
    '<div class="feature employment">' +
    img(start ? 'train7.jpg' : 'sc-job3.jpg', start ? '创业服务插图' : '就业服务插图') +
    '<div><span>北京高校 OPC 社区</span><h2>' +
    (start ? '创业孵化与项目支持' : '北京高校学生实习岗位') +
    '</h2>' +
    a(
      start ? 'incubate' : 'positions',
      start ? '查看创业园入驻指南' + right : '查询全部岗位' + right,
      'white-link'
    ) +
    '</div></div>';
  const body = start
    ? head('创业服务指南', more('base', '京彩创业孵化体系')) +
      '<div id="resources" class="two resources">' +
      res
        .map(([ic, title, txt, url]) =>
          a(url, ico(ic, 34, 1.4) + '<div><h3>' + title + '</h3><p>' + txt + '</p></div>' + arr)
        )
        .join('') +
      '</div>'
    : head('企业实习岗位', search('输入岗位或单位名称', 'jobs')) +
      jobTable(5) +
      '<div class="morejobs">' +
      btn('positions', '查看更多岗位' + right, 'outline') +
      '</div>';
  return (
    '<section class="wrap servicepage"><div class="row jobtitle"><h1>就业创业服务</h1>' +
    choices +
    '</div>' +
    hero +
    body +
    '</section>' +
    logoWall()
  );
}
function positions() {
  return (
    '<div class="wrap padB positions" id="company"><div class="heading row"><h1 class="page-title">实习岗位查询</h1>' +
    more('jobs', '就业创业服务') +
    '</div><section class="tools row">' +
    search('搜索岗位、单位或工作地点') +
    '<div class="muted">共 <b id="total" aria-live="polite">' +
    vacancy.length +
    '</b> 个岗位</div>' +
    more('hdjobs', '组内样例 · 岗位说明') +
    '</section>' +
    jobTable() +
    '<section class="pad" id="job-details">' + head('样例岗位内容') +
    '<div class="two services">' + vacancy.map((row) =>
       '<article id="' + esc(row.id) + '"><h3>' + esc(row.title) + '</h3><p>' +
       esc(row.company + ' · ' + row.place + ' · 技能 ' + row.skills.join('、')) + '</p><p>' +
       esc(row.description) + '</p><p>' + esc(row.eligibility) + '</p>' +
       more('units', '进入模拟投递流程') + '</article>'
    ).join('') + '</div></section></div>'
  );
}
module.exports = {
  index: home,
  training,
  about,
  works,
  people,
  practice,
  contest,
  jobs: () => jobs(false),
  startup: () => jobs(true),
  positions,
};
