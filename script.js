(() => {
  'use strict';

  // --- Site Preloader Controller ---
  const sitePreloader = document.querySelector('#site-preloader');
  let preloaderDismissed = false;
  const preloaderStartTime = performance.now();
  const MIN_PRELOADER_DURATION = 900; // Minimum viewing time for brand impression

  function dismissPreloader() {
    if (preloaderDismissed || !sitePreloader) return;
    preloaderDismissed = true;
    const elapsed = performance.now() - preloaderStartTime;
    const remaining = Math.max(0, MIN_PRELOADER_DURATION - elapsed);

    setTimeout(() => {
      sitePreloader.classList.add('is-hidden');
      sitePreloader.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        sitePreloader.style.display = 'none';
      }, 800);
    }, remaining);
  }

  // Safety fallback in case frame/load events are delayed
  window.addEventListener('load', () => setTimeout(dismissPreloader, 400));
  setTimeout(dismissPreloader, 2200);

  // --- Full-Screen Scroll-Driven Video Hero Engine ---
  const heroContainer = document.querySelector('#hero-experience');
  const canvas = document.querySelector('#hero-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const video = document.querySelector('#hero-video');
  const storyCards = [...document.querySelectorAll('.hero-card')];
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');

  const TOTAL_FRAMES = 239;
  const VIDEO_DURATION = 9.963;
  const frameImages = new Map();
  let targetProgress = 0;
  let currentProgress = 0;
  let lastDrawnFrame = -1;
  let preloadSession = 0;

  // Milestone thresholds for the 4 story cards
  const stepThresholds = [
    { start: 0.00, end: 0.22 },
    { start: 0.25, end: 0.48 },
    { start: 0.52, end: 0.74 },
    { start: 0.78, end: 1.00 }
  ];

  function getIsMobile() {
    return window.innerWidth <= 768 || (window.innerHeight > window.innerWidth && window.innerWidth <= 1024);
  }
  let isMobile = getIsMobile();

  function getActiveFolder() {
    return isMobile ? 'frames_mobile' : 'frames_desktop';
  }

  function getActiveVideoSrc() {
    return isMobile ? 'assets/hero-mobile-scrub.mp4' : 'assets/hero-desktop-scrub.mp4';
  }

  function getFrameUrl(index) {
    const num = String(Math.max(1, Math.min(TOTAL_FRAMES, index))).padStart(4, '0');
    return `assets/${getActiveFolder()}/frame_${num}.jpg`;
  }

  // Preload frames progressively with session guard
  function preloadFrames() {
    const currentSession = ++preloadSession;

    // 1. Immediate priority: Frame 1
    const img1 = new Image();
    img1.src = getFrameUrl(1);
    img1.onload = () => {
      if (currentSession !== preloadSession) return;
      frameImages.set(1, img1);
      drawFrame(1);
    };

    // 2. Second priority: Milestone anchor frames
    [60, 120, 180, 239].forEach(idx => {
      const img = new Image();
      img.src = getFrameUrl(idx);
      img.onload = () => {
        if (currentSession !== preloadSession) return;
        frameImages.set(idx, img);
      };
    });

    // 3. Background stream remaining frames
    let currentIdx = 2;
    function loadNextBatch() {
      if (currentSession !== preloadSession || currentIdx > TOTAL_FRAMES) return;
      const end = Math.min(TOTAL_FRAMES, currentIdx + 5);
      for (let i = currentIdx; i <= end; i++) {
        if (!frameImages.has(i)) {
          const img = new Image();
          img.src = getFrameUrl(i);
          img.onload = () => {
            if (currentSession === preloadSession) frameImages.set(i, img);
          };
        }
      }
      currentIdx = end + 1;
      setTimeout(loadNextBatch, 25);
    }
    setTimeout(loadNextBatch, 50);
  }

  // Find nearest loaded frame for instant non-blocking display
  function getNearestLoadedFrame(targetIdx) {
    if (frameImages.has(targetIdx)) {
      const img = frameImages.get(targetIdx);
      if (img && img.complete && img.naturalWidth > 0) return img;
    }
    for (let offset = 1; offset <= 25; offset++) {
      const prev = targetIdx - offset;
      if (prev >= 1 && frameImages.has(prev)) {
        const img = frameImages.get(prev);
        if (img && img.complete && img.naturalWidth > 0) return img;
      }
      const next = targetIdx + offset;
      if (next <= TOTAL_FRAMES && frameImages.has(next)) {
        const img = frameImages.get(next);
        if (img && img.complete && img.naturalWidth > 0) return img;
      }
    }
    return null;
  }

  // Draw image scaled to cover the entire canvas (full-screen, no black bars)
  function drawCoverImage(context, image, canvasW, canvasH) {
    const imgW = image.naturalWidth || image.videoWidth || (isMobile ? 720 : 1280);
    const imgH = image.naturalHeight || image.videoHeight || (isMobile ? 1280 : 720);
    const imgRatio = imgW / imgH;
    const canvasRatio = canvasW / canvasH;

    let renderW, renderH, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      renderW = canvasW;
      renderH = canvasW / imgRatio;
      offsetX = 0;
      offsetY = (canvasH - renderH) / 2;
    } else {
      renderH = canvasH;
      renderW = canvasH * imgRatio;
      offsetX = (canvasW - renderW) / 2;
      offsetY = 0;
    }

    context.drawImage(image, offsetX, offsetY, renderW, renderH);
  }

  // Ensure canvas matches viewport resolution with device pixel ratio
  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayW = window.innerWidth;
    const displayH = window.innerHeight;

    if (canvas.width !== displayW * dpr || canvas.height !== displayH * dpr) {
      canvas.width = displayW * dpr;
      canvas.height = displayH * dpr;
      if (lastDrawnFrame > 0) {
        drawFrame(lastDrawnFrame);
      }
    }
  }

  function handleResize() {
    resizeCanvas();
    const newIsMobile = getIsMobile();
    if (newIsMobile !== isMobile) {
      isMobile = newIsMobile;
      frameImages.clear();
      lastDrawnFrame = -1;
      if (video) {
        video.src = getActiveVideoSrc();
        video.load();
      }
      preloadFrames();
    }
  }

  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', handleResize);
  resizeCanvas();

  // Initial video element setup
  if (video) {
    video.src = getActiveVideoSrc();
  }

  // Draw current frame to canvas
  function drawFrame(frameIdx) {
    if (!ctx || !canvas) return;
    const img = getNearestLoadedFrame(frameIdx);

    if (img) {
      drawCoverImage(ctx, img, canvas.width, canvas.height);
      lastDrawnFrame = frameIdx;
      if (video) video.classList.remove('is-active');
      dismissPreloader();
    } else if (video && video.readyState >= 2) {
      drawCoverImage(ctx, video, canvas.width, canvas.height);
      dismissPreloader();
    }
  }

  // Render loop
  function tick() {
    if (heroContainer) {
      const rect = heroContainer.getBoundingClientRect();
      const scrollableDistance = heroContainer.offsetHeight - window.innerHeight;

      if (scrollableDistance > 0) {
        const rawProgress = -rect.top / scrollableDistance;
        targetProgress = Math.max(0, Math.min(1, rawProgress));
      }

      // Smooth interpolation
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0005) {
        currentProgress += diff * 0.18;
      } else {
        currentProgress = targetProgress;
      }

      const frameIdx = Math.max(1, Math.min(TOTAL_FRAMES, Math.floor(currentProgress * (TOTAL_FRAMES - 1)) + 1));
      if (frameIdx !== lastDrawnFrame) {
        drawFrame(frameIdx);
      }

      if (video && Math.abs(video.currentTime - (currentProgress * VIDEO_DURATION)) > 0.08) {
        video.currentTime = currentProgress * VIDEO_DURATION;
      }

      // Story cards transition
      storyCards.forEach((card, idx) => {
        const range = stepThresholds[idx];
        let isActive = false;
        if (range) {
          isActive = currentProgress >= range.start && currentProgress <= range.end;
        }
        card.classList.toggle('is-active', isActive);
        card.setAttribute('aria-hidden', String(!isActive));
      });
    }

    requestAnimationFrame(tick);
  }

  preloadFrames();
  requestAnimationFrame(tick);

  // Mobile navigation drawer
  function closeMenu(restoreFocus = false) {
    if (!mobileNav) return;
    mobileNav.hidden = true;
    if (menuButton) {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      if (restoreFocus) menuButton.focus();
    }
  }

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      mobileNav.hidden = !open;
    });
    mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !mobileNav.hidden) closeMenu(true);
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.header')) closeMenu();
    });
    window.matchMedia('(min-width: 801px)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  document.querySelectorAll('a[href="#our-seeds"]').forEach(link => link.addEventListener('click', () => {
    const target = document.querySelector('#our-seeds');
    if (target) target.focus({ preventScroll: true });
  }));

  // Interactive seed category switcher on each product card
  document.addEventListener('click', event => {
    const button = event.target.closest('.category-label');
    if (!button) return;
    const card = button.closest('.product-card');
    if (!card) return;

    const category = button.dataset.seedCategory;
    const switchButtons = card.querySelectorAll('.category-label');
    const flagshipLabel = card.querySelector('.flagship-label span:last-child');

    // Toggle active states on this card
    switchButtons.forEach(btn => {
      const isSelected = btn === button;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.classList.toggle('is-active', isSelected);
    });

    // Update card data attribute and flagship banner
    card.dataset.activeCategory = category;
    if (flagshipLabel) {
      flagshipLabel.textContent = category === 'certified' ? 'CERTIFIED LOT' : 'TRUTHFUL LOT';
    }

    // Pre-select category in enquiry form if available
    const enquiryRadio = document.querySelector(`.enquiry-category input[value="${category === 'certified' ? 'Certified' : 'Truthful'}"]`);
    if (enquiryRadio) {
      enquiryRadio.checked = true;
    }
  });

  document.querySelectorAll('[data-product-link]').forEach(link => link.addEventListener('click', () => {
    const product = document.querySelector(link.getAttribute('href'));
    product.focus({ preventScroll: true });
  }));

  const enquiryForm = document.querySelector('#enquiry-form');
  const cropSelect = document.querySelector('#enquiry-crop');
  const varietySelect = document.querySelector('#enquiry-variety');
  const submitButton = document.querySelector('.enquiry-submit');
  const submitLabel = document.querySelector('#enquiry-submit-label');
  const enquiryResponse = document.querySelector('#enquiry-response');
  const enquiryStatus = document.querySelector('#enquiry-status');
  const enquirySummary = document.querySelector('#enquiry-summary');
  const varieties = Object.fromEntries(['Soybean', 'Rajma', 'Wheat'].map(crop => [
    crop, [...document.querySelectorAll(`[data-variety="${crop.toLowerCase()}"] li`)].map(item => item.textContent.trim())
  ]));
  // Leave empty for the local preview. Connect only to a real server endpoint;
  // WhatsApp credentials and the recipient number must remain on that server.
  const enquiryEndpoint = enquiryForm.dataset.endpoint.trim();
  const deliveryConfigured = /^\/api\/[a-z0-9/-]+$/i.test(enquiryEndpoint);
  if (deliveryConfigured) {
    submitLabel.textContent = 'Send enquiry';
    document.querySelector('#enquiry-mode-note').textContent = 'We’ll use your details to respond to this enquiry.';
  }

  cropSelect.addEventListener('change', () => {
    varietySelect.replaceChildren();
    const firstOption = document.createElement('option');
    firstOption.value = '';
    firstOption.textContent = cropSelect.value ? 'Not sure yet' : 'Choose a crop first';
    varietySelect.append(firstOption);
    (varieties[cropSelect.value] || []).forEach(variety => {
      const option = document.createElement('option');
      option.value = variety;
      option.textContent = variety;
      varietySelect.append(option);
    });
    varietySelect.disabled = !cropSelect.value;
  });

  function clearEnquiryResponse(event) {
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    enquiryResponse.hidden = true;
    enquiryResponse.classList.remove('is-error');
    enquiryStatus.textContent = '';
    enquirySummary.replaceChildren();
    enquirySummary.hidden = true;
  }
  enquiryForm.addEventListener('input', clearEnquiryResponse);
  enquiryForm.addEventListener('change', clearEnquiryResponse);

  enquiryForm.addEventListener('submit', async event => {
    event.preventDefault();
    const nameField = document.querySelector('#enquiry-name');
    const emailField = document.querySelector('#enquiry-email');
    const messageField = document.querySelector('#enquiry-message');
    nameField.value = nameField.value.trim();
    emailField.value = emailField.value.trim();
    messageField.value = messageField.value.trim();
    nameField.setCustomValidity(nameField.value.length < 2 ? 'Please enter your name.' : '');
    messageField.setCustomValidity(messageField.value.length < 10 ? 'Please write a message of at least 10 characters.' : '');
    if (!enquiryForm.reportValidity()) return;
    const fields = new FormData(enquiryForm);
    const enquiry = {
      name: nameField.value,
      email: emailField.value,
      crop: fields.get('crop') || 'General enquiry',
      variety: fields.get('variety') || 'Not specified',
      category: fields.get('category') || 'Not sure yet',
      message: messageField.value
    };
    enquiryResponse.hidden = false;
    enquiryResponse.classList.remove('is-error');
    enquirySummary.replaceChildren();
    enquirySummary.hidden = true;

    if (!deliveryConfigured) {
      enquiryStatus.textContent = 'Your enquiry preview is ready. No message has been sent.';
      const labels = { name: 'Name', email: 'Email', crop: 'Crop', variety: 'Variety', category: 'Category', message: 'Message' };
      Object.entries(enquiry).forEach(([key, value]) => {
        const label = document.createElement('dt');
        label.textContent = labels[key];
        const content = document.createElement('dd');
        content.textContent = value;
        enquirySummary.append(label, content);
      });
      enquirySummary.hidden = false;
      return;
    }

    submitButton.disabled = true;
    submitLabel.textContent = 'Submitting…';
    enquiryForm.setAttribute('aria-busy', 'true');
    enquiryStatus.textContent = 'Submitting your enquiry…';
    try {
      const response = await fetch(enquiryEndpoint, {
        method: 'POST',
        credentials: 'same-origin',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiry),
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Submission was not accepted');
      enquiryStatus.textContent = 'Your enquiry has been submitted. Thank you.';
      enquiryForm.reset();
      varietySelect.replaceChildren(new Option('Choose a crop first', ''));
      varietySelect.disabled = true;
    } catch {
      enquiryResponse.classList.add('is-error');
      enquiryStatus.textContent = 'We couldn’t confirm submission. Your message is still here; please try again later.';
    } finally {
      enquiryForm.removeAttribute('aria-busy');
      submitButton.disabled = false;
      submitLabel.textContent = 'Send enquiry';
    }
  });
  // Without JavaScript, the button remains disabled so the preview cannot
  // accidentally post personal details to a static file server.
  submitButton.disabled = false;
  document.querySelector('#copyright-year').textContent = String(new Date().getFullYear());
})();
