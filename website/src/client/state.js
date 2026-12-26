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
