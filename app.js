(() => {
  'use strict';

  const WHATSAPP_NUMBER = '79364443343';

  // --- Instant First Paint Reveal ---
  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
  });

  // --- 360° Interior Turntable (Mouse Hover / Touch Swipe / Angle Click) ---
  const portalFrame = document.getElementById('portalFrame');
  const turntableFrames = document.querySelectorAll('.turntable-frame');
  const turntableAngleBtns = document.querySelectorAll('.turntable-angle');
  const turntableNeedle = document.getElementById('turntableNeedle');

  let targetTurntable = 0;
  let currentTurntable = 0;
  let activeAngleIdx = 0;
  let isDraggingTurntable = false;
  let dragStartX = 0;
  let dragStartVal = 0;

  function applyTurntableVisuals(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    const total = turntableFrames.length;
    const idx = Math.min(total - 1, Math.floor(clamped * total));

    if (idx !== activeAngleIdx) {
      activeAngleIdx = idx;
      for (let i = 0; i < total; i++) {
        turntableFrames[i].classList.toggle('is-active', i === idx);
      }
      for (let i = 0; i < turntableAngleBtns.length; i++) {
        turntableAngleBtns[i].classList.toggle('is-active', i === idx);
      }
    }

    // Subtle panoramic camera pan across the active frame
    const panX = (0.5 - clamped) * 5;
    for (let i = 0; i < total; i++) {
      if (i === idx) {
        turntableFrames[i].style.transform = `scale(1.06) translate3d(${panX.toFixed(2)}%, 0, 0)`;
      }
    }

    if (turntableNeedle) {
      turntableNeedle.style.transform = `translateX(${(clamped * 400).toFixed(1)}%)`;
    }
  }

  function animateTurntable() {
    currentTurntable += (targetTurntable - currentTurntable) * 0.12;
    if (Math.abs(targetTurntable - currentTurntable) > 0.0005) {
      applyTurntableVisuals(currentTurntable);
    }
    requestAnimationFrame(animateTurntable);
  }
  if (turntableFrames.length > 0) {
    applyTurntableVisuals(0);
    requestAnimationFrame(animateTurntable);
  }

  if (portalFrame) {
    portalFrame.addEventListener('mousemove', (e) => {
      if (isDraggingTurntable) return;
      if (e.target.closest('.turntable-angles')) return;
      const rect = portalFrame.getBoundingClientRect();
      targetTurntable = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    });

    portalFrame.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.turntable-angles')) return;
      isDraggingTurntable = true;
      dragStartX = e.clientX;
      dragStartVal = targetTurntable;
      portalFrame.setPointerCapture(e.pointerId);
    });

    portalFrame.addEventListener('pointermove', (e) => {
      if (!isDraggingTurntable) return;
      const rect = portalFrame.getBoundingClientRect();
      const delta = (e.clientX - dragStartX) / rect.width;
      targetTurntable = Math.max(0, Math.min(1, dragStartVal + delta * 1.4));
    });

    portalFrame.addEventListener('pointerup', () => {
      isDraggingTurntable = false;
    });

    portalFrame.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') targetTurntable = Math.min(1, targetTurntable + 0.2);
      if (e.key === 'ArrowLeft') targetTurntable = Math.max(0, targetTurntable - 0.2);
    });
  }

  turntableAngleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.angle);
      targetTurntable = (idx + 0.5) / turntableFrames.length;
    });
  });

  // --- Hero Studio Softbox Spotlight ---
  const heroSpotlight = document.getElementById('heroSpotlight');
  if (portalFrame && heroSpotlight && window.matchMedia('(pointer: fine)').matches) {
    portalFrame.addEventListener('mousemove', (e) => {
      const rect = portalFrame.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      heroSpotlight.style.setProperty('--mx', `${x}%`);
      heroSpotlight.style.setProperty('--my', `${y}%`);
    });
  }

  // --- Floating Service Image Preview (Desktop) ---
  const servicePreview = document.getElementById('servicePreview');
  const servicePreviewImg = document.getElementById('servicePreviewImg');
  const serviceRows = document.querySelectorAll('.service-row[data-img]');

  if (servicePreview && servicePreviewImg && window.matchMedia('(pointer: fine)').matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHoveringService = false;

    function animatePreview() {
      if (isHoveringService) {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
        servicePreview.style.left = `${currentX}px`;
        servicePreview.style.top = `${currentY}px`;
      }
      requestAnimationFrame(animatePreview);
    }
    requestAnimationFrame(animatePreview);

    serviceRows.forEach((row) => {
      row.addEventListener('mouseenter', (e) => {
        const imgSrc = row.getAttribute('data-img');
        if (imgSrc) {
          servicePreviewImg.src = imgSrc;
          targetX = e.clientX + 40;
          targetY = e.clientY - 20;
          currentX = targetX;
          currentY = targetY;
          isHoveringService = true;
          servicePreview.classList.add('is-visible');
        }
      });
      row.addEventListener('mousemove', (e) => {
        targetX = e.clientX + 40;
        targetY = e.clientY - 20;
      });
      row.addEventListener('mouseleave', () => {
        isHoveringService = false;
        servicePreview.classList.remove('is-visible');
      });
    });
  }

  // --- Car Catalog Data ---
  const CAR_DATA = {
    'Toyota': ['Camry', 'Land Cruiser 300', 'Land Cruiser 200', 'Land Cruiser Prado', 'RAV4', 'Corolla'],
    'Mercedes-Benz': ['E-Class', 'C-Class', 'S-Class', 'GLE', 'GLS', 'G-Class'],
    'BMW': ['5 Series', '3 Series', 'X5', 'X6', 'X7'],
    'Lexus': ['LX 570 / 600', 'RX', 'ES', 'GX'],
    'Kia': ['K5', 'Optima', 'Sportage', 'Sorento', 'Rio'],
    'Hyundai': ['Sonata', 'Solaris', 'Elantra', 'Tucson', 'Santa Fe'],
    'Volkswagen': ['Tiguan', 'Touareg', 'Passat', 'Polo'],
    'Lada': ['Vesta', 'Priora', 'Granta', 'Niva Travel / Legend'],
    'Другая марка': ['Универсальный подбор']
  };

  const BRAND_ICONS = {
    'Toyota': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="12" cy="12" rx="9.5" ry="6.5"/><ellipse cx="12" cy="12" rx="3.2" ry="6.4"/><ellipse cx="12" cy="9.6" rx="6.2" ry="2.3"/></svg>`,
    'Mercedes-Benz': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9.5"/><path d="M12 2.8v9.2M12 12l7.9 4.7M12 12L4.1 16.7" stroke-linecap="round"/></svg>`,
    'BMW': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 6.5A5.5 5.5 0 0 1 17.5 12H12V6.5z" fill="currentColor" stroke="none"/><path d="M12 17.5A5.5 5.5 0 0 1 6.5 12H12v5.5z" fill="currentColor" stroke="none"/></svg>`,
    'Lexus': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="12" cy="12" rx="9.5" ry="6.5"/><path d="M13.2 7.5L8.8 14.5h6.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    'Kia': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15V9l4 3-4 3m4-3l3-3v6m3.5 0V9l4.5 6V9"/></svg>`,
    'Hyundai': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="12" cy="12" rx="9.5" ry="6.2"/><path d="M8.8 8.2l-1.6 7.6M16.8 8.2l-1.6 7.6M8.2 12h7.6" stroke-linecap="round"/></svg>`,
    'Volkswagen': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 6.2L12 14.2l4.5-8"/><path d="M6.2 9.8l3.5 7.4L12 13l2.3 4.2 3.5-7.4"/></svg>`,
    'Lada': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="9.5" ry="5.8"/><path d="M7 14.2h9.5l1.3-1.8H8.2L12 8.2v4.2"/></svg>`,
    'Другая марка': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2v6.3M4.5 9.5l5.4 1.8M19.5 9.5l-5.4 1.8"/></svg>`
  };

  const YEARS = ['2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015', '2010–2014'];

  const SERVICES_CATALOG = [
    {
      id: 'android-qled',
      category: 'Мультимедиа',
      title: 'Штатная Android-магнитола QLED 2K',
      desc: '8 ядер · Беспроводной CarPlay · Штатные кнопки работают.',
      price: 'от 24 000 ₽',
      image: 'assets/images/android-headunit.jpg'
    },
    {
      id: 'camera-360',
      category: 'Безопасность',
      title: 'Система кругового обзора 360° HD',
      desc: '4 камеры Sony · 3D-проекция · Калибровка по разметке.',
      price: 'от 28 000 ₽',
      image: 'assets/images/camera-360.jpg'
    },
    {
      id: 'custom-steering',
      category: 'Интерьер',
      title: 'Кастомный руль Carbon & Alcantara',
      desc: 'Анатомия · Карбон и перфорированная кожа · Подогрев.',
      price: 'от 35 000 ₽',
      image: 'assets/images/custom-steering.jpg'
    },
    {
      id: 'ambient-light',
      category: 'Освещение',
      title: 'Контурная подсветка салона Ambient',
      desc: 'Торпедо, двери и зона ног · Управление со смартфона.',
      price: 'от 18 000 ₽',
      image: 'assets/images/ambient-retrofit.jpg'
    },
    {
      id: 'oem-package',
      category: 'Под ключ',
      title: 'Комплексное дооснащение салона OEM+',
      desc: 'Экран QLED 2K + камера 360° + кастомный руль за один визит.',
      price: 'от 65 000 ₽',
      image: 'assets/images/hero-interior.jpg'
    },
    {
      id: 'oem-electric',
      category: 'Автоэлектрика',
      title: 'Автоэлектрика, чип-тюнинг и монтаж Pin-to-Pin',
      desc: 'Активация опций · Скрытый регистратор · Без скруток.',
      price: 'от 5 000 ₽',
      image: 'assets/images/installation-process.jpg'
    }
  ];

  // --- Helpers ---
  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  // --- Header Scroll, Progress Hairline, Portal Zoom & Centered Scroll Theater ---
  const header = document.getElementById('header');
  const scrollProgress = document.getElementById('scrollProgress');
  const theaterSection = document.getElementById('services');
  const theaterTabs = document.querySelectorAll('.theater-tab');
  const theaterImgs = document.querySelectorAll('.theater-img');
  const theaterTitle = document.getElementById('theaterTitle');
  const theaterDesc = document.getElementById('theaterDesc');
  const theaterCounter = document.getElementById('theaterCounter');

  const THEATER_STAGES = [
    {
      title: 'Android-магнитолы и CarPlay',
      desc: 'QLED 2K экраны, беспроводной Apple CarPlay и штатный звук.'
    },
    {
      title: 'Камеры 360° и парковка',
      desc: '4 камеры Sony, 3D-проекция и калибровка по разметке.'
    },
    {
      title: 'Кастомные рули и анатомия',
      desc: 'Карбон, перфорированная кожа, подогрев и рабочие лепестки.'
    },
    {
      title: 'Подсветка и автоэлектрика',
      desc: 'Контурный свет Ambient, активация опций и чип-тюнинг.'
    }
  ];

  let activeTheaterIdx = 0;

  function setTheaterStage(idx) {
    const safeIdx = Math.max(0, Math.min(THEATER_STAGES.length - 1, idx));
    if (safeIdx === activeTheaterIdx && theaterTitle && theaterTitle.textContent === THEATER_STAGES[safeIdx].title) return;
    activeTheaterIdx = safeIdx;
    theaterTabs.forEach((t) => t.classList.toggle('is-active', Number(t.dataset.stage) === safeIdx));
    theaterImgs.forEach((img) => img.classList.toggle('is-active', Number(img.dataset.stageImg) === safeIdx));
    if (theaterTitle) theaterTitle.textContent = THEATER_STAGES[safeIdx].title;
    if (theaterDesc) theaterDesc.textContent = THEATER_STAGES[safeIdx].desc;
    if (theaterCounter) theaterCounter.textContent = `0${safeIdx + 1} / 0${THEATER_STAGES.length}`;
  }

  theaterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.stage);
      setTheaterStage(idx);
      if (theaterSection) {
        const scrollable = Math.max(theaterSection.offsetHeight - window.innerHeight, 1);
        const targetY = theaterSection.offsetTop + (idx / THEATER_STAGES.length) * scrollable + 20;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (header) {
          header.classList.toggle('is-scrolled', y > 40);
        }
        if (scrollProgress) {
          const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
          const ratio = Math.min(Math.max(y / maxScroll, 0), 1);
          scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (portalFrame) {
          const progress = Math.min(Math.max(y / 340, 0), 1);
          const scale = 1 + progress * 0.055;
          const radius = Math.max(0, 6 - progress * 6);
          portalFrame.style.transform = `scale(${scale.toFixed(4)})`;
          portalFrame.style.borderRadius = `${radius.toFixed(1)}px`;
        }
        if (theaterSection) {
          const rect = theaterSection.getBoundingClientRect();
          const totalTravel = Math.max(theaterSection.offsetHeight - window.innerHeight, 1);
          if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
            const p = Math.min(Math.max(-rect.top / totalTravel, 0), 0.999);
            const idx = Math.floor(p * THEATER_STAGES.length);
            setTheaterStage(idx);
          } else if (rect.top > 0) {
            setTheaterStage(0);
          } else if (rect.bottom < window.innerHeight) {
            setTheaterStage(THEATER_STAGES.length - 1);
          }
        }
        ticking = false;
      });
      ticking = true;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Reveal on Scroll ---
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // --- Custom Cursor & Magnetic Buttons (Desktop) ---
  const cursorDot = document.querySelector('.cursor-dot');
  if (cursorDot && window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', (e) => {
      cursorDot.classList.add('is-active');
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
    });

    document.querySelectorAll('a, button, .gallery-card').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorDot.classList.add('is-hovering'));
      el.addEventListener('mouseleave', () => cursorDot.classList.remove('is-hovering'));
    });

    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // --- Mobile Drawer ---
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function toggleDrawer(force) {
    const isOpen = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('is-open');
    mobileDrawer.classList.toggle('is-open', isOpen);
    burgerBtn.classList.toggle('is-open', isOpen);
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });
  }

  // --- 3-Step Configurator ---
  const state = {
    step: 1,
    brand: null,
    model: null,
    year: null
  };

  const brandGrid = document.getElementById('brandGrid');
  const modelGrid = document.getElementById('modelGrid');
  const yearGrid = document.getElementById('yearGrid');
  const stepPills = document.querySelectorAll('.step-pill');
  const stepPanels = {
    1: document.getElementById('panelStep1'),
    2: document.getElementById('panelStep2'),
    3: document.getElementById('panelStep3')
  };
  const stepLabels = {
    1: document.getElementById('step1Label'),
    2: document.getElementById('step2Label'),
    3: document.getElementById('step3Label')
  };
  const progressBar = document.getElementById('configProgressBar');
  const resetBtn = document.getElementById('resetConfigBtn');
  const selectedBrandText = document.getElementById('selectedBrandText');
  const selectedModelText = document.getElementById('selectedModelText');
  const configResults = document.getElementById('configResults');
  const resultsCarTitle = document.getElementById('resultsCarTitle');
  const resultsCount = document.getElementById('resultsCount');
  const resultsGrid = document.getElementById('resultsGrid');

  const summaryCarTitle = document.getElementById('summaryCarTitle');
  const summaryCarNote = document.getElementById('summaryCarNote');
  const summaryTime = document.getElementById('summaryTime');
  const summaryCompat = document.getElementById('summaryCompat');

  const BRAND_NOTES = {
    'Toyota': 'Сохраняем штатный усилитель JBL, кнопки руля и вывод климата на экран.',
    'Lexus': 'Штатная интеграция с джойстиком/тачпадом и поддержкой кругового обзора.',
    'Mercedes-Benz': 'Подключение к системам NTG / MBUX, адаптация рулей AMG и контурной подсветки.',
    'BMW': 'Интеграция с NBT / EVO / MGU, сохранение джойстика iDrive и лепестков.',
    'Kia': 'Полная совместимость с CANBUS, штатной камерой и подогревом руля.',
    'Hyundai': 'Установка без зазоров через переходную рамку, поддержка CarPlay и 360°.',
    'Volkswagen': 'Активация скрытых опций, сохранение парктроников и штатного меню авто.',
    'Lada': 'Подбор рамки под торпедо, установка Teyes / QLED 2K и камеры заднего вида.',
    'Другая марка': 'Индивидуальный подбор переходной рамки и проводки Pin-to-Pin по фото панели.'
  };

  function updateSummaryPanel() {
    if (!summaryCarTitle) return;
    if (!state.brand) {
      summaryCarTitle.textContent = 'Авто не выбрано';
      summaryCarNote.textContent = 'Выберите марку, модель и год — подскажем совместимость со штатным усилителем, кнопками руля и время работы в боксе.';
      summaryTime.textContent = '2 – 5 часов';
      summaryCompat.textContent = 'Подбираем по VIN / году';
      return;
    }
    const parts = [state.brand, state.model, state.year].filter(Boolean);
    summaryCarTitle.textContent = parts.join(' · ');
    summaryCarNote.textContent = BRAND_NOTES[state.brand] || BRAND_NOTES['Другая марка'];
    summaryTime.textContent = state.year ? '2 – 4 часа в студии' : 'Уточняется после года';
    summaryCompat.textContent = state.year ? '100% Pin-to-Pin' : 'Подбор комплектации';
  }

  function renderBrands() {
    brandGrid.innerHTML = '';
    Object.keys(CAR_DATA).forEach((brand) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn ${state.brand === brand ? 'is-selected' : ''}`;
      const iconSvg = BRAND_ICONS[brand] || BRAND_ICONS['Другая марка'];
      btn.innerHTML = `
        <span class="option-btn__brand">
          <span class="option-btn__icon" aria-hidden="true">${iconSvg}</span>
          <span>${brand}</span>
        </span>
        <span class="option-btn__arrow">→</span>
      `;
      btn.addEventListener('click', () => selectBrand(brand));
      brandGrid.appendChild(btn);
    });
  }

  function renderModels() {
    modelGrid.innerHTML = '';
    const models = CAR_DATA[state.brand] || [];
    models.forEach((model) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn ${state.model === model ? 'is-selected' : ''}`;
      btn.innerHTML = `<span>${model}</span><span class="option-btn__arrow">→</span>`;
      btn.addEventListener('click', () => selectModel(model));
      modelGrid.appendChild(btn);
    });
  }

  function renderYears() {
    yearGrid.innerHTML = '';
    YEARS.forEach((year) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn ${state.year === year ? 'is-selected' : ''}`;
      btn.innerHTML = `<span>${year}</span><span class="option-btn__arrow">→</span>`;
      btn.addEventListener('click', () => selectYear(year));
      yearGrid.appendChild(btn);
    });
  }

  function goToStep(stepNum) {
    state.step = stepNum;
    Object.values(stepPanels).forEach((p) => p.classList.remove('is-active'));
    stepPanels[stepNum].classList.add('is-active');

    stepPills.forEach((pill) => {
      const pStep = Number(pill.dataset.step);
      pill.classList.toggle('is-active', pStep === stepNum);
      pill.classList.toggle('is-done', pStep < stepNum);
      if (pStep === 1) pill.disabled = false;
      if (pStep === 2) pill.disabled = !state.brand;
      if (pStep === 3) pill.disabled = !state.model;
    });

    progressBar.style.width = `${(stepNum / 3) * 100}%`;
    resetBtn.hidden = !state.brand;
  }

  function selectBrand(brand) {
    state.brand = brand;
    state.model = null;
    state.year = null;
    stepLabels[1].textContent = brand;
    stepLabels[2].textContent = 'Модель';
    stepLabels[3].textContent = 'Год выпуска';
    selectedBrandText.textContent = `(${brand})`;
    configResults.hidden = true;
    updateSummaryPanel();
    renderBrands();
    renderModels();
    goToStep(2);
  }

  function selectModel(model) {
    state.model = model;
    state.year = null;
    stepLabels[2].textContent = model;
    stepLabels[3].textContent = 'Год выпуска';
    selectedModelText.textContent = `(${state.brand} ${model})`;
    configResults.hidden = true;
    updateSummaryPanel();
    renderModels();
    renderYears();
    goToStep(3);
  }

  function selectYear(year) {
    state.year = year;
    stepLabels[3].textContent = year;
    updateSummaryPanel();
    renderYears();
    renderResults();
  }

  function renderResults() {
    resultsCarTitle.textContent = `${state.brand} ${state.model}, ${state.year}`;
    resultsCount.textContent = `${SERVICES_CATALOG.length} совместимых решений`;
    resultsGrid.innerHTML = '';

    SERVICES_CATALOG.forEach((item, idx) => {
      const waText = `Здравствуйте! Хочу узнать подробнее про ${item.title} для ${state.brand} ${state.model}, ${state.year}`;
      const waHref = buildWhatsAppUrl(waText);

      const card = document.createElement('article');
      card.className = 'product-card';
      card.style.animationDelay = `${idx * 55}ms`;
      card.innerHTML = `
        <div class="product-card__media">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
        </div>
        <div class="product-card__body">
          <span class="product-card__cat">${item.category}</span>
          <h4 class="product-card__title">${item.title}</h4>
          <p class="product-card__desc">${item.desc}</p>
          <div class="product-card__footer">
            <span class="product-card__price">${item.price}</span>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="wa-btn">
              <span>Написать в WhatsApp</span>
            </a>
          </div>
        </div>
      `;
      resultsGrid.appendChild(card);
    });

    configResults.hidden = false;
    setTimeout(() => {
      configResults.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  }

  stepPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const targetStep = Number(pill.dataset.step);
      if (!pill.disabled) goToStep(targetStep);
    });
  });

  resetBtn.addEventListener('click', () => {
    state.brand = null;
    state.model = null;
    state.year = null;
    stepLabels[1].textContent = 'Марка';
    stepLabels[2].textContent = 'Модель';
    stepLabels[3].textContent = 'Год выпуска';
    configResults.hidden = true;
    updateSummaryPanel();
    renderBrands();
    goToStep(1);
  });

  renderBrands();
  goToStep(1);

  // --- Gallery Filters & Lightbox ---
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      galleryCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxWa = document.getElementById('lightboxWa');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(card) {
    const img = card.querySelector('img');
    const title = card.dataset.title || '';
    const desc = card.dataset.desc || '';
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;
    lightboxWa.href = buildWhatsAppUrl(`Здравствуйте! Интересует услуга: ${title}. Подскажите стоимость и сроки.`);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  galleryCards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  // --- FAQ Accordion ---
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
    }
  });

  // --- Lazy-Load Interactive Map Only When #contacts Approaches Viewport ---
  const mapEl = document.getElementById('studioMap');
  const yandexFrame = document.getElementById('yandexMapFrame');
  let mapInitialized = false;

  function initStudioMap() {
    if (mapInitialized || !mapEl) return;
    mapInitialized = true;

    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(cssLink);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      if (typeof window.L === 'undefined') return;
      const coords = [42.966741, 47.398061];
      const map = window.L.map(mapEl, {
        center: coords,
        zoom: 16,
        scrollWheelZoom: false,
        attributionControl: false
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
      }).addTo(map);

      const pinIcon = window.L.divIcon({
        className: 'mstf-pin',
        html: '<div class="mstf-pin__core"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });

      const marker = window.L.marker(coords, { icon: pinIcon }).addTo(map);
      marker.bindTooltip('<strong>MSTF Tuning</strong><br>просп. Али-Гаджи Акушинского, 427', {
        permanent: true,
        direction: 'top',
        offset: [0, -12],
        className: 'mstf-map-tooltip'
      });
    };
    document.body.appendChild(script);

    if (yandexFrame && yandexFrame.dataset.src) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 3000) : null;
      fetch('https://yandex.ru/map-widget/v1/', {
        mode: 'no-cors',
        signal: controller ? controller.signal : undefined
      })
        .then(() => {
          if (timer) clearTimeout(timer);
          yandexFrame.src = yandexFrame.dataset.src;
          yandexFrame.addEventListener('load', () => {
            yandexFrame.classList.add('is-ready');
          }, { once: true });
        })
        .catch(() => {
          if (timer) clearTimeout(timer);
        });
    }
  }

  if (mapEl && 'IntersectionObserver' in window) {
    const mapObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        mapObserver.disconnect();
        initStudioMap();
      }
    }, { rootMargin: '600px 0px' });
    mapObserver.observe(mapEl);
  } else if (mapEl) {
    initStudioMap();
  }
})();
