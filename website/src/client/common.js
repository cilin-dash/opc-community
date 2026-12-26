const { applicants, openings, organizations: firms, job } = catalog;
const day = 86400000;
const team = window.OpcTeam;
if (document.querySelector('script[src="/team.js"]') && !team) throw new Error('请重新登录');
const key = 'opc-lesson:portal:matching:v4';
const page = document.body.dataset.page;
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const action = (name, fn) => $('[data-action="' + name + '"]').addEventListener('click', fn);
const create = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
function button(label, fn, cls = 'text-link') {
  const btn = create('button', label, cls);
  btn.type = 'button';
  btn.addEventListener('click', fn);
  return btn;
}
function anchor(label, href, cls = 'text-link') {
  const link = create('a', label, cls);
  link.href = href;
  if (href.startsWith('https://')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  return link;
}
function line(title, info, control) {
  const row = create('div', undefined, 'entry');
  const copy = create('div');
  copy.append(create('h4', title), create('p', info));
  row.append(copy);
  if (control) row.append(control);
  return row;
}
function field(label, name, limit = 60, multiline = false) {
  const wrap = create('label', label);
  const el = create(multiline ? 'textarea' : 'input');
  el.name = name;
  el.required = true;
  el.maxLength = limit;
  wrap.append(el);
  return wrap;
}
function validate(form) {
  for (const el of $$('input:not([type]), input[type="text"], textarea', form)) {
    if (el.required && !el.disabled && !el.value.trim()) {
      el.setCustomValidity('请填写有效内容');
      el.addEventListener('input', () => el.setCustomValidity(''), { once: true });
      el.reportValidity();
      return false;
    }
  }
  return form.reportValidity();
}
const panel = create('dialog', undefined, 'sheet');
panel.setAttribute('aria-labelledby', 'sheet-title');
const toast = create('div', undefined, 'toast');
toast.setAttribute('role', 'status');
document.body.append(panel, toast);
let timer;
function tell(message) {
  clearTimeout(timer);
  toast.textContent = message;
  timer = setTimeout(() => {
    toast.textContent = '';
  }, 3500);
}
function closePanel() {
  if (!panel.open) return;
  panel.close();
  // Remove deep links before an immediate reload can reopen a submitted form.
  clearPanelRoute();
}
function show(title, ...children) {
  const top = create('div', undefined, 'row sheet-title');
  const h = create('h2', title);
  h.id = 'sheet-title';
  const x = button('×', closePanel, 'close');
  x.setAttribute('aria-label', '关闭');
  top.append(h, x);
  panel.replaceChildren(top, ...children);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  ($('input:not([type="checkbox"])', panel) || x).focus({ preventScroll: true });
}
panel.addEventListener('click', (event) => {
  if (event.target !== panel) return;
  const rect = panel.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    closePanel();
});
panel.addEventListener('close', () => {
  if (panel.open) return;
  panel.replaceChildren();
  clearPanelRoute();
});
function clearPanelRoute() {
  if (['#publish', '#portfolio', '#inbox', '#interviews', '#profile', '#vacancies'].includes(location.hash)) {
    history.replaceState(null, '', location.href.split('#')[0]);
  }
}
const typeNames = ['暂不求职', '实习', '全职', '都可以'];
const companyView = ['business', 'employer', 'requests'].includes(page);
const queryParams = new URLSearchParams(location.search);
const multi = ['partners', 'units', 'messages', 'business', 'employer', 'requests'].includes(page);
const identities = companyView ? firms.map((pair, i) => 'o' + i) : applicants.map((p, i) => 'p' + i);
const actor =
  team?.actor ||
  (multi && identities.includes(queryParams.get('as')) ? queryParams.get('as') : identities[0]);
const orderOf = (id) => Number(id.slice(1));
const labelOf = (id) => (id.startsWith('p') ? applicants[orderOf(id)]?.n : firms[orderOf(id)]?.[1]);
const studentID = companyView ? 0 : orderOf(actor);
const orgID = companyView ? actor : 'o0';
const corp = labelOf(orgID);
const roles = openings.filter((r) => r.org === orgID);
const roleById = (id) => openings.find((r) => r.id === id);
const deskLink = (id, hash = 'incoming') =>
  backTo(id.charAt(0) === 'p' ? 'messages' : 'business', id) + '#' + hash;
const backTo = (name, id = actor) => name + '.html' + (team ? '' : '?as=' + id);
const grantKey = (person, role = roles[0]) => role.id + '-' + person;
const active = (status) => ['view', 'download'].includes(status);
const statuses = {
  pending: '等待授权',
  denied: '已拒绝',
  view: '仅在线查看',
  download: '可查看并下载',
  revoked: '已撤回',
  expired: '已到期',
  cancelled: '已取消',
  none: '未申请',
};
function initial() {
  const model = {
    version: 1,
    profile: {
      seek: 1,
      field: 'AI 应用开发与智能体',
      city: '北京',
      ready: catalog.creator.availability,
      discover: 1,
      firms: ['infinigence'],
      link: true,
    },
    selected: catalog.creator.works[0].id,
    works: [],
    follows: [],
    demands: [],
    invitations: [],
    threads: [],
    applications: [],
    grants: {
      [grantKey(0, catalog.roles[0])]: { state: 'pending' },
      [grantKey(1, catalog.roles[0])]: { state: 'revoked' },
      [grantKey(2, catalog.roles[0])]: { state: 'download', until: Date.now() + 7 * day },
    },
  };
  // Start with fictional cases. Never submit the supplied student's CV automatically.
  for (const [i, index, scope] of [
    [9, 0, 'view'],
    [7, 1, 'download'],
    [6, 0, 'download'],
    [4, 0, 'view'],
  ]) {
    const r = index === 1 ? openings[0] : catalog.roles[0];
    const application = Match.submit(model, i, r, scope);
    if (i === 6) Match.change(model, application.id, r.org, 'shortlist');
  }
  Match.start(model, {
    kind: 'unit',
    from: 'p8',
    to: 'o0',
    title: '离线字幕的推理性能评测',
    text: '想用不同配置的设备测试实时字幕延迟。我们可以提供测试脚本，希望和团队一起确定评测指标。',
  });
  Match.start(model, {
    kind: 'peer',
    from: 'p3',
    to: 'p0',
    title: '给随堂测验加一个出题助手',
    text: '看到你在 AdLab 里做过资料溯源。我想让老师能点开每道题对应的教材段落，周三晚上方便一起看原型吗？',
  });
  return model;
}
function loadState() {
  if (team) return team.get();
  try {
    const data = Portal.read(localStorage.getItem(key));
    return data && Match.adapt(data, openings);
  } catch {
    return null;
  }
}
let state = loadState();
// Import the previous browser exercise once without touching its storage.
if (!state) {
  try {
    const previous = Portal.read(localStorage.getItem('opc-lesson:portal:legacy-example'));
    if (previous) {
      state = Match.adapt(previous, openings);
      save();
    }
  } catch {
    /* The fresh state below also reports unavailability. */
  }
}
function save() {
  if (team) throw new Error('仅可向服务器提交操作');
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    tell('浏览器存储不可用，无法保存。请检查存储权限。');
    return false;
  }
}
if (!state) {
  state = initial();
  save();
}
function refresh() {
  const saved = loadState();
  if (saved) state = saved;
  else state = { ...initial(), threads: [], grants: {} };
}
function getGrant(i, role = roles[0]) {
  return state.grants[grantKey(i, role)];
}
function permission(i, role = roles[0]) {
  return Portal.rights(getGrant(i, role));
}
function setGrant(i, role, status) {
  state.grants[grantKey(i, role)] = {
    state: status,
    changed: Date.now(),
    until: active(status) ? Date.now() + 7 * day : 0,
  };
  return save();
}
function person(i) {
  if (team) {
    const profile = state.people['p' + i];
    const row = applicants[i];
    if (!profile) return row;
    const show = !companyView || profile.link;
    return {
      ...row,
      type: typeNames[profile.seek],
      field: profile.field,
      city: profile.city,
      ready: profile.ready,
      w: show ? row.w : profile.field,
      task: show ? row.task : '',
    };
  }
  const p = state.profile;
  return i === 0
    ? {
        ...applicants[0],
        type: typeNames[p.seek],
        city: p.city,
        field: p.field,
        ready: p.ready,
        w: p.link ? applicants[0].w : p.field,
        task: p.link ? applicants[0].task : '',
        jobs: [job],
      }
    : applicants[i];
}
const applied = (role, i = studentID) => Boolean(Match.jobOpen(state, i, role.id));
const discoverable = (i, org = orgID) =>
  team && companyView
    ? state.visible.includes(i)
    : (!team && i !== 0) || Portal.visible(state.profile, firms[orderOf(org)][0]);
let draw = () => {};
function renderAll() {
  draw();
  updateBadges();
}
let rerender = () => {};
let onRoute = () => {};
function scopedSearch(form, apply) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    apply();
  });
  form.addEventListener('input', apply);
}
function selectedRole() {
  return roles[$('#role').selectedIndex] || roles[0];
}
function dateLabel(ts) {
  return new Date(ts).toLocaleString('zh-CN', {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
