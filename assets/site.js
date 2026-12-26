'use strict';
// The policy applies only to the sample records in this browser. No private file is persisted.
const Portal = (() => {
  const normalize = (text) =>
    String(text ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/\s+/g, '')
      .replaceAll('北京邮电大学', '北京邮电大学 北邮 bupt')
      .replaceAll('北京理工大学', '北京理工大学 北理工')
      .replaceAll('中央美术学院', '中央美术学院 央美')
      .replaceAll('中国科学院大学', '中国科学院大学 国科大');
  function search(content, query = '') {
    const value = normalize(content);
    return query
      .normalize('NFKC')
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((token) => value.includes(token));
  }
  function visible(profile, firm) {
    return [1, 2, 3].includes(profile.seek) && profile.discover === 1 && profile.firms.includes(firm);
  }
  function rights(record, now = Date.now()) {
    const state = record?.state;
    if (['pending', 'denied', 'revoked', 'cancelled'].includes(state)) return state;
    if (!['view', 'download'].includes(state)) return 'none';
    return Number.isFinite(record.until) && record.until > now ? state : 'expired';
  }
  function select(person, filters) {
    const matches = (key, values) =>
      !filters[key] || filters[key] === '不限' || values.includes(filters[key]);
    return (
      matches('job', person.jobs) &&
      matches('city', person.city) &&
      (person.type === '都可以' || matches('type', person.type)) &&
      matches('ready', person.ready) &&
      search(
        [
          person.n,
          person.education,
          person.focus,
          person.skills,
          person.task,
          person.w,
          person.field,
          person.city,
          person.type,
          ...person.jobs,
        ].join(' '),
        filters.q
      )
    );
  }
  function read(raw) {
    try {
      const obj = JSON.parse(raw);
      const records = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
      if (!records(obj) || obj.version !== 1 || !records(obj.profile) || !records(obj.grants)) return null;
      const p = obj.profile;
      if (
        !['field', 'city', 'ready'].every((key) => typeof p[key] === 'string') ||
        ![0, 1, 2, 3].includes(p.seek) ||
        ![0, 1].includes(p.discover) ||
        !Array.isArray(p.firms)
      )
        return null;
      if (![obj.works, obj.follows, obj.demands, obj.invitations].every(Array.isArray)) return null;
      if (
        ![...obj.works, ...obj.demands, ...obj.invitations].every(
          (item) => records(item) && typeof item.name === 'string'
        )
      )
        return null;
      if (!obj.invitations.every((v) => Number.isSafeInteger(v.i) && v.i >= 0 && Number.isFinite(v.when)))
        return null;
      if (
        obj.threads !== undefined &&
        (!Array.isArray(obj.threads) ||
          !obj.threads.every(
            (t) =>
              records(t) &&
              ['kind', 'id', 'from', 'to', 'status', 'title'].every((k) => typeof t[k] === 'string') &&
              Array.isArray(t.notes) &&
              t.notes.every((n) => records(n) && typeof n.text === 'string')
          ))
      )
        return null;
      if (!Array.isArray(obj.applications)) obj.applications = [];
      if (!obj.applications.every((id) => typeof id === 'string')) return null;
      if (!Object.values(obj.grants).every((value) => records(value) && typeof value.state === 'string'))
        return null;
      return obj;
    } catch {
      return null;
    }
  }
  return { search, visible, rights, select, read };
})();
if (typeof module !== 'undefined') module.exports = Portal;

// Search URL state survives refreshing or returning from a detail link.
(() => {
  const form = document.querySelector('[data-for="lookup"], [data-for="jobs"]');
  if (!form) return;
  const input = form.querySelector('input');
  const query = new URLSearchParams(location.search);
  const jobs = form.dataset.for === 'jobs';
  const list = document.querySelector('#lookup');
  const total = document.querySelector('#total');
  const empty = list.querySelector('.empty');
  const update = () => {
    const q = input.value.trim();
    if (jobs) {
      document.querySelector('.morejobs a').href =
        'positions.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      return;
    }
    let count = 0;
    for (const el of list.querySelectorAll('.filterable')) {
      el.hidden = !Portal.search(el.dataset.key, q);
      if (!el.hidden) count++;
    }
    if (total) total.textContent = count;
    empty.hidden = count > 0;
  };
  input.value = query.get('q') || (location.hash === '#company' ? '无问芯穹' : '');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const dest = input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : '';
    if (jobs) location.href = 'positions.html' + dest;
    else {
      update();
      if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname + dest);
    }
  });
  input.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
})();

(() => {
  'use strict';
  if (document.body.dataset.page !== 'portfolio') return;
  const links = [...document.querySelectorAll('.project-switch a')];
  const stories = [...document.querySelectorAll('[data-project]')];
  const viewer = document.querySelector('.magnify');
  const caption = document.getElementById('figure-caption');
  const close = () => viewer.close();
  viewer.querySelector('button').onclick = close;
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) close();
  });
  function select() {
    const index = Math.max(
      0,
      links.findIndex((link) => link.hash === location.hash)
    );
    if (viewer.open) close();
    stories.forEach((story, i) => {
      story.hidden = i !== index;
      links[i].classList.toggle('selected', i === index);
      if (i === index) links[i].setAttribute('aria-current', 'true');
      else links[i].removeAttribute('aria-current');
    });
    document.title = links[index].textContent + ' - 样例作品集 - 北京高校 OPC 社区';
  }
  for (const story of stories) {
    const image = story.querySelector('.big-shot img');
    const options = story.querySelectorAll('[data-figure]');
    for (const option of options) {
      option.onclick = () => {
        for (const tab of options) tab.setAttribute('aria-pressed', String(tab === option));
        image.src = 'assets/' + option.dataset.figure;
        image.alt = option.textContent;
      };
    }
    story.querySelector('.big-shot').onclick = () => {
      caption.textContent = image.alt;
      viewer.querySelector('figure').replaceChildren(image.cloneNode());
      viewer.showModal();
    };
  }
  window.addEventListener('hashchange', select);
  window.addEventListener('pageshow', select);
  select();
})();
