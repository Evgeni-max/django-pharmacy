// Тема (светлая/тёмная)
(function () {
  const THEME_KEY = 'site_theme';

  function applyTheme(theme) {
    document.body.classList.toggle('dark-theme', theme === 'dark');
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.checked = theme === 'dark';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(saved);

    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('change', () => {
        const theme = toggle.checked ? 'dark' : 'light';
        localStorage.setItem(THEME_KEY, theme);
        applyTheme(theme);
      });
    }
  });
})();

