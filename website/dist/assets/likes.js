'use strict';
(() => {
const library={"actors":{"p0":{"name":"样例学员 01","pic":5},"p1":{"name":"样例学员 02","pic":6},"p2":{"name":"样例学员 03","pic":7},"p3":{"name":"样例学员 04","pic":8},"p4":{"name":"样例学员 05","pic":9},"p5":{"name":"样例学员 06","pic":10},"p6":{"name":"样例学员 07","pic":11},"p7":{"name":"样例学员 08","pic":12},"p8":{"name":"样例学员 09","pic":13},"p9":{"name":"样例学员 10","pic":14},"p10":{"name":"样例学员 11","pic":15},"p11":{"name":"样例学员 12","pic":16},"o0":{"name":"样例技术团队","short":"样例技术团队","badge":"DEMO"},"o1":{"name":"样例智能实验室","short":"样例智能实验室","logo":"demo-lab.png"},"o2":{"name":"样例视觉工作室","short":"样例视觉工作室"},"o3":{"name":"样例交互中心","short":"样例交互中心"},"o4":{"name":"样例活动运营组","short":"样例活动运营组"},"o5":{"name":"样例数据协作组","short":"样例数据协作组"},"o6":{"name":"样例设备实验室","short":"样例设备实验室"},"o7":{"name":"样例软件小组","short":"样例软件小组"},"o8":{"name":"样例质量工作室","short":"样例质量工作室"}},"works":{"star":"星点交互页","gym":"时段预约练习","adlab":"研习资料助手","production-card":"设备任务板","directory-board":"资料目录","sensor-notes":"交互记录","chart-review":"图表练习","writer":"活动手册","layout-cards":"作品卡片","lookroom":"专题资料夹","walldive":"展项导航","hlime":"任务日程板","xiangqi":"棋盘练习"},"cards":["star","gym","adlab","production-card","directory-board","sensor-notes","chart-review","writer","layout-cards"],"seed":{"star":["p1","p7"],"gym":["p0","p2"],"adlab":["p1","p2","o1"],"production-card":["p4"],"directory-board":["p0"],"sensor-notes":["p0"],"chart-review":["p3"],"writer":["p1"],"layout-cards":[],"lookroom":["p2"],"walldive":[],"hlime":["p1"],"xiangqi":[]}};
const marks={"ThumbsUp":"<svg width=\"17\" height=\"17\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z\"/><path d=\"M7 10v12\"/></svg>","ChevronDown":"<svg width=\"17\" height=\"17\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg>","ChevronRight":"<svg width=\"17\" height=\"17\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"m9 18 6-6-6-6\"/></svg>","Building2":"<svg width=\"17\" height=\"17\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M10 12h4\"/><path d=\"M10 8h4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\"/><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\"/></svg>","UsersRound":"<svg width=\"17\" height=\"17\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/></svg>","X":"<svg width=\"17\" height=\"17\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/></svg>"};
'use strict';
const WorkLikes = (() => {
  const prefix = 'opc-lesson:like:v1:';
  const actorKey = 'opc-lesson:viewer:v1';
  const key = (work, id) => prefix + work + ':' + id;
  function has(data, storage, work, id) {
    let flag;
    try {
      flag = storage.getItem(key(work, id));
    } catch {
      /* Fall back to the static preview. */
    }
    return flag === '1' || (flag !== '0' && data.seed[work]?.includes(id));
  }
  function set(data, storage, work, id, on) {
    if (!Object.hasOwn(data.actors, id) || !Object.hasOwn(data.works, work)) return false;
    try {
      storage.setItem(key(work, id), on ? '1' : '0');
      return true;
    } catch {
      return false;
    }
  }
  function summary(data, storage, work) {
    const ids = Array.from(new Set([...(data.seed[work] || []), ...Object.keys(data.actors)])).filter(
      (id) => Object.hasOwn(data.actors, id) && has(data, storage, work, id)
    );
    const people = ids.filter((id) => id.startsWith('p'));
    const firms = ids.filter((id) => id.startsWith('o'));
    const lead = data.actors[firms[0] || people[0]];
    return { people, firms, total: ids.length, lead: lead?.short || lead?.name, work: data.works[work] };
  }
  function caption(info, owner) {
    const { lead, total, work } = info;
    if (!total) return owner ? '《' + work + '》还没有收到赞' : '为这件作品点第一个赞';
    return (
      lead +
      (total > 1 ? '等 ' + total + ' 人' : '') +
      '点赞了' +
      (owner ? '你的作品《' + work + '》' : '这件作品')
    );
  }
  return { prefix, actorKey, has, set, summary, caption };
})();
if (typeof module !== 'undefined') module.exports = WorkLikes;

// Public portfolio interactions are isolated from private job and resume records.
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};
const control = (cls, title, handler) => {
  const el = node('button', cls);
  el.type = 'button';
  el.title = title;
  el.setAttribute('aria-label', title);
  el.addEventListener('click', handler);
  return el;
};
function glyph(name) {
  const box = node('span', 'like-icon');
  // Only trusted, build-time Lucide markup is inserted.
  box.innerHTML = marks[name];
  return box;
}
const panels = all('[data-likes]');
const selectors = all('[data-total]');
const actors = library.actors;
const session = window.OpcTeam;
if (document.querySelector('script[src="/team.js"]') && !session) throw new Error('请重新登录');
const storage = session
  ? { getItem: (key) => session.get().likes[key.slice(WorkLikes.prefix.length)] }
  : {
      getItem: (key) => localStorage.getItem(key),
      setItem: (key, value) => localStorage.setItem(key, value),
    };
const read = (id) => WorkLikes.summary(library, storage, id);
const liked = (work, id) => WorkLikes.has(library, storage, work, id);
const actorName = (id) => actors[id].short || actors[id].name;
let viewer;
function readViewer() {
  if (session) {
    viewer = session.actor;
    return;
  }
  try {
    const id = sessionStorage.getItem(WorkLikes.actorKey);
    viewer = Object.hasOwn(actors, id) ? id : null;
  } catch {
    /* Use the in-memory selection. */
  }
}
readViewer();
const picker = node('dialog', 'reaction-dialog');
picker.setAttribute('aria-labelledby', 'reaction-title');
const notice = node('div', 'like-alert');
notice.setAttribute('role', 'status');
document.body.append(picker, notice);
let dialogWork, announceTimer;
function announce(text) {
  clearTimeout(announceTimer);
  notice.textContent = text;
  announceTimer = setTimeout(() => {
    notice.textContent = '';
  }, 2500);
}
function openBox(title, content) {
  const heading = node('div', 'row sheet-title');
  const label = node('h2', '', title);
  label.id = 'reaction-title';
  const close = control('close', '关闭', () => picker.close());
  close.append(glyph('X'));
  heading.append(label, close);
  picker.replaceChildren(heading, content);
  if (!picker.open) picker.showModal();
}
picker.addEventListener('click', (e) => {
  if (e.target !== picker) return;
  const b = picker.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) picker.close();
});
picker.addEventListener('close', () => {
  if (!picker.open) {
    dialogWork = undefined;
    picker.replaceChildren();
  }
});
function picture(id) {
  const record = actors[id];
  if (record.pic || record.logo) {
    const img = node('img', record.pic ? 'av av' + record.pic : 'brand-like');
    img.src = 'assets/' + (record.logo || 'face' + record.pic + '.jpg');
    img.alt = record.name;
    return img;
  }
  const badge = node('span', 'brand-like', record.badge || record.short);
  badge.title = record.name;
  return badge;
}
function listNames(work) {
  dialogWork = work;
  const info = read(work);
  const body = node('div', 'like-roster');
  if (!info.total) body.append(node('p', 'muted', '还没有收到赞'));
  for (const [title, ids] of [
    ['企业', info.firms],
    ['个人', info.people],
  ]) {
    if (!ids.length) continue;
    body.append(node('h3', '', title + ' ' + ids.length));
    const group = node('ul', title === '个人' ? 'people-likes' : 'company-likes');
    for (const id of ids) {
      const row = node('li');
      row.append(
        actors[id].pic || actors[id].logo ? picture(id) : glyph('Building2'),
        node('span', '', actors[id].name)
      );
      group.append(row);
    }
    body.append(group);
  }
  openBox(info.work + ' 的点赞名单', body);
}
async function act(work, identity, desired) {
  if (session) {
    if (await session.post({ op: 'like', work, on: desired })) {
      render();
      announce(actorName(viewer) + (desired ? '已点赞' : '已取消点赞') + '《' + library.works[work] + '》');
    }
    return;
  }
  if (!WorkLikes.set(library, storage, work, identity, desired)) {
    const message = '未能保存点赞，请检查浏览器的存储权限。';
    if (picker.open) picker.querySelector('.like-error').textContent = message;
    else announce(message);
    return;
  }
  viewer = identity;
  try {
    sessionStorage.setItem(WorkLikes.actorKey, identity);
  } catch {
    /* Remain on this page. */
  }
  if (picker.open) picker.close();
  render();
  announce(actorName(identity) + (desired ? '已点赞' : '已取消点赞') + '《' + library.works[work] + '》');
}
function choose(work) {
  const form = node('form', 'pick-like');
  const select = node('select');
  select.setAttribute('aria-label', '选择点赞身份');
  const confirm = node('button', 'btn red');
  confirm.type = 'submit';
  const user = node('button', '', '个人');
  const org = node('button', '', '企业');
  const tabs = node('div', 'like-roles');
  for (const el of [user, org]) el.type = 'button';
  tabs.append(user, org);
  let on;
  function update() {
    on = liked(work, select.value);
    confirm.textContent = on ? '取消点赞' : '确认点赞';
  }
  function switchRole(business) {
    user.setAttribute('aria-pressed', String(!business));
    org.setAttribute('aria-pressed', String(business));
    const choices = Object.keys(actors).filter((id) => id.startsWith(business ? 'o' : 'p'));
    select.replaceChildren(...choices.map((id) => new Option(actors[id].name, id)));
    if (choices.includes(viewer)) select.value = viewer;
    else select.value = choices.find((id) => !liked(work, id)) || choices[0];
    update();
  }
  user.onclick = () => switchRole(false);
  org.onclick = () => switchRole(true);
  select.onchange = update;
  form.onsubmit = (e) => {
    e.preventDefault();
    act(work, select.value, !on);
  };
  form.append(tabs, select, node('p', 'like-error'), confirm);
  switchRole(viewer?.startsWith('o') || false);
  openBox('为《' + library.works[work] + '》点赞', form);
}
function counts(info, compact = false) {
  const line = node('span', 'like-counts');
  const personal = node('span', 'person-count');
  personal.append(glyph(compact ? 'ThumbsUp' : 'UsersRound'), (compact ? '' : '个人 ') + info.people.length);
  line.append(personal);
  if (info.firms.length) {
    const firms = node('span', 'firm-count');
    firms.append(glyph('Building2'), (compact ? '' : '企业 ') + info.firms.length);
    line.append(firms);
  }
  return line;
}
function faces(info, compact) {
  const group = node('span', 'praise-faces');
  for (const id of info.people.slice(0, compact ? 3 : 5)) group.append(picture(id));
  if (info.firms.length) group.append(picture(info.firms[0]));
  return group;
}
function switchFocus(id) {
  const box = document.querySelector('#received-likes');
  box.dataset.likes = id;
  render();
  if (box.getBoundingClientRect().bottom > window.innerHeight) box.scrollIntoView({ block: 'nearest' });
}
for (const el of selectors) el.onclick = () => switchFocus(el.dataset.total);
function render() {
  const choice = document.activeElement;
  for (const bar of panels) {
    const previous = bar.querySelector('.give-like');
    const work = bar.dataset.likes;
    const owner = bar.classList.contains('received');
    const compact = bar.classList.contains('compact');
    const info = read(work);
    const cap = WorkLikes.caption(info, owner);
    const label = '个人 ' + info.people.length + '，企业 ' + info.firms.length;
    const details = control('likes-details', cap + '。' + label + '，查看点赞名单', () => listNames(work));
    const first = node('span', 'like-line');
    if (info.total) first.append(faces(info, compact));
    first.append(counts(info));
    details.append(first);
    if (!compact) details.append(node('span', 'like-caption', cap));
    bar.replaceChildren(details);
    if (owner) {
      bar.append(node('button', 'text-link inspect-likes', '查看名单'));
      const more = bar.lastChild;
      more.type = 'button';
      more.append(glyph('ChevronRight'));
      more.onclick = () => listNames(work);
    } else {
      const on = !!viewer && liked(work, viewer);
      const role = viewer ? (viewer.startsWith('o') ? '企业' : '个人') : '';
      const wrap = node('span', 'applause');
      const trigger = control(
        'give-like',
        (viewer ? actorName(viewer) + ' · ' : '') + (on ? '取消点赞' : '点赞') + '《' + info.work + '》',
        () => (viewer ? act(work, viewer, !on) : choose(work))
      );
      trigger.setAttribute('aria-pressed', String(on));
      trigger.append(glyph('ThumbsUp'), node('span', '', on ? '已赞' : (compact ? '' : role) + '点赞'));
      const toggle = control('choose-like', '切换点赞身份', () => choose(work));
      toggle.append(glyph('ChevronDown'));
      toggle.setAttribute('aria-haspopup', 'dialog');
      wrap.append(trigger);
      if (!session) wrap.append(toggle);
      bar.append(wrap);
      if (previous === choice && previous) trigger.focus({ preventScroll: true });
    }
  }
  for (const el of selectors) {
    const work = el.dataset.total;
    const info = read(work);
    el.replaceChildren(counts(info, true));
    el.title = WorkLikes.caption(info, true);
    el.setAttribute(
      'aria-label',
      info.work + ' · 个人 ' + info.people.length + '，企业 ' + info.firms.length + '，查看点赞情况'
    );
    el.setAttribute('aria-pressed', String(document.querySelector('#received-likes').dataset.likes === work));
  }
}
if (session)
  window.addEventListener('team-likes', () => {
    render();
    if (picker.open && dialogWork) listNames(dialogWork);
  });
window.addEventListener('storage', (e) => {
  if (e.key && !e.key.startsWith(WorkLikes.prefix)) return;
  render();
  if (picker.open && dialogWork) listNames(dialogWork);
});
window.addEventListener('pageshow', () => {
  readViewer();
  render();
});
render();

})();
