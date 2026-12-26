// MUDQOW Solutions — Static 100dvh View-Switcher (Zero Page Scroll)
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  // Studio channels & API config (update whatsappNumber / email when live)
  const STUDIO_CONFIG = {
    whatsappNumber: '2348168214878',
    email: 'hello@mudqowsolutions.com',
    apiBase: '/api',
  };

  const openWhatsApp = (message) => {
    const url = `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const postOrFallback = async (endpoint, payload, mailtoSubject, mailtoBody) => {
    try {
      const res = await fetch(`${STUDIO_CONFIG.apiBase}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) return { ok: true, mode: 'api' };
    } catch {
      // Static preview or offline: fall back to mailto
    }
    if (mailtoSubject) {
      window.location.href = `mailto:${STUDIO_CONFIG.email}?subject=${encodeURIComponent(mailtoSubject)}&body=${encodeURIComponent(mailtoBody)}`;
    }
    return { ok: true, mode: 'fallback' };
  };

  // Dark mode default (persisted)
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('mudqow-theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }
  const syncThemeToggle = () => {
    if (!themeToggle) return;
    const isDark = document.documentElement.classList.contains('dark');
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
  };
  syncThemeToggle();
  themeToggle?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('mudqow-theme', isDark ? 'dark' : 'light');
    syncThemeToggle();
  });

  // View Switcher (Home, About, Services, Gallery, Process, Reviews, FAQ, Contact)
  const order = ['home', 'about', 'services', 'gallery', 'process', 'reviews', 'questions', 'contact'];
  const views = Array.from(document.querySelectorAll('.deck-view'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const deckDots = Array.from(document.querySelectorAll('.deck-dot'));
  const progress = document.getElementById('viewProgress');
  let activeIdx = 0;
  let boostCanvas = () => {};

  const moveIndicator = (activePill) => {
    const filterBar = document.getElementById('filterBar');
    const filterIndicator = document.getElementById('filterIndicator');
    if (!filterBar || !filterIndicator || !activePill) return;
    const barRect = filterBar.getBoundingClientRect();
    const pillRect = activePill.getBoundingClientRect();
    if (pillRect.width === 0) return;
    filterIndicator.style.width = `${pillRect.width}px`;
    filterIndicator.style.transform = `translate3d(${(pillRect.left - barRect.left - 4).toFixed(1)}px, 0, 0)`;
  };

  const goTo = (key) => {
    const idx = order.indexOf(key);
    if (idx === -1) return;
    const changed = idx !== activeIdx;
    const dir = idx < activeIdx ? 'up' : 'down';
    const deckEl = document.getElementById('deck');
    if (deckEl) deckEl.dataset.dir = dir;
    document.body.dataset.activeView = key;
    activeIdx = idx;
    views.forEach((v, i) => {
      v.classList.toggle('is-active', i === idx);
      v.classList.toggle('is-above', i < idx);
      v.classList.toggle('is-below', i > idx);
    });
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.goto === key));
    deckDots.forEach((d) => d.classList.toggle('is-active', d.dataset.goto === key));
    if (progress) {
      progress.style.transform = `scaleX(${((idx + 1) / order.length).toFixed(3)})`;
    }
    const sceneCurrent = document.getElementById('sceneCurrent');
    if (sceneCurrent) {
      sceneCurrent.textContent = String(idx + 1).padStart(2, '0');
    }
    const scenePrev = document.getElementById('scenePrev');
    const sceneNext = document.getElementById('sceneNext');
    if (scenePrev) scenePrev.disabled = idx === 0;
    if (sceneNext) sceneNext.disabled = idx === order.length - 1;
    const sceneHint = document.getElementById('sceneHint');
    if (changed && sceneHint) {
      sceneHint.classList.add('is-hidden');
    }
    const flash = document.getElementById('shutterFlash');
    if (changed && flash && !prefersReduced) {
      flash.classList.remove('is-firing');
      void flash.offsetWidth;
      flash.classList.add('is-firing');
    }
    // Sync dynamic ambient background media (video for Work, studio photos for Services/Process/FAQ)
    document.querySelectorAll('[data-bg-for]').forEach((el) => {
      const active = el.dataset.bgFor === key;
      el.classList.toggle('is-active', active);
      if (el.tagName === 'VIDEO') {
        if (active && !prefersReduced) {
          const playPromise = el.play();
          if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        } else {
          el.pause();
        }
      }
    });
    if (typeof boostCanvas === 'function') boostCanvas();
    if (key === 'gallery') {
      requestAnimationFrame(() => moveIndicator(document.querySelector('.filter-pill.is-active')));
    }
  };

  // Set initial directional classes (Home active, others below)
  goTo('home');

  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => goTo(el.dataset.goto));
  });
  document.getElementById('scenePrev')?.addEventListener('click', () => triggerStep(-1));
  document.getElementById('sceneNext')?.addEventListener('click', () => triggerStep(1));

  // Wheel / Trackpad / Swipe view switching: one deliberate gesture = one view.
  // The lock is held until the gesture has settled AND the cooldown has elapsed,
  // so a trackpad's momentum tail cannot flip a second view.
  const WHEEL_STEP = 100;       // px of accumulated scroll before a view change
  const WHEEL_COOLDOWN = 850;   // ms after a switch before another is allowed
  const GESTURE_QUIET = 200;    // ms without wheel input that ends a gesture
  const SWIPE_STEP = 80;        // px vertical touch swipe before a view change
  let wheelLocked = false;
  let wheelLockedAt = 0;
  let wheelAccum = 0;
  let wheelLastAt = 0;
  let wheelResetTimer = null;
  let wheelSettleTimer = null;

  const unlockWheel = () => {
    wheelLocked = false;
    wheelAccum = 0;
  };

  const holdWheelLock = () => {
    const now = performance.now();
    wheelLastAt = now;
    const unlockAt = Math.max(now + GESTURE_QUIET, wheelLockedAt + WHEEL_COOLDOWN);
    clearTimeout(wheelSettleTimer);
    wheelSettleTimer = setTimeout(unlockWheel, unlockAt - now);
  };

  const triggerStep = (dir) => {
    const nextIdx = Math.max(0, Math.min(order.length - 1, activeIdx + dir));
    if (nextIdx === activeIdx) return;
    wheelLocked = true;
    wheelLockedAt = performance.now();
    wheelAccum = 0;
    clearTimeout(wheelResetTimer);
    holdWheelLock();
    goTo(order[nextIdx]);
  };

  window.addEventListener('wheel', (e) => {
    const drawerOpen = document.getElementById('quoteDrawer')?.classList.contains('is-open');
    if (drawerOpen) return;
    if (e.target.closest('.quote-drawer')) return;
    const activeView = views[activeIdx];
    if (window.innerWidth <= 960 && activeView && activeView.scrollHeight > activeView.clientHeight + 4) {
      const atTop = activeView.scrollTop <= 2;
      const atBottom = activeView.scrollTop + activeView.clientHeight >= activeView.scrollHeight - 2;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
    }
    e.preventDefault();
    if (wheelLocked) {
      // Momentum / flicks during the transition just extend the lock.
      holdWheelLock();
      return;
    }

    // Normalise line/page wheel modes to pixels (Firefox reports lines).
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    const delta = e.deltaY * unit;
    if (!delta) return;
    const now = performance.now();
    if (now - wheelLastAt > GESTURE_QUIET) wheelAccum = 0;
    wheelLastAt = now;
    // Reversing direction cancels the partial scroll instead of adding up.
    if (wheelAccum !== 0 && Math.sign(delta) !== Math.sign(wheelAccum)) wheelAccum = 0;
    wheelAccum += delta;
    clearTimeout(wheelResetTimer);
    wheelResetTimer = setTimeout(() => {
      wheelAccum = 0;
    }, GESTURE_QUIET);

    if (wheelAccum >= WHEEL_STEP) {
      triggerStep(1);
    } else if (wheelAccum <= -WHEEL_STEP) {
      triggerStep(-1);
    }
  }, { passive: false });

  // Touch Swipe Trigger (mobile / touchscreens)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartScrollTop = 0;
  window.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0]?.clientX || 0;
    touchStartY = e.touches[0]?.clientY || 0;
    const activeView = views[activeIdx];
    touchStartScrollTop = activeView ? activeView.scrollTop : 0;
  }, { passive: true });
  window.addEventListener('touchend', (e) => {
    const drawerOpen = document.getElementById('quoteDrawer')?.classList.contains('is-open');
    if (drawerOpen || wheelLocked) return;
    const endX = e.changedTouches[0]?.clientX || 0;
    const endY = e.changedTouches[0]?.clientY || 0;
    const dx = endX - touchStartX;
    const diff = touchStartY - endY;
    // Only clear vertical swipes count; horizontal drags (filter bar) and short taps do not.
    if (Math.abs(diff) < SWIPE_STEP || Math.abs(diff) <= Math.abs(dx) * 1.5) return;
    const activeView = views[activeIdx];
    if (activeView && activeView.scrollHeight > activeView.clientHeight + 4) {
      // A swipe that scrolls the current view must not also change the view:
      // only start from the boundary the gesture is heading toward.
      const wasAtTop = touchStartScrollTop <= 2;
      const wasAtBottom = touchStartScrollTop + activeView.clientHeight >= activeView.scrollHeight - 2;
      if (diff > 0 && wasAtBottom) triggerStep(1);
      else if (diff < 0 && wasAtTop) triggerStep(-1);
      return;
    }
    if (diff > 0) triggerStep(1);
    else if (diff < 0) triggerStep(-1);
  }, { passive: true });

  // Keyboard Left/Right/Up/Down navigation between views
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, select, textarea')) return;
    const drawerOpen = document.getElementById('quoteDrawer')?.classList.contains('is-open');
    if (drawerOpen) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      triggerStep(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      triggerStep(-1);
    }
  });

  // Editorial Ruled Services Accordion + Photo Cross-Fade + Badge Update
  const svcRows = Array.from(document.querySelectorAll('.svc-row'));
  const stageImgs = Array.from(document.querySelectorAll('.stage-img'));
  const stageBadge = document.getElementById('stageBadge');
  const stageBadges = { print: 'Same day', academic: '24-48h', hardware: 'In stock' };
  const activateService = (key) => {
    svcRows.forEach((row) => {
      const active = row.dataset.stageTrigger === key;
      row.classList.toggle('is-active', active);
      row.querySelector('.svc-trigger')?.setAttribute('aria-expanded', active ? 'true' : 'false');
    });
    stageImgs.forEach((img) => img.classList.toggle('is-active', img.dataset.stage === key));
    if (stageBadge && stageBadges[key]) stageBadge.textContent = stageBadges[key];
  };
  svcRows.forEach((row) => {
    row.querySelector('.svc-trigger')?.addEventListener('click', () => activateService(row.dataset.stageTrigger));
    row.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        activateService(row.dataset.stageTrigger);
      }
    });
  });

  // Interactive Workflow (How it works)
  const wfSteps = Array.from(document.querySelectorAll('.wf-step'));
  const wfCards = Array.from(document.querySelectorAll('.wf-card'));
  const wfFill = document.getElementById('workflowFill');
  const wfStatus = document.getElementById('workflowStatus');
  const setWorkflow = (idx) => {
    wfSteps.forEach((s, i) => {
      const active = i === idx;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-selected', active ? 'true' : 'false');
      s.tabIndex = active ? 0 : -1;
    });
    wfCards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
    if (wfFill) wfFill.style.transform = `scaleY(${((idx + 1) / wfSteps.length).toFixed(2)})`;
    if (wfStatus) wfStatus.textContent = `Step 0${idx + 1} of 0${wfSteps.length}`;
  };
  wfSteps.forEach((step) => {
    step.addEventListener('click', () => setWorkflow(Number(step.dataset.wf || 0)));
    step.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        setWorkflow(Number(step.dataset.wf || 0));
      }
    });
  });
  // Arrow keys move between workflow tabs without triggering deck navigation
  wfSteps.forEach((step, i) => {
    step.addEventListener('keydown', (e) => {
      const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % wfSteps.length
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i - 1 + wfSteps.length) % wfSteps.length
        : e.key === 'Home' ? 0
        : e.key === 'End' ? wfSteps.length - 1
        : null;
      if (next === null) return;
      e.preventDefault();
      e.stopPropagation();
      setWorkflow(next);
      wfSteps[next]?.focus();
    });
  });

  // Lifelike Smooth FAQ Accordion
  const faqItems = Array.from(document.querySelectorAll('.faq-item-live'));
  faqItems.forEach((item) => {
    item.querySelector('.faq-trigger')?.addEventListener('click', () => {
      const opening = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (opening) {
        item.classList.add('is-open');
        item.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Hero turnaround selector + text scramble
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const scrambleText = (el) => {
    const finalText = el.dataset.final || el.textContent;
    el.dataset.final = finalText;
    let iter = 0;
    const id = setInterval(() => {
      el.textContent = finalText
        .split('')
        .map((ch, idx) => (ch === ' ' || idx < iter ? ch : chars[Math.floor(Math.random() * chars.length)]))
        .join('');
      iter += 0.6;
      if (iter >= finalText.length) {
        el.textContent = finalText;
        clearInterval(id);
      }
    }, 22);
  };

  const rows = document.querySelectorAll('.panel-row');
  const heroQuoteBtn = document.getElementById('heroQuoteBtn');
  let selectedService = 'ID cards, flyers, and banners';
  rows.forEach((row) => {
    row.addEventListener('click', () => {
      rows.forEach((r) => {
        r.classList.remove('is-active');
        r.setAttribute('aria-checked', 'false');
      });
      row.classList.add('is-active');
      row.setAttribute('aria-checked', 'true');
      selectedService = row.dataset.service || selectedService;
      const t = row.querySelector('.panel-time');
      if (t && !prefersReduced) scrambleText(t);
      if (heroQuoteBtn) {
        heroQuoteBtn.textContent = row.dataset.cta || 'Send spec';
      }
    });
  });
  // Arrow keys move between service radios without triggering deck navigation
  rows.forEach((row, i) => {
    row.addEventListener('keydown', (e) => {
      const list = Array.from(rows);
      const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % list.length
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i - 1 + list.length) % list.length
        : e.key === 'Home' ? 0
        : e.key === 'End' ? list.length - 1
        : null;
      if (next === null) return;
      e.preventDefault();
      e.stopPropagation();
      list[next]?.focus();
      list[next]?.click();
    });
  });

  // Sliding Filter Pills (Gallery)
  const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
  const galleryCards = Array.from(document.querySelectorAll('.specimen-card'));
  window.addEventListener('resize', () => moveIndicator(document.querySelector('.filter-pill.is-active')));

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = pill.dataset.filter;
      filterPills.forEach((p) => {
        p.classList.remove('is-active');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-pressed', 'true');
      moveIndicator(pill);
      if (window.innerWidth <= 960) {
        pill.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      }
      galleryCards.forEach((card) => {
        const show = target === 'all' || card.dataset.cat === target;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // --------------------------------------------------------------------------
  // Interactive Atmospheric Background (Canvas Constellation + Mouse Spotlight)
  // --------------------------------------------------------------------------
  const bgCanvas = document.getElementById('bgCanvas');
  const ambientLayer = document.querySelector('.ambient-layer');
  const ambientMedia = document.querySelector('.ambient-media');
  let gx = window.innerWidth / 2;
  let gy = window.innerHeight / 2;
  let tgx = gx;
  let tgy = gy;
  let speedBoost = 1;
  boostCanvas = () => {
    speedBoost = 4.2;
  };

  if (!prefersReduced && bgCanvas && bgCanvas.getContext) {
    const ctx = bgCanvas.getContext('2d');
    let w = 0;
    let h = 0;
    const nodes = [];
    const COUNT = 44;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      bgCanvas.width = w * dpr;
      bgCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    for (let i = 0; i < COUNT; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 0.9,
      });
    }

    window.addEventListener('mousemove', (e) => {
      tgx = e.clientX;
      tgy = e.clientY;
    }, { passive: true });

    const drawAmbient = () => {
      gx = lerp(gx, tgx, 0.10);
      gy = lerp(gy, tgy, 0.10);

      if (ambientLayer) {
        ambientLayer.style.setProperty('--mx', `${gx.toFixed(1)}px`);
        ambientLayer.style.setProperty('--my', `${gy.toFixed(1)}px`);
      }
      if (ambientMedia && w > 0 && h > 0) {
        const ax = (gx / w - 0.5) * -18;
        const ay = (gy / h - 0.5) * -14;
        ambientMedia.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`;
      }
      speedBoost = lerp(speedBoost, 1, 0.05);

      const isDark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, w, h);

      // Move + mouse gravity/repulsion + view-change velocity surge
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * speedBoost;
        n.y += n.vy * speedBoost;

        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        const dx = n.x - gx;
        const dy = n.y - gy;
        const dist = Math.hypot(dx, dy);
        if (dist < 170 && dist > 1) {
          const force = (170 - dist) / 170;
          n.x += (dx / dist) * force * 0.85;
          n.y += (dy / dist) * force * 0.85;
        }

        // Draw node dot (brighter near cursor)
        const boost = dist < 240 ? 1 - dist / 240 : 0;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + boost * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(199, 240, 64, ${(0.18 + boost * 0.55).toFixed(3)})`
          : `rgba(20, 51, 42, ${(0.16 + boost * 0.42).toFixed(3)})`;
        ctx.fill();

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const nd = Math.hypot(n.x - m.x, n.y - m.y);
          if (nd < 145) {
            const alpha = (1 - nd / 145) * (isDark ? 0.14 : 0.10);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = isDark
              ? `rgba(199, 240, 64, ${alpha.toFixed(3)})`
              : `rgba(20, 51, 42, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Direct interactive tether to cursor
        if (dist < 190) {
          const la = (1 - dist / 190) * (isDark ? 0.32 : 0.22);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(gx, gy);
          ctx.strokeStyle = isDark
            ? `rgba(199, 240, 64, ${la.toFixed(3)})`
            : `rgba(20, 51, 42, ${la.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      requestAnimationFrame(drawAmbient);
    };
    requestAnimationFrame(drawAmbient);
  }

  // Desktop Cursor Dot, Magnetic Buttons & 3D Bento Tilt
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!prefersReduced && finePointer) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);

    let mx = -100, my = -100, dx = -100, dy = -100;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.classList.add('is-visible');
    }, { passive: true });
    document.addEventListener('mouseleave', () => dot.classList.remove('is-visible'));
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest('a, button, summary, input, select, textarea, .bento-tile')) dot.classList.add('is-hovering');
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest('a, button, summary, input, select, textarea, .bento-tile')) dot.classList.remove('is-hovering');
    });
    const tickCursor = () => {
      dx = lerp(dx, mx, 0.22);
      dy = lerp(dy, my, 0.22);
      dot.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);

    document.querySelectorAll('.btn-accent, .btn-lg').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate3d(${((e.clientX - (r.left + r.width / 2)) * 0.14).toFixed(1)}px, ${((e.clientY - (r.top + r.height / 2)) * 0.16).toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });

    galleryCards.forEach((tile) => {
      tile.addEventListener('mousemove', (e) => {
        const r = tile.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        tile.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        tile.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        tile.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 5).toFixed(2)}deg) rotateY(${((px - 0.5) * 6).toFixed(2)}deg) scale(1.01)`;
      });
      tile.addEventListener('mouseleave', () => {
        tile.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
      });
    });
    // 4. 2027 Spatial Depth Parallax on Hero + Live HUD Coordinates + Tap Ring
    const spatialHud = document.getElementById('spatialHud');
    const heroBgImg = document.querySelector('.hero-bg img');
    const heroPanelEl = document.querySelector('.hero-panel');

    window.addEventListener('mousemove', (e) => {
      if (spatialHud) {
        const px = String(Math.round(e.clientX)).padStart(3, '0');
        const py = String(Math.round(e.clientY)).padStart(3, '0');
        spatialHud.textContent = `X ${px} · Y ${py}`;
      }
      if (activeIdx === 0 && heroBgImg && heroPanelEl) {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        heroBgImg.style.transform = `scale(1.07) translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
        heroPanelEl.style.transform = `perspective(1100px) rotateX(${(-ny * 3.5).toFixed(2)}deg) rotateY(${(nx * 4.5).toFixed(2)}deg) translate3d(${(nx * 8).toFixed(1)}px, ${(ny * 6).toFixed(1)}px, 0)`;
      }
    }, { passive: true });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('button, a')) return;
      const ring = document.createElement('span');
      ring.className = 'tap-ring';
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 540);
    });
  }

  // Quote Drawer
  const drawer = document.getElementById('quoteDrawer');
  const backdrop = document.getElementById('quoteBackdrop');
  const closeDrawerBtn = document.getElementById('closeDrawer');
  const serviceSelect = document.getElementById('quoteService');
  const quoteForm = document.getElementById('quoteForm');
  const drawerStatus = document.getElementById('drawerStatus');
  const speedBtns = document.querySelectorAll('.speed-btn');
  let selectedSpeed = 'Same day';
  let lastDrawerFocus = null;
  if (drawer) drawer.inert = true;

  // Everything behind the modal drawer is taken out of tab order and pointer input
  const setBackgroundInert = (on) => {
    if (!drawer) return;
    Array.from(document.body.children).forEach((el) => {
      if (el === drawer || el === backdrop || el.tagName === 'SCRIPT') return;
      if (on) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  };

  const openDrawer = (serviceName) => {
    if (!drawer || drawer.classList.contains('is-open')) return;
    lastDrawerFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    drawer.inert = false;
    if (serviceName && serviceSelect) serviceSelect.value = serviceName;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    setBackgroundInert(true);
    document.body.classList.add('is-drawer-open');
    if (backdrop) {
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add('is-open'));
    }
    if (drawerStatus) drawerStatus.textContent = '';
    requestAnimationFrame(() => (closeDrawerBtn || drawer)?.focus());
  };

  const closeDrawer = () => {
    if (!drawer?.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    setBackgroundInert(false);
    document.body.classList.remove('is-drawer-open');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      setTimeout(() => {
        if (drawer && !drawer.classList.contains('is-open') && backdrop) backdrop.hidden = true;
      }, 240);
    }
    if (lastDrawerFocus && document.contains(lastDrawerFocus)) lastDrawerFocus.focus();
    lastDrawerFocus = null;
  };

  document.querySelectorAll('[data-open-quote]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.openQuote));
  });
  heroQuoteBtn?.addEventListener('click', () => openDrawer(selectedService));
  closeDrawerBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (!drawer?.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (e.key !== 'Tab') return;
    // Focus trap inside the modal drawer
    const focusables = Array.from(
      drawer.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.getClientRects().length > 0);
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !drawer.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !drawer.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      speedBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      selectedSpeed = btn.dataset.speed || selectedSpeed;
    });
  });

  const buildQuoteSummary = () => {
    const svc = serviceSelect?.value || 'Commercial print';
    const qty = document.getElementById('quoteQty')?.value || '1';
    const email = document.getElementById('quoteEmail')?.value.trim() || 'Not provided';
    const notes = document.getElementById('quoteNotes')?.value.trim() || 'None';
    return {
      svc,
      qty,
      email,
      notes,
      summary: `Hello MUDQOW Solutions,\nService: ${svc}\nQuantity: ${qty}\nTurnaround: ${selectedSpeed}\nReply Email: ${email}\nNotes: ${notes}`,
    };
  };

  quoteForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { summary } = buildQuoteSummary();
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      // Clipboard optional; WhatsApp opens directly
    }
    openWhatsApp(summary);
    if (drawerStatus) drawerStatus.textContent = 'Opening WhatsApp with your spec pre-filled...';
  });

  document.getElementById('sendEmailQuote')?.addEventListener('click', async () => {
    const { svc, qty, email, notes, summary } = buildQuoteSummary();
    const res = await postOrFallback(
      'quote',
      { service: svc, qty, speed: selectedSpeed, email, notes },
      `Quote Request: ${svc}`,
      summary
    );
    if (drawerStatus) {
      drawerStatus.textContent = res.mode === 'api'
        ? 'Quote request emailed directly to MUDQOW Solutions.'
        : 'Opening your email app with the spec pre-filled...';
    }
  });

  // Client Reviews (Star picker + localStorage persistence)
  let selectedStars = 5;
  const starBtns = Array.from(document.querySelectorAll('#starPicker .star-btn'));
  const reviewsList = document.getElementById('reviewsList');
  const reviewSummary = document.getElementById('reviewSummary');
  const reviewStatus = document.getElementById('reviewStatus');

  const paintStars = (count) => {
    starBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i < count);
      const isSelected = i === count - 1;
      btn.setAttribute('aria-checked', String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;
    });
  };
  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedStars = Number(btn.dataset.stars) || 5;
      paintStars(selectedStars);
    });
  });
  // Arrow keys change rating without triggering deck navigation
  starBtns.forEach((btn, i) => {
    btn.addEventListener('keydown', (e) => {
      const next = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? Math.min(starBtns.length - 1, i + 1)
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? Math.max(0, i - 1)
        : e.key === 'Home' ? 0
        : e.key === 'End' ? starBtns.length - 1
        : null;
      if (next === null) return;
      e.preventDefault();
      e.stopPropagation();
      selectedStars = next + 1;
      paintStars(selectedStars);
      starBtns[next]?.focus();
    });
  });

  const escapeHtml = (str) => str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Stored entries can be hand-edited or corrupt: coerce every field before rendering
  const cleanReview = (entry) => {
    if (!entry || typeof entry !== 'object') return null;
    const stars = Math.max(1, Math.min(5, Math.round(Number(entry.stars)) || 5));
    const name = String(entry.name ?? '').trim().slice(0, 48);
    const text = String(entry.text ?? '').trim().slice(0, 240);
    const service = String(entry.service ?? 'Commercial Print').trim().slice(0, 40) || 'Commercial Print';
    if (!name || !text) return null;
    return { name, service, stars, text };
  };

  const appendReviewCard = (entry) => {
    if (!reviewsList) return;
    const { name, service, stars, text } = entry;
    const card = document.createElement('article');
    card.className = 'review-card';
    card.innerHTML = `
      <div class="review-top">
        <span class="review-stars" aria-label="${stars} out of 5 stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>
        <span class="review-tag">${escapeHtml(service)}</span>
      </div>
      <p>“${escapeHtml(text)}”</p>
      <div class="review-author"><strong>${escapeHtml(name)}</strong><span>Verified client</span></div>
    `;
    reviewsList.prepend(card);
  };

  try {
    const savedReviews = JSON.parse(localStorage.getItem('mudqow-reviews') || '[]');
    if (Array.isArray(savedReviews)) {
      savedReviews.forEach((stored) => {
        const clean = cleanReview(stored);
        if (clean) appendReviewCard(clean);
      });
    }
  } catch {
    // Ignore storage errors
  }

  document.getElementById('reviewForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reviewName')?.value.trim();
    const service = document.getElementById('reviewService')?.value || 'Commercial Print';
    const text = document.getElementById('reviewText')?.value.trim();
    if (!name || !text) return;
    const entry = { name, service, stars: selectedStars, text };
    appendReviewCard(entry);
    try {
      const stored = JSON.parse(localStorage.getItem('mudqow-reviews') || '[]');
      const prev = Array.isArray(stored) ? stored : [];
      localStorage.setItem('mudqow-reviews', JSON.stringify([...prev, entry].slice(-6)));
    } catch {
      // Ignore storage errors
    }
    e.target.reset();
    selectedStars = 5;
    paintStars(5);
    if (reviewSummary) reviewSummary.textContent = 'Thank you · Review added';
    if (reviewStatus) reviewStatus.textContent = 'Review published to the studio board.';
  });

  // Contact Us (Direct Email + Direct WhatsApp)
  const contactStatus = document.getElementById('contactStatus');
  const readContact = () => ({
    name: document.getElementById('contactName')?.value.trim() || '',
    email: document.getElementById('contactEmail')?.value.trim() || '',
    message: document.getElementById('contactMessage')?.value.trim() || '',
  });

  document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = readContact();
    const body = `From: ${data.name} (${data.email})\n\n${data.message}`;
    const res = await postOrFallback('contact', data, `Studio Inquiry from ${data.name}`, body);
    if (contactStatus) {
      contactStatus.textContent = res.mode === 'api'
        ? 'Message sent directly to our studio email.'
        : 'Opening your email app to send directly...';
    }
    if (res.mode === 'api') e.target.reset();
  });

  const launchDirectWa = () => {
    const data = readContact();
    const msg = data.message
      ? `Hello MUDQOW Solutions, I'm ${data.name || 'a client'}. ${data.message}`
      : 'Hello MUDQOW Solutions, I would like to discuss a print, binding, or hardware order.';
    openWhatsApp(msg);
  };
  document.getElementById('contactWaBtn')?.addEventListener('click', launchDirectWa);
  document.getElementById('directWhatsappBtn')?.addEventListener('click', launchDirectWa);

  // Newsletter Signup
  const newsletterStatus = document.getElementById('newsletterStatus');
  document.getElementById('newsletterForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail')?.value.trim();
    if (!email) return;
    const res = await postOrFallback(
      'newsletter',
      { email },
      'Newsletter signup',
      `Please add ${email} to the MUDQOW Solutions updates list.`
    );
    if (newsletterStatus) {
      newsletterStatus.textContent = res.mode === 'api'
        ? 'Subscribed. Watch your inbox for print promos & stock drops.'
        : 'Opening your email app to join the updates list...';
    }
    e.target.reset();
  });
})();
