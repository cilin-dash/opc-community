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
