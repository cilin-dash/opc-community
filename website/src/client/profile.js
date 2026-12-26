function profileSettings() {
  const form = $('#settings');
  const fields = ['field', 'city', 'ready'];
  if (team && studentID) {
    $('.verified').lastChild.textContent = applicants[studentID].education + '（未核验）';
    $('#cv-name').textContent = labelOf(actor) + ' - 站内简历';
    $('.linkwork label').lastChild.textContent = applicants[studentID].w;
  }
  let baseline;
  let firmsSelected;
  function loadProfile() {
    const p = state.profile;
    baseline = JSON.stringify(p);
    firmsSelected = [...p.firms];
    form.elements.seek.value = p.seek;
    form.elements.discover.value = p.discover;
    for (const key of fields) form.elements[key].value = p[key];
    $('.linkwork input').checked = p.link;
    render();
  }
  function syncProfile() {
    if (baseline === JSON.stringify(state.profile)) return false;
    loadProfile();
    tell('另一窗口已更新求职设置，请核对后再保存。');
    return true;
  }
  function render() {
    const off = form.elements.seek.value === '0';
    for (const el of $$('.three, section:not(:first-child)', form)) el.hidden = off;
    for (const name of fields) form.elements[name].disabled = off;
    $('#selected-firms').textContent =
      form.elements.discover.value === '0'
        ? '仅你主动投递的企业可以收到申请。'
        : '已选择 ' +
          firmsSelected.length +
          ' 家企业　·　' +
          firms
            .filter(([id]) => firmsSelected.includes(id))
            .map(([, n]) => n)
            .join('、');
  }
  function choose() {
    const list = create('div', undefined, 'checklist');
    for (const [id, n] of firms) {
      const label = create('label');
      const box = create('input');
      box.type = 'checkbox';
      box.checked = firmsSelected.includes(id);
      box.value = id;
      label.append(box, n);
      list.append(label);
    }
    show(
      '选择企业',
      list,
      button(
        '确定',
        () => {
          firmsSelected = $$('input:checked', list).map((el) => el.value);
          form.elements.discover.value = firmsSelected.length ? '1' : '0';
          render();
          closePanel();
        },
        'btn red'
      )
    );
  }
  form.addEventListener('change', render);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate(form)) return;
    const seek = Number(form.elements.seek.value);
    const discover = Number(form.elements.discover.value);
    if (seek && discover && !firmsSelected.length) return choose();
    refresh();
    if (syncProfile()) return;
    if (team) {
      const profile = { seek, discover, firms: firmsSelected, link: $('.linkwork input').checked };
      for (const name of fields) profile[name] = form.elements[name].value.trim();
      return remote({ op: 'profile', profile, before: JSON.parse(baseline) }, '', () => {
        location.href = 'student.html';
      });
    }
    state.profile = { seek, discover, firms: firmsSelected, link: $('.linkwork input').checked };
    for (const name of fields) state.profile[name] = form.elements[name].value.trim();
    for (const t of state.threads) {
      if (!seek && t.kind === 'job' && t.to === 'p0' && Match.live(t)) {
        t.status = 'closed';
        t.updated = Date.now();
      }
      if (!seek && t.kind === 'application' && t.from === 'p0' && Match.live(t))
        Match.change(state, t.id, 'p0', 'withdrawn');
    }
    for (const role of openings) {
      if (seek && (discoverable(0, role.org) || applied(role))) continue;
      const grant = getGrant(0, role);
      if (grant && (active(grant.state) || grant.state === 'pending')) {
        grant.state = 'revoked';
        grant.changed = Date.now();
      }
      if (!seek) Match.cancelMeetings(state, 0, role.id);
    }
    if (save()) location.href = 'student.html';
  });
  action('firms', choose);
  action('preview', () => resume(studentID, roles[0], false, true));
  action('pick', () => {
    const input = create('input');
    input.type = 'file';
    input.accept = 'application/pdf,.pdf';
    const feedback = create('p', '', 'redtext');
    const open = button(
      '预览所选文件',
      () => {
        const file = input.files[0];
        if (!file || file.type !== 'application/pdf' || file.size > 10 * 1024 * 1024 || !file.size) {
          feedback.textContent = '请选择 10 MB 以内的 PDF 文件。';
          return;
        }
        const url = URL.createObjectURL(file);
        window.open(url, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        closePanel();
      },
      'btn red'
    );
    show(
      '本地简历预览',
      create('p', '文件仅在当前设备打开，不会上传、保存或提供给企业。'),
      input,
      feedback,
      open
    );
  });
  rerender = syncProfile;
  loadProfile();
}

// Generate a local, contact-free summary from the details visible to this role.
function samplePDF(i, role, personal) {
  const item = person(i);
  const canvas = create('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1240, 1754);
  function block(text, y, size = 34, color = '#26324a', weight = 400) {
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(text, 102, y, 1030);
  }
  if (i === 0) drawCreatorCV(ctx, item, personal);
  else {
    block('OPC   /   北京高校 OPC 社区', 145, 29, '#be1128', 600);
    block(item.n, 290, 64, '#192537', 600);
    block((personal ? item.field : role.name) + '   ·   ' + item.city, 372, 34);
    block(item.education, 1170, 30);
    block(item.skills, 1240, 30);
    ctx.fillRect(102, 430, 1030, 2);
    if (item.task) {
      block('代表作品', 540, 30, '#be1128', 600);
      block(item.w, 622, 42, '#192537', 600);
      block('本人贡献', 770, 30, '#be1128', 600);
      block(item.task, 856);
    }
    block('求职意向', 1004, 30, '#be1128', 600);
    block([item.type, item.field || role.name, item.city, item.ready].join('   /   '), 1090);
    block('内部体验资料   ·   虚构档案，不用于招聘或身份核验', 1610, 24, '#647084');
  }
  const jpeg = atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]);
  const ops = 'q 595 0 0 842 0 0 cm /Pic Do Q';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Pic 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
      jpeg.length +
      ' >>\nstream\n' +
      jpeg +
      '\nendstream',
    '<< /Length ' + ops.length + ' >>\nstream\n' + ops + '\nendstream',
  ];
  let out = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((obj, index) => {
    offsets.push(out.length);
    out += index + 1 + ' 0 obj\n' + obj + '\nendobj\n';
  });
  const start = out.length;
  out += 'xref\n0 6\n0000000000 65535 f \n';
  for (const n of offsets) out += String(n).padStart(10, '0') + ' 00000 n \n';
  out += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n';
  return new Blob([Uint8Array.from(out, (c) => c.charCodeAt(0))], { type: 'application/pdf' });
}
async function resume(i, role, download = false, personal = false) {
  if (team && !personal && !(await team.post({ op: 'cv', role: role.id, i, download }))) return;
  refresh();
  const status = permission(i, role);
  if ((!personal && download && status !== 'download') || (!personal && !active(status))) {
    closePanel();
    rerender();
    return tell('当前授权不可用，请检查申请状态。');
  }
  const delivery = !personal && Match.jobOpen(state, i, role.id);
  if (!team && delivery && !delivery.viewed) {
    delivery.viewed = Date.now();
    if (save()) rerender();
  }
  if (download) {
    const url = URL.createObjectURL(samplePDF(i, role, personal));
    const link = anchor('下载简历', url);
    link.download = i === 0 ? catalog.file : applicants[i].n + ' - ' + role.name + '.pdf';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return;
  }
  const row = person(i);
  const info = create('div', undefined, 'resume');
  if (team && !personal) {
    info.dataset.grant = grantKey(i, role);
    info.dataset.permission = status;
  }
  if (i === 0) renderCreatorCV(info, row, personal);
  else {
    info.append(create('h3', row.n), create('p', (personal ? row.field : role.name) + '　·　' + row.city));
    info.append(line('教育背景', row.education), line('擅长方向', row.skills));
    if (row.task) info.append(line('代表作品', row.w), line('本人贡献', row.task));
    info.append(line('求职意向', [row.type, row.field || role.name, row.ready].join('　·　')));
  }
  const actions = create('div', undefined, 'end');
  if (personal) actions.append(button('下载简历', () => resume(i, role, true, true), 'btn red'));
  if (!personal) {
    actions.append(button('邀请面试', () => invite(i, role), 'btn outline'));
    if (status === 'download') actions.append(button('下载简历', () => resume(i, role, true), 'btn red'));
  }
  show('简历预览', info, actions);
  if (!personal) {
    const guard = setTimeout(
      () => {
        if (panel.contains(info)) {
          closePanel();
          rerender();
          tell('简历授权已到期');
        }
      },
      Math.max(0, getGrant(i, role).until - Date.now())
    );
    panel.addEventListener('close', () => clearTimeout(guard), { once: true });
  }
}
