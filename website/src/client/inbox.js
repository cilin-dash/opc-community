function actionBar(...children) {
  const div = create('div', undefined, 'flow-actions');
  div.append(...children);
  return div;
}
function itemBox(name, title, details, label, waiting) {
  const article = create('article', undefined, 'mail-item');
  const header = create('div', undefined, 'mail-header');
  header.append(create('span', name), create('strong', label, waiting ? 'needs-reply' : ''));
  article.append(header, create('h3', title), create('p', details));
  return article;
}
function threadItem(t) {
  const incoming = t.to === actor;
  const other = incoming ? t.from : t.to;
  const role = roleById(t.role);
  const app = t.kind === 'application';
  const box = itemBox(
    intentNames[t.kind] + '　·　' + labelOf(other),
    t.title,
    app
      ? applicants[orderOf(t.from)].education +
          '　·　' +
          (Match.live(t) ? statuses[permission(orderOf(t.from), role)] : '本次授权已结束')
      : t.text,
    flowLabels[t.status],
    incoming && ['pending', 'new'].includes(t.status)
  );
  box.dataset.thread = t.id;
  const bar = actionBar();
  if (app) {
    const i = orderOf(t.from);
    const rights = permission(i, role);
    if (t.feedback) box.append(create('p', '单位反馈　' + t.feedback, 'mail-note'));
    if (Match.live(t)) {
      if (t.viewed) box.append(create('p', '单位已查看 · ' + dateLabel(t.viewed), 'read-time'));
      const appt = state.invitations.find(
        (v) => v.role === role.id && v.i === i && (!v.application || v.application === t.id)
      );
      if (appt)
        box.append(
          anchor(
            '面试' + meetingLabel(appt) + ' · ' + dateLabel(appt.when),
            deskLink(actor, 'meetings'),
            'text-link'
          )
        );
      if (incoming) {
        if (active(rights)) {
          bar.append(statusButton(i, role, true));
          if (rights === 'download') bar.append(button('下载简历', () => resume(i, role, true)));
          if (t.status === 'new')
            bar.append(button('通过初筛', () => changeFlow(t, 'shortlist'), 'btn red small'));
          else if (!appt || !['待回复', '已接受'].includes(appt.reply) || appt.when <= Date.now())
            bar.append(button('邀请面试', () => invite(i, role), 'btn red small'));
        } else bar.append(create('span', '当前不可查看简历', 'muted'));
        bar.append(button('不合适', () => changeFlow(t, 'rejected')));
      } else {
        bar.append(
          button(active(rights) ? '管理授权' : '重新授权', () => chooseScope(i, role)),
          button('撤回投递', () => changeFlow(t, 'withdrawn'))
        );
      }
    }
  } else if (t.status === 'pending') {
    if (incoming) {
      bar.append(
        button('接受意向', () => changeFlow(t, 'accepted'), 'btn red small'),
        button('谢绝', () => changeFlow(t, 'declined'))
      );
    } else bar.append(button('撤回意向', () => changeFlow(t, 'withdrawn')));
  } else if (t.status === 'accepted') {
    if (t.kind === 'job' && incoming) bar.append(applyControl(role, 'btn red small'));
    bar.append(
      button('继续沟通', () => conversation(t), 'btn outline small'),
      button('结束沟通', () => changeFlow(t, 'closed'))
    );
  }
  if (t.kind === 'job' && ['applied', 'accepted'].includes(t.status) && applied(role, orderOf(t.to)))
    bar.append(anchor('查看投递进度', deskLink(actor, 'applications')));
  if (t.notes.length) {
    const last = t.notes[t.notes.length - 1];
    box.append(create('p', labelOf(last.author) + '　' + last.text, 'mail-note'));
    if (t.status === 'closed')
      bar.append(
        button('沟通记录', () =>
          show(t.title, ...t.notes.map((n) => line(labelOf(n.author) + ' · ' + dateLabel(n.time), n.text)))
        )
      );
  }
  if (!app && role) bar.append(anchor('岗位详情', role.url));
  const bottom = actionBar(
    create('time', dateLabel(t.updated)),
    anchor(
      '切换至对方视角',
      deskLink(other, app ? 'applications' : incoming ? 'outgoing' : 'incoming'),
      'other-side'
    )
  );
  if (team) bottom.querySelector('.other-side').remove();
  box.append(bar, bottom);
  return box;
}
function grantItem({ i, role, status }) {
  const name = companyView ? applicants[i].n : role.company;
  const grant = getGrant(i, role);
  const box = itemBox(
    name,
    role.name,
    active(status) ? '有效至 ' + dateLabel(grant.until) : '仅限该岗位招聘',
    statuses[status],
    !companyView && status === 'pending'
  );
  const bar = actionBar();
  if (companyView) {
    if (active(status) || status === 'pending') bar.append(statusButton(i, role, true));
    if (status === 'download') bar.append(button('下载简历', () => resume(i, role, true)));
  } else {
    if (status === 'pending' || active(status) || applied(role, i)) {
      bar.append(
        button(
          status === 'pending' ? '选择授权范围' : '管理授权',
          () => chooseScope(i, role),
          'btn red small'
        )
      );
    }
    if (active(status) || status === 'pending') {
      const deny = status === 'pending';
      const before = JSON.stringify(grant);
      bar.append(
        button(deny ? '拒绝申请' : '撤回授权', () =>
          perform(
            () =>
              before === JSON.stringify(getGrant(i, role)) && setGrant(i, role, deny ? 'denied' : 'revoked'),
            deny ? '已拒绝' : '已撤回授权',
            null,
            { op: 'grant', role: role.id, i, next: deny ? 'denied' : 'revoked', before: grant }
          )
        )
      );
    }
  }
  if (!team)
    bar.append(
      anchor('切换至对方视角', deskLink(companyView ? fromPerson(i) : role.org, 'access'), 'other-side')
    );
  box.append(bar);
  return box;
}
function meetingLabel(v) {
  return v.reply === '待回复' && v.when <= Date.now() ? '已过期' : v.reply;
}
function meetingItem(v) {
  const role = roleById(v.role);
  const box = itemBox(
    companyView ? applicants[v.i].n : role.company,
    v.name,
    dateLabel(v.when) + '　·　' + v.place,
    meetingLabel(v),
    !companyView && meetingLabel(v) === '待回复'
  );
  const actions = actionBar();
  if (companyView && ['待回复', '已接受'].includes(v.reply) && v.when > Date.now())
    actions.append(
      button('取消邀请', () =>
        perform(() => Match.cancelInvitation(state, v.id, roles), '邀请已取消', null, {
          op: 'cancel',
          id: v.id,
        })
      )
    );
  if (!companyView && meetingLabel(v) === '待回复') {
    const reply = (choice) =>
      perform(() => Match.respond(state, v.id, actor, choice), choice, null, {
        op: 'respond',
        id: v.id,
        reply: choice,
      });
    actions.append(
      button('接受面试', () => reply('已接受'), 'btn red small'),
      button('谢绝面试', () => reply('已谢绝'))
    );
  }
  if (!team)
    actions.append(
      anchor('切换至对方视角', deskLink(companyView ? fromPerson(v.i) : role.org, 'meetings'), 'other-side')
    );
  box.append(actions);
  return box;
}
function inbox() {
  const links = $$('.mail-tabs a');
  const list = $('#mail-list');
  const tools = $('.mail-tools');
  const filter = chooser('处理状态', ['全部记录', '待我处理']);
  const query = create('input');
  query.type = 'search';
  query.placeholder = '按姓名、单位或岗位查找';
  query.setAttribute('aria-label', query.placeholder);
  tools.append(query, filter);
  const groups = () => {
    const threads = state.threads.slice().sort((a, b) => b.updated - a.updated);
    return {
      incoming: threads.filter((t) => t.to === actor && t.kind !== 'application'),
      outgoing: threads.filter((t) => t.from === actor && t.kind !== 'application'),
      applications: threads.filter((t) => t.kind === 'application' && [t.from, t.to].includes(actor)),
      access: grantsFor(actor),
      meetings: state.invitations.filter(here),
    };
  };
  const waiting = (kind, item) => {
    if (kind === 'access') return !companyView && item.status === 'pending';
    if (kind === 'meetings') return !companyView && meetingLabel(item) === '待回复';
    return item.to === actor && ['pending', 'new'].includes(item.status);
  };
  function render() {
    const sets = groups();
    const tab = Object.hasOwn(sets, location.hash.slice(1)) ? location.hash.slice(1) : 'incoming';
    for (const link of links) {
      const id = link.id;
      link.classList.toggle('picked', id === tab);
      if (tab === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      link.querySelector('small')?.remove();
      const n = sets[id].filter((item) => waiting(id, item)).length;
      if (n) link.append(create('small', String(n), 'flow-badge'));
    }
    list.replaceChildren();
    for (const item of sets[tab]) {
      if (filter.selectedIndex && !waiting(tab, item)) continue;
      const box =
        tab === 'access' ? grantItem(item) : tab === 'meetings' ? meetingItem(item) : threadItem(item);
      if (Portal.search(box.textContent, query.value)) list.append(box);
    }
    if (!list.children.length) {
      const blank = create('div', undefined, 'mail-empty');
      const name = $('#' + tab).firstChild.textContent;
      blank.append(
        create('h3', query.value ? '没有匹配的记录' : filter.selectedIndex ? '暂无待处理记录' : '暂无' + name)
      );
      if (query.value || filter.selectedIndex)
        blank.append(
          button('清空筛选', () => {
            filter.selectedIndex = 0;
            query.value = '';
            render();
          })
        );
      else if (companyView) blank.append(anchor('去找人才', backTo('employer'), 'btn outline small'));
      else
        blank.append(
          actionBar(
            anchor('找伙伴', backTo('partners'), 'btn outline small'),
            anchor('找单位', backTo('units'), 'btn red small')
          )
        );
      list.append(blank);
    }
  }
  query.oninput = filter.onchange = render;
  rerender = render;
  onRoute = () => {
    query.value = '';
    filter.selectedIndex = 0;
    render();
  };
  for (const el of links)
    el.onclick = (e) => {
      e.preventDefault();
      history.pushState(null, '', el.hash);
      onRoute();
    };
  render();
}
