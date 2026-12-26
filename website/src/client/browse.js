// Search URL state survives refreshing or returning from a detail link.
(() => {
  const form = document.querySelector('[data-for="lookup"], [data-for="jobs"]');
  if (!form) return;
  const input = form.querySelector('input');
  const query = new URLSearchParams(location.search);
  const jobs = form.dataset.for === 'jobs';
  const list = document.querySelector('#lookup');
  const total = document.querySelector('#total');
  const empty = list.querySelector('.empty');
  const update = () => {
    const q = input.value.trim();
    if (jobs) {
      document.querySelector('.morejobs a').href =
        'positions.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      return;
    }
    let count = 0;
    for (const el of list.querySelectorAll('.filterable')) {
      el.hidden = !Portal.search(el.dataset.key, q);
      if (!el.hidden) count++;
    }
    if (total) total.textContent = count;
    empty.hidden = count > 0;
  };
  input.value = query.get('q') || (location.hash === '#company' ? '无问芯穹' : '');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const dest = input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : '';
    if (jobs) location.href = 'positions.html' + dest;
    else {
      update();
      if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname + dest);
    }
  });
  input.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
})();
