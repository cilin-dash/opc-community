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
