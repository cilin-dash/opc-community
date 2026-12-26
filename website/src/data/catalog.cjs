'use strict';
const data = require('./catalog.json');

function requireThat(ok, message) {
  if (!ok) throw new Error('样例数据 ' + message);
}
function checkText(value, field) {
  if (typeof value === 'string') {
    requireThat(!/[<>"\u0000-\u001f]/.test(value), field + ' 请使用纯文本');
  } else if (Array.isArray(value)) {
    value.forEach((child, index) => checkText(child, field + '[' + index + ']'));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) checkText(child, field + '.' + key);
  }
}
function validateCatalog(value) {
  requireThat(value.schemaVersion === 1 && value.demo === true, '必须使用教学样例格式');
  checkText(value, 'catalog');
  const ids = {};
  for (const name of ['organizations', 'jobs', 'people', 'works', 'events']) {
    const rows = value[name];
    requireThat(Array.isArray(rows), name + ' 需要数组');
    ids[name] = new Set();
    for (const row of rows) {
      requireThat(typeof row.id === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(row.id), name + ' 的 ID 格式有误');
      requireThat(!ids[name].has(row.id), 'ID 重复 ' + row.id);
      ids[name].add(row.id);
    }
  }
  requireThat(value.organizations.length >= 2, '至少保留两个单位以运行双角色演练');
  requireThat(value.people.length >= 2, '至少保留两个样例学员');
  for (const [i, row] of value.organizations.entries()) {
    requireThat(row.id === 'o' + i, '单位 ID 按 o0、o1 依次排列');
    requireThat(value.jobs.some(job => job.companyId === row.id), row.id + ' 至少保留一个岗位');
  }
  for (const [i, row] of value.people.entries()) {
    requireThat(row.id === 'p' + i && Array.isArray(row.skills), '人员 ID 顺序或技能数组有误');
    requireThat(Number.isInteger(row.pic) && row.pic >= 1 && row.pic <= 33, '头像编号请用 1 到 33');
  }
  for (const row of value.jobs) {
    requireThat(ids.organizations.has(row.companyId), '岗位引用了未知单位 ' + row.id);
    requireThat(Array.isArray(row.skills) && row.skills.length > 0 && typeof row.title === 'string'
      && typeof row.place === 'string' && typeof row.description === 'string' && typeof row.eligibility === 'string',
      '岗位字段不完整 ' + row.id);
  }
  for (const row of value.works) {
    requireThat(ids.people.has(row.authorId) && typeof row.name === 'string', '作品引用了未知作者 ' + row.id);
    requireThat(/^[\w-]+\.(?:jpg|png|webp)$/.test(row.image), '作品图片只能引用本地插图 ' + row.id);
    requireThat(Array.isArray(row.likes) && row.likes.every(id => ids.people.has(id) || ids.organizations.has(id)),
      '作品引用了未知点赞者 ' + row.id);
  }
  const own = value.works.filter(row => row.personal);
  requireThat(own.length === 5 && own[0].id === 'adlab', '演示作品集请保留原有 5 个样例工作台条目');
  return value;
}
module.exports = validateCatalog(data);
Object.defineProperty(module.exports,'validateCatalog',{value:validateCatalog});
