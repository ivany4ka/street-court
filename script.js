// Два одинаковых блока, каждый не короче ширины экрана.
function initMarquee() {
  const marquee = document.querySelector('[data-marquee]');
  const blocks = marquee.querySelectorAll('.marquee-track span');
  const phrase = 'PLAY. COMPETE. DOMINATE. /\u00A0';

  function fillLine() {
    blocks[0].textContent = phrase;
    while (blocks[0].getBoundingClientRect().width < marquee.clientWidth) {
      blocks[0].textContent += phrase;
    }
    blocks[1].textContent = blocks[0].textContent;
  }

  fillLine();
  window.addEventListener('resize', fillLine);
}

// Каждый компонент подключается своей функцией. Библиотеки не нужны.
function initMenu(selector) {
  const button = document.querySelector(selector);
  const menu = document.getElementById(button.getAttribute('aria-controls'));

  function setOpen(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', open);
    button.classList.toggle('active', open);
  }

  button.addEventListener('click', function () {
    setOpen(menu.hidden);
  });
  menu.querySelectorAll('a, button').forEach(function (link) {
    link.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', function (event) {
    if (!menu.contains(event.target) && !button.contains(event.target)) {
      setOpen(false);
    }
  });
}

function initTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-tab]'));
  const panels = document.querySelectorAll('[data-panel]');

  function selectTab(index) {
    tabs.forEach(function (tab, i) {
      const active = i === index;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { selectTab(index); });
    tab.addEventListener('keydown', function (event) {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
    });
  });
}

function initAccordion() {
  const questions = document.querySelectorAll('[data-question]');
  questions.forEach(function (question) {
    question.addEventListener('click', function () {
      const open = question.getAttribute('aria-expanded') !== 'true';
      questions.forEach(function (item) {
        const active = item === question && open;
        item.setAttribute('aria-expanded', active);
        item.classList.toggle('active', active);
        document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
      });
    });
  });
}

function initSlider() {
  const slider = document.querySelector('[data-slider]');
  const track = slider.querySelector('[data-track]');
  const steps = Array.from(track.children);
  const counter = document.querySelector('[data-counter]');
  let current = 0;

  // Копии крайних шагов видны по краям карусели.
  const firstCopy = steps[0].cloneNode(true);
  const lastCopy = steps[steps.length - 1].cloneNode(true);
  firstCopy.setAttribute('aria-hidden', 'true');
  lastCopy.setAttribute('aria-hidden', 'true');
  track.append(firstCopy);
  track.prepend(lastCopy);

  function showSlide() {
    const width = steps[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap);
    const offset = (slider.clientWidth - width) / 2 - (current + 1) * (width + gap);
    track.style.transform = `translateX(${offset}px)`;
    steps.forEach(function (step, index) {
      step.classList.toggle('active', index === current);
      step.setAttribute('aria-hidden', index !== current);
    });
    counter.textContent = `0${current + 1} / 0${steps.length}`;
  }

  function changeSlide(direction) {
    current = (current + direction + steps.length) % steps.length;
    showSlide();
  }
  slider.querySelector('[data-previous]').addEventListener('click', function () { changeSlide(-1); });
  slider.querySelector('[data-next]').addEventListener('click', function () { changeSlide(1); });
  slider.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      changeSlide(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  window.addEventListener('resize', showSlide);
  showSlide();
}

function initModal() {
  const modal = document.querySelector('[data-modal]');
  let opener = null;

  document.querySelectorAll('[data-open-form]').forEach(function (button) {
    button.addEventListener('click', function () {
    if (button.closest('.signup')) {
      opener = document.querySelector('[data-signup-toggle]');
    } else {
      opener = button;
    }
      modal.showModal();
      document.body.classList.add('modal-open');
    });
  });
  modal.querySelector('[data-close-modal]').addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (event) {
    const bounds = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) {
      modal.close();
    }
  });
  // Escape закрывает dialog сам. Событие close работает при любом способе закрытия.
  modal.addEventListener('close', function () {
    document.body.classList.remove('modal-open');
    if (opener) opener.focus({ preventScroll: true });
  });
}

function initForm() {
  const form = document.querySelector('[data-form]');
  const fields = form.querySelectorAll('[data-field]');
  const result = form.querySelector('[data-result]');

  function showError(field, message) {
    const error = document.getElementById('error-' + field.name);
    error.textContent = message;
    error.hidden = !message;
    field.setAttribute('aria-invalid', Boolean(message));
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    let firstInvalid = null;

    fields.forEach(function (field) {
      let message = '';
      if (field.type === 'checkbox') {
        if (!field.checked) message = 'Подтвердите согласие на обработку данных.';
      } else {
        field.value = field.value.trim();
        if (!field.value) message = 'Заполните это поле.';
        else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          message = 'Введите email, например team@example.com.';
        } else if (field.type === 'tel' && (!/^[+\d()\s-]+$/.test(field.value) ||
                   field.value.replace(/\D/g, '').length < 7)) {
          message = 'Введите телефон: минимум 7 цифр.';
        }
      }
      showError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });

    result.hidden = false;
    result.classList.toggle('is-error', Boolean(firstInvalid));
    if (firstInvalid) {
      result.textContent = 'Проверьте выделенные поля. Форма пока не прошла проверку.';
      firstInvalid.focus();
    } else {
      result.textContent = 'Проверка пройдена! Данные заполнены верно. Это учебная форма: заявка не отправлена.';
    }
  });

  fields.forEach(function (field) {
    field.addEventListener('input', function () {
      showError(field, '');
      result.hidden = true;
    });
  });
}

function initCookies() {
  const notice = document.querySelector('[data-cookies]');
  notice.querySelector('[data-close-cookies]').addEventListener('click', function () {
    notice.hidden = true;
    document.querySelector('[data-menu-toggle]').focus({ preventScroll: true });
  });
}

initMenu('[data-menu-toggle]');
initMenu('[data-signup-toggle]');
initTabs();
initAccordion();
initSlider();
initModal();
initForm();
initCookies();

initMarquee();
