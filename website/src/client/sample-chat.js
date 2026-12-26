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
