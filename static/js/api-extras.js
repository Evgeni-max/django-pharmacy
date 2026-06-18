// Дополнительные API: геолокация и синтез речи
document.addEventListener('DOMContentLoaded', () => {
  const geoBtn = document.getElementById('geo-btn');
  const geoOut = document.getElementById('geo-output');
  const speakBtn = document.getElementById('speak-btn');

  geoBtn &&
    geoBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        geoOut.textContent = 'Геолокация не поддерживается вашим браузером.';
        return;
      }
      Preloader.show();
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          geoOut.innerHTML = `Ваши координаты: широта ${latitude.toFixed(
            4
          )}, долгота ${longitude.toFixed(
            4
          )}. <br>Ссылка на карту: <a href="https://www.openstreetmap.org/#map=18/${latitude}/${longitude}" target="_blank">Открыть карту</a>`;
          Preloader.hide();
        },
        () => {
          geoOut.textContent =
            'Не удалось получить геолокацию. Разрешите доступ в настройках браузера.';
          Preloader.hide();
        }
      );
    });

  speakBtn &&
    speakBtn.addEventListener('click', () => {
      const text =
        'Добро пожаловать в аптеку Здоровье. Берегите своё здоровье и не занимайтесь самолечением.';
      if (!('speechSynthesis' in window)) {
        alert('Синтез речи не поддерживается вашим браузером.');
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ru-RU';
      window.speechSynthesis.speak(utter);
    });
});

