const intentNames = { peer: '伙伴合作', unit: '单位合作', job: '岗位邀请', application: '简历投递' };
const flowLabels = {
  pending: '待回复',
  accepted: '已接受',
  declined: '已谢绝',
  withdrawn: '已撤回',
  closed: '已结束',
  applied: '已投递',
  new: '待筛选',
  shortlist: '通过初筛',
  rejected: '未通过',
};
const fromPerson = (i) => 'p' + i;
const here = (i) => (companyView ? roles.some((r) => r.id === i.role) : i.i === studentID);
function grantsFor(id) {
  const business = id.startsWith('o');
  const result = [];
  for (const role of openings) {
    if (business && role.org !== id) continue;
    for (let i = 0; i < applicants.length; i++) {
      if (!business && i !== orderOf(id)) continue;
      if (getGrant(i, role)) result.push({ i, role, status: permission(i, role) });
    }
  }
  return result;
}
function prepareIdentity() {
  if (team) {
    if (companyView) {
      const select = $('#role');
      if (select) select.replaceChildren(...roles.map((r) => new Option(r.name, r.name)));
      if (actor !== 'o0') $('.deskhead .firmmark')?.remove();
    }
    const bar = $('.rolebar');
    if (bar) {
      const note = create('div', undefined, 'team-info');
      note.append(create('strong', labelOf(actor)), create('span', '组内联测'));
      bar.append(note);
    }
    return;
  }
  // A visitor can switch tabs without changing another viewer's identity.
  const viewerKey = 'opc-lesson:viewer:v1';
  function rememberViewer() {
    try {
      sessionStorage.setItem(viewerKey, actor);
    } catch {
      /* The public selector remains available. */
    }
  }
  rememberViewer();
  // Returning from the portfolio can restore an already initialized workbench.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) rememberViewer();
  });
  $('.account a:last-child').addEventListener('click', () => {
    try {
      sessionStorage.removeItem(viewerKey);
    } catch {
      /* Storage may be disabled. */
    }
  });
  const bar = $('.rolebar');
  if (bar) {
    const chooser = create('select');
    chooser.setAttribute('aria-label', companyView ? '切换单位' : '切换个人');
    for (const id of identities) chooser.add(new Option(labelOf(id), id, false, id === actor));
    chooser.onchange = () => {
      location.href =
        backTo(page, chooser.value) + (['business', 'messages'].includes(page) ? location.hash : '');
    };
    const label = create('label', companyView ? '当前单位' : '当前身份');
    label.append(chooser);
    bar.append(
      label,
      anchor(companyView ? '切换到个人端' : '切换到单位端', deskLink(companyView ? 'p0' : 'o0'))
    );
  }
  if (!multi) return;
  if (orderOf(actor) !== 0) {
    const identity = $('.account a');
    const img = $('img', identity);
    if (!companyView) img.src = 'assets/face' + applicants[studentID].pic + '.jpg';
    identity.replaceChildren(...(companyView ? [] : [img]), labelOf(actor));
    const link = $$('.account a')[1];
    link.textContent = companyView ? '企业工作台' : '个人消息';
    identity.href = link.href = deskLink(actor);
    if (!companyView) {
      for (const el of $$('#desk-links a')) {
        const dest = el.getAttribute('href');
        if (dest === 'student.html') {
          el.replaceChildren('返回样例学员工作台');
          continue;
        }
        if (!/^(partners|units|messages)\./.test(dest)) el.remove();
      }
    }
  }
  for (const el of $$('#desk-links a,.deskhead a,.requests-end a')) {
    if (
      /^(partners|units|messages|business|employer|requests)\./.test(el.getAttribute('href')) &&
      orderOf(actor)
    ) {
      const href = new URL(el.href);
      href.searchParams.set('as', actor);
      el.href = href.href;
    }
  }
  if (companyView) {
    if ($('#role')) $('#role').replaceChildren(...roles.map((r) => new Option(r.name, r.name)));
    if (orderOf(actor) !== 0) {
      $('.deskhead .firmmark')?.remove();
      if (!roles.length) {
        const area = $('.bodypanel');
        for (const el of [...area.children])
          if (!el.matches('.deskhead,.rolebar,.mail-tabs,.mail-tools,#mail-list')) el.remove();
        if (['employer', 'requests'].includes(page)) {
          area.dataset.empty = '1';
          $('.deskhead .btn')?.remove();
          area.append(
            line('暂无公开岗位', '可以先查看合作意向，或切换其他单位。', anchor('查看意向', deskLink(actor)))
          );
        }
      }
    }
  }
}
function updateBadges() {
  const count =
    state.threads.filter((t) => t.to === actor && ['pending', 'new'].includes(t.status)).length +
    (companyView
      ? 0
      : state.invitations.filter((v) => here(v) && v.reply === '待回复' && v.when > Date.now()).length +
        grantsFor(actor).filter((x) => x.status === 'pending').length);
  for (const el of $$('a[href^="messages.html"],a[href^="business.html"],#desk-links a.current')) {
    if (el.dataset.badge === undefined && !el.textContent.includes('意向与投递')) continue;
    el.querySelector('.flow-badge')?.remove();
    el.dataset.badge = String(count);
    if (count) el.append(create('span', String(count), 'flow-badge'));
  }
}
async function remote(command, msg, done, close = true) {
  const result = await team.post(command);
  if (!result) return false;
  if (close) closePanel();
  if (msg) tell(msg);
  if (done) done(result);
  return true;
}
function perform(apply, msg, done, command) {
  if (team) return remote(command, msg, done);
  refresh();
  const ok = apply();
  if (!ok || !save()) {
    refresh();
    closePanel();
    rerender();
    if (!ok) tell('当前记录已更新或操作不可用，请核对后重试。');
    return;
  }
  closePanel();
  rerender();
  if (msg) tell(msg);
  if (done) done(ok);
}
function finishBox(t) {
  const applied = t.kind === 'application';
  const target = applied ? 'applications' : 'incoming';
  if (team)
    return show(
      applied ? '投递已送达' : '意向已发出',
      line(labelOf(t.to), t.title + ' · ' + flowLabels[t.status]),
      anchor(
        applied ? '查看我的投递' : '查看发出的意向',
        deskLink(actor, applied ? 'applications' : 'outgoing'),
        'btn red'
      )
    );
  show(
    applied ? '投递已记录' : '意向已发出',
    line(labelOf(t.to), t.title + ' · ' + flowLabels[t.status]),
    create('p', '记录保存在当前浏览器内，切换身份即可查看对方的收件箱。'),
    anchor(
      applied ? '查看我的投递' : '查看发出的意向',
      deskLink(t.from, applied ? 'applications' : 'outgoing'),
      'text-link progress-link'
    ),
    anchor('查看对方收件箱', deskLink(t.to, target), 'btn red')
  );
}
function compose(data, title, summary) {
  const form = create('form', undefined, 'demand-sheet');
  const topic = field('沟通主题', 'title', 70);
  const input = $('input', topic);
  input.value = title;
  input.readOnly = data.kind === 'job' || Boolean(data.demand);
  const copy = field(data.kind === 'job' ? '邀请说明' : '合作想法', 'text', 400, true);
  $('textarea', copy).placeholder =
    data.kind === 'job' ? '介绍岗位、匹配原因和希望沟通的时间' : '你能提供什么？希望对方如何参与？';
  form.append(
    topic,
    copy,
    create(
      'p',
      team ? '对方将在意向与投递中收到消息，不附带简历。' : '仅在本机记录意向，不附带简历。',
      'muted'
    ),
    create('button', '确认发出', 'btn red')
  );
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    perform(
      () => {
        if (data.kind === 'job' && !discoverable(orderOf(data.to), actor)) return false;
        if (data.demand && !state.demands.some((d) => d.id === data.demand)) return false;
        return Match.start(state, { ...data, ...Object.fromEntries(new FormData(form)) });
      },
      '',
      finishBox,
      {
        op: 'start',
        kind: data.kind,
        to: data.to,
        role: data.role,
        demand: data.demand,
        ...Object.fromEntries(new FormData(form)),
      }
    );
  };
  show(data.kind === 'job' ? '发出岗位邀请' : '发出合作意向', line(labelOf(data.to), summary), form);
}
function intentControl(data, title, summary, cls = 'text-link') {
  if (team && !team.available(data.to)) return create('span', '未开放联络', 'team-only');
  const sent = Match.existing(state, data);
  if (sent)
    return anchor(
      sent.status === 'accepted' ? '继续沟通' : sent.from === actor ? '已发出意向' : '查看意向',
      deskLink(actor, sent.from === actor ? 'outgoing' : 'incoming'),
      cls
    );
  if (data.kind === 'job' && Match.jobOpen(state, orderOf(data.to), data.role))
    return anchor('处理投递', deskLink(actor, 'applications'), cls);
  return button(
    data.kind === 'job' ? '发出岗位邀请' : '发出合作意向',
    () => compose(data, title, summary),
    cls
  );
}
function chooseScope(i, role, submit = false) {
  refresh();
  if ((team || i === 0) && !state.profile.seek) {
    return show(
      '求职设置',
      create('p', '请先在求职设置中开启求职。'),
      anchor('求职设置', 'seek.html', 'btn red')
    );
  }
  if (submit && applied(role, i)) {
    return show(
      '投递记录',
      line(role.name, role.company + ' · ' + statuses[permission(i, role)]),
      anchor('查看投递进度', deskLink(fromPerson(i), 'applications'), 'btn red')
    );
  }
  const choices = create('div', undefined, 'checklist');
  const current = permission(i, role);
  const before = JSON.stringify(getGrant(i, role));
  if (!submit && !active(current) && current !== 'pending' && !applied(role, i))
    return tell('当前申请已结束。');
  for (const [value, label] of [
    ['view', '仅在线查看'],
    ['download', '允许查看并下载'],
  ]) {
    const wrap = create('label');
    const el = create('input');
    el.type = 'radio';
    el.name = 'permission';
    el.value = value;
    el.checked = value === (!submit && current === 'download' ? 'download' : 'view');
    wrap.append(el, label);
    choices.append(wrap);
  }
  show(
    submit ? '投递简历' : '简历授权',
    line(role.name, role.company),
    line(applicants[i].n + ' · 站内简历', applicants[i].education),
    create(
      'p',
      team
        ? '授权仅对本岗位有效，期限 7 天，可随时撤回。只发送站内示例简历。'
        : '授权仅对本岗位有效，期限 7 天，可随时撤回。记录保存在此浏览器中，正式应聘请前往岗位详情。'
    ),
    choices,
    button(
      submit ? '确认投递' : '确认授权',
      () => {
        const scope = $('input:checked', choices).value;
        perform(
          () => {
            if (before !== JSON.stringify(getGrant(i, role)) || (i === 0 && !state.profile.seek))
              return false;
            if (submit) return Match.submit(state, i, role, scope);
            if (!active(permission(i, role)) && permission(i, role) !== 'pending' && !applied(role, i))
              return false;
            return setGrant(i, role, scope);
          },
          submit ? '' : '已更新简历授权',
          submit ? finishBox : null,
          submit
            ? { op: 'submit', role: role.id, scope }
            : { op: 'grant', role: role.id, i, next: scope, before: before && JSON.parse(before) }
        );
      },
      'btn red'
    )
  );
}
function applyControl(role, cls = 'text-link') {
  if (team && !team.available(role.org)) return create('span', '仅供浏览', 'team-only');
  const buttonEl = button(
    applied(role) ? '投递记录' : '投递简历',
    () => chooseScope(studentID, role, true),
    cls
  );
  buttonEl.dataset.apply = role.id;
  return buttonEl;
}
function changeFlow(t, next) {
  const run = (note = '') =>
    perform(() => Match.change(state, t.id, actor, next, note), flowLabels[next], null, {
      op: 'change',
      id: t.id,
      next,
      feedback: note,
    });
  if (next === 'rejected') {
    const form = create('form', undefined, 'demand-sheet');
    const feedback = field('给候选人的反馈（选填）', 'feedback', 240, true);
    $('textarea', feedback).required = false;
    form.append(
      feedback,
      create('p', '结束后将收回该岗位的简历权限，并取消后续面试。'),
      create('button', '确认不合适', 'btn red')
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      run(form.elements.feedback.value);
    };
    return show('结束本次投递', line(labelOf(t.from), t.title), form);
  }
  if (['withdrawn', 'closed', 'declined'].includes(next)) {
    const title =
      next === 'closed'
        ? '结束沟通'
        : next === 'declined'
          ? '谢绝意向'
          : t.kind === 'application'
            ? '撤回投递'
            : '撤回意向';
    return show(
      title,
      line(labelOf(actor === t.from ? t.to : t.from), t.title),
      create(
        'p',
        t.kind === 'application'
          ? '将同时撤回该岗位简历授权，并取消后续面试。已下载的文件无法远程收回。'
          : '对方将看到处理结果。'
      ),
      button('确认' + title, () => run(), 'btn red')
    );
  }
  run();
}
function conversation(t) {
  const form = create('form', undefined, 'demand-sheet');
  const rows = t.notes.map((n) => line(labelOf(n.author) + ' · ' + dateLabel(n.time), n.text));
  form.append(field('留言', 'text', 400, true), create('button', '发送留言', 'btn red'));
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    perform(
      () => Match.reply(state, t.id, actor, form.elements.text.value),
      team ? '留言已发送' : '已保存留言',
      null,
      { op: 'reply', id: t.id, text: form.elements.text.value }
    );
  };
  show('继续沟通', line(t.title, labelOf(t.from) + ' · ' + t.text), ...rows, form);
}
