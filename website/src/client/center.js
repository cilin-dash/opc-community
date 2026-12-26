const menu = $('.menu-toggle');
function expand(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('aside').classList.toggle('expanded', open);
}
menu.onclick = () => expand(menu.getAttribute('aria-expanded') !== 'true');
for (const link of $$('#desk-links a')) link.addEventListener('click', () => expand(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    expand(false);
    menu.focus();
  }
});
const views = {
  student,
  seek: profileSettings,
  employer,
  requests,
  consent,
  messages: inbox,
  business: inbox,
  units: directory,
  partners: directory,
};
prepareIdentity();
if (team)
  window.addEventListener('team-change', () => {
    refresh();
    const openResume = $('.resume[data-grant]', panel);
    if (
      openResume &&
      (!active(Portal.rights(state.grants[openResume.dataset.grant])) ||
        Portal.rights(state.grants[openResume.dataset.grant]) !== openResume.dataset.permission)
    ) {
      closePanel();
      tell('简历权限已变更，请重新查看。');
    }
    rerender();
  });
if (!$('.bodypanel').dataset.empty) views[page]();
draw = rerender;
rerender = renderAll;
updateBadges();
onRoute();
window.addEventListener('hashchange', () => {
  if (team && panel.open) panel.close();
  onRoute();
});
if (team)
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a[href]') && !event.defaultPrevented) closePanel();
  });
window.addEventListener('storage', (event) => {
  if (team || (event.key !== null && event.key !== key)) return;
  if (panel.open) closePanel();
  refresh();
  rerender();
});
window.addEventListener('pagehide', () => panel.close());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    refresh();
    rerender();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    refresh();
    if ($('.resume', panel) && page !== 'seek') closePanel();
    rerender();
  }
});
