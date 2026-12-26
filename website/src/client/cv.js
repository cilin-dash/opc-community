// Both previews use the same data. No private contact field is included in the static site.
function cvContent(row, personal) {
  const author = catalog.creator;
  const p = team && companyView ? state.people.p0 : state.profile;
  const include = personal || p?.link === true;
  return {
    name: row.n,
    school: [author.school, author.major, author.year].join('　'),
    focus: author.focus,
    intent: p?.seek ? [row.type, row.field, row.city, row.ready].join('　') : '暂不求职',
    works: include ? author.works : [],
    skills: 'AI 应用原型、结构化输出与评测、Kotlin、WebView2、Node.js',
  };
}
function renderCreatorCV(container, row, personal) {
  const info = cvContent(row, personal);
  container.classList.add('creator-resume');
  container.append(create('h3', info.name), create('p', info.school), line('求职意向', info.intent));
  for (const [i, item] of info.works.entries()) {
    const entry = line(item.name + '　' + item.title, item.cv);
    if (!i) entry.firstChild.append(create('p', item.note, 'award'));
    container.append(entry);
  }
  container.append(line('技术与方法', info.skills));
}
function drawCreatorCV(ctx, row, personal) {
  const info = cvContent(row, personal);
  const red = '#b9132b',
    ink = '#131f33',
    sub = '#405068';
  const text = (content, y, size, color = ink, weight = 400, x = 88, width = 1064) => {
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(content, x, y, width);
  };
  function rule(y) {
    ctx.fillStyle = '#dce2eb';
    ctx.fillRect(88, y, 1064, 2);
  }
  function body(paragraph, y, size = 26) {
    let line = '';
    ctx.font = '400 ' + size + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    for (const c of paragraph) {
      if (ctx.measureText(line + c).width > 1050 && !'。，“”、）'.includes(c)) {
        text(line, y, size, sub);
        line = '';
        y += 41;
      }
      line += c;
    }
    if (line) text(line, y, size, sub);
    return y;
  }
  ctx.fillStyle = red;
  ctx.fillRect(88, 75, 72, 8);
  text(info.name, 169, 64, ink, 650);
  text(info.focus, 161, 32, red, 550, 804, 348);
  text(info.school, 239, 30);
  rule(280);
  text('求职意向', 347, 30, red, 600);
  let y = body(info.intent, 405, 27) + 84;
  if (info.works.length) {
    text('项目经历', y, 32, red, 600);
    for (const [i, item] of info.works.entries()) {
      text(item.name + '   ' + item.title, (y += 72), 30, ink, 600, 88, 793);
      text(item.role, y, 24, sub, 500, 923, 228);
      y = body(item.cv, y + 49);
      if (i === 0) text(item.note, (y += 42), 25, red, 550);
      y += 20;
    }
  }
  rule(y + 21);
  text('技术与方法', y + 83, 31, red, 600);
  body(info.skills, y + 137);
}
