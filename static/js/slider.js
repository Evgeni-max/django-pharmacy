// Слайдер
class Slider {
  constructor(root, options = {}) {
    this.root = root;
    this.track = root.querySelector('.js-slider-track');
    this.slides = Array.from(root.querySelectorAll('.js-slide'));
    this.btnPrev = root.querySelector('.js-slider-prev');
    this.btnNext = root.querySelector('.js-slider-next');
    this.pagination = root.querySelector('.js-slider-pagination');
    this.counterEl = root.querySelector('.js-slider-counter');
    this.captionEl = root.querySelector('.js-slider-caption');
    this.options = Object.assign(
      {
        loop: true,
        navs: true,
        pags: true,
        auto: true,
        stopMouseHover: true,
        delay: 5,
      },
      options
    );
    this.current = 0;
    this.timer = null;

    this.init();
  }

  init() {
    if (!this.track || this.slides.length === 0) return;

    this.updateVisibility();
    this.updateCaption();
    this.updateCounter();
    this.initNavs();
    this.initPagination();
    this.initAuto();
    this.initHover();
  }

  initNavs() {
    if (!this.options.navs) {
      if (this.btnPrev) this.btnPrev.style.display = 'none';
      if (this.btnNext) this.btnNext.style.display = 'none';
      return;
    }
    if (this.btnPrev) {
      this.btnPrev.style.display = '';
      this.btnPrev.addEventListener('click', () => {
        this.prev();
      });
    }
    if (this.btnNext) {
      this.btnNext.style.display = '';
      this.btnNext.addEventListener('click', () => {
        this.next();
      });
    }
  }

  initPagination() {
    if (!this.pagination) return;
    this.pagination.innerHTML = '';
    if (!this.options.pags) {
      this.pagination.style.display = 'none';
      return;
    }
    this.pagination.style.display = '';
    this.slides.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slider-dot';
      btn.textContent = idx + 1;
      btn.addEventListener('click', () => this.goTo(idx));
      this.pagination.appendChild(btn);
    });
    this.updatePagination();
  }

  initAuto() {
    this.stopTimer();
    if (!this.options.auto) return;
    this.startTimer();
  }

  initHover() {
    // Удаляем старые обработчики, если есть
    if (this._hoverEnter) {
      this.root.removeEventListener('mouseenter', this._hoverEnter);
      this.root.removeEventListener('mouseleave', this._hoverLeave);
    }
    
    if (!this.options.auto || !this.options.stopMouseHover) return;
    
    this._hoverEnter = () => this.stopTimer();
    this._hoverLeave = () => this.startTimer();
    this.root.addEventListener('mouseenter', this._hoverEnter);
    this.root.addEventListener('mouseleave', this._hoverLeave);
  }

  startTimer() {
    this.stopTimer();
    if (!this.options.auto) return;
    const delayMs = (Number(this.options.delay) || 5) * 1000;
    this.timer = setInterval(() => this.next(), delayMs);
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  prev() {
    if (this.current === 0) {
      if (this.options.loop) {
        this.current = this.slides.length - 1;
      } else {
        return;
      }
    } else {
      this.current -= 1;
    }
    this.afterChange();
  }

  next() {
    if (this.current === this.slides.length - 1) {
      if (this.options.loop) {
        this.current = 0;
      } else {
        return;
      }
    } else {
      this.current += 1;
    }
    this.afterChange();
  }

  goTo(index) {
    if (index < 0 || index >= this.slides.length) return;
    this.current = index;
    this.afterChange();
  }

  afterChange() {
    this.updateVisibility();
    this.updatePagination();
    this.updateCaption();
    this.updateCounter();
  }

  updateVisibility() {
    this.slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === this.current);
    });
  }

  updatePagination() {
    if (!this.pagination) return;
    const dots = Array.from(this.pagination.querySelectorAll('.slider-dot'));
    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === this.current);
    });
  }

  updateCaption() {
    if (!this.captionEl) return;
    const active = this.slides[this.current];
    const caption = active ? active.getAttribute('data-caption') || '' : '';
    this.captionEl.textContent = caption;
  }

  updateCounter() {
    if (!this.counterEl) return;
    const total = this.slides.length;
    this.counterEl.textContent = `${this.current + 1}/${total}`;
  }
}

// Инициализация слайдера на главной
document.addEventListener('DOMContentLoaded', () => {
  const sliderRoot = document.querySelector('[data-slider="main"]');
  if (sliderRoot) {
    const settingsKey = 'slider_settings';
    const defaults = {
      loop: true,
      navs: true,
      pags: true,
      auto: true,
      stopMouseHover: true,
      delay: 5,
    };
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(settingsKey) || '{}');
    } catch (e) {
      saved = {};
    }
    const options = Object.assign({}, defaults, saved);
    const slider = new Slider(sliderRoot, options);
    sliderRoot.__sliderInstance = slider;

    // Форма настроек
    const form = document.getElementById('slider-settings-form');
    if (form) {
      form.loop.checked = !!options.loop;
      form.navs.checked = !!options.navs;
      form.pags.checked = !!options.pags;
      form.auto.checked = !!options.auto;
      form.stopMouseHover.checked = !!options.stopMouseHover;
      form.delay.value = options.delay;

      form.addEventListener('change', () => {
        const newOpts = {
          loop: form.loop.checked,
          navs: form.navs.checked,
          pags: form.pags.checked,
          auto: form.auto.checked,
          stopMouseHover: form.stopMouseHover.checked,
          delay: Number(form.delay.value) || 5,
        };
        localStorage.setItem(settingsKey, JSON.stringify(newOpts));
        // Обновляем опции существующего слайдера
        if (sliderRoot.__sliderInstance) {
          sliderRoot.__sliderInstance.options = newOpts;
          sliderRoot.__sliderInstance.initNavs();
          sliderRoot.__sliderInstance.initPagination();
          sliderRoot.__sliderInstance.initAuto();
          sliderRoot.__sliderInstance.initHover();
        }
      });
    }
  }
});

