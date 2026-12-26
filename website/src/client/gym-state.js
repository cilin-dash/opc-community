'use strict';
// Beijing wall time is UTC+8. Store instants as epoch milliseconds.
const Gym = (() => {
  const hour = 3600000,
    day = 24 * hour,
    offset = 8 * hour;
  const zones = [
    { name: '力量训练区', icon: 'Dumbbell', machines: '哑铃 · 深蹲架 · 卧推凳', limit: 20 },
    { name: '有氧训练区', icon: 'Bike', machines: '跑步机 · 单车 · 椭圆机', limit: 16 },
    { name: '拉伸放松区', icon: 'PersonStanding', machines: '瑜伽垫 · 泡沫轴', limit: 12 },
  ];
  const dayOf = (t) => Math.floor((t + offset) / day) * day - offset;
  const dates = (t) => Array.from({ length: 7 }, (_, i) => dayOf(t) + i * day);
  const two = (n) => String(n).padStart(2, '0');
  const label = (t) => {
    const d = new Date(t + offset);
    return two(d.getUTCMonth() + 1) + '/' + two(d.getUTCDate());
  };
  const time = (t) => two(Math.floor((t - dayOf(t)) / hour)) + ':' + two(Math.floor(t / 60000) % 60);
  const weekday = (t) => '周' + '日一二三四五六'[new Date(t + offset).getUTCDay()];
  const span = (t) => time(t) + ' – ' + (dayOf(t) !== dayOf(t + hour) ? '次日 ' : '') + time(t + hour);
  const duration = (ms) =>
    [Math.floor(ms / hour), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60].map(two).join(':');
  function slots(date, now) {
    if (!dates(now).includes(date)) return [];
    const available = Array.from({ length: 24 }, (_, i) => date + i * hour).filter((t) => t > now);
    return date === dayOf(now) ? [now, ...available] : available;
  }
  // A repeatable local occupancy schedule, not a sensor feed.
  function remaining(zone, start) {
    const h = Math.floor((start - dayOf(start)) / hour);
    const pressure = [
      0.23, 0.13, 0.09, 0.07, 0.04, 0.12, 0.33, 0.55, 0.49, 0.38, 0.4, 0.44, 0.62, 0.48, 0.35, 0.46, 0.58,
      0.68, 0.8, 0.86, 0.78, 0.58, 0.4, 0.28,
    ][h];
    const limit = zones[zone].limit;
    const jitter = ((Math.floor(start / hour) + zone * 7) % 5) - 2;
    if (h === [18, 19, 10][zone]) return 0;
    return Math.max(1, Math.min(limit, limit - Math.round(limit * pressure) - jitter));
  }
  function free(zone, start) {
    return Math.min(remaining(zone, start), remaining(zone, start + hour - 1));
  }
  const validTime = (t) => Number.isSafeInteger(t) && t > 0 && t < 8640000000000000;
  const validSets = (n) => Number.isInteger(n) && n >= 0 && n <= 999;
  const validZone = (i) => Number.isInteger(i) && i >= 0 && i < zones.length;
  function read(raw) {
    const blank = { active: null, history: [] };
    try {
      const obj = JSON.parse(raw);
      if (!obj || !Array.isArray(obj.history)) return blank;
      const a = obj.active;
      const valid =
        a &&
        validZone(a.zone) &&
        validTime(a.start) &&
        typeof a.code === 'string' &&
        /^\d{6}$/.test(a.code) &&
        validSets(a.sets) &&
        (a.entered === null ||
          (validTime(a.entered) && a.entered >= a.start && a.entered < a.start + hour));
      const history = obj.history
        .filter(
          (r) =>
            r &&
            validZone(r.zone) &&
            validTime(r.entered) &&
            Number.isSafeInteger(r.duration) &&
            r.duration >= 0 &&
            r.duration <= hour &&
            validSets(r.sets)
        )
        .slice(0, 200);
      return {
        active: valid
          ? { zone: a.zone, start: a.start, code: a.code, sets: a.sets, entered: a.entered }
          : null,
        history,
      };
    } catch {
      return blank;
    }
  }
  function end(state, now) {
    const { zone, entered, sets, start } = state.active;
    const elapsed = Math.max(0, Math.min(now, start + hour) - entered);
    return {
      active: null,
      history: [{ zone, entered, sets, duration: elapsed }, ...state.history].slice(0, 200),
    };
  }
  function expire(state, now) {
    const a = state.active;
    if (!a || now < a.start + hour) return state;
    return a.entered ? end(state, now) : { ...state, active: null };
  }
  function transition(state, action, now) {
    const a = state.active;
    const fail = (message) => {
      throw new Error(message);
    };
    if (a && now >= a.start + hour) fail('本次预约已结束，请刷新后再试。');
    if (action.type === 'book' || action.type === 'change') {
      if (action.type === 'book' ? !!a : !a || a.entered) fail('预约状态已变化，请查看我的预约。');
      const { zone, start, code } = action;
      if (!validZone(zone) || !slots(dayOf(start), now).includes(start) || !/^\d{6}$/.test(code))
        fail('请选择可用的日期和时段。');
      if (!free(zone, start)) fail('这个时段已约满，请换一个时段。');
      return { ...state, active: { zone, start, code, sets: 0, entered: null } };
    }
    if (!a) fail('暂无预约。');
    if (action.type === 'cancel' && !a.entered) return { ...state, active: null };
    if (action.type === 'enter' && !a.entered) {
      if (now < a.start) fail('尚未到入场时间。');
      return { ...state, active: { ...a, entered: now } };
    }
    if (!a.entered) fail('请先入场。');
    if (action.type === 'leave') return end(state, now);
    if (action.type === 'plus' || action.type === 'minus') {
      const sets = Math.min(999, Math.max(0, a.sets + (action.type === 'plus' ? 1 : -1)));
      return { ...state, active: { ...a, sets } };
    }
    fail('训练已开始，请在离场后重新预约。');
  }
  return {
    hour,
    zones,
    dayOf,
    dates,
    time,
    label,
    weekday,
    span,
    duration,
    slots,
    free,
    remaining,
    read,
    expire,
    transition,
  };
})();
if (typeof module !== 'undefined') module.exports = Gym;
