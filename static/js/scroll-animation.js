// Анимация при скролле (Бутылки)
document.addEventListener('DOMContentLoaded', () => {
  const bottles = document.querySelectorAll('.scroll-bottle');
  if (!bottles.length) return;

  const container = document.querySelector('.bottles-container');

  function onScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxOffset = container ? Math.max(0, container.clientHeight - 180) : 240;
    bottles.forEach((bottle, idx) => {
      const speed = 0.2 + idx * 0.1;
      const rawOffset = scrollY * speed;
      const offset = Math.min(maxOffset, Math.max(-20, rawOffset));
      const tilt = Math.sin(scrollY / 100 + idx) * 5;
      bottle.style.transform = `translateY(${offset}px) rotate(${tilt}deg)`;
    });
  }

  window.addEventListener('scroll', onScroll);
  onScroll();
});

