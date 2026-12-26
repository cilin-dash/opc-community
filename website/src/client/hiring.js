function statusButton(i, role, requests = false) {
  const status = permission(i, role);
  const before = getGrant(i, role);
  if (active(status))
    return button(
      '在线查看',
      () => resume(i, role),
      requests && status === 'download' ? 'text-link' : 'btn ' + (requests ? 'outline' : 'red') + ' small'
    );
  if (status === 'pending')
    return button(
      requests ? '撤销申请' : '等待授权',
      () => {
        show(
          '简历申请',
          line(applicants[i].n, role.name + '　·　等待授权'),
          button(
            '撤销申请',
            () => {
              refresh();
              if (team)
                return remote({ op: 'grant', i, role: role.id, next: 'cancelled', before }, '已撤销申请');
              if (permission(i, role) === 'pending') setGrant(i, role, 'cancelled');
              closePanel();
              rerender();
            },
            'btn outline'
          )
        );
      },
      requests ? 'text-link' : 'btn inactive small'
    );
  return button(
    status === 'none' ? '申请查看简历' : '重新申请',
    () => {
      show(
        '申请查看简历',
        line(applicants[i].n, role.name + '　·　本次岗位招聘'),
        create('p', '对方可选择拒绝、仅在线查看，或允许查看并下载。授权有效期为 7 天。'),
        button(
          '确认申请',
          () => {
            refresh();
            if (!discoverable(i) || permission(i, role) !== status) {
              closePanel();
              rerender();
              return tell('申请状态已更新');
            }
            if (team)
              return remote({ op: 'grant', i, role: role.id, next: 'pending', before }, '简历申请已发出');
            if (!setGrant(i, role, 'pending')) return;
            closePanel();
            rerender();
            tell('已加入本机的待回复列表');
          },
          'btn red'
        )
      );
    },
    'btn outline small'
  );
}
function employer() {
  const query = $('.employer-find input');
  const form = $('#demand form');
  const selector = $('#role');
  selector.add(new Option('不限岗位', 'all'));
  const finder = setupFinder($('.employer-find'), filter);
  function resetSearch() {
    finder.clear();
    selector.value = 'all';
    for (const name of ['city', 'ready', 'type']) $('#' + name).selectedIndex = 0;
    filter();
  }
  action('everyone', resetSearch);
  const choices = new Map();
  function filter() {
    const guided = finder.active();
    const all = guided || selector.value === 'all';
    const target = finder.terms().find((term) => term.key === 'role');
    const offered = target ? roles.filter((r) => Portal.search(r.name, target.value)) : roles;
    const found = [];
    for (const row of $$('.candidate')) {
      const i = Number(row.dataset.id);
      row.hidden = true;
      if (!discoverable(i)) continue;
      const info = person(i);
      const reasons = guided ? Goal.person(finder.terms(), info, page) : [];
      if (!reasons) continue;
      const eligible = target ? offered.filter((r) => info.jobs.includes(r.name)) : offered;
      if (!eligible.length) continue;
      const preferred = eligible.find((r) => info.jobs.includes(r.name));
      const prior = eligible.includes(choices.get(i)) ? choices.get(i) : null;
      const role = all
        ? prior || preferred || (guided ? null : roles[0])
        : selectedRole();
      const filters = {
        job: all ? '' : role.name,
        type: $('#type').value,
        city: $('#city').value,
        ready: $('#ready').value,
        q: finder.keyword(),
      };
      row.hidden = !guided && !Portal.select(info, filters);
      if (row.hidden) continue;
      found.push(info.n);
      $('small', row).textContent = info.type + '　·　' + info.city;
      const workName = $('b', row);
      workName.textContent = info.w;
      if (i === 0 && (team ? state.people.p0?.link : state.profile.link)) {
        const link = anchor('查看作品集', 'portfolio.html#adlab', 'text-link candidate-portfolio');
        workName.append(link);
      }
      $('p:not(.skills)', row).textContent = info.task ? '本人贡献　' + info.task : '到岗时间　' + info.ready;
      const controls = $('.candidate-actions', row);
      controls.replaceChildren();
      if (role) {
        const contact = intentControl(
          { kind: 'job', from: actor, to: fromPerson(i), role: role.id },
          role.name,
          info.w,
          'btn red small'
        );
        controls.append(statusButton(i, role), contact);
      }
      const details = $('.skills', row) || create('p', undefined, 'skills');
      details.textContent = info.education + '　·　' + info.skills + '　·　' + info.ready;
      $('h3', row).after(details);
      explainGoal(workName.parentElement, reasons);
      if (all) {
        const label = create('label', '沟通岗位', 'suggested-job');
        const choice = chooser(
          info.n + '的沟通岗位',
          eligible.map((r) => r.name)
        );
        if (!role) {
          const prompt = new Option('请选择沟通岗位', '');
          prompt.disabled = true;
          choice.add(prompt, 0);
        }
        choice.value = role?.name || '';
        choice.onchange = () => {
          choices.set(i, eligible.find((r) => r.name === choice.value));
          filter();
        };
        label.append(choice);
        details.append(label);
      }
    }
    const count = found.length;
    $('#candidates .empty').hidden = count > 0;
    finder.answer(found, 0, !offered.length ? '本单位没有符合该意向的岗位，可以改按技能或作品查找。' : '');
    $('.listhead h3').textContent = '候选人（' + count + '）';
    $('.listhead a').href = all
      ? deskLink(actor, 'access')
      : backTo('requests') + (team ? '?role=' : '&role=') + selector.selectedIndex;
  }
  function renderDemands() {
    const list = $('#saved-demands');
    list.replaceChildren();
    for (const saved of state.demands.filter((d) => (d.org || 'o0') === actor)) {
      list.append(
        line(
          saved.name,
          saved.brief,
          button('移除', () => {
            show(
              '移除产业需求',
              create('p', saved.name),
              button(
                '确认移除',
                () => {
                  refresh();
                  if (team) return remote({ op: 'removeDemand', id: saved.id }, '产业需求已移除');
                  state.demands = state.demands.filter((item) => item.id !== saved.id);
                  if (save()) {
                    closePanel();
                    renderDemands();
                  }
                },
                'btn red'
              )
            );
          })
        )
      );
    }
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!validate(form)) return;
    refresh();
    if (team)
      return remote({ op: 'demand', ...Object.fromEntries(new FormData(form)) }, '产业需求已发布', () =>
        form.reset()
      );
    state.demands.unshift({ id: Date.now(), org: actor, ...Object.fromEntries(new FormData(form)) });
    if (!save()) return;
    form.reset();
    renderDemands();
    tell('产业需求已保存到本机');
  };
  function vacancies() {
    const rows = roles.map((role, i) => {
      const links = create('div', undefined, 'entry-actions');
      links.append(
        anchor('岗位详情', role.url),
        button('找人才', () => {
          finder.clear();
          $('#role').selectedIndex = i;
          closePanel();
          query.value = '';
          for (const name of ['city', 'ready', 'type']) $('#' + name).selectedIndex = 0;
          filter();
        })
      );
      return line(role.name, role.place + '　·　' + role.quota, links);
    });
    show('招聘岗位', ...rows);
  }
  action('clear', resetSearch);
  for (const el of $$('.employer-find select')) el.onchange = filter;
  if (team) {
    selector.value = 'all';
    query.value = queryParams.get('q') || '';
    for (const name of ['city', 'ready', 'type']) $('#' + name).selectedIndex = 0;
  }
  rerender = () => {
    filter();
    renderDemands();
  };
  onRoute = () => {
    if (location.hash === '#demand') {
      $('#demand').open = true;
      $('#demand').scrollIntoView({ block: 'center' });
    }
    if (location.hash === '#vacancies') vacancies();
    if (location.hash === '#profile')
      show(
        '企业档案',
        line(corp, unitFocus[orderOf(actor)]),
        line('招聘岗位', roles.length + ' 个实习岗位', button('查看岗位', vacancies))
      );
  };
  rerender();
}
function invite(i, role) {
  const form = create('form', undefined, 'demand-sheet');
  const date = create('label', '面试时间');
  const time = create('input');
  time.type = 'datetime-local';
  time.required = true;
  date.append(time);
  const error = create('p', '', 'redtext');
  form.append(date, field('面试方式或地点', 'place', 70), error, create('button', '保存邀请', 'btn red'));
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!validate(form)) return;
    const when = new Date(time.value).getTime();
    if (!Number.isFinite(when) || when <= Date.now()) {
      error.textContent = '请选择未来的面试时间。';
      return;
    }
    refresh();
    if (!active(permission(i, role))) {
      closePanel();
      return tell('授权已失效');
    }
    if (team)
      return remote(
        { op: 'schedule', i, role: role.id, when, place: form.elements.place.value },
        '已发出面试邀请'
      );
    const invitation = Match.schedule(state, {
      i,
      role: role.id,
      name: role.name,
      when,
      place: form.elements.place.value,
    });
    if (!invitation) {
      error.textContent = '该岗位还有未结束的面试，请先在面试邀请中处理。';
      return;
    }
    if (save()) {
      closePanel();
      tell('邀请已加入本机面试记录');
      rerender();
    }
  };
  show('邀请面试', line(applicants[i].n, role.name), form);
}
function requests() {
  let tab = 0;
  const idx = Number(new URLSearchParams(location.search).get('role'));
  if (Number.isInteger(idx) && roles[idx]) $('#role').selectedIndex = idx;
  function render() {
    const role = selectedRole();
    let count = 0;
    for (const row of $$('.ar')) {
      const i = Number(row.dataset.id);
      const status = permission(i, role);
      const kind = active(status) ? 2 : status === 'pending' ? 1 : 3;
      row.hidden = status === 'none' || Boolean(tab && tab !== kind);
      const ops = $('.ops', row);
      ops.replaceChildren();
      $('p', row).textContent = row.hidden || kind === 3 ? '' : person(i).w;
      if (row.hidden) continue;
      count++;
      const label = $('.status', row);
      label.textContent = statuses[status];
      label.className = 'status ' + (status === 'download' ? 'status2' : kind === 3 ? 'status1' : '');
      const duration = $('.duration', row);
      const grant = getGrant(i, role);
      duration.textContent =
        kind === 2 ? Math.ceil((grant.until - Date.now()) / day) + ' 天' : kind === 1 ? '—' : '已失效';
      duration.title = kind === 2 ? '到期时间 ' + dateLabel(grant.until) : '';
      if (kind === 3) ops.append(create('span', '不可查看', 'muted'));
      else ops.append(statusButton(i, role, true));
      if (status === 'download') ops.append(button('下载简历', () => resume(i, role, true), 'btn red small'));
    }
    $('.approvals .empty').hidden = count !== 0;
  }
  $('#role').onchange = render;
  for (const btn of $$('[data-flow]'))
    btn.onclick = () => {
      tab = Number(btn.dataset.flow);
      for (const el of $$('[data-flow]')) {
        el.classList.toggle('selected', btn === el);
        el.setAttribute('aria-pressed', String(btn === el));
      }
      render();
    };
  rerender = render;
  onRoute = () => {
    if (location.hash === '#inbox') location.replace(deskLink(actor, 'applications'));
    if (location.hash === '#interviews') location.replace(deskLink(actor, 'meetings'));
  };
  render();
}
