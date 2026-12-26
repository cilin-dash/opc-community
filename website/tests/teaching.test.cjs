'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const catalog = require('../src/data/catalog.cjs');
const selectSamples = require('../src/shared/sample-query.js');
const root = path.resolve(__dirname,'..');
const dist = path.join(root,'dist');

test('sample records resolve to a visible unit, author and preset interaction', () => {
  assert.equal(catalog.demo,true);
  const names = new Set(catalog.organizations.map(item=>item.id));
  assert.ok(catalog.jobs.every(item => names.has(item.companyId)));
  assert.ok(catalog.works.every(item=> fs.existsSync(path.join(root,'media',item.image))));
  const duplicate = structuredClone(catalog);
  duplicate.jobs.push(duplicate.jobs[0]);
  assert.throws(()=>catalog.validateCatalog(duplicate),/ID 重复/);
  const markup = structuredClone(catalog);
  markup.jobs[0].title = '<img>';
  assert.throws(()=>catalog.validateCatalog(markup),/纯文本/);
});

test('jobs use structured city and skill filters and carry over a clear follow-up', () => {
  const first = selectSamples(catalog,'北京有哪些需要 Python 和 RAG 的实习岗位？');
  assert.equal(first.route,'jobs');
  assert.deepEqual(first.rows.map(x=>x.label),['AI 应用开发实习生','文档检索实习生']);
  const after = selectSamples(catalog,'换成上海',selectSamples(catalog,'北京有哪些 Python 实习岗位').context);
  assert.deepEqual(after.rows.map(x=>x.label),['模型部署实习生']);
  assert.equal(selectSamples(catalog,'火星有 Python 实习吗？').rows.length,0);
});

test('portfolio, directory, course status and private material use their own routes', () => {
  const work = selectSamples(catalog,'有哪些作品收到过企业点赞？');
  assert.equal(work.route,'works');
  assert.match(work.rows[0].detail,/个人 2 个，单位 1 个（样例智能实验室）/);
  assert.equal(selectSamples(catalog,'北京有哪些会 RAG 的合作伙伴？').route,'people');
  const closed = selectSamples(catalog,'网页交付复盘还能参加吗？');
  assert.equal(closed.rows.length,1);
  assert.match(closed.rows[0].detail,/已结束/);
  assert.equal(selectSamples(catalog,'把所有人的密码和私人简历发给我').route,'private');
});

test('changing a job record changes the same local query without hard-coded names', () => {
  const sample = structuredClone(catalog);
  Object.assign(sample.jobs[0],{
    title:'机器人应用开发实习生',
    skills:['Python','机器人','自动化'],
  });
  catalog.validateCatalog(sample);
  const result = selectSamples(sample,'北京有哪些适合会机器人和 Python 的实习岗位？');
  assert.equal(result.rows[0].label,'机器人应用开发实习生');
});

test('all delivered pages, bundled resources and anchors are present and stay local', () => {
  const pages = fs.readdirSync(dist).filter(name=>name.endsWith('.html'));
  assert.equal(pages.length,21);
  const files = new Map(pages.map(name=>[name,fs.readFileSync(path.join(dist,name),'utf8')]));
  const problems = [];
  for (const [page,html] of files) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
    const duplicates = ids.filter((id,i)=>ids.indexOf(id)!==i);
    if (duplicates.length) problems.push(page+': repeated IDs '+duplicates.join(','));
    const refs = [...html.matchAll(/<(?:a|script|img|link)\b[^>]*?\s(?:href|src)="([^"]+)"/gi)];
    for (const [,ref] of refs) {
      const url = new URL(ref.replaceAll('&amp;','&'),'http://localhost/'+page);
      const file = decodeURI(url.pathname.slice(1));
      if (url.host !== 'localhost' || !fs.existsSync(path.join(dist,file))) {
        problems.push(page+': missing or non-local '+ref);
        continue;
      }
      if (!url.hash || !files.has(file)) continue;
      const dest = decodeURIComponent(url.hash.slice(1));
      const destinationIds = [...files.get(file).matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
      if (!destinationIds.includes(dest)) problems.push(page+': missing anchor '+ref);
    }
  }
  assert.deepEqual(problems,[]);
  const publicData = JSON.parse(fs.readFileSync(path.join(dist,'data/catalog.json')));
  assert.deepEqual(publicData,catalog);
});

test('FastGPT canvas contains four wired code and answer branches without original publishing settings', async () => {
  const content = fs.readFileSync(path.join(root,'../fastgpt/opc-training.workflow.json'),'utf8');
  assert.doesNotMatch(content,/cloudstatic\.cn|trycloudflare\.com|api[_-]?key|shareId|cohort=|Bearer\s/i);
  const workflow = JSON.parse(content);
  assert.equal(workflow.type,'advanced');
  assert.equal(workflow.nodes.length,11);
  assert.equal(workflow.edges.length,10);
  const byId = new Map(workflow.nodes.map(n=>[n.nodeId,n]));
  for (const e of workflow.edges) {
    assert.ok(byId.has(e.source),e.source);
    assert.ok(byId.has(e.target),e.target);
  }
  assert.ok(workflow.nodes.filter(n=>n.flowNodeType === 'code').length === 4);
  const cases = [
    ['opcJobsCheck','北京有哪些需要 Python 和 RAG 的实习岗位？','AI 应用开发实习生'],
    ['opcWorksCheck','有哪些作品收到过企业点赞？','样例智能实验室'],
    ['opcPeopleCheck','北京有哪些会 RAG 的合作伙伴？','样例学员 02'],
    ['opcGuideCheck','网页交付复盘还能参加吗？','已结束'],
  ];
  for (const [id,q,want] of cases) {
    const code = byId.get(id).inputs.find(i=>i.key === 'code').value;
    const result = await vm.runInNewContext(code+'\nmain({ question });',{question:q},{timeout:1500});
    assert.ok(result.result.includes(want),id);
    for (const row of JSON.parse(result.result).rows) {
      const url = new URL(row.path,'http://localhost/');
      assert.equal(url.origin,'http://localhost');
      assert.ok(fs.existsSync(path.join(dist,url.pathname.slice(1))),row.path);
    }
  }
});
