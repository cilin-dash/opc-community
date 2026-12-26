'use strict';
// State transitions for the browser-local exercise. No remote accounts or delivery.
const Match = (() => {
  const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  const live = (t) => ['pending', 'accepted', 'new', 'shortlist'].includes(t.status);
  const personal = (key) => /^p\d+$/.test(key);
  const party = (key) => /^o\d+$/.test(key);
  const grant = (i, role) => role + '-' + i;
  const allowed = (s) => ['view', 'download'].includes(s?.state) && s.until > Date.now();
  const jobOpen = (s, i, role) =>
    s.threads.find((t) => t.kind === 'application' && live(t) && t.from === 'p' + i && t.role === role);
  function record(s, data, status) {
    const t = { ...data, id: uid(), updated: Date.now(), status, notes: [] };
    s.threads.unshift(t);
    return t;
  }
  function existing(s, { kind, from, to, role, demand }) {
    return s.threads.find(
      (t) =>
        live(t) &&
        kind === t.kind &&
        ((from === t.from && to === t.to && t.role === role && t.demand === demand) ||
          (kind === 'peer' && from === t.to && to === t.from))
    );
  }
  function start(s, data) {
    const { kind, from, to, title, text, role, demand } = data;
    const valid =
      (kind === 'peer' && personal(from) && personal(to)) ||
      (kind === 'unit' && personal(from) && party(to)) ||
      (kind === 'job' && party(from) && personal(to) && role);
    if (!valid || from === to || !title?.trim() || !text?.trim() || existing(s, data)) return false;
    if (kind === 'job' && (jobOpen(s, Number(to.slice(1)), role) || (to === 'p0' && !s.profile.seek)))
      return false;
    return record(s, { kind, from, to, role, demand, title: title.trim(), text: text.trim() }, 'pending');
  }
  function reply(s, id, actor, text) {
    const t = s.threads.find((t) => t.id === id);
    if (!t || t.status !== 'accepted' || ![t.from, t.to].includes(actor) || !text?.trim()) return false;
    t.updated = Date.now();
    t.notes.push({ author: actor, text: text.trim(), time: t.updated });
    return true;
  }
  function cancelMeetings(s, i, role) {
    for (const item of s.invitations)
      if (
        item.i === i &&
        item.role === role &&
        ['待回复', '已接受'].includes(item.reply) &&
        item.when > Date.now()
      )
        item.reply = '已取消';
  }
  function change(s, id, actor, next, feedback = '') {
    const t = s.threads.find((t) => t.id === id);
    if (!t || !live(t) || ![t.from, t.to].includes(actor)) return false;
    const sending = actor === t.from;
    if (t.kind === 'application') {
      const i = Number(t.from.slice(1));
      if (
        sending
          ? next !== 'withdrawn'
          : !(
              next === 'rejected' ||
              (next === 'shortlist' && t.status === 'new' && allowed(s.grants[grant(i, t.role)]))
            )
      )
        return false;
      if (next !== 'shortlist') {
        s.grants[grant(i, t.role)] = { state: 'revoked', changed: Date.now() };
        cancelMeetings(s, i, t.role);
      }
      t.feedback = feedback.trim();
    } else if (t.status === 'pending') {
      if (sending ? next !== 'withdrawn' : !['accepted', 'declined'].includes(next)) return false;
      if (next === 'accepted' && t.kind === 'job' && actor === 'p0' && !s.profile.seek) return false;
    } else if (t.status !== 'accepted' || next !== 'closed') return false;
    t.status = next;
    t.updated = Date.now();
    return true;
  }
  function submit(s, i, role, scope) {
    if ((i === 0 && !s.profile.seek) || !['view', 'download'].includes(scope) || jobOpen(s, i, role.id))
      return false;
    s.grants[grant(i, role.id)] = { state: scope, changed: Date.now(), until: Date.now() + 7 * 86400000 };
    for (const t of s.threads) {
      if (t.kind === 'job' && t.to === 'p' + i && t.role === role.id && t.status === 'pending') {
        t.status = 'applied';
        t.updated = Date.now();
      }
    }
    return record(
      s,
      { from: 'p' + i, to: role.org, kind: 'application', role: role.id, title: role.name },
      'new'
    );
  }
  function schedule(s, { i, role, place, when, name }) {
    if (
      !allowed(s.grants[grant(i, role)]) ||
      !Number.isFinite(when) ||
      when <= Date.now() ||
      !place?.trim()
    )
      return false;
    if (
      s.invitations.some(
        (v) => v.i === i && v.role === role && v.when > Date.now() && ['待回复', '已接受'].includes(v.reply)
      )
    )
      return false;
    const app = jobOpen(s, i, role);
    if (app?.status === 'new') change(s, app.id, app.to, 'shortlist');
    const item = {
      id: uid(),
      i,
      role,
      place: place.trim(),
      when,
      name,
      reply: '待回复',
      application: app?.id,
    };
    s.invitations.unshift(item);
    return item;
  }
  function respond(s, id, actor, reply) {
    const v = s.invitations.find((r) => r.id === id);
    if (
      !v ||
      actor !== 'p' + v.i ||
      (v.i === 0 && !s.profile.seek) ||
      v.reply !== '待回复' ||
      v.when <= Date.now() ||
      !['已接受', '已谢绝'].includes(reply)
    )
      return false;
    v.reply = reply;
    return true;
  }
  function cancelInvitation(s, id, roles) {
    const v = s.invitations.find((r) => r.id === id);
    if (
      !v ||
      !roles.some((r) => r.id === v.role) ||
      !['待回复', '已接受'].includes(v.reply) ||
      v.when <= Date.now()
    )
      return false;
    v.reply = '已取消';
    return true;
  }
  function adapt(s, openings) {
    const migrating = !s.threads;
    if (migrating) {
      s.threads = [];
      for (const r of openings.filter((r) => s.profile.seek && s.applications.includes(r.id))) {
        record(s, { from: 'p0', to: r.org, kind: 'application', role: r.id, title: r.name }, 'new');
      }
      s.applications = [];
    }
    for (const v of s.invitations) {
      if (!v.role) v.role = openings.find((r) => r.name === v.name)?.id;
      if (migrating && v.role) v.application = jobOpen(s, v.i, v.role)?.id;
    }
    if (migrating && !s.profile.seek) {
      for (const r of openings) {
        cancelMeetings(s, 0, r.id);
        const prev = s.grants[grant(0, r.id)];
        if (prev && ['view', 'download', 'pending'].includes(prev.state)) prev.state = 'revoked';
      }
    }
    return s;
  }
  return {
    submit,
    change,
    start,
    live,
    existing,
    jobOpen,
    reply,
    schedule,
    cancelMeetings,
    respond,
    cancelInvitation,
    adapt,
  };
})();
if (typeof module !== 'undefined') module.exports = Match;
