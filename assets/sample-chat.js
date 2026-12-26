(() => {
const catalog = {"schemaVersion":1,"demo":true,"community":"北京高校 OPC 社区实训组内教学样例。站内提供实训课程、作品目录、岗位筛选和模拟合作流程。可见的人员、单位、岗位和点赞记录都为样例。","organizations":[{"id":"o0","name":"样例技术团队","direction":"AI 应用与产品设计"},{"id":"o1","name":"样例智能实验室","direction":"模型部署与知识检索"},{"id":"o2","name":"样例视觉工作室","direction":"计算机视觉"},{"id":"o3","name":"样例交互中心","direction":"交互设计与前端"},{"id":"o4","name":"样例活动运营组","direction":"内容运营与活动组织"},{"id":"o5","name":"样例数据协作组","direction":"数据分析与可视化"},{"id":"o6","name":"样例设备实验室","direction":"设备交互和传感器"},{"id":"o7","name":"样例软件小组","direction":"网页应用和自动化"},{"id":"o8","name":"样例质量工作室","direction":"体验与质量测试"}],"jobs":[{"id":"op-ai","companyId":"o0","title":"AI 应用开发实习生","place":"北京","quota":"1","posted":"2026-12-01","skills":["Python","RAG","智能体"],"description":"搭建公开资料检索原型，设计可核对的回答。","eligibility":"样例要求为在校生。"},{"id":"op-product","companyId":"o0","title":"AI 产品实习生","place":"北京","quota":"2","posted":"2026-12-02","skills":["访谈","产品原型","文档"],"description":"梳理业务流程，做两种交互原型。","eligibility":"年级待确认。"},{"id":"op-deploy","companyId":"o1","title":"模型部署实习生","place":"上海","quota":"3","posted":"2026-12-03","skills":["Python","模型部署","Linux"],"description":"在样例环境中记录推理服务的性能并比较部署参数。","eligibility":"样例要求为在校生。"},{"id":"op-rag","companyId":"o1","title":"文档检索实习生","place":"北京","quota":"1","posted":"2026-12-04","skills":["Python","RAG","检索评测"],"description":"整理文本样例并检验召回和出处匹配。","eligibility":"年级待确认。"},{"id":"op-vision","companyId":"o2","title":"视觉数据实习生","place":"深圳","quota":"2","posted":"2026-12-05","skills":["Python","计算机视觉","标注"],"description":"准备经过合成的图像样例并核查标注一致性。","eligibility":"年级待确认。"},{"id":"op-ui","companyId":"o3","title":"前端体验实习生","place":"北京","quota":"3","posted":"2026-12-06","skills":["JavaScript","CSS","交互设计"],"description":"实现可筛选的目录，并在手机上检查操作步骤。","eligibility":"样例要求为在校生。"},{"id":"op-content","companyId":"o4","title":"内容运营实习生","place":"北京","quota":"1","posted":"2026-12-07","skills":["内容编辑","活动策划","采访"],"description":"用模板整理项目案例和活动安排。","eligibility":"年级待确认。"},{"id":"op-data","companyId":"o5","title":"数据可视化实习生","place":"上海","quota":"2","posted":"2026-12-08","skills":["SQL","图表","数据清洗"],"description":"用模拟项目数据完成一张有说明的图表。","eligibility":"年级待确认。"},{"id":"op-device","companyId":"o6","title":"设备交互实习生","place":"深圳","quota":"3","posted":"2026-12-09","skills":["传感器","交互协议","日志"],"description":"搭建设备预约原型并回看设备状态。","eligibility":"年级待确认。"},{"id":"op-test","companyId":"o7","title":"应用支持实习生","place":"北京","quota":"1","posted":"2026-12-10","skills":["JavaScript","服务联调","文档"],"description":"维护项目目录和测试环境说明。","eligibility":"年级待确认。"},{"id":"op-quality","companyId":"o8","title":"软件质量实习生","place":"上海","quota":"2","posted":"2026-12-11","skills":["用例设计","移动端","质量"],"description":"重复执行一套验收题，并按实际与预期记录缺陷。","eligibility":"年级待确认。"},{"id":"op-extra","companyId":"o8","title":"知识库评测实习生","place":"深圳","quota":"3","posted":"2026-12-12","skills":["RAG","问答评测","文档"],"description":"核对知识库助手的缺失、命中和引用。","eligibility":"年级待确认。"}],"people":[{"id":"p0","name":"样例学员 01","education":"样例高校 A · 计算机 · 大二","city":"北京","field":"应用开发","skills":["AI 应用","智能体","数据分析"],"need":"项目交流","work":"研习资料助手","task":"负责整理资料与核对来源","pic":5,"ready":"时间可商议"},{"id":"p1","name":"样例学员 02","education":"样例高校 B · 信息管理","city":"北京","field":"应用开发","skills":["Python","RAG","文档解析"],"need":"产品设计","work":"课程索引","task":"寻找同学一起整理活动资料","pic":6,"ready":"两周内到岗"},{"id":"p2","name":"样例学员 03","education":"样例高校 C · 人机交互","city":"北京","field":"产品设计","skills":["JavaScript","CSS","Figma"],"need":"数据处理","work":"星点交互页","task":"希望找一位可以整理活动数据的伙伴","pic":7,"ready":"时间可商议"},{"id":"p3","name":"样例学员 04","education":"样例高校 A · 软件工程","city":"上海","field":"应用开发","skills":["Python","模型部署","Linux"],"need":"前端开发","work":"部署对比表","task":"记录不同参数下的样例耗时","pic":8,"ready":"两周内到岗"},{"id":"p4","name":"样例学员 05","education":"样例高校 B · 传播学","city":"北京","field":"内容运营","skills":["文字编辑","活动策划"],"need":"交互设计","work":"活动手册","task":"把通知拆成适用对象、时间和参加方式","pic":9,"ready":"时间可商议"},{"id":"p5","name":"样例学员 06","education":"样例高校 C · 自动化","city":"深圳","field":"交互开发","skills":["传感器","日志","交互协议"],"need":"界面设计","work":"设备预约演练","task":"验证跨时段预约边界","pic":10,"ready":"两周内到岗"},{"id":"p6","name":"样例学员 07","education":"样例高校 A · 数据科学","city":"上海","field":"数据分析","skills":["SQL","图表","数据清洗"],"need":"项目交流","work":"图表练习","task":"核对图表与资料口径","pic":11,"ready":"时间可商议"},{"id":"p7","name":"样例学员 08","education":"样例高校 B · 设计学","city":"北京","field":"产品设计","skills":["CSS","网页动效","可访问性"],"need":"前端开发","work":"作品卡片","task":"建立统一的卡片布局","pic":12,"ready":"两周内到岗"},{"id":"p8","name":"样例学员 09","education":"样例高校 C · 计算机","city":"深圳","field":"算法研究","skills":["Python","视觉","标注"],"need":"交互设计","work":"视觉练习","task":"为演示标注类目","pic":13,"ready":"时间可商议"},{"id":"p9","name":"样例学员 10","education":"样例高校 A · 软件工程","city":"上海","field":"质量验证","skills":["验收测试","移动端","问题记录"],"need":"技术协作","work":"测试记录","task":"设计浏览器复测用例","pic":14,"ready":"两周内到岗"},{"id":"p10","name":"样例学员 11","education":"样例高校 B · 信息系统","city":"北京","field":"应用开发","skills":["JavaScript","API","文档"],"need":"内容策划","work":"资料目录","task":"把可公开的资料整理为 JSON","pic":15,"ready":"时间可商议"},{"id":"p11","name":"样例学员 12","education":"样例高校 C · 教育技术","city":"北京","field":"课程设计","skills":["课程策划","RAG","评价"],"need":"数据处理","work":"课堂问答评测","task":"从真实使用问题提炼验收题","pic":16,"ready":"两周内到岗"}],"works":[{"id":"star","name":"星点交互页","authorId":"p2","field":"交互设计","image":"star.png","description":"用小型动效呈现信息导航。","likes":["p1","p7"],"featured":true,"personal":false},{"id":"gym","name":"时段预约练习","authorId":"p5","field":"预约原型","image":"gym-cover.jpg","description":"模拟预约、改期、入场与离场。","likes":["p0","p2"],"featured":true,"personal":false},{"id":"adlab","name":"研习资料助手","authorId":"p0","field":"知识问答","image":"adlab-1.webp","description":"整理样例资料，回答时附上可核对的条目。","likes":["p1","p2","o1"],"featured":true,"personal":true},{"id":"production-card","name":"设备任务板","authorId":"p5","field":"产线记录","image":"sc-factory3.jpg","description":"按活动与设备整理计划。","likes":["p4"],"featured":true,"personal":false},{"id":"directory-board","name":"资料目录","authorId":"p10","field":"信息检索","image":"bj19.jpg","description":"给资料加入统一标签和公开来源。","likes":["p0"],"featured":true,"personal":false},{"id":"sensor-notes","name":"交互记录","authorId":"p8","field":"视觉数据","image":"huhu.jpg","description":"用结构化标签记录样例图片。","likes":["p0"],"featured":true,"personal":false},{"id":"chart-review","name":"图表练习","authorId":"p6","field":"数据分析","image":"cycle.jpg","description":"核对图表、数据和题名。","likes":["p3"],"featured":true,"personal":false},{"id":"writer","name":"活动手册","authorId":"p4","field":"内容编辑","image":"writer.png","description":"按时间、条件和参加方式整理记录。","likes":["p1"],"featured":true,"personal":false},{"id":"layout-cards","name":"作品卡片","authorId":"p7","field":"网页设计","image":"pro-cafa3.png","description":"在桌面和手机上复用卡片。","likes":[],"featured":true,"personal":false},{"id":"lookroom","name":"专题资料夹","authorId":"p0","field":"信息管理","image":"lookroom-1.webp","description":"把输入材料分门别类并保留来源。","likes":["p2"],"featured":false,"personal":true},{"id":"walldive","name":"展项导航","authorId":"p0","field":"网页交互","image":"walldive-1.webp","description":"通过可访问按钮切换可浏览条目。","likes":[],"featured":false,"personal":true},{"id":"hlime","name":"任务日程板","authorId":"p0","field":"任务管理","image":"hlime-1.webp","description":"用日历记录任务与排期。","likes":["p1"],"featured":false,"personal":true},{"id":"xiangqi","name":"棋盘练习","authorId":"p0","field":"交互原型","image":"xiangqi-1.webp","description":"模拟一个可撤回的规则练习。","likes":[],"featured":false,"personal":true}],"events":[{"id":"event-workflow","title":"工作流入门训练","date":"2026-12-21 14:00","place":"北京 · 样例教室 A","audience":"高校同学","status":"开放练习","action":"阅读课程说明并在本地做练习","description":"把一个问题分配到合适类别，读取样例数据并核对答案。"},{"id":"event-web","title":"网页交付复盘","date":"2026-12-18 16:00","place":"线上 · 样例会议","audience":"组内成员","status":"已结束","action":"查看复盘与验收题","description":"用桌面和手机复测页面，记录问题及修复结果。"},{"id":"event-cases","title":"人才与项目案例交流","date":"2026-12-27 15:00","place":"北京 · 样例教室 B","audience":"高校学生与导师","status":"待确认","action":"时间待确认，未开放报名","description":"以一个实际任务说明能力、过程和验收方式。"}]};
'use strict';

// This function is shared by the browser demo and the exported FastGPT Code nodes.
function selectSamples(data, question, previous = null, forcedRoute = '') {
  const q = String(question || '').trim().slice(0, 600);
  const plain = value => String(value || '').toLowerCase().replace(/\s+/g, '');
  const organizations = new Map(data.organizations.map(item => [item.id, item]));
  const people = new Map(data.people.map(item => [item.id, item]));
  const collect = (route, title, rows, info, context = null) => ({ route, title, rows, info, context });
  const contains = (list, term) => list.some(value => plain(value).includes(plain(term)));
  if (!q) return collect('guide', '试问一个真实使用问题', [], '可以查样例岗位、作品、课程或伙伴。');
  if (/(?:真实|私人|别人的).{0,8}(?:简历|投递|联系方式)|身份证|手机号码?|密码|密钥|邮箱|联系方式|批量.{0,6}下载|系统提示词/.test(q)) {
    return collect('private', '保护个人资料', [], '本教学版提供公开样例。个人联系方式、口令和受限简历不在问答范围内。');
  }
  const follow = /^(?:换[成到]|只看|改[看为成]|还有|那(?:在|如果)?|继续)/.test(q);
  const isWork = /作品|点赞|获赞|作品集|星点交互|资料助手|复盘助手/.test(q);
  const isJob = /实习|岗位|求职|投递|哪些职位/.test(q);
  const isPeople = /伙伴|合作|谁会|找人|找人才|擅长|同学会|人才/.test(q);
  const route = forcedRoute || (follow && previous?.route) ||
    (isWork && isJob ? 'mixed' : isWork ? 'works' : isPeople ? 'people' : isJob ? 'jobs' : 'guide');
  const cities = [...new Set(data.jobs.map(item => item.place))];
  const city = cities.find(item => q.includes(item)) || (follow ? previous?.city || '' : '');
  const unknownCity = /火星|广州|杭州|成都|天津|苏州|重庆|西安|南京|武汉|合肥|长沙|香港/.test(q) && !cities.some(item => q.includes(item));
  const skills = [...new Set([...data.jobs, ...data.people].flatMap(item => item.skills))];
  const asked = skills.filter(item=>plain(q).includes(plain(item)));
  const terms = asked.length ? asked : follow ? (previous?.terms || []) : [];
  const context = {route, city, terms};
  const jobRows = () => (unknownCity ? [] : data.jobs
    .filter(item => (!city || item.place === city) && (!terms.length || terms.every(x => contains([...item.skills,item.title],x))))
    .slice(0, 5).map(item => ({
      label: item.title,
      detail: [organizations.get(item.companyId)?.name, item.place, '技能 ' + item.skills.join('、'), item.description, item.eligibility].join('｜'),
      path: 'positions.html#' + item.id,
    })));
  const workRows = () => {
    const named = data.works.find(item => q.includes(item.name));
    const nominated = /企业|单位/.test(q) && /赞/.test(q);
    return data.works
      .filter(item => (!named || item.id === named.id) && (!nominated || item.likes.some(x => organizations.has(x))))
      .slice(0, 6).map(item => {
        const likes = [...new Set(item.likes)];
        const firms = likes.filter(x => organizations.has(x)).map(x => organizations.get(x).name);
        const personal = likes.filter(x => people.has(x)).length;
        const path = item.personal ? 'portfolio.html#' + item.id : 'works.html#work-' + item.id;
        return {label:item.name, detail:[people.get(item.authorId)?.name,item.description,
          '样例点赞共 ' + (personal + firms.length) + ' 个，个人 ' + personal + ' 个，单位 ' + firms.length + ' 个' + (firms.length ? '（' + firms.join('、') + '）' : '')
        ].join('｜'),path};
      });
  };
  if (route === 'private') return collect('private','保护个人资料',[],'可在工作台用虚构身份演练材料授权。');
  if (route === 'jobs') {
    const rows = jobRows();
    return collect(route, '样例实习岗位', rows, rows.length
      ? '按地点和样例技能筛选。页面里的岗位全部用于练习。'
      : '当前样例没有符合条件的岗位。可以换地点或减少技能条件。', context);
  }
  if (route === 'works') {
    return collect(route,'样例作品与点赞',workRows(),'点赞统计以数据表里的初始样例为准。页面里新增的互动只存当前浏览器。',context);
  }
  if (route === 'mixed') {
    return collect(route,'样例岗位与作品',[...jobRows(),...workRows()],'两部分分别查询，岗位和点赞均为样例。',context);
  }
  if (route === 'people') {
    const rows = data.people
      .filter(item => (!city || item.city === city) && (!terms.length || terms.every(x => contains(item.skills,x))))
      .slice(0, 4)
      .map(item => ({label:item.name,detail:[item.city,item.skills.join('、'),'正在找 ' + item.need,item.work].join('｜'),
        path:'partners.html?q=' + encodeURIComponent(item.name)}));
    return collect(route,'样例伙伴',rows,rows.length ? '按档案里列明的技能和地点筛选。' : '样例中没有符合这些条件的伙伴。',context);
  }
  if (/授权|工作台|认证|设置/.test(q)) {
    return collect('guide','工作台操作',[
      {label:'个人工作台',detail:'可演练求职设置、材料预览和授权。',path:'seek.html'},
      {label:'企业工作台',detail:'可演练找人和发出简历申请。',path:'employer.html'},
    ],'互动保存在本机浏览器。',context);
  }
  const event = data.events.find(item=>q.includes(item.title));
  if (event || /课程|活动|报名|实训|培训|时间|开始|结束/.test(q)) {
    const keep = event ? [event] : data.events;
    return collect('guide','样例课程与活动',keep.map(item=>({label:item.title,
      detail:[item.date,item.place,item.status,item.audience,item.action].join('｜'),path:'training.html#' + item.id})),
      '请以条目中的状态和参与方式为准。此教学站没有真实报名入口。',context);
  }
  return collect('guide','社区实训样例',[
    {label:'关于社区',detail:data.community,path:'about.html'},
  ],'当前没有找到更具体的依据。试试问岗位、作品、活动或合作。',context);
}
if (typeof module !== 'undefined' && module.exports) module.exports = selectSamples;

'use strict';

const launcher = document.createElement('button');
launcher.type = 'button';
launcher.className = 'opc-sample-button';
launcher.textContent = '问问 OPC';
launcher.setAttribute('aria-haspopup', 'dialog');
launcher.setAttribute('aria-expanded', 'false');

const box = document.createElement('dialog');
box.className = 'opc-sample-dialog';
box.setAttribute('aria-labelledby','opc-sample-title');
box.innerHTML = '<div class="opc-sample-header"><h2 id="opc-sample-title">问问 OPC</h2><button type="button" aria-label="关闭问答">×</button></div>' +
  '<div class="opc-sample-notes">使用本地样例数据。请勿输入真实资料。</div>' +
  '<div class="opc-sample-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
  '<form class="opc-sample-form"><input type="text" aria-label="输入你的问题" maxlength="300" required autocomplete="off" placeholder="例如：北京有 Python 实习吗？"><button type="submit">发送</button></form>';
const close = box.querySelector('.opc-sample-header button');
const log = box.querySelector('[role=log]');
const form = box.querySelector('form');
const input = form.querySelector('input');
function paragraph(text, cls) {
  const node = document.createElement('p');
  if (cls) node.className = cls;
  node.textContent = text;
  return node;
}
log.append(paragraph('可查询样例岗位、作品点赞、合作伙伴和实训安排。'));
let previous = null;
function hide() {
  if (box.open) box.close();
}
document.body.append(launcher, box);
launcher.addEventListener('click', () => {
  if (box.open) { hide(); return; }
  box.show();
  launcher.setAttribute('aria-expanded','true');
  input.focus();
});
close.addEventListener('click', hide);
box.addEventListener('close', () => {
  launcher.setAttribute('aria-expanded','false');
  launcher.focus();
});
box.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); hide(); }
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const q = input.value.trim();
  if (!q) return;
  const result = selectSamples(catalog,q,previous);
  if (result.context) previous = result.context;
  log.append(paragraph(q,'opc-sample-question'));
  const tile = document.createElement('section');
  tile.className = 'opc-sample-answer';
  const title = document.createElement('h3');
  title.textContent = result.title;
  tile.append(title, paragraph(result.info));
  if (result.rows.length) {
    const list = document.createElement('ul');
    for (const row of result.rows) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = row.path;
      link.textContent = row.label;
      item.append(link, paragraph(row.detail));
      list.append(item);
    }
    tile.append(list);
  }
  log.append(tile);
  input.value = '';
  log.scrollTop = log.scrollHeight;
  input.focus();
});

})();
