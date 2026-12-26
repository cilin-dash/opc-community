'use strict';
const data = require('./catalog.cjs');
const jobs = require('./jobs.cjs');
const creator = require('./creator.cjs');
const organizations = data.organizations.map(item => [item.id, item.name]);
const corp = organizations[0][1];
const openings = jobs.map(item => ({ ...item, name: item.title, org: item.companyId }));
const roles = openings.filter(item => item.org === 'o0');
const job = roles[0].name;
const file = creator.name + ' · 站内简历演练';
const applicants = data.people.map(item => ({
  n: item.name,
  education: item.education,
  focus: item.field,
  pic: item.pic,
  skills: item.skills.join(' '),
  field: item.field,
  need: item.need,
  plan: item.task,
  time: '时间可商议',
  w: item.work,
  task: item.task,
  type: '实习',
  city: item.city,
  ready: item.ready,
  jobs: [job],
}));
module.exports = { corp, sourceCompany: corp, job, file, applicants, roles, creator, organizations, openings };
