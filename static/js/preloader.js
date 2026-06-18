// Прелоадер
const Preloader = (function () {
  let counter = 0;
  let el = null;

  function ensureEl() {
    if (!el) {
      el = document.getElementById('preloader');
    }
  }

  function show() {
    ensureEl();
    counter += 1;
    if (el) {
      el.style.display = 'flex';
    }
  }

  function hide() {
    ensureEl();
    counter = Math.max(0, counter - 1);
    if (el && counter === 0) {
      el.style.display = 'none';
    }
  }

  return { show, hide };
})();

