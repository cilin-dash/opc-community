function consent() {
  const selected = $('.access');
  const header = $('.waiting');
  const title = $('.opening h3');
  const confirm = $('[data-action="confirm"]');
  const rows = $$('.request dd');
  const side = $('#record');
  const historyBox = $('#invitations');
  const icons = $('svg', header);
  const requestID = new URLSearchParams(location.search).get('role');
  const i = studentID;
  if (team && i) rows[2].textContent = labelOf(actor) + ' - 站内简历';
  let current =
    openings.find((role) => role.id === requestID) ||
    openings.find((role) => permission(i, role) === 'pending') ||
    roles[0];
  let shownVersion;
  const version = () => JSON.stringify([current.id, getGrant(i, current), permission(i, current)]);
  function reply(item, text) {
    refresh();
    if (team) return remote({ op: 'respond', id: item.id, reply: text }, text);
    Match.respond(state, item.id, actor, text);
    if (save()) render();
  }
  function render(external = false) {
    const previous = shownVersion;
    shownVersion = version();
    const status = permission(i, current);
    const pending = status === 'pending';
    const grant = getGrant(i, current);
    side.replaceChildren();
    $('.deskhead h1').textContent = applied(current) ? '投递与授权' : '简历授权申请';
    header.replaceChildren(icons, pending ? ' 待处理' : ' ' + statuses[status]);
    title.textContent = current.name;
    $('.opening .more').href = current.url;
    $('.opening p').textContent = current.company + '　·　' + current.place;
    $('.opening .firmmark').hidden = current.org !== 'o0';
    rows[0].textContent = current.company;
    rows[3].textContent = state.profile.link ? (i ? applicants[i].w : '作品集（研习资料助手等 5 项）') : '未关联';
    rows[4].textContent = active(status) ? '至 ' + dateLabel(grant.until) : '7 天';
    historyBox.replaceChildren();
    for (const v of state.invitations.filter((item) => item.i === i)) {
      const controls = create('div', undefined, 'entry-actions');
      if (meetingLabel(v) === '待回复')
        controls.append(
          button('接受', () => reply(v, '已接受')),
          button('谢绝', () => reply(v, '已谢绝'))
        );
      else controls.textContent = meetingLabel(v);
      historyBox.append(
        line(
          '面试邀请 · ' + roleById(v.role).company + ' · ' + v.name,
          dateLabel(v.when) + '　·　' + v.place,
          controls
        )
      );
    }
    for (const role of openings) {
      if (role !== current && getGrant(i, role))
        historyBox.append(
          line(
            role.name,
            role.company + ' · ' + statuses[permission(i, role)],
            button('切换', () => {
              current = role;
              render();
            })
          )
        );
    }
    const editable = pending || active(status);
    selected.hidden = !editable;
    if (team) $('label', selected).lastChild.textContent = pending ? '拒绝申请' : '撤回授权';
    confirm.hidden = !editable;
    $('.savebar a').textContent = pending ? '稍后处理' : '返回工作台';
    confirm.textContent = pending ? '确认选择' : '更新授权';
    if (editable) {
      if (previous !== shownVersion) {
        if (external && previous) {
          for (const input of selected.querySelectorAll('input')) input.checked = false;
          tell('申请状态已更改，请重新选择授权范围。');
        } else selected.querySelectorAll('input')[status === 'download' ? 2 : 1].checked = true;
      }
      $('h3', selected).textContent = pending ? '请选择授权范围' : '当前授权范围';
      if (!pending)
        side.append(
          line(
            '授权记录',
            statuses[status],
            button('撤回授权', () => {
              refresh();
              if (team)
                return remote(
                  { op: 'grant', i, role: current.id, next: 'revoked', before: grant },
                  '授权已撤回'
                );
              if (active(permission(i, current)) && setGrant(i, current, 'revoked')) tell('授权已撤回');
              render();
            })
          )
        );
    } else side.append(line('授权记录', statuses[status] + '，企业无法查看或下载简历。'));
  }
  confirm.onclick = () => {
    const input = $('input:checked', selected);
    if (!input) return tell('请先选择授权范围。');
    const choice = Number(input.value);
    refresh();
    const status = permission(i, current);
    if (
      (!active(status) && status !== 'pending') ||
      (!discoverable(i, current.org) && !applied(current)) ||
      shownVersion !== version()
    ) {
      render(true);
      return tell('申请状态已变更，请重新确认。');
    }
    const next = [team && status !== 'pending' ? 'revoked' : 'denied', 'view', 'download'][choice];
    if (team)
      return remote(
        { op: 'grant', i, role: current.id, next, before: getGrant(i, current) },
        '已保存　' + statuses[next]
      );
    if (!setGrant(i, current, next)) return;
    render();
    tell('已保存　' + statuses[next]);
  };
  rerender = () => render(true);
  render();
}
