'use strict';
const { img, ico, a, av, more, arr, btn, sub, vacancy, search, esc } = require('./parts.cjs');
const { creator, corp, job, file, applicants, roles } = require('../data/career.cjs');
const action = (id, label, cls = 'red') =>
  '<button type="button" class="btn ' + cls + '" data-action="' + id + '">' + label + '</button>';
const select = (id, label, items, selected = 0) =>
  '<div class="select"><select aria-label="' +
  label +
  '" id="' +
  id +
  '">' +
  items
    .map((name, i) => '<option' + (selected === i ? ' selected' : '') + '>' + esc(name) + '</option>')
    .join('') +
  '</select>' +
  ico('ChevronDown', 17) +
  '</div>';
const personal = [
  ['LayoutGrid', '工作台', 'student'],
  ['Handshake', '找伙伴', 'partners'],
  ['Building2', '找单位', 'units'],
  ['Inbox', '意向与投递', 'messages'],
  ['FolderOpen', '我的作品', 'student#portfolio'],
  ['Compass', '探索发现', 'student#explore'],
  ['BriefcaseBusiness', '求职设置', 'seek'],
  ['FileText', '我的简历', 'seek#cv'],
  ['Mail', '简历授权', 'consent'],
  ['Sprout', '我的创业', 'startup'],
  ['GraduationCap', '我的成长', 'training'],
];
const business = [
  ['Building2', '企业档案', 'employer#profile'],
  ['BriefcaseBusiness', '招聘岗位', 'employer#vacancies'],
  ['UserRoundSearch', '找人才', 'employer'],
  ['Inbox', '意向与投递', 'business'],
  ['Mail', '收到的投递', 'business#applications'],
  ['FileCheck2', '简历申请', 'requests'],
  ['CalendarDays', '面试邀请', 'business#meetings'],
  ['Boxes', '产品发现', 'works'],
  ['ClipboardPenLine', '产业需求', 'employer#demand'],
  ['Handshake', '企业服务', 'about#join'],
];
const exploreItems = [
  ['weknora2.webp', '文档检索样例', '文档解析 · 知识图谱', 'works'],
  ['fsm.png', '课程问答样例', '知识库检索 · 问答', 'training'],
  ['df.png', '流程编排样例', '智能体 · 工作流编排', 'works'],
];
function shell(company, active, title, body, act = '') {
  const nav = company ? business : personal;
  return (
    '<div class="workspace"><div class="wrap desk"><aside><button class="menu-toggle" type="button" aria-controls="desk-links" aria-expanded="false">' +
    ico('Menu', 20) +
    active +
    ico('ChevronDown', 17) +
    '</button><div id="desk-links"><div class="deskname">' +
    (company ? '企业工作台' : '我的 OPC') +
    '</div>' +
    nav.map(([ic, n, url]) => a(url, ico(ic, 20) + n, n === active ? 'current' : '')).join('') +
    '</div></aside>' +
    '<section class="bodypanel"><div class="row deskhead"><h1>' +
    title +
    '</h1>' +
    act +
    '</div>' +
    body +
    '</section></div></div>'
  );
}
const allianceMark = '<strong class="alliance-mark">DEMO</strong>';
const enterpriseLogo = () =>
  '<span class="firmmark" aria-label="' + esc(corp) + '">' + allianceMark + '</span>';
const openings = () =>
  '<div class="opening">' +
  enterpriseLogo() +
  '<div><h3>' +
  job +
  '</h3><p>' +
  corp +
  '　·　' + esc(roles[0].place) + '</p></div>' +
  more(roles[0].url, '查看岗位') +
  '</div>';
function student() {
  const tags = [
    ['student#explore', '产品'],
    ['student#firms', '企业'],
    ['student#openings', '岗位'],
    ['student#projects', '项目'],
  ];
  const rec = [
    [null, corp, '体系仿真', 'units'],
    ['demo-lab.png', '样例智能实验室', '大模型与智能体', 'zh'],
  ];
  return shell(
    false,
    '工作台',
    '个人中心',
    '<div class="match-strip">' +
      a('partners', ico('Handshake') + '找合作伙伴' + arr) +
      a('units', ico('Building2') + '找单位与岗位' + arr) +
      a('messages', ico('Inbox') + '意向与投递' + arr) +
      '</div>' +
      require('./showcase.cjs').workspace() +
      '<h2 class="major explore-name">探索机会</h2><span id="publish"></span><span id="openings"></span><span id="projects"></span><div class="searchbar" id="explore">' +
      search('搜索产品、企业、岗位或项目', 'discover') +
      '</div>' +
      '<div class="studenttabs">' +
      sub('student#explore', tags) +
      a('student#portfolio', '以我的作品查找 ' + ico('ChevronDown', 16)) +
      '</div>' +
      '<div class="context row" id="portfolio"><div>根据作品 <b>《研习资料助手》</b> 推荐</div>' +
      more('student#portfolio', '切换作品') +
      '</div>' +
      '<div class="three matches" id="discover">' +
      exploreItems
        .map(([im, n, d, u]) =>
          a(u, '<div class="shot">' + img(im, n) + '</div><h3>' + n + '</h3><p>' + d + '</p>', 'filterable')
        )
        .join('') +
      '<p class="empty" hidden>未找到相似产品，请尝试其他关键词。</p></div>' +
      '<div id="explorer" hidden></div><div class="deskbottom" id="firms"><div><h3 class="major">相关企业</h3>' +
      rec
        .map(
          ([im, n, d, u]) =>
            '<div class="firm filterable">' +
            a(u, im ? img(im, n) : allianceMark, 'firmmark') +
            a(u, '<h4>' + n + '</h4><p>' + d + '</p>') +
            '<button data-toggle>关注</button></div>'
        )
        .join('') +
      '</div>' +
      '<div class="opportunities filterable" data-key="AI产品经理实习生 ' +
      esc(corp) +
      ' 北京 实习"><div class="row"><h3 class="major">我的求职</h3>' +
      more('seek', '求职设置') +
      '</div><p>实习　·　北京　·　AI 应用开发与智能体</p><hr><div class="row"><h4>待处理邀请</h4>' +
      more('consent', '查看邀请') +
      '</div><h4>' +
      job +
      '</h4><p>' +
      corp +
      '</p></div></div>',
    btn('#publish', ico('Plus', 19) + '发布作品')
  );
}
function radio(group, options, selected) {
  return (
    '<div class="radiogroup">' +
    options
      .map(
        (s, i) =>
          '<label><input type="radio" name="' +
          group +
          '" value="' +
          i +
          '" ' +
          (selected === i ? 'checked' : '') +
          '>' +
          s +
          '</label>'
      )
      .join('') +
    '</div>'
  );
}
function seek() {
  return shell(
    false,
    '求职设置',
    '求职设置',
    '<form id="settings" autocomplete="off"><div class="preferences"><section><h3>你目前是否求职？</h3>' +
      radio('seek', ['暂不求职', '找实习', '找全职', '都可以'], 1) +
      '<div class="three"><label>意向方向<input name="field" maxlength="32" required></label><label>意向城市<input name="city" maxlength="24" required></label><label>到岗时间<input name="ready" maxlength="24" required></label></div></section>' +
      '<section><div class="row"><h3>学籍 / 学历核验</h3>' +
      '<span class="muted">核验入口为流程示意</span>' +
      '</div><div class="verified" title="当前档案的学籍状态">' +
      ico('GraduationCap', 18) +
      '样例高校　计算机专业　大二（演示资料）</div></section>' +
      '<section id="cv"><h3>我的求职简历</h3><div class="file">' +
      ico('FileText', 23) +
      '<b id="cv-name">' +
      file +
      '</b><span><button type="button" data-action="preview">预览</button><button type="button" data-action="pick">本地预览 PDF</button></span></div><div class="linkwork">关联作品<label><input type="checkbox" checked>作品集（研习资料助手等 5 项）</label></div></section>' +
      '<section><div class="row"><h3>谁可以发现我？</h3>' +
      '<button type="button" class="more" data-action="firms">选择企业' +
      arr +
      '</button>' +
      '</div>' +
      radio('discover', ['仅主动投递', '允许所选企业发现我'], 1) +
      '<p id="selected-firms"></p></section></div>' +
      '<div class="savebar">' +
      btn('student', '取消', 'paper') +
      '<button class="btn red" type="submit">保存设置</button></div></form>',
    '<span class="muted fine">' + ico('LockKeyhole', 16) + '　仅本人可见</span>'
  );
}
function employer() {
  const field = (label, id, items, active = 0) =>
    '<span>' + label + '</span>' + select(id, label, items, active);
  return shell(
    true,
    '找人才',
    '找人才',
    '<div class="rolebar"></div><span id="profile"></span><span id="vacancies"></span><div class="employer-find"><div class="row">' +
      field(
        '当前岗位',
        'role',
        roles.map((item) => item.name)
      ) +
      search('搜索作品、方向或技能', 'candidates') +
      '</div>' +
      '<div class="row minorrow">' +
      field('工作类型', 'type', ['不限', '实习', '全职'], 1) +
      field('意向城市', 'city', ['不限', '北京', '上海', '深圳'], 1) +
      field('到岗时间', 'ready', ['不限', '随时到岗', '两周内到岗', '一个月内到岗', creator.availability]) +
      '</div></div>' +
      '<div class="row listhead"><h3 class="major">候选人</h3><button type="button" data-action="everyone" class="text-link">全部人才</button>' +
      more('requests', '简历申请') +
      '</div>' +
      '<div id="candidates">' +
      applicants
        .map(
          ({ n, pic, w, task }, i) =>
            '<article class="candidate filterable" data-id="' +
            i +
            '">' +
            av(pic) +
            '<div><h3>' +
            n +
            '<small></small></h3><b>' +
            w +
            '</b><p>本人贡献　' +
            task +
            '</p></div>' +
            '<div class="candidate-actions">' +
            action('candidate', '查看申请', 'outline small') +
            '</div>' +
            '</article>'
        )
        .join('') +
      '<p class="empty" hidden>没有找到符合条件的候选人。<button class="text-link" data-action="clear">清空筛选</button></p></div>' +
      '<details id="demand"><summary>' +
      ico('ClipboardPenLine', 20) +
      '发布产业需求' +
      ico('ChevronDown', 16) +
      '</summary>' +
      '<form class="demand-sheet"><label>需求名称<input name="name" required placeholder="填写合作项目名称" maxlength="50"></label><label>项目内容<textarea name="brief" required maxlength="800" placeholder="说明使用场景、预期成果和交付时间"></textarea></label><div class="end"><button class="btn red">保存需求</button></div></form><div id="saved-demands"></div></details>',
    btn('#vacancies', ico('BriefcaseBusiness', 18) + '招聘岗位', 'outline')
  );
}
function consent() {
  return shell(
    false,
    '简历授权',
    '简历授权申请',
    '<div id="invitations"></div>' +
      openings() +
      '<dl class="request">' +
      [
        ['接收方', corp],
        ['用途', '本次岗位招聘'],
        ['申请材料', file],
        ['关联作品', '作品集（研习资料助手等 5 项）'],
        ['授权期限', '7 天'],
      ]
        .map(([n, s]) => '<div><dt>' + n + '</dt><dd>' + s + '</dd></div>')
        .join('') +
      '</dl>' +
      '<div id="record"></div><div class="access" id="permission"><h3>请选择授权范围</h3>' +
      radio('choice', ['拒绝申请', '仅在线查看', '允许查看并下载'], 1) +
      '</div>' +
      '<div class="security">' +
      ico('ShieldCheck', 18) +
      '授权可随时撤回，已下载的文件无法远程收回。</div>' +
      '<div class="savebar">' +
      btn('student', '稍后处理', 'paper') +
      action('confirm', '确认选择') +
      '</div>',
    '<span class="waiting">' + ico('Clock', 16) + ' 待处理</span>'
  );
}
function requests() {
  return shell(
    true,
    '简历申请',
    '简历申请',
    '<div class="rolebar"></div><span id="inbox"></span><span id="interviews"></span><div class="row subrole">当前岗位' +
      select(
        'role',
        '当前岗位',
        roles.map((item) => item.name)
      ) +
      '</div>' +
      '<div class="sub choices">' +
      ['全部', '待回复', '已授权', '已失效']
        .map(
          (name, i) =>
            '<button class="' + (i === 0 ? 'selected' : '') + '" data-flow="' + i + '">' + name + '</button>'
        )
        .join('') +
      '</div>' +
      '<section class="approvals"><div class="arow titles"><span>学生与作品</span><span>授权范围</span><span>授权期限</span><span>操作</span></div>' +
      applicants
        .map(
          ({ n, pic, w }, i) =>
            '<div class="arow ar applicant' +
            i +
            '" data-id="' +
            i +
            '"><div>' +
            av(pic) +
            '<span><b>' +
            n +
            '</b><p>' +
            w +
            '</p></span></div><span class="status"></span><span class="duration"></span><div class="ops"></div></div>'
        )
        .join('') +
      '<p class="empty" hidden>暂无符合条件的申请。</p></section>' +
      '<div class="requests-end">' +
      more('employer', '继续查找人才') +
      '</div>',
    enterpriseLogo()
  );
}
function network(company, title, directory) {
  return shell(
    company,
    title,
    title,
    '<div class="rolebar"></div>' +
      (directory
        ? '<div class="directory-filter">' +
          search(title === '找伙伴' ? '姓名、学校、技能或合作需求' : '单位、岗位、城市或项目', 'directory') +
          '<div id="conditions"></div></div><div class="directory-label" aria-live="polite"></div><div id="directory"></div>'
        : '<div class="mail-tabs">' +
          ['incoming', 'outgoing', 'applications', 'access', 'meetings']
            .map(
              (id, i) =>
                '<a id="' +
                id +
                '" href="#' +
                id +
                '">' +
                ['收到的意向', '发出的意向', company ? '收到的投递' : '我的投递', '简历授权', '面试邀请'][i] +
                '</a>'
            )
            .join('') +
          '</div><div class="mail-tools"></div><div id="mail-list"></div>'),
    directory
      ? more('messages', '意向与投递')
      : more(company ? 'employer' : 'partners', company ? '找人才' : '找伙伴')
  );
}
module.exports = {
  student,
  seek,
  employer,
  consent,
  requests,
  partners: () => network(false, '找伙伴', true),
  units: () => network(false, '找单位', true),
  messages: () => network(false, '意向与投递'),
  business: () => network(true, '意向与投递'),
};
