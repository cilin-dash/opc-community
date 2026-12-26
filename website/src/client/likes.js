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
