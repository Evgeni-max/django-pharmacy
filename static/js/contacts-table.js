// Таблица контактов (AJAX + сортировка/фильтрация/пагинация)
document.addEventListener('DOMContentLoaded', () => {
  const tableRoot = document.querySelector('[data-contacts-table="root"]');
  if (!tableRoot) return;

  const tbody = tableRoot.querySelector('tbody');
  const pagination = document.getElementById('contacts-pagination');
  const details = document.getElementById('contact-details');
  const filterInput = document.getElementById('contacts-filter');
  const filterBtn = document.getElementById('contacts-filter-btn');
  const rewardBtn = document.getElementById('contacts-reward-btn');
  const rewardOutput = document.getElementById('contacts-reward-output');
  const addFormToggle = document.getElementById('contacts-add-toggle');
  const addForm = document.getElementById('contacts-add-form');
  const addBtn = document.getElementById('contacts-add-submit');

  let allData = [];
  let filtered = [];
  let sortField = null;
  let sortDir = 'asc';
  let currentPage = 1;
  const pageSize = 3;

  function renderTable() {
    tbody.innerHTML = '';
    const start = (currentPage - 1) * pageSize;
    const pageData = filtered.slice(start, start + pageSize);
    for (const row of pageData) {
      const tr = document.createElement('tr');
      tr.dataset.id = row.id;

      const tdCheck = document.createElement('td');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'contacts-select';
      checkbox.value = row.id;
      tdCheck.appendChild(checkbox);
      tr.appendChild(tdCheck);

      const lastName = document.createElement('td');
      lastName.textContent = row.last_name || '';
      tr.appendChild(lastName);

      const firstName = document.createElement('td');
      firstName.textContent = row.first_name || '';
      tr.appendChild(firstName);

      const fio = document.createElement('td');
      fio.textContent = row.full_name;
      tr.appendChild(fio);

      const pos = document.createElement('td');
      pos.textContent = row.position;
      tr.appendChild(pos);

      const desc = document.createElement('td');
      desc.textContent = row.description || '';
      tr.appendChild(desc);

      const phone = document.createElement('td');
      phone.textContent = row.phone;
      tr.appendChild(phone);

      const email = document.createElement('td');
      email.textContent = row.email;
      tr.appendChild(email);

      const photo = document.createElement('td');
      if (row.photo_url) {
        const img = document.createElement('img');
        img.src = row.photo_url;
        img.alt = row.full_name;
        img.className = 'contacts-photo';
        photo.appendChild(img);
      }
      tr.appendChild(photo);

      tr.addEventListener('click', (e) => {
        if (e.target.tagName === 'INPUT') return;
        renderDetails(row);
      });

      tbody.appendChild(tr);
    }
    renderPagination();
  }

  function renderPagination() {
    if (!pagination) return;
    pagination.innerHTML = '';
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    for (let i = 1; i <= totalPages; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = String(i);
      if (i === currentPage) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        currentPage = i;
        renderTable();
      });
      pagination.appendChild(btn);
    }
  }

  function renderDetails(row) {
    if (!details) return;
    details.innerHTML = `
      <h3>${row.full_name}</h3>
      <p><strong>Должность:</strong> ${row.position}</p>
      <p><strong>Описание:</strong> ${row.description || ''}</p>
      <p><strong>Телефон:</strong> ${row.phone}</p>
      <p><strong>Email:</strong> ${row.email}</p>
    `;
    if (row.photo_url) {
      const img = document.createElement('img');
      img.src = row.photo_url;
      img.alt = row.full_name;
      img.className = 'contacts-photo-large';
      details.appendChild(img);
    }
  }

  function applyFilter() {
    const q = (filterInput.value || '').toLowerCase().trim();
    if (!q) {
      filtered = allData.slice();
    } else {
      filtered = allData.filter((r) =>
        ((r.last_name || '') + ' ' + (r.first_name || '') + ' ' + r.full_name + ' ' + r.position + ' ' + r.description + ' ' + r.phone + ' ' + r.email)
          .toLowerCase()
          .includes(q)
      );
    }
    currentPage = 1;
    applySort();
    renderTable();
  }

  function applySort() {
    if (!sortField) return;
    filtered.sort((a, b) => {
      const va = (a[sortField] || '').toString().toLowerCase();
      const vb = (b[sortField] || '').toString().toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }

  tableRoot.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const field = th.getAttribute('data-sort');
      if (sortField === field) {
        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        sortField = field;
        sortDir = 'asc';
      }
      tableRoot
        .querySelectorAll('th[data-sort]')
        .forEach((el) => el.classList.remove('sort-asc', 'sort-desc'));
      th.classList.add(sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
      applySort();
      renderTable();
    });
  });

  filterBtn &&
    filterBtn.addEventListener('click', () => {
      applyFilter();
    });

  rewardBtn &&
    rewardBtn.addEventListener('click', () => {
      const checked = Array.from(
        tableRoot.querySelectorAll('input.contacts-select:checked')
      );
      if (checked.length === 0) {
        rewardOutput.textContent = 'Сотрудники не выбраны.';
        return;
      }
      const names = checked
        .map((c) => {
          const id = Number(c.value);
          const row = allData.find((r) => r.id === id);
          return row ? row.full_name : '';
        })
        .filter(Boolean);
      rewardOutput.textContent = `Поздравляем с премией следующих сотрудников: ${names.join(
        ', '
      )}. Благодарим за ваш труд!`;
    });

  // Валидация URL и телефона
  function validateUrl(url) {
    const re = /^(https?:\/\/).+\.(php|html)$/i;
    return re.test(url);
  }

  function validatePhone(phone) {
    const cleaned = phone.replace(/\s+/g, '');
    const re = /^(?:\+375|8)(?:\(?0?(?:17|25|29|33|44)\)?)(?:\d{7}|\d{3}[- ]?\d{2}[- ]?\d{2})$/;
    return re.test(cleaned);
  }

  function markValidity(input, valid) {
    input.classList.toggle('is-invalid', !valid);
  }

  if (addForm) {
    const urlInput = addForm.querySelector('input[name="photo_url"]');
    const phoneInput = addForm.querySelector('input[name="phone"]');
    const fioInput = addForm.querySelector('input[name="full_name"]');
    const positionInput = addForm.querySelector('input[name="position"]');
    const emailInput = addForm.querySelector('input[name="email"]');
    const descInput = addForm.querySelector('textarea[name="description"]');
    const resultEl = document.getElementById('contacts-validate-result');

    function updateButtonState() {
      const allFilled =
        fioInput.value &&
        positionInput.value &&
        phoneInput.value &&
        emailInput.value &&
        urlInput.value;
      const phoneValid = validatePhone(phoneInput.value);
      const urlValid = validateUrl(urlInput.value);
      addBtn.disabled = !(
        allFilled &&
        phoneValid &&
        urlValid &&
        emailInput.validity.valid
      );
    }

    addForm.addEventListener('input', () => {
      const phoneValid = validatePhone(phoneInput.value);
      const urlValid = validateUrl(urlInput.value);
      markValidity(phoneInput, phoneInput.value && !phoneValid ? false : true);
      markValidity(urlInput, urlInput.value && !urlValid ? false : true);
      if (phoneInput.value) {
        resultEl.textContent = phoneValid
          ? 'Телефон валидный.'
          : 'Телефон не валидный.';
      } else if (urlInput.value) {
        resultEl.textContent = urlValid
          ? 'URL валидный.'
          : 'URL не валидный.';
      } else {
        resultEl.textContent = '';
      }
      updateButtonState();
    });

    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const urlValid = validateUrl(urlInput.value);
      const phoneValid = validatePhone(phoneInput.value);
      markValidity(phoneInput, phoneValid);
      markValidity(urlInput, urlValid);
      if (!urlValid || !phoneValid) {
        resultEl.textContent = 'Проверьте корректность URL и телефона.';
        return;
      }
      const newRow = {
        id: Date.now(),
        full_name: fioInput.value,
        position: positionInput.value,
        description: descInput.value,
        phone: phoneInput.value,
        email: emailInput.value,
        photo_url: urlInput.value,
      };
      allData.push(newRow);
      applyFilter();
      resultEl.textContent = 'Сотрудник добавлен в таблицу (клиентская часть).';
      addForm.reset();
      updateButtonState();
    });

    updateButtonState();

    addFormToggle &&
      addFormToggle.addEventListener('click', () => {
        addForm.classList.toggle('is-open');
      });
  }

  // Загрузка данных с сервера
  const url = tableRoot.getAttribute('data-contacts-url');
  if (!url) return;

  Preloader.show();
  fetch(url, {
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
    },
  })
    .then((r) => r.json())
    .then((data) => {
      allData = data;
      filtered = allData.slice();
      renderTable();
    })
    .catch(() => {
      tbody.innerHTML =
        '<tr><td colspan="9">Не удалось загрузить данные контактов.</td></tr>';
    })
    .finally(() => {
      Preloader.hide();
    });
});

