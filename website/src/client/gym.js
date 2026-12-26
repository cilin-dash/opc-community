(() => {
  'use strict';
  const G = Gym;
  const key = 'opc-lesson:self-gym:v1' + (window.OpcTeam ? ':' + window.OpcTeam.actor : '');
  const $ = (s) => document.querySelector(s);
  const icon = (name) => $('#i-' + name).innerHTML;
  const panel = $('#panel');
  const dialog = $('dialog');
  let notification;
  function tell(text) {
    clearTimeout(notification);
    $('#notice').textContent = text;
    notification = setTimeout(() => ($('#notice').textContent = ''), 3300);
  }
  function read() {
    try {
      return G.read(localStorage.getItem(key));
    } catch {
      return G.read(null);
    }
  }
  function store(value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      tell('保存失败，请检查浏览器的本地存储设置。');
      return false;
    }
  }
  let state = read();
  let page,
    zone,
    date,
    slot,
    changing = false,
    minute;
  function reset(now) {
    date = G.dayOf(now);
    slot = null;
    zone = G.zones.findIndex((_, i) => G.free(i, now) > 0);
  }
  reset(Date.now());
  function confirmAction(title, detail, action, callback) {
    $('#dialog-title').textContent = title;
    $('#detail').textContent = detail;
    $('#accept').textContent = action;
    $('#accept').onclick = () => {
      dialog.close();
      callback();
    };
    dialog.showModal();
    $('#dismiss').focus();
  }
  $('#close').onclick = $('#dismiss').onclick = () => dialog.close();
  function sync(now) {
    const saved = read();
    let current = G.expire(saved, now);
    if (current !== saved) {
      if (store(current)) {
        tell(saved.active.entered ? '时段已结束，训练已保存。' : '预约时段已结束。');
      } else {
        // Retry from the original persisted booking on the next sync.
        current = { active: null, history: saved.history };
      }
    }
    if (JSON.stringify(current) === JSON.stringify(state)) return false;
    if (dialog.open) dialog.close();
    state = current;
    changing = false;
    return true;
  }
  function route(name) {
    if (location.hash !== '#' + name) history.pushState(null, '', '#' + name);
    render();
  }
  function commit(type, expected = state.active?.code) {
    const now = Date.now();
    if (sync(now) || state.active?.code !== expected) {
      render();
      return tell('预约状态已变化，请核对后再试。');
    }
    const command = { type };
    if (type === 'book' || type === 'change') {
      if (date !== G.dayOf(slot ?? now)) {
        reset(now);
        render();
        return tell('日期已变更，请重新选择时段。');
      }
      const value = crypto.getRandomValues(new Uint32Array(1))[0];
      Object.assign(command, { zone, start: slot ?? now, code: String((value % 900000) + 100000) });
    }
    try {
      const next = G.transition(state, command, now);
      if (!store(next)) return;
      state = next;
      changing = false;
      if (type === 'leave' || type === 'cancel') {
        reset(now);
        route(type === 'leave' ? 'history' : 'book');
        return tell(type === 'leave' ? '训练已保存' : '预约已取消');
      }
      if (type === 'plus' || type === 'minus') {
        $('#count').textContent = state.active.sets;
        $('[data-act="minus"]').disabled = state.active.sets === 0;
        $('[data-act="plus"]').disabled = state.active.sets === 999;
        return;
      }
      route('pass');
      tell(type === 'enter' ? '已入场，开始计时' : type === 'change' ? '已改约' : '预约成功');
      $('#panel').scrollIntoView({ block: 'nearest' });
    } catch (error) {
      render();
      tell(error.message);
    }
  }
  function occupancy(now) {
    const count =
      G.zones.reduce((v, z, i) => v + z.limit - G.remaining(i, now), 0) + (state.active?.entered ? 1 : 0);
    const n = Math.min(48, count);
    $('#people').textContent = n;
    $('#traffic').textContent = n < 24 ? '空闲' : n < 36 ? '适中' : '繁忙';
    $('#meter').innerHTML = Array.from(
      { length: 24 },
      (_, i) => '<i class="' + (2 * i < n ? 'lit' : '') + '"></i>'
    ).join('');
  }
  const button = (type, text, style = 'primary', disabled = false) =>
    '<button type="button" class="' +
    style +
    '" data-act="' +
    type +
    '"' +
    (disabled ? ' disabled' : '') +
    '>' +
    text +
    '</button>';
  const line = (label, text) => '<div class="row pair"><dt>' + label + '</dt><dd>' + text + '</dd></div>';
  function heading(title, extra = '') {
    return '<div class="row heading"><h2>' + title + '</h2>' + extra + '</div>';
  }
  function selectButton(key, value, content, selected, disabled = false) {
    return (
      '<button type="button" data-' +
      key +
      '="' +
      value +
      '" aria-pressed="' +
      selected +
      '"' +
      (disabled ? ' disabled' : '') +
      '>' +
      content +
      '</button>'
    );
  }
  function summary(start, area) {
    return (
      '<dl>' +
      line('训练区域', G.zones[area].name) +
      line('预约日期', G.label(start) + ' · ' + G.weekday(start)) +
      line('训练时段', G.span(start)) +
      line('预约时长', '60 分钟') +
      '</dl>'
    );
  }
  function booking(now) {
    if (!G.dates(now).includes(date)) reset(now);
    const times = G.slots(date, now);
    if ((slot === null && date !== G.dayOf(now)) || (slot !== null && !times.includes(slot))) {
      const first = times.find((t) => G.free(zone, t));
      slot = first === now ? null : (first ?? null);
    }
    const start = slot ?? now;
    const ok = G.free(zone, start) > 0;
    const dates = G.dates(now)
      .map((t, i) =>
        selectButton(
          'date',
          t,
          '<small>' +
            (i === 0 ? '今天' : i === 1 ? '明天' : G.weekday(t)) +
            '</small><strong>' +
            G.label(t) +
            '</strong>',
          date === t
        )
      )
      .join('');
    const zones = G.zones
      .map((z, i) =>
        selectButton(
          'zone',
          i,
          '<span class="zone-icon">' +
            icon(z.icon) +
            '</span><strong>' +
            z.name +
            '</strong><small>' +
            z.machines +
            '</small><i>' +
            icon('Check') +
            '</i>',
          zone === i
        )
      )
      .join('');
    const timesHTML = times
      .map((t) => {
        const free = G.free(zone, t);
        const immediate = t === now;
        const label = immediate ? '现在入场' : G.time(t);
        return selectButton(
          'start',
          immediate ? 'now' : t,
          '<strong>' + label + '</strong><small>' + (free ? '余 ' + free + ' 位' : '已约满') + '</small>',
          t === start,
          free === 0
        );
      })
      .join('');
    const existing = state.active;
    const title = existing && !changing ? '我的预约' : '本次预约';
    let ticket;
    if (existing && !changing) {
      ticket =
        summary(existing.start, existing.zone) +
        button('pass', existing.entered ? '回到训练' : '查看入场凭证', 'primary') +
        (existing.entered ? '' : button('change', '改约', 'quiet'));
    } else {
      ticket =
        summary(start, zone) +
        button('reserve', (changing ? '确认改约' : '确认预约') + icon('ArrowRight'), 'primary', !ok) +
        (changing ? button('pass', '保留原预约', 'quiet') : '');
    }
    return (
      '<div class="booking-grid"><section class="select-area">' +
      heading(
        changing ? '修改预约' : '场馆预约',
        '<span class="subtle">' + icon('CalendarDays') + ' 可预约未来 7 天</span>'
      ) +
      '<div class="row-label">选择日期</div><div class="days">' +
      dates +
      '</div>' +
      '<div class="row-label">选择区域</div><div class="zones">' +
      zones +
      '</div>' +
      '<div class="row-label">选择时段<span>每场 60 分钟</span></div><div class="slots">' +
      timesHTML +
      '</div></section>' +
      '<aside><div class="ticket"><div class="ticket-title">' +
      icon('TicketCheck') +
      '<h2>' +
      title +
      '</h2><i></i></div><div class="ticket-body">' +
      ticket +
      '</div></div>' +
      '<div class="rules"><h3>入场须知</h3><p>每次可预约一个时段，入场前可改约或取消。到达预约时间后，在「我的预约」中自助入场。</p></div></aside></div>'
    );
  }
  function placeholder(type, title, desc) {
    return (
      '<div class="empty">' +
      icon(type) +
      '<h3>' +
      title +
      '</h3><p>' +
      desc +
      '</p>' +
      button('book', '预约训练' + icon('ArrowRight')) +
      '</div>'
    );
  }
  function pass(now) {
    const a = state.active;
    if (!a)
      return (
        heading('我的预约') +
        placeholder('CalendarCheck', '还没有预约', '选好训练区域和时段，即可领取入场凭证。')
      );
    if (a.entered) return workout(a, now);
    const ready = a.start <= now;
    const controls =
      button('enter', ready ? icon('ScanLine') + ' 自助入场' : '尚未到入场时间', 'primary', !ready) +
      '<div class="row twin">' +
      button('change', '修改预约', 'secondary') +
      button('cancel', '取消预约', 'secondary') +
      '</div>';
    return (
      heading('我的预约') +
      '<section class="pass-box"><div class="credential">' +
      '<div class="row"><strong>' +
      icon('TicketCheck') +
      ' 入场凭证</strong><span class="status">' +
      (ready ? '可入场' : '待入场') +
      '</span></div>' +
      '<p>本次入场码</p><b class="pin">' +
      a.code.slice(0, 3) +
      ' ' +
      a.code.slice(3) +
      '</b>' +
      '<span>' +
      G.label(a.start) +
      '　' +
      G.span(a.start) +
      ' 有效</span></div>' +
      '<div class="ticket-body">' +
      summary(a.start, a.zone) +
      controls +
      '</div></section>'
    );
  }
  function workout(a, now) {
    return (
      heading(
        '训练中',
        '<span class="subtle">' + G.label(a.start) + '　' + G.zones[a.zone].name + '</span>'
      ) +
      '<section class="pass-box"><div class="credential timer"><strong>' +
      icon('Activity') +
      ' 训练计时</strong><b id="elapsed">' +
      G.duration(now - a.entered) +
      '</b><span>本场将于 ' +
      G.time(a.start + G.hour) +
      ' 结束</span></div>' +
      '<div class="ticket-body"><h3>完成组数</h3><div class="counter">' +
      button('minus', icon('Minus') + '<span class="sr">减一组</span>', 'secondary', !a.sets) +
      '<b id="count" aria-live="polite">' +
      a.sets +
      '</b>' +
      button('plus', icon('Plus') + '<span class="sr">加一组</span>', 'secondary', a.sets >= 999) +
      '</div>' +
      button('leave', icon('DoorOpen') + ' 结束训练并离场') +
      '</div></section>'
    );
  }
  function historyView() {
    const records = state.history;
    if (!records.length)
      return (
        heading('训练记录') +
        placeholder('History', '还没有训练记录', '完成训练后，可以在这里查看时长和组数。')
      );
    const total = records.reduce((n, r) => n + r.duration, 0);
    return (
      heading('训练记录', button('book', '再次预约 ' + icon('ArrowRight'), 'small')) +
      '<section class="totals">' +
      [
        ['累计训练', records.length + ' 次'],
        ['训练时长', G.duration(total)],
        ['完成组数', records.reduce((n, r) => n + r.sets, 0) + ' 组'],
      ]
        .map(([k, v]) => '<div><p>' + k + '</p><b>' + v + '</b></div>')
        .join('') +
      '</section>' +
      '<div class="records">' +
      records
        .map(
          (r) =>
            '<div class="record">' +
            icon(G.zones[r.zone].icon) +
            '<div><strong>' +
            G.zones[r.zone].name +
            '</strong><p>' +
            new Date(r.entered + 8 * G.hour).getUTCFullYear() +
            '/' +
            G.label(r.entered) +
            ' · ' +
            G.time(r.entered) +
            '</p></div><b>' +
            G.duration(r.duration) +
            '</b><span>' +
            r.sets +
            ' 组</span></div>'
        )
        .join('') +
      '</div>'
    );
  }
  function render() {
    const now = Date.now();
    sync(now);
    minute = Math.floor(now / 60000);
    occupancy(now);
    page = ['#pass', '#history'].includes(location.hash) ? location.hash.slice(1) : 'book';
    if (page !== 'book') changing = false;
    for (const link of document.querySelectorAll('nav a')) {
      if (link.id === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    $('#pass i').hidden = !state.active;
    panel.innerHTML = page === 'book' ? booking(now) : page === 'pass' ? pass(now) : historyView();
  }
  function selectSlot(kind, value) {
    const now = Date.now();
    if (!state.active || changing) {
      if (kind === 'date') {
        date = Number(value);
        const list = G.slots(date, now);
        const selected =
          list.find((t) => G.free(zone, t) && G.time(t) === '09:00') ?? list.find((t) => G.free(zone, t));
        slot = date === G.dayOf(now) ? null : selected;
      } else if (kind === 'zone') zone = Number(value);
      else slot = value === 'now' ? null : Number(value);
    } else {
      if (state.active.entered) {
        route('pass');
        return;
      }
      changing = true;
      return selectSlot(kind, value);
    }
    render();
    const target = panel.querySelector('[data-' + kind + '="' + value + '"]');
    target?.focus({ preventScroll: true });
  }
  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    const code = state.active?.code;
    for (const key of ['zone', 'start', 'date'])
      if (Object.hasOwn(btn.dataset, key)) return selectSlot(key, btn.dataset[key]);
    switch (btn.dataset.act) {
      case 'book':
        reset(Date.now());
        route('book');
        break;
      case 'pass':
        route('pass');
        break;
      case 'reserve':
        commit(changing ? 'change' : 'book', code);
        break;
      case 'change':
        if (!state.active || state.active.entered) return render();
        changing = true;
        date = G.dayOf(state.active.start);
        zone = state.active.zone;
        slot = state.active.start > Date.now() ? state.active.start : null;
        route('book');
        break;
      case 'cancel':
        confirmAction('取消这次预约？', '取消后，入场码将立即失效，已占用的名额会释放。', '确认取消', () =>
          commit('cancel', code)
        );
        break;
      case 'enter':
        commit('enter', code);
        break;
      case 'leave':
        confirmAction('结束本次训练？', '离场后，训练时长和完成组数将存入训练记录。', '确认离场', () =>
          commit('leave', code)
        );
        break;
      case 'plus':
      case 'minus':
        commit(btn.dataset.act, code);
        break;
    }
  });
  function tick() {
    const now = Date.now();
    if (state.active && now >= state.active.start + G.hour) {
      render();
    } else if (page === 'pass' && state.active?.entered) {
      $('#elapsed').textContent = G.duration(Math.max(0, now - state.active.entered));
      if (minute !== Math.floor(now / 60000)) {
        minute = Math.floor(now / 60000);
        occupancy(now);
      }
    } else if (minute !== Math.floor(now / 60000)) render();
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('pageshow', render);
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === key) render();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) render();
  });
  setInterval(tick, 1000);
  render();
})();
