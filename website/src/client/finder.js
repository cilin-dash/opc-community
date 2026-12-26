// The question and its refinements live on this page only. Do not write them to the URL or storage.
function setupFinder(host, drawResults) {
  const form = $('.search', host);
  const input = $('input', form);
  const submit = $('button', form);
  const hiring = page === 'employer';
  const settings = {
    employer: {
      hint: '输入姓名、技能或描述你想找的人',
      brief: '姓名、技能或问题',
      examples: ['北京有哪些会 Python 的实习生？', '谁做过智能体项目？', '谁做过推理优化，能随时到岗？'],
      next: '继续追问，例如「只看两周内能到岗的」',
    },
    partners: {
      hint: '输入姓名、学校或描述你想找的伙伴',
      brief: '学校、技能或问题',
      examples: ['谁会做前端开发？', '谁在找产品设计伙伴？', '谁熟悉 Python？'],
      next: '继续追问，例如「只看北邮的同学」',
    },
    units: {
      hint: '输入单位、岗位或描述你的求职需求',
      brief: '单位、岗位或问题',
      examples: ['上海有哪些大模型实习岗位？', '哪些单位有软件开发岗位？',
        state.demands.length ? '哪些单位有项目需求？' : '谁在招测试工程师？'],
      next: '继续追问，例如「换成北京」',
    },
  }[page];
  const options = create('div', undefined, 'finder-controls');
  const prompts = create('div', undefined, 'finder-prompts');
  const header = create('div', undefined, 'finder-answer');
  const label = create('strong');
  const actions = create('div', undefined, 'finder-actions');
  const chips = create('div', undefined, 'finder-terms');
  const feedback = create('p', undefined, 'finder-error');
  const summary = create('p', '', 'finder-summary');
  feedback.setAttribute('role', 'alert');
  summary.setAttribute('role', 'status');
  input.setAttribute('aria-label', settings.hint);
  input.autocomplete = 'off';
  input.maxLength = 100;
  header.append(label, actions);
  const examples = settings.examples.map((example) =>
    button(example, () => ask(example), 'finder-example')
  );
  prompts.append(create('span', '试着问'), ...examples);
  // Keep the original select elements and keyword input so browser and manual filters still work.
  form.remove();
  if (hiring) {
    for (const el of $$('.row > .select', host)) {
      const group = create('label');
      group.append(el.previousElementSibling, el);
      options.append(group);
    }
  } else {
    options.append($('#conditions', host));
  }
  host.classList.add('finder');
  host.replaceChildren(header, form, feedback, prompts, chips, summary, options);
  const stack = [];
  const current = () => stack[stack.length - 1];
  const terms = () => current()?.terms || [];
  const narrow = matchMedia('(max-width: 570px)');
  function setHint() {
    const next = stack.length > 1 ? '继续补充条件，或点击下方条件将其移除' : settings.next;
    input.placeholder = current()
      ? (narrow.matches ? '继续补充条件' : next)
      : (narrow.matches ? settings.brief : settings.hint);
  }
  narrow.addEventListener('change', setHint);

  function paint() {
    const active = !!current();
    header.hidden = chips.hidden = summary.hidden = !active;
    options.hidden = prompts.hidden = active;
    setHint();
    submit.textContent = active ? '追问' : '查询';
    feedback.textContent = '';
    actions.replaceChildren();
    chips.replaceChildren();
    if (!active) return;
    label.textContent = current().title;
    if (stack.length > 1) actions.append(button('上一步', () => {
      stack.pop();
      update();
    }));
    actions.append(button('重新提问', () => {
      clear();
      update();
    }));
    for (const term of terms()) {
      const chip = button(term.label, () => {
        const left = terms().filter((t) => t !== term);
        stack.push({ title: '已移除「' + term.label + '」', terms: left });
        update();
      }, 'finder-term');
      chip.setAttribute('aria-label', '移除条件 ' + term.label);
      chip.append(create('span', '×'));
      chips.append(chip);
    }
    if (!terms().length) chips.append(create('span', '不限条件'));
  }

  function clear() {
    stack.length = 0;
    input.value = '';
    paint();
  }
  function update() {
    input.value = '';
    paint();
    drawResults();
    if (narrow.matches) input.blur();
    else input.focus({ preventScroll: true });
  }
  function ask(text) {
    const result = Goal.parse(text, page, terms());
    if (result.error) {
      feedback.textContent = result.error;
      input.focus();
      return;
    }
    stack.push({ title: text, terms: result.terms });
    if (stack.length > 20) stack.shift();
    update();
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text && (current() || Goal.isQuestion(text))) ask(text);
    else if (!current()) drawResults();
    else input.focus();
  });
  input.addEventListener('input', () => {
    feedback.textContent = '';
    if (!current()) {
      const question = Goal.isQuestion(input.value.trim());
      submit.textContent = question ? '提问' : '查询';
      drawResults();
    }
  });
  function answer(names, jobs = 0, noMatch = '') {
    if (!current()) return;
    if (!names.length) {
      summary.textContent = noMatch || '没有匹配结果，试试移除一项条件。';
    } else if (page === 'units') {
      const org = names.length === 1 ? names[0] : names[0] + '等 ' + names.length + ' 家单位';
      summary.textContent = org + (jobs ? '有 ' + jobs + ' 个符合条件的岗位。' : '符合这些条件。');
    } else {
      const label = hiring ? ' 位候选人' : ' 位伙伴';
      const count = names.length > 3 ? '等 ' + names.length + label : '';
      summary.textContent = names.slice(0, 3).join('、') + count + '符合这些条件。';
    }
  }
  paint();
  const keyword = () => current() || Goal.isQuestion(input.value.trim()) ? '' : input.value.trim();
  return { active: () => !!current(), terms, clear, answer, keyword };
}

function explainGoal(parent, evidence) {
  $('.finder-reason', parent)?.remove();
  if (!evidence?.length) return;
  const reason = create('div', undefined, 'finder-reason');
  reason.append(create('span', '匹配依据'), create('span', evidence.join('　/　')));
  parent.append(reason);
}
