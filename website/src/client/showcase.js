(() => {
  'use strict';
  if (document.body.dataset.page !== 'portfolio') return;
  const links = [...document.querySelectorAll('.project-switch a')];
  const stories = [...document.querySelectorAll('[data-project]')];
  const viewer = document.querySelector('.magnify');
  const caption = document.getElementById('figure-caption');
  const close = () => viewer.close();
  viewer.querySelector('button').onclick = close;
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) close();
  });
  function select() {
    const index = Math.max(
      0,
      links.findIndex((link) => link.hash === location.hash)
    );
    if (viewer.open) close();
    stories.forEach((story, i) => {
      story.hidden = i !== index;
      links[i].classList.toggle('selected', i === index);
      if (i === index) links[i].setAttribute('aria-current', 'true');
      else links[i].removeAttribute('aria-current');
    });
    document.title = links[index].textContent + ' - 样例作品集 - 北京高校 OPC 社区';
  }
  for (const story of stories) {
    const image = story.querySelector('.big-shot img');
    const options = story.querySelectorAll('[data-figure]');
    for (const option of options) {
      option.onclick = () => {
        for (const tab of options) tab.setAttribute('aria-pressed', String(tab === option));
        image.src = 'assets/' + option.dataset.figure;
        image.alt = option.textContent;
      };
    }
    story.querySelector('.big-shot').onclick = () => {
      caption.textContent = image.alt;
      viewer.querySelector('figure').replaceChildren(image.cloneNode());
      viewer.showModal();
    };
  }
  window.addEventListener('hashchange', select);
  window.addEventListener('pageshow', select);
  select();
})();
