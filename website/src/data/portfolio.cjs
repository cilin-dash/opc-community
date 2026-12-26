'use strict';
const data = require('./catalog.cjs');
const person = new Map(data.people.map(item => [item.id, item.name]));
module.exports = data.works.filter(item => item.featured).map(item => [
  item.image, item.field, item.name, item.description, person.get(item.authorId),
  item.id === 'gym' ? 'gym' : item.personal ? 'portfolio#' + item.id : 'works#work-' + item.id, item.id,
]);
