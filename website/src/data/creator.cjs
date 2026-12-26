'use strict';
const data = require('./catalog.cjs');
const person = data.people[0];
module.exports = {
  name: person.name,
  school: '样例高校 A',
  major: '计算机',
  year: '大二',
  focus: person.field,
  availability: '演示意向 · 可体验实习检索与材料授权',
  intro: '这是用于教学的模拟作品集。可以查看样例项目、演练求职设置以及核对作品的演示点赞。',
  works: data.works.filter(item => item.personal).map(item => ({
    id: item.id, name: item.name, title: item.field, short: item.field, field: item.field,
    tech: item.field, brief: item.description, detail: '记录任务、实现过程和校验结果。',
    cv: item.description, note: '图文使用组内教学样例。', labels: ['项目概览', '工作过程', '验收示例'],
    order: [1, 2, 3], repo: 'works',
  })),
};
