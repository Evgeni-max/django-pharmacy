// Дата рождения
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('birthdate-form');
  if (!form) return;
  const input = form.querySelector('input[type="date"]');
  const output = document.getElementById('birthdate-result');

  function getWeekdayRu(date) {
    const days = [
      'воскресенье',
      'понедельник',
      'вторник',
      'среда',
      'четверг',
      'пятница',
      'суббота',
    ];
    return days[date.getDay()];
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.value) return;
    const birth = new Date(input.value);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age -= 1;
    }
    const weekday = getWeekdayRu(birth);
    if (age >= 18) {
      output.textContent = `Вам ${age} лет. День недели рождения: ${weekday}. Доступ к сайту разрешён.`;
    } else {
      alert(
        `Вам ${age} лет. Для использования сайта необходимо разрешение родителей.`
      );
      output.textContent =
        'Несовершеннолетним требуется разрешение родителей для использования сайта.';
    }
  });
});

