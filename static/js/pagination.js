// Каталог: клиентская пагинация
document.addEventListener('DOMContentLoaded', () => {
  const list = document.querySelector('[data-paginate="medications"]');
  if (!list) return;

  const items = Array.from(list.children);
  if (items.length === 0) return;

  const select = document.getElementById('page-size-select');
  const nav = document.getElementById('med-pagination');
  let pageSize = 3;
  let current = 1;

  function render() {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    if (current > totalPages) current = totalPages;
    items.forEach((item, idx) => {
      const page = Math.floor(idx / pageSize) + 1;
      item.style.display = page === current ? '' : 'none';
    });
    renderNav(totalPages);
  }

  function renderNav(totalPages) {
    if (!nav) return;
    nav.innerHTML = '';
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.textContent = '«';
    prev.disabled = current === 1;
    prev.addEventListener('click', () => {
      if (current > 1) {
        current -= 1;
        render();
      }
    });
    nav.appendChild(prev);

    for (let i = 1; i <= totalPages; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = String(i);
      if (i === current) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        current = i;
        render();
      });
      nav.appendChild(btn);
    }

    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = '»';
    next.disabled = current === totalPages;
    next.addEventListener('click', () => {
      if (current < totalPages) {
        current += 1;
        render();
      }
    });
    nav.appendChild(next);
  }

  if (select) {
    select.addEventListener('change', () => {
      const val = Number(select.value) || 3;
      pageSize = val;
      current = 1;
      render();
    });
  }

  render();
});

