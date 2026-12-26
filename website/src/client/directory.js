function chooser(name, items) {
  const input = create('select');
  input.setAttribute('aria-label', name);
  for (const text of items) input.add(new Option(text, text));
  return input;
}
function portrait(i) {
  const p = applicants[i];
  const img = create('img', undefined, 'av av' + p.pic);
  img.alt = '';
  img.src = 'assets/face' + p.pic + '.jpg';
  return img;
}
function peerCard(i) {
  const p = applicants[i];
  const card = create('article', undefined, 'peer-card');
  card.dataset.member = i;
  const head = create('div', undefined, 'peer-heading');
  const text = create('div');
  text.append(create('h3', p.n), create('p', p.education));
  head.append(portrait(i), text);
  const tags = create('div', undefined, 'abilities');
  for (const tag of p.skills.split(' ')) tags.append(create('span', tag));
  const intro = create('div', undefined, 'peer-intro');
  intro.append(create('h4', p.w), create('p', p.task + '。'));
  const data = { from: actor, to: fromPerson(i), kind: 'peer' };
  const contact = () => intentControl(data, '一起做「' + p.w + '」', p.plan, 'btn red small');
  const footer = create('div', undefined, 'peer-actions');
  const req = create('div', undefined, 'peer-need');
  req.append(
    create('b', i === 0 ? '交流方向' : '寻找' + p.need),
    create('p', i === 0 ? p.field : p.plan + '。')
  );
  footer.append(
    button('个人档案', () => {
      const details = [
        head.cloneNode(true),
        line('擅长方向', p.field + ' · ' + p.skills),
        line(p.w, p.task),
        line(i === 0 ? '项目交流' : '寻找' + p.need, p.plan),
        line('可沟通时间', p.time),
      ];
      if (i === 0) details.push(anchor('查看作品集', 'portfolio.html'));
      show('个人档案', ...details, contact());
    }),
    contact()
  );
  card.append(head, tags, intro, req, footer);
  return card;
}
const unitFocus = [
  '体系仿真',
  '大模型 · 智能体',
  '事件相机 · 机器视觉',
  '交通设计 · 工程研发',
  '政务信息化 · 项目管理',
  '公共安全 · 国际业务',
  '具身智能 · 机器人',
  '软件开发 · 工程应用',
  '测试测量 · 软硬件研发',
];
function companyCard(i, jobs, demands, expand) {
  const org = 'o' + i;
  const name = labelOf(org);
  const card = create('article', undefined, 'unit-card');
  card.dataset.unit = org;
  const head = create('div', undefined, 'unit-heading');
  const title = create('div');
  title.append(create('h3', name), create('p', unitFocus[i]));
  const identity = create('div', undefined, 'unit-identity');
  if (i === 0) identity.append(create('strong', 'DEMO', 'alliance-mark'));
  if (i === 1) {
    const logo = create('img');
    logo.src = 'assets/demo-lab.png';
    logo.alt = '';
    identity.append(logo);
  }
  identity.append(title);
  head.append(
    identity,
    intentControl({ kind: 'unit', from: actor, to: org }, '项目合作洽谈', unitFocus[i], 'btn outline small')
  );
  card.append(head);
  for (const d of demands) {
    const contact = intentControl({ kind: 'unit', from: actor, to: org, demand: d.id }, d.name, d.brief);
    card.append(line('项目需求 · ' + d.name, d.brief, contact));
  }
  const items = jobs.map((r) => {
    const actions = create('div', undefined, 'entry-actions');
    actions.append(anchor('岗位详情', r.url), applyControl(r));
    return line(r.name, r.place + ' · ' + r.quota, actions);
  });
  if (items.length > 2 && !expand) {
    const extra = create('details', undefined, 'unit-more');
    extra.append(create('summary', '更多岗位（' + (items.length - 2) + '）'), ...items.slice(2));
    card.append(...items.slice(0, 2), extra);
  } else card.append(...items);
  if (i === 1)
    card.append(line('了解单位', '查看产品与技术方向', anchor('单位介绍', 'about.html#partners')));
  return card;
}
function directory() {
  const members = page === 'partners';
  const query = $('.directory-filter input');
  query.value = queryParams.get('q') || '';
  const filters = $('#conditions');
  const names = (field) => [...new Set(applicants.slice(1).map((x) => x[field]))];
  const primary = members
    ? chooser('擅长方向', ['全部方向', ...names('field')])
    : chooser('机会类型', ['全部单位', '有招聘岗位', '有项目需求']);
  const secondary = members
    ? chooser('合作需求', ['全部需求', ...names('need')])
    : chooser('岗位地点', ['全部地点', '北京', '上海', '深圳']);
  const result = $('#directory');
  result.className = members ? 'peer-grid' : 'unit-grid';
  let shown = 8;
  let lastFilter;
  function reset() {
    finder.clear();
    primary.selectedIndex = secondary.selectedIndex = 0;
    render();
  }
  filters.append(primary, secondary, button('重置', reset));
  const finder = setupFinder($('.directory-filter'), render);
  function render() {
    const guided = finder.active();
    const terms = finder.terms();
    const q = finder.keyword();
    const a = !guided && primary.selectedIndex ? primary.value : '';
    const b = !guided && secondary.selectedIndex ? secondary.value : '';
    const cards = [];
    let total = 0;
    if (members) {
      const order = [
        3,
        4,
        1,
        7,
        5,
        2,
        ...applicants.map((_, i) => i).filter((i) => i === 0 || i === 6 || i > 7),
      ];
      if (team) order.sort((a, b) => Number(team.available('p' + b)) - Number(team.available('p' + a)));
      for (const i of order) {
        const p = applicants[i];
        if (i === studentID || (a && a !== p.field) || (b && b !== p.need)) continue;
        if (guided) {
          const evidence = Goal.person(terms, p, page);
          if (!evidence) continue;
          const card = peerCard(i);
          explainGoal($('.peer-intro', card), evidence);
          cards.push(card);
          continue;
        }
        if (
          !Portal.search(
            [
              p.n,
              p.education,
              p.field,
              p.skills,
              p.w,
              p.task,
              p.need,
              p.plan,
              p.time,
              '缺' + p.need,
              '找' + p.need,
            ].join(' '),
            q
          )
        )
          continue;
        cards.push(peerCard(i));
      }
    } else {
      const units = Array.from(firms.entries());
      if (team) units.sort(([a], [b]) => Number(team.available('o' + b)) - Number(team.available('o' + a)));
      for (const [i, [, n]] of units) {
        const org = 'o' + i;
        const keywords = n + ' ' + unitFocus[i];
        if (guided) {
          const match = (job, demand) => Goal.unit(terms, n, unitFocus[i], job, demand);
          const jobs = openings.filter((r) => r.org === org && match(r));
          const projects = state.demands.filter((d) => (d.org || 'o0') === org && match(null, d));
          if (!jobs.length && !projects.length && !match()) continue;
          cards.push(companyCard(i, jobs, projects, true));
          total += jobs.length;
          continue;
        }
        const jobs = openings.filter(
          (r) =>
            r.org === org &&
            (!b || r.place.includes(b)) &&
            Portal.search([keywords, r.name, r.place].join(' '), q)
        );
        const projects = state.demands.filter(
          (d) => (d.org || 'o0') === org && Portal.search([keywords, d.name, d.brief].join(' '), q)
        );
        if ((a === '有招聘岗位' || b) && !jobs.length) continue;
        if (a === '有项目需求' && !projects.length) continue;
        if (!projects.length && !jobs.length && !Portal.search(keywords, q)) continue;
        cards.push(
          companyCard(i, a === '有项目需求' ? [] : jobs, a === '有招聘岗位' ? [] : projects, Boolean(q || b))
        );
        if (a !== '有项目需求') total += jobs.length;
      }
    }
    $('.directory-label').textContent = members
      ? '找到 ' + cards.length + ' 位伙伴'
      : cards.length + ' 家单位' + (a === '有项目需求' ? '' : '　·　' + total + ' 个岗位');
    if (guided) finder.answer(cards.map((card) => $('h3', card).textContent), total);
    const signature = JSON.stringify([q, a, b, guided, terms]);
    if (signature !== lastFilter) shown = 8;
    lastFilter = signature;
    result.replaceChildren(...(members ? cards.slice(0, shown) : cards));
    if (members && cards.length > shown)
      result.append(
        button(
          '查看更多伙伴（还有 ' + (cards.length - shown) + ' 位）',
          () => {
            shown += 8;
            render();
          },
          'btn outline load-peers'
        )
      );
    if (!cards.length) {
      const empty = create('p', guided ? '' : '没有匹配结果，请更换关键词或重置筛选。', 'empty');
      if (guided) empty.append(button('清空筛选', reset));
      result.append(empty);
    }
  }
  primary.onchange = secondary.onchange = render;
  rerender = render;
  render();
}
