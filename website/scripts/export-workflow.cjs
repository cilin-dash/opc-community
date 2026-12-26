'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const data = require('../src/data/catalog.cjs');
const helper = fs.readFileSync(path.join(root,'src/shared/sample-query.js'),'utf8');
const routeById = {
  opcJobsCheck:'jobs', opcWorksCheck:'works',
  opcPeopleCheck:'people', opcGuideCheck:'guide',
};
const template = path.join(root,'../fastgpt/opc-training.workflow.json');
const workflow = JSON.parse(fs.readFileSync(template,'utf8'));
let updated = 0;
for (const node of workflow.nodes) {
  if (!Object.hasOwn(routeById,node.nodeId)) continue;
  const code = node.inputs.find(input=>input.key === 'code');
  if (!code) throw new Error('工作流缺少代码字段 ' + node.nodeId);
  const route = routeById[node.nodeId];
  code.value = [
    helper,
    'const sampleCatalog = ' + JSON.stringify(data,null,2) + ';',
    'async function main({ question }) {',
    '  const current = selectSamples(sampleCatalog, question, null, ' + JSON.stringify(route) + ');',
    '  return { result: JSON.stringify(current) };',
    '}',
  ].join('\n');
  updated++;
}
if (updated !== Object.keys(routeById).length) throw new Error('未找到完整的四个样例分支。');
fs.writeFileSync(template, JSON.stringify(workflow,null,2) + '\n');
console.log('已同步样例数据到 fastgpt/opc-training.workflow.json（4 个分支）');
