'use strict';
// Local, deterministic matching. Callers supply only records visible to the current viewer.
const Goal = (() => {
  const fold = (text) => String(text || '').normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const has = (value, term) => fold(value).includes(fold(term));
  const schools = {
    北邮: '北京邮电大学', bupt: '北京邮电大学', 北理工: '北京理工大学', 北大: '北京大学',
    北航: '北京航空航天大学', 北师大: '北京师范大学', 人大: '中国人民大学', 国科大: '中国科学院大学',
    央美: '中央美术学院', 北工大: '北京工业大学', 北交大: '北京交通大学', 北外: '北京外国语大学',
    中传: '中国传媒大学', 北科大: '北京科技大学', 北林: '北京林业大学', 北化: '北京化工大学',
  };
  const readyDates = ['随时到岗', '两周内到岗', '一个月内到岗'];
  const equivalent = {
    前端: ['前端', 'React', 'Vue'], 前端开发: ['前端', 'React', 'Vue'],
    后端: ['后端', '后端开发'], agent: ['智能体', 'Agent'], 智能体: ['智能体', 'Agent'],
    ai: ['AI', '人工智能'], 人工智能: ['AI', '人工智能'], 'a/b测试': ['A/B测试'],
  };
  const hasTerm = (value, term) =>
    (Object.hasOwn(equivalent, fold(term)) ? equivalent[fold(term)] : [term]).some((t) => has(value, t));

  function isQuestion(text) {
    return /[?？]|哪些|谁|哪家|哪位|请问|有没有|[吗呢]$|帮我|我想|我需要|想找|找一|推荐|只看|擅长|熟悉|会做|做过|实习生的|同学|候选人|招聘.*岗位|应聘|意向岗位|目标岗位|求职方向|来自|到岗的|^(?:找|需要|筛选|招).+/.test(text);
  }

  function parse(question, page, previous = []) {
    const fail = (error) => ({ error, terms: previous });
    const hiring = page === 'employer';
    const units = page === 'units';
    let text = question.normalize('NFKC').trim();
    if (text.length > 100) return fail('请把问题缩短到 100 个字以内。');
    if (/性别|男生|女生|男同学|女同学|男性|女性|民族|婚育|年龄|岁以上|岁以下/.test(text))
      return fail('请按工作方向、技能或项目经历筛选。');
    if (/工资|薪[资酬水]|[年月]以上|年经验|工作年限|年工作|薪|远程|每周几天|每周.{1,3}天/.test(text))
      return fail('当前没有足够的资料核实这项要求。可以先按技能或岗位查找，再联系对方确认。');
    if (/或|排除|除了|不要|不想|不考虑|不需要|不含|不在|不做|不是|不接受|以外|之外|而非|\|/.test(text))
      return fail('暂时只支持同时满足的条件。请把多个备选或排除条件分开查询。');
    let terms = previous.slice();
    let changed = false;
    let error = '';
    const seen = new Map();
    function drop(key) {
      terms = terms.filter((t) => t.key !== key);
      changed = true;
      return ' ';
    }
    function put(key, value, label = value) {
      if (key !== 'word') {
        if (seen.has(key) && seen.get(key) !== value) error = '同一类条件请每次只选一个。';
        seen.set(key, value);
        drop(key);
      }
      if (!terms.some((t) => t.key === key && fold(t.value) === fold(value)))
        terms.push({ key, value, label });
      changed = true;
      return ' ';
    }
    text = text.replace(
      /(?:不限|取消|去掉)(城市|地点|到岗时间|到岗|学校|工作类型|类型|岗位|关键词|技能)|(?:城市|地点|到岗时间|学校|工作类型|岗位)不限/g,
      (full, part) => drop({
        城市: 'city', 地点: 'city', 到岗时间: 'ready', 到岗: 'ready', 类型: 'type',
        工作类型: 'type', 学校: 'school', 岗位: units ? 'kind' : 'role', 技能: 'word', 关键词: 'word',
      }[part || full.slice(0, -2)])
    );
    if (!units) {
      // Consume whole school names before interpreting 北京 as a location.
      text = text.replace(/(?:北京|中国|中央|首都|对外)[\u4e00-\u9fa5]{0,7}?(?:大学|学院)|北理工|北师大|北工大|北交大|北科大|国科大|北邮|北大|北航|人大|央美|中传|北外|北林|北化|bupt/gi,
        (s) => put('school', schools[fold(s)] || s));
    }
    if (page === 'partners') {
      text = text.replace(/(?:谁|哪些人|哪些同学|哪位同学|有人)?(?:正在|在)?(?:缺少|缺|需要|招募|寻找|找)\s*(产品设计|前端开发|前端|应用开发|智能硬件|算法研究|内容运营|数据分析|空间设计)(?:的?伙伴|的?队友)?/g,
        (s, value, offset) => {
          const self = /^(?:找|寻找)/.test(s) || /(?:我|我想|我也)$/.test(text.slice(0, offset));
          return self ? s : put('need', value === '前端' ? '前端开发' : value, '寻找' + value);
        });
    } else {
      text = text.replace(/北京(?!市?[\u4e00-\u9fa5]{0,12}有限公司)|上海|深圳/g, (s) => put('city', s));
      if (seen.has('city')) text = text.replace(/工作地点|意向城市|地点|城市|地区|市区/g, ' ');
    }
    if (hiring) {
      text = text.replace(/(?:立即|马上|随时|即刻|现在就)(?:可以|能|可)?(?:入职|到岗)|(?:(?:两|二|2)周|(?:一|1)个月|14天)内(?:可以|能|可)?(?:到岗|入职)?/g,
        (s) => put('ready', readyDates[/个月/.test(s) ? 2 : /周|天/.test(s) ? 1 : 0]));
      text = text.replace(/(?:求职方向|应聘|适合做|意向岗位|目标岗位)(?:是|为)?\s*([^,。?！!的，]+?)(?=实习|全职|的|,|。|\?|$)/g,
        (_, s) => s.trim() ? put('role', s.trim(), '意向 · ' + s.trim()) : ' ');
      text = text.replace(/(?:AI\s*)?产品经理|软件开发工程师|测试工程师|硬件工程师|项目经理助理/gi,
        (s) => put('role', s, '意向 · ' + s));
      text = text.replace(/实习生?|全职|正式工作/g, (s) => put('type', s.startsWith('实习') ? '实习' : '全职'));
    }
    if (units) {
      text = text.replace(/产业需求|合作需求|项目需求|合作项目/g, () => put('kind', 'demand', '项目需求'))
        .replace(/实习(?:岗位|机会|生|岗)?/g, () => put('kind', 'intern', '实习岗位'))
        .replace(/正在招聘|在招聘|招聘岗位|岗位|职位|招聘|在招/g, () => seen.has('kind') ? ' ' : put('kind', 'job', '有招聘岗位'));
    }
    const replacing = /换成|改成|改为/.test(text);
    if (!units) text = text.replace(/工程师/g, ' ');
    const words = text
      .replace(/请问|请帮我|能不能|能否|麻烦|帮忙|帮我|我想要|我想|我需要|我在|给我|推荐一下|推荐|筛选一下|筛选|你好|来自/g, ' ')
      .replace(/找一找|找找|有没有|还有谁|有哪些人|有哪些|哪些|什么|哪位|哪个|有谁|谁|哪家|只看|再看|再加上|再加|加上|改成|换成|改为|只要|只找|同时|并且/g, ' ')
      .replace(/需要|熟悉|擅长|掌握|精通|懂得?|熟练使用|熟练|使用过?|用过|做过|参与过|负责过|从事过|会用|做|想找|寻找|找|招聘?|一起|合适|适合|开发(?=智能体|AI应用|小程序)/gi, ' ')
      .replace(/合作伙伴|小伙伴|伙伴|队友|人选|学生|同学|候选人|人才|人员|求职者|单位|企业|公司|工作经验|项目经验|相关经验|经验|能力|作品|项目(?!经理|助理|管理)|方向|相关|工作(?!流)|技能|机会/g, ' ')
      .replace(/符合|要求|条件|继续|可以|具备|能够|的人|个人|有人|正在|可否|一下|[一几\d][名位个]|会(?!计)|(?<!智|性|功|节)能|[是的吗呢呀有想在和也且还]/g, ' ')
      .split(/[\s,、。；;：:!？?“”「」]+/).filter(Boolean);
    if (replacing && words.length) drop('word');
    for (const word of words) put('word', word);
    if (error) return fail(error);
    if (terms.length > 10) return fail('筛选条件较多，请先删减几个条件。');
    if (!changed) return fail('请补充一个具体条件，例如学校、技能或岗位名称。');
    return { terms };
  }

  function person(terms, info, page) {
    const partners = page === 'partners';
    const evidence = [];
    for (const { key, value } of terms) {
      if (key === 'city' && !has(info.city, value)) return null;
      if (key === 'type' && info.type !== '都可以' && info.type !== value) return null;
      if (key === 'school' && !has(info.education, value)) return null;
      if (key === 'need') {
        if (!partners || info.need !== value) return null;
        evidence.push('正在寻找' + value + '伙伴');
      }
      if (key === 'ready') {
        const rank = readyDates.indexOf(info.ready);
        if (rank < 0 || rank > readyDates.indexOf(value)) return null;
        evidence.push(info.ready);
      }
      if (key === 'role') {
        const jobName = info.jobs.find((name) => has(name, value));
        if (!jobName) return null;
        evidence.push('意向岗位 · ' + jobName);
      }
      if (key === 'word') {
        const source = [
          ['技能', info.skills], ['作品', info.w], ['项目经历', info.task],
          ['方向', info.field], ['专业', info.education], ['姓名', info.n],
          ...(partners ? [['沟通时间', info.time]] : []),
        ].find(([, data]) => hasTerm(data, value));
        if (!source) return null;
        evidence.push(source[0] + ' · ' + source[1]);
      }
    }
    return [...new Set(evidence)];
  }

  function unit(terms, name, focus, job, demand) {
    const evidence = [];
    for (const { key, value } of terms) {
      if (key === 'city' && !has(job?.place, value)) return null;
      if (key === 'kind') {
        if (value === 'demand' ? !demand : !job) return null;
        if (value === 'intern' && !has(job.name, '实习')) return null;
      }
      if (key === 'word') {
        // A company focus never establishes a vacancy or a project requirement.
        const fields = job ? [job.name, job.place, name] : demand ? [demand.name, demand.brief, name] : [name, focus];
        const found = fields.find((data) => hasTerm(data, value));
        if (!found) return null;
        evidence.push(found);
      }
    }
    return [...new Set(evidence)];
  }
  return { parse, person, unit, isQuestion };
})();
if (typeof module !== 'undefined') module.exports = Goal;
