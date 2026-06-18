// Динамическая генерация input[type="tel"]
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('tel-generator-container');
  const addCheckbox = document.getElementById('tel-generator-toggle');
  if (!container || !addCheckbox) return;

  const STORAGE_KEY = 'tel_generator_items';

  function save(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function createItemEl(item, allItems) {
    const wrapper = document.createElement('div');
    wrapper.className = 'tel-item';
    wrapper.dataset.id = item.id;

    const input = document.createElement('input');
    input.type = 'tel';
    input.placeholder = item.placeholder || '';
    input.name = item.name || '';
    input.value = item.value || '';
    if (item.required) input.required = true;
    if (item.pattern) input.pattern = item.pattern;
    if (item.maxlength) input.maxLength = Number(item.maxlength);

    const attrs = document.createElement('div');
    attrs.className = 'tel-attrs';
    attrs.innerHTML = `
      <label>name: <input type="text" class="tel-name" value="${item.name ||
        ''}"></label>
      <label>placeholder: <input type="text" class="tel-placeholder" value="${item.placeholder ||
        ''}"></label>
      <label>value: <input type="text" class="tel-value" value="${item.value ||
        ''}"></label>
      <label>pattern: <input type="text" class="tel-pattern" value="${item.pattern ||
        ''}"></label>
      <label>required: <input type="checkbox" class="tel-required" ${item.required
        ? 'checked'
        : ''}></label>
      <label>maxlength: <input type="number" class="tel-maxlength" value="${item.maxlength ||
        ''}"></label>
    `;

    attrs.addEventListener('input', () => {
      item.name = attrs.querySelector('.tel-name').value;
      item.placeholder = attrs.querySelector('.tel-placeholder').value;
      item.value = attrs.querySelector('.tel-value').value;
      item.pattern = attrs.querySelector('.tel-pattern').value;
      item.required = attrs.querySelector('.tel-required').checked;
      item.maxlength = attrs.querySelector('.tel-maxlength').value;

      input.name = item.name;
      input.placeholder = item.placeholder;
      input.value = item.value;
      input.pattern = item.pattern || '';
      input.required = !!item.required;
      input.maxLength = item.maxlength ? Number(item.maxlength) : '';

      save(allItems);
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Удалить';
    removeBtn.addEventListener('click', () => {
      wrapper.remove();
      const idx = allItems.findIndex((it) => it.id === item.id);
      if (idx !== -1) {
        allItems.splice(idx, 1);
        save(allItems);
      }
    });

    wrapper.appendChild(input);
    wrapper.appendChild(attrs);
    wrapper.appendChild(removeBtn);
    return wrapper;
  }

  function renderAll() {
    const items = load();
    container.innerHTML = '';
    items.forEach((item) => {
      container.appendChild(createItemEl(item, items));
    });
  }

  addCheckbox.addEventListener('change', () => {
    if (!addCheckbox.checked) return;
    const items = load();
    const newItem = {
      id: Date.now(),
      name: '',
      placeholder: 'Введите телефон',
      value: '',
      pattern: '\\+375 \\(\\d{2}\\) \\d{3}-\\d{2}-\\d{2}',
      required: false,
      maxlength: 19,
    };
    items.push(newItem);
    save(items);
    container.appendChild(createItemEl(newItem, items));
    addCheckbox.checked = false;
  });

  renderAll();
});

