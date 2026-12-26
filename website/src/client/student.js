function student() {
  const query = $('.search input');
  action('my-cv', () => resume(studentID, roles[0], false, true));
  const products = $$('#discover a');
  const productExtras = [
    '文档问答 企业知识库 RAG 腾讯',
    '知识库 检索 工作流 RAG',
    'AI 应用 开发 工作流 智能体',
  ];
  const context = $('#portfolio');
  const list = $('#explorer');
  const tabs = $$('.studenttabs .sub a');
  const companyRows = $$('.firm');
  const member = applicants[studentID];
  const builtIns = studentID
    ? [{ id: actor + '-project', name: member.w, field: member.field, brief: member.task }]
    : catalog.creator.works;
  if (team && studentID) {
    $('.identity .av').replaceWith(portrait(studentID));
    $('.identity h2').textContent = member.n;
    $('.id-heading span').textContent = member.field;
    $('.bio p').textContent = member.education;
    $('.id-cta a').remove();
    const work = create('div', undefined, 'team-work');
    work.append(create('h3', member.w), create('p', member.task));
    $('.own-list').replaceWith(work);
    $('#received-likes').remove();
  }
  const original = builtIns[0];
  const myWorks = () => [...builtIns, ...state.works];
  const selectedWork = () => myWorks().find((item) => item.id === state.selected) || original;
  function publish() {
    const form = create('form', undefined, 'demand-sheet');
    const submit = create('button', '保存作品', 'btn red');
    form.append(
      field('作品名称', 'name', 50),
      field('所在领域', 'field', 25),
      field('作品简介与本人贡献', 'brief', 500, true),
      submit
    );
    form.onsubmit = (event) => {
      event.preventDefault();
      if (!validate(form)) return;
      refresh();
      const work = Object.fromEntries(new FormData(form));
      if (myWorks().some((item) => item.name === work.name.trim())) {
        const title = form.elements.name;
        title.setCustomValidity('这个作品名称已存在，请更换名称。');
        title.addEventListener('input', () => title.setCustomValidity(''), { once: true });
        title.reportValidity();
        return;
      }
      if (team) return remote({ op: 'work', ...work }, '作品已保存在我的作品中');
      state.selected = 'work-' + Date.now();
      state.works.push({ ...work, name: work.name.trim(), id: state.selected });
      if (save()) {
        closePanel();
        render();
        tell('作品已保存在本机的“我的作品”中');
      }
    };
    show('发布作品', form);
  }
  function portfolio() {
    const current = selectedWork();
    const items = myWorks().map((item) => {
      const controls = create('div', undefined, 'entry-actions');
      controls.append(
        button(item.id === current.id ? '当前作品' : '选用', () => {
          if (team) return remote({ op: 'select', id: item.id }, '已选用该作品');
          state.selected = item.id;
          if (save()) {
            closePanel();
            render();
          }
        })
      );
      if (builtIns.includes(item)) {
        if (!studentID) controls.append(anchor('查看作品', 'portfolio.html#' + item.id));
      } else
        controls.append(
          button('移除', () => {
            show(
              '移除作品',
              create('p', '确认从我的作品中移除《' + item.name + '》？'),
              button(
                '确认移除',
                () => {
                  if (team) return remote({ op: 'removeWork', id: item.id }, '作品已移除', portfolio);
                  state.works = state.works.filter((w) => w.id !== item.id);
                  if (state.selected === item.id) state.selected = original.id;
                  if (save()) {
                    portfolio();
                    render();
                  }
                },
                'btn red'
              )
            );
          })
        );
      return line(item.name, item.brief, controls);
    });
    show('我的作品', ...items, button('发布作品', publish, 'btn red'));
  }
  function follow(name, el) {
    // Preserve existing follows from before the trial account was renamed.
    const key = name === catalog.corp ? catalog.sourceCompany : name;
    const on = state.follows.includes(key);
    el.textContent = on ? '已关注' : '关注';
    el.classList.toggle('chosen', on);
    el.setAttribute('aria-pressed', String(on));
    el.onclick = () => {
      refresh();
      if (team) return remote({ op: 'follow', name, on: !on }, '');
      state.follows = on ? state.follows.filter((n) => n !== key) : [...new Set([...state.follows, key])];
      if (save()) render();
    };
  }
  function render() {
    const q = query.value.trim();
    const profile = state.profile;
    const work = selectedWork();
    const heading = $('#portfolio div');
    $('#collection-total').textContent = String(myWorks().length);
    $('#student-intent').textContent = profile.seek
      ? [profile.city, typeNames[profile.seek], profile.ready].join('　')
      : '暂不求职';
    heading.replaceChildren('根据作品 ', create('b', '《' + work.name + '》'), ' 推荐');
    $('.opportunities>p').textContent = profile.seek
      ? [typeNames[profile.seek], profile.city, profile.field].join('　·　')
      : '暂不求职';
    const pending = openings.find((r) => permission(studentID, r) === 'pending');
    const invitation = state.threads.find(
      (t) => t.to === actor && t.kind === 'job' && t.status === 'pending'
    );
    const appointment = state.invitations.find((v) => v.i === studentID && meetingLabel(v) === '待回复');
    const sent = state.threads.find((t) => t.kind === 'application' && t.from === actor);
    const focus = appointment || invitation || pending || sent;
    const current = focus && (focus.role ? roleById(focus.role) : focus);
    $('.opportunities .row h4').textContent = appointment
      ? '面试邀请'
      : invitation
        ? '岗位邀请'
        : pending
          ? '简历申请'
          : sent
            ? '最近投递'
            : '找机会';
    const link = $$('.opportunities .more')[1];
    link.href = focus
      ? deskLink(
          actor,
          appointment ? 'meetings' : invitation ? 'incoming' : pending ? 'access' : 'applications'
        )
      : 'units.html';
    link.firstChild.textContent = focus ? '查看记录' : '找单位';
    $('.opportunities>h4').textContent = current?.name || '浏览单位与岗位';
    $('.opportunities>p:last-child').textContent = current?.company || '查看企业需求或主动投递';
    companyRows.forEach((row, i) => follow(firms[i][1], $('button', row)));
    const index = Math.max(
      0,
      tabs.findIndex((el) => el.hash === location.hash)
    );
    tabs.forEach((el, i) => {
      el.classList.toggle('selected', i === index);
      if (i === index) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    const all = q !== '' && index === 0;
    const showProducts = index === 0;
    $('#discover').hidden = !showProducts;
    context.hidden = !showProducts || all;
    $('.deskbottom').hidden = index !== 0 || all;
    const terms = (work.name + ' ' + (work.field || '') + ' ' + work.brief)
      .split(/[\s、，。]+/)
      .filter(Boolean);
    let hits = 0;
    const matches = products.map((el, i) => {
      const text = el.textContent + ' ' + productExtras[i];
      const score = terms.filter((t) => text.includes(t)).length;
      const found = Portal.search(text, q);
      el.hidden = !found;
      if (found && showProducts) hits++;
      return { el, score };
    });
    matches
      .sort((a, b) => b.score - a.score)
      .forEach(({ el }) => $('#discover').insertBefore(el, $('#discover .empty')));
    $('#discover .empty').hidden = true;
    list.replaceChildren();
    list.hidden = !all && index === 0;
    if (index === 1 || all) {
      const unitNames = [...new Set(firms.map((row) => row[1]))].filter((name) =>
        Portal.search(name + ' ' + (name === corp ? '体系仿真' : name === '样例智能实验室' ? '大模型与智能体' : ''), q)
      );
      if (unitNames.length && all) list.append(create('h3', '相关企业', 'major'));
      for (const n of unitNames) {
        const jobs = catalog.jobs.filter((j) => j.company === n);
        const actions = create('div', undefined, 'entry-actions');
        const btn = button('关注', () => {});
        follow(n, btn);
        if (jobs.length)
          actions.append(
            anchor(
              '查看岗位',
              (n === catalog.corp ? 'units.html?q=' : 'positions.html?q=') + encodeURIComponent(n)
            )
          );
        else actions.append(anchor('单位介绍', 'about.html#partners'));
        const org = 'o' + firms.findIndex((pair) => pair[1] === n);
        actions.append(intentControl({ kind: 'unit', from: actor, to: org }, '项目合作洽谈', n), btn);
        list.append(line(n, jobs.length ? jobs.length + ' 个实习岗位' : '大模型与智能体', actions));
        hits++;
      }
    }
    if (index === 2 || all) {
      const result = catalog.jobs.filter((j) => Portal.search([j.title, j.company, j.place].join(' '), q));
      if (result.length && all) list.append(create('h3', '实习岗位', 'major'));
      for (const j of result) {
        const links = create('div', undefined, 'entry-actions');
        links.append(anchor('岗位详情', j.url));
        const role = openings.find((role) => role.url === j.url);
        links.append(applyControl(role));
        list.append(line(j.title, j.company + ' · ' + j.place + ' · ' + j.quota, links));
        hits++;
      }
    }
    if (index === 3 || all) {
      const result = catalog.projects.filter((j) =>
        Portal.search([j.field, j.name, j.unit, j.description].join(' '), q)
      );
      if (result.length && all) list.append(create('h3', '社区项目', 'major'));
      for (const j of result) {
        list.append(line(j.name, j.field + ' · ' + j.unit, anchor('查看项目', j.url)));
        hits++;
      }
    }
    if (!hits) {
      list.hidden = false;
      list.append(create('p', '没有找到相关内容，请更换关键词。', 'empty'));
    }
  }
  scopedSearch($('.search'), render);
  rerender = render;
  onRoute = () => {
    if (location.hash === '#publish') return publish();
    if (location.hash === '#portfolio') return portfolio();
    render();
  };
  for (const el of [...tabs, ...$$('a[href$="#portfolio"], a[href="#publish"]')]) {
    el.onclick = (event) => {
      event.preventDefault();
      history.pushState(null, '', el.hash);
      onRoute();
      if (tabs.includes(el) || el.hash === '#explore') $('#explore').scrollIntoView({ block: 'start' });
    };
  }
  render();
}
