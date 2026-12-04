(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Mobile menu
  const burger = $('#burger');
  const nav = $('#nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('a', nav).forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }));
  }

  // Try remote photos without blocking the layout. If the network is closed,
  // the local designed placeholders stay in place.
  $$('img[data-photo]').forEach(img => {
    const probe = new Image();
    probe.onload = () => {
      img.src = img.dataset.photo;
      img.classList.add('is-real-photo');
    };
    probe.src = img.dataset.photo;
  });

  // Header shadow
  const header = $('#header');
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Modals
  const openModal = (name) => {
    const modal = document.getElementById(`modal-${name}`);
    if (!modal) return;
    $$('.modal.is-open').forEach(m => m.classList.remove('is-open'));
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const firstInput = $('input, select, textarea, button:not(.modal__close)', modal);
    setTimeout(() => firstInput?.focus({ preventScroll: true }), 60);
  };
  const closeModals = () => {
    $$('.modal.is-open').forEach(m => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  };
  $$('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.open));
  });
  $$('[data-close]').forEach(btn => btn.addEventListener('click', closeModals));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModals();
  });

  // Prefill situation from cards
  $$('[data-situation]').forEach(card => {
    card.addEventListener('click', () => {
      const select = $('select[name="situation"]');
      if (select) select.value = card.dataset.situation;
    });
  });

  // FAQ accordion
  $$('.accordion__trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion__item');
      const open = trigger.getAttribute('aria-expanded') === 'true';
      $$('.accordion__item').forEach(other => {
        other.classList.remove('is-open');
        $('.accordion__trigger', other)?.setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Quiz
  const quiz = {
    step: 1,
    answers: {}
  };
  const quizSteps = $$('.quiz__step');
  const quizProgress = $('#quiz-progress');
  const quizLabel = $('#quiz-step-label');
  const setQuizStep = (step) => {
    quiz.step = step;
    quizSteps.forEach(s => {
      s.hidden = Number(s.dataset.step) !== step;
    });
    if (quizProgress) quizProgress.style.width = `${(step / 3) * 100}%`;
    if (quizLabel) quizLabel.textContent = `Шаг ${step} из 3`;
  };
  $$('.quiz__options button').forEach(btn => {
    btn.addEventListener('click', () => {
      const stepEl = btn.closest('.quiz__step');
      const step = Number(stepEl.dataset.step);
      quiz.answers[step] = btn.dataset.value;
      if (step < 3) setQuizStep(step + 1);
    });
  });

  const resetQuiz = () => {
    quiz.step = 1;
    quiz.answers = {};
    $$('.quiz__success').forEach(el => el.hidden = true);
    $('.quiz__head').hidden = false;
    quizSteps.forEach(s => s.hidden = Number(s.dataset.step) !== 1);
    if (quizProgress) quizProgress.style.width = '33.333%';
    if (quizLabel) quizLabel.textContent = 'Шаг 1 из 3';
    $('#quiz-form')?.reset();
  };

  // Re-open quiz resets it
  $$('[data-open="quiz"]').forEach(btn => btn.addEventListener('click', resetQuiz));

  const quizForm = $('#quiz-form');
  if (quizForm) {
    quizForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!quizForm.checkValidity()) {
        quizForm.reportValidity();
        return;
      }
      quizSteps.forEach(s => s.hidden = true);
      $('.quiz__head').hidden = true;
      $('.quiz__success').hidden = false;
    });
  }

  // Callback form
  const callbackForm = $('#callback-form');
  if (callbackForm) {
    callbackForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!callbackForm.checkValidity()) {
        callbackForm.reportValidity();
        return;
      }
      callbackForm.hidden = true;
      const success = $('.modal__success', callbackForm.closest('.modal'));
      if (success) success.hidden = false;
      const head = $('.modal__head', callbackForm.closest('.modal'));
      if (head) head.hidden = true;
    });
  }

  // Lead form
  const leadForm = $('#lead-form');
  if (leadForm) {
    leadForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!leadForm.checkValidity()) {
        leadForm.reportValidity();
        return;
      }
      leadForm.closest('.form-card')?.classList.add('is-success');
      leadForm.reset();
    });
  }

  // Calculator
  const debt = $('#calc-debt');
  const days = $('#calc-days');
  const calcBtn = $('#calc-btn');
  const calcResult = $('#calc-result');
  const calcSend = $('#calc-send');
  const money = (n) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' ₽';

  const calculate = () => {
    if (!debt || !days || !calcResult) return;
    const d = Math.max(0, Number(debt.value) || 0);
    const n = Math.max(0, Math.min(365, Number(days.value) || 0));
    const penalty = d * 0.01 * n;
    const fine = d * 0.5;
    const total = d + penalty + fine;
    calcResult.innerHTML = `
      <div>Неустойка 1% в день: <strong>${money(penalty)}</strong></div>
      <div>Штраф 50%: <strong>${money(fine)}</strong></div>
      <div style="margin-top:6px;padding-top:6px;border-top:1px solid #dce2e8">Итого предварительно: <strong>${money(total)}</strong></div>
      <small style="display:block;margin-top:7px;color:#7b8794">Расчёт предварительный. Сумма зависит от документов, периода и судебной практики.</small>
    `;
    calcResult.classList.add('is-visible');
    if (calcSend) calcSend.hidden = false;
  };
  calcBtn?.addEventListener('click', calculate);
  [debt, days].forEach(input => input?.addEventListener('input', () => {
    if (calcResult?.classList.contains('is-visible')) calculate();
  }));
  calcSend?.addEventListener('click', () => {
    const d = Number(debt?.value) || 0;
    const n = Number(days?.value) || 0;
    const penalty = d * 0.01 * n;
    const fine = d * 0.5;
    const total = d + penalty + fine;
    const comment = $('textarea[name="comment"]', $('#callback-form'));
    if (comment) comment.value = `Расчёт по ОСАГО: долг ${money(d)}, просрочка ${n} дн., итого предварительно ${money(total)}.`;
    openModal('callback');
  });

  // Phone mask (simple)
  $$('input[type="tel"]').forEach(input => {
    input.addEventListener('input', () => {
      let v = input.value.replace(/\D/g, '').slice(0, 11);
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7') && v.length) v = '7' + v;
      let out = '';
      if (v.length) out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 5) out += ') ' + v.slice(4, 7);
      if (v.length >= 8) out += '-' + v.slice(7, 9);
      if (v.length >= 10) out += '-' + v.slice(9, 11);
      input.value = out;
    });
  });
})();
