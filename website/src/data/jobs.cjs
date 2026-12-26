'use strict';
const data = require('./catalog.cjs');
const nameById = new Map(data.organizations.map(o => [o.id, o.name]));
module.exports = data.jobs.map(item => ({
  ...item,
  company: nameById.get(item.companyId),
  url: 'positions.html#' + item.id,
}));
