'use strict';
const data = require('./catalog.cjs');
const actors = Object.fromEntries([
  ...data.people.map(x => [x.id,{name:x.name,pic:x.pic}]),
  ...data.organizations.map(x => [x.id,{name:x.name,short:x.name,
    logo:x.id === 'o1' ? 'demo-lab.png' : undefined, badge:x.id === 'o0' ? 'DEMO' : undefined}]),
]);
const works = Object.fromEntries(data.works.map(x => [x.id,x.name]));
const cards = data.works.filter(x => x.featured).map(x => x.id);
const seed = Object.fromEntries(data.works.map(x => [x.id,x.likes]));
module.exports = { actors, works, cards, seed };
