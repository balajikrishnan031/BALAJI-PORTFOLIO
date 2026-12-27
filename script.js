/* ==========================================================================
   Balaji Parthiban — Interactive Portfolio Script
   ========================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (sec) => {
  const r = sec.getBoundingClientRect();
  const span = sec.offsetHeight - innerHeight;
  return span > 0 ? cl(-r.top / span) : 0;
};
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Polyfill for Popover & closedby fallback (Modern Web Guidance)
   -------------------------------------------------------------------------- */
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of $$('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

/* --------------------------------------------------------------------------
   2. Hero Architectural Grid Crosshairs
   -------------------------------------------------------------------------- */
(() => {
  const grid = $('#grid-bg');
  if (!grid) return;
  const cols = [20, 40, 60, 80];
  const rows = [25, 50, 75];
  let html = '';
  rows.forEach((y) => {
    cols.forEach((x) => {
      html += `<i class="crosshair" style="left:${x}%;top:${y}%"></i>`;
    });
  });
  grid.innerHTML = html;
})();

/* --------------------------------------------------------------------------
   3. Floating Pill Navbar + Scrollspy + Mobile Popover Close
   -------------------------------------------------------------------------- */
(() => {
  const nav = $('#nav');
  const pill = $('#pill');
  const links = $$('#nav a');
  const sections = $$('main section[id]');

  function movePill(el) {
    if (!el || !pill || !nav) return;
    const nr = nav.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    pill.style.width = `${er.width}px`;
    pill.style.transform = `translateX(${er.left - nr.left - 4}px)`;
  }

  function setActive(id) {
    let activeLink = links[0];
    links.forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('on', match);
      link.setAttribute('aria-current', match ? 'true' : 'false');
      if (match) activeLink = link;
    });
    movePill(activeLink);
  }

  // Initial pill position
  requestAnimationFrame(() => movePill($('a.on', nav) || links[0]));
  addEventListener('resize', () => movePill($('a.on', nav) || links[0]));

  // IntersectionObserver for reliable section tracking
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
  );
  sections.forEach((sec) => observer.observe(sec));

  // Close mobile popover when a nav link is clicked
  const mobileMenu = $('#mobile-menu');
  if (mobileMenu) {
    $$('#mobile-menu a').forEach((a) => {
      a.addEventListener('click', () => {
        if (typeof mobileMenu.hidePopover === 'function') {
          try {
            mobileMenu.hidePopover();
          } catch {}
        }
      });
    });
  }
})();

/* --------------------------------------------------------------------------
   4. Hero Mode Toggle (Full-Stack & AI <-> UI/UX & Cloud)
   -------------------------------------------------------------------------- */
(() => {
  const tg = $('#hero-toggle');
  const pill = $('#tg-pill');
  if (!tg || !pill) return;

  const btns = $$('button', tg);
  const headline = $('#hero-headline');
  const sub = $('#hero-sub');
  const c1 = $('#chip-1');
  const c2 = $('#chip-2');
  const c3 = $('#chip-3');

  const MODES = {
    fullstack: {
      h: 'I engineer it in AI.<br><span>I ship it full-stack.</span>',
      s: 'I’m <strong>Balaji Parthiban</strong>, a B.E. CSE student (CGPA 8.34/10) building practical software across Next.js, Python, AI/ML, and human-centered UI/UX.',
      chips: ['Next.js 15 + Python', 'SHIFTER · Keffi AI · DocMind', 'HCL GUVI UI/UX Winner']
    },
    uiux: {
      h: 'I design it in Figma.<br><span>I deploy it on Cloud.</span>',
      s: 'HCL GUVI Hackathon UI/UX Winner (5 to 3 taps flow optimization) and Oracle Cloud Infrastructure (OCI) Certified Foundations Associate.',
      chips: ['Figma Design Systems', 'OCI Certified Associate', '10+ Accessible Screens']
    }
  };

  function positionPill(btn) {
    const tr = tg.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    pill.style.width = `${br.width}px`;
    pill.style.transform = `translateX(${br.left - tr.left - 5}px)`;
  }

  requestAnimationFrame(() => positionPill(btns[0]));
  addEventListener('resize', () => {
    const onBtn = $('button.on', tg) || btns[0];
    positionPill(onBtn);
  });

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.toggle('on', b === btn));
      positionPill(btn);
      const data = MODES[btn.dataset.mode];
      if (!data) return;
      headline.innerHTML = data.h;
      sub.innerHTML = data.s;
      c1.textContent = data.chips[0];
      c2.textContent = data.chips[1];
      c3.textContent = data.chips[2];
    });
  });
})();

/* --------------------------------------------------------------------------
   5. Selected Work Showcase (Scroll-Driven Dark Folder-Tabbed Cards)
   -------------------------------------------------------------------------- */
(() => {
  const sec = $('#work');
  const picker = $('#work-picker');
  const stage = $('#work-stage');
  if (!sec || !picker || !stage) return;

  const PROJECTS = [
    {
      num: '01',
      title: 'SHIFTER — File Engine',
      category: 'Full-Stack Web',
      year: '2026',
      status: 'Live',
      metric: 'Next.js 15',
      metricLabel: 'App Router + MongoDB',
      img: 'shifter_landing.png',
      alt: 'SHIFTER Full-Stack File Converter and Compressor Platform',
      desc: 'Full-stack, high-performance file conversion and compression platform built with Next.js 15, TypeScript, Tailwind CSS, and MongoDB. Integrates Sharp for image scaling, FFmpeg for audio/video transcoding, pdf-lib for stream compression, and QR tools.',
      stack: ['Next.js 15', 'TypeScript', 'MongoDB', 'Sharp', 'FFmpeg', 'pdf-lib'],
      liveUrl: 'https://file-shifter-ecru.vercel.app/',
      repoUrl: 'https://github.com/balajikrishnan031/FILE-SHIFTER'
    },
    {
      num: '02',
      title: 'Keffi AI — Wellness Platform',
      category: 'Generative AI & Health',
      year: '2026',
      status: 'State-Level Demo',
      metric: '50+ Users',
      metricLabel: 'Naan Mudhalvan Event',
      img: 'keffi_landing.png',
      alt: 'Keffi AI Mental Health Support Platform Landing Page',
      desc: 'NIRAL AI Mental Health Support Platform presented at Naan Mudhalvan Niral Thiruvizha (UCE Panruti). Powered by local Llama 3.1 (Ollama) with Groq API fallback, dual Patient/Clinical portals, and glassmorphic Figma-designed UI.',
      stack: ['Llama 3.1 (Ollama)', 'Groq API', 'Node.js', 'Express.js', 'MySQL', 'Figma']
    },
    {
      num: '03',
      title: 'DocMind AI — Document Hub',
      category: 'Python & NLP',
      year: '2026',
      status: 'Internship Build',
      metric: '~60% Faster',
      metricLabel: 'Manual sorting cut',
      img: 'docmind_landing.png',
      alt: 'DocMind AI Intelligent Document Organizer Landing Page',
      desc: 'Engineered during the CodeBind Technologies internship in Chennai. An automated document parsing and taxonomy classification pipeline using Python, EasyOCR, OpenCV, and NLP machine learning classifiers.',
      stack: ['Python', 'EasyOCR', 'OpenCV', 'NLP', 'Machine Learning']
    },
    {
      num: '04',
      title: 'M.C.N.U.P.D.A. School Portal',
      category: 'Client Full-Stack CMS',
      year: '2026',
      status: 'Production',
      metric: '31 Tables',
      metricLabel: 'Bilingual EN / தமிழ்',
      img: 'download.jpg',
      alt: 'M.C.N.U.P.D.A. Government-Aided Higher Secondary School Website & CMS',
      desc: 'Official bilingual (English & தமிழ்) school website, Student Portal, and 19-tab Admin CMS built for M.C.N.U.P.D.A. Higher Secondary School (Est. 1921, M. Chinnaiyapuram) using PHP, MySQL (31 tables/views), and 35 public modules.',
      stack: ['PHP', 'MySQL', 'HTML5/CSS3', 'JavaScript', '19-Tab CMS']
    },
    {
      num: '05',
      title: 'Hospital Booking Agent',
      category: 'UI/UX Design Only',
      year: '2025',
      status: 'Hackathon Win',
      metric: '5 → 3 Taps',
      metricLabel: 'UI/UX Design Only',
      isUxMock: true,
      alt: 'Hospital Appointment Booking Agent for Elderly People UI/UX Prototype',
      desc: 'National-level winning UI/UX Design project at HCL GUVI Engineering Hackathon 2025. Focused purely on accessible UI/UX — 10+ mobile screens in Figma, reusable design system tokens, and responsive HTML5/CSS3 prototypes.',
      stack: ['UI/UX Only', 'Figma', 'HTML5', 'CSS3', 'Wireframing', 'Prototyping']
    },
    {
      num: '06',
      title: 'AI Movie Recommender',
      category: 'UI/UX Design Only',
      year: '2025',
      status: 'UI Concept',
      metric: 'UI/UX Only',
      metricLabel: 'Frontend Design',
      img: 'download (1).jpg',
      alt: 'AI Movie Recommendation System UI/UX Design',
      desc: 'Clean, modern UI/UX design concept for an AI-powered movie discovery and recommendation interface, focusing on genre filtering cards, visual hierarchy, and intuitive browsing flows.',
      stack: ['UI/UX Design Only', 'Figma', 'HTML5', 'CSS3']
    }
  ];

  // Build all picker pills
  picker.innerHTML =
    PROJECTS.map(
      (p, i) => `
    <button type="button" class="pi ${i === 0 ? 'act' : ''}" role="tab" aria-selected="${i === 0}" data-idx="${i}">
      <span class="pi-left">
        <span class="pi-num">${p.num}</span>
        <span>${p.title}</span>
      </span>
      <span class="pi-badge">${p.metric}</span>
    </button>
  `
    ).join('') +
    `<div class="work-counter mono" id="work-counter">01 / ${String(PROJECTS.length).padStart(2, '0')} · Scroll to explore</div>`;

  // Build all 6 cards into stage for smooth scroll-driven transitions
  stage.innerHTML = PROJECTS.map((p, i) => {
    const visualHtml = p.isUxMock
      ? `<div class="ux-mock">
           <div class="ux-phone p1">
             <div>
               <div style="font-weight:700;font-size:11px;margin-bottom:8px;">Tap 1 · Select Care</div>
               <div style="background:#EEF2FF;color:#2F55FF;padding:8px;border-radius:10px;font-weight:600;margin-bottom:6px;">General Physician</div>
               <div style="background:#F5F5F5;padding:8px;border-radius:10px;margin-bottom:6px;">Cardiology</div>
               <div style="background:#F5F5F5;padding:8px;border-radius:10px;">Orthopedics</div>
             </div>
             <div style="background:#0E0E0E;color:#fff;text-align:center;padding:8px;border-radius:10px;font-weight:600;">10+ Figma Screens</div>
           </div>
           <div class="ux-phone p2">
             <div>
               <div style="font-weight:700;font-size:11px;margin-bottom:8px;">Tap 3 · Confirmed</div>
               <div style="background:#E7F8EE;color:#0B7D56;padding:10px;border-radius:10px;font-weight:600;margin-bottom:8px;">✓ Slot Booked: 10:30 AM</div>
               <div style="color:#666;line-height:1.4;">High-contrast typography &amp; large tap targets built for elderly patients.</div>
             </div>
             <div style="background:#2F55FF;color:#fff;text-align:center;padding:8px;border-radius:10px;font-weight:600;">5 → 3 Taps Flow</div>
           </div>
         </div>`
      : `<img class="cph" src="${p.img}" alt="${p.alt}">`;

    const actions = [];
    if (p.liveUrl) {
      actions.push(`<a class="go" href="${p.liveUrl}" target="_blank" rel="noopener noreferrer">Live Site ↗</a>`);
    }
    if (p.repoUrl) {
      actions.push(`<a class="go ghost" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub Repo</a>`);
    }
    if (!p.isUxMock) {
      actions.push(`<button type="button" class="go ${p.liveUrl ? 'ghost' : ''}" data-lightbox-src="${p.img}" data-lightbox-title="${p.title}">Preview Screenshot</button>`);
    }

    return `
      <article class="wk ${i === 0 ? 'active-card' : ''}" data-idx="${i}">
        <span class="tab"><em>${p.num}</em>${p.category} · ${p.year}</span>
        <div class="cv">
          <div class="res"><b>${p.metric}</b><small>${p.metricLabel}</small></div>
          ${visualHtml}
        </div>
        <div class="bd">
          <div>
            <div class="mt">
              <span>${p.category}</span>
              <span>${p.year}</span>
              <span>${p.status}</span>
            </div>
            <h3>${p.title}</h3>
            <p>${p.desc}</p>
            <div class="wk-tags">
              ${p.stack.map((s) => `<span>${s}</span>`).join('')}
            </div>
          </div>
          <div class="wk-actions">${actions.join('')}</div>
        </div>
      </article>
    `;
  }).join('');

  bindLightboxTriggers(stage);

  const pills = $$('.pi', picker);
  const cards = $$('.wk', stage);
  const counter = $('#work-counter');
  let manualIdx = 0;

  function setActivePill(ai) {
    pills.forEach((b, i) => {
      const on = i === ai;
      b.classList.toggle('act', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (counter) {
      counter.textContent = `${String(ai + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')} · Scroll or tap`;
    }
  }

  function updateWorkOnScroll() {
    const isDesktop = innerWidth > 1024;
    if (!isDesktop) {
      cards.forEach((c, i) => {
        c.style.transform = '';
        c.style.opacity = '';
        c.style.zIndex = '';
        c.style.pointerEvents = '';
        c.classList.toggle('active-card', i === manualIdx);
      });
      setActivePill(manualIdx);
      return;
    }

    const p = prog(sec);
    const act = p * (PROJECTS.length - 1);
    const ai = Math.round(act);
    setActivePill(ai);

    cards.forEach((c, i) => {
      const d = i - act;
      const ad = Math.abs(d);
      const scale = 1 - Math.min(ad, 1.5) * 0.14;
      const ty = d * 92;
      const rot = d * 2;
      const op = cl(1 - ad * 0.72);
      c.style.transform = `translateY(${ty}%) rotate(${rot}deg) scale(${scale})`;
      c.style.opacity = op;
      c.style.zIndex = 30 - Math.round(ad * 4);
      c.style.pointerEvents = ad < 0.45 ? 'auto' : 'none';
    });
  }

  pills.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (innerWidth > 1024) {
        const r = sec.getBoundingClientRect();
        const span = sec.offsetHeight - innerHeight;
        const targetTop = scrollY + r.top + (i / (PROJECTS.length - 1)) * span;
        scrollTo({ top: targetTop, behavior: RM ? 'auto' : 'smooth' });
      } else {
        manualIdx = i;
        updateWorkOnScroll();
      }
    });
  });

  addEventListener('scroll', updateWorkOnScroll, { passive: true });
  addEventListener('resize', updateWorkOnScroll);
  updateWorkOnScroll();
})();

/* --------------------------------------------------------------------------
   6. Experience & Roadmap Interactive Deck
   -------------------------------------------------------------------------- */
(() => {
  const sec = $('#experience');
  const listEl = $('#xp-list');
  const detailEl = $('#xp-detail');
  const cardEl = $('#xp-card');
  const counterEl = $('#xp-counter');
  const prevBtn = $('#xp-prev');
  const nextBtn = $('#xp-next');
  const xbar = $('#xbar');
  if (!sec || !listEl || !detailEl || !cardEl) return;

  const ROLES = [
    {
      co: 'CodeBind Technologies',
      badge: 'CB',
      color: 'linear-gradient(145deg, #2F55FF, #14226B)',
      yr: 'Jun – Jul 2026',
      type: 'Internship',
      role: 'Python & AI/ML Developer Intern',
      loc: 'Chennai, India',
      summary: 'Completed a 4-week engineering internship focused on Python, Artificial Intelligence, and Machine Learning. Built DocMind AI and cleared the Corporate Training Placement Aptitude Test.',
      highlights: [
        'Built DocMind AI for multi-format OCR extraction & classification',
        'Completed One-Day Workshop on Data Science',
        'Cleared Corporate Training Placement Aptitude Test'
      ],
      metrics: [
        ['DocMind AI', '~60% effort reduction'],
        ['Tech Stack', 'Python · EasyOCR · OpenCV · NLP']
      ],
      certSrc: 'cropped_IMG20260711205716.jpg',
      certTitle: 'CodeBind Technologies — Python & AI/ML Internship Certificate'
    },
    {
      co: 'TVK Technologies',
      badge: 'TVK',
      color: 'linear-gradient(145deg, #0B7D56, #04402B)',
      yr: 'Jun – Jul 2026',
      type: 'Internship',
      role: 'Digital Marketing & AI Intern',
      loc: 'Chennai, India (Remote)',
      summary: 'Completed a 3-week remote internship researching and implementing AI-assisted digital marketing workflows, prompt engineering automation, and campaign engagement analytics.',
      highlights: [
        'Built Generative AI content automation workflows',
        'Researched Role of AI in Digital Marketing',
        'Analyzed multi-channel engagement & ROI metrics'
      ],
      metrics: [
        ['Focus', 'Prompt Engineering & Analytics'],
        ['Deliverable', 'AI Marketing Automation Study']
      ],
      certSrc: 'cropped_IMG20260711205515.jpg',
      certTitle: 'TVK Technologies — Internship Completion Letter'
    },
    {
      co: 'M.C.N.U.P.D.A. School',
      badge: 'SC',
      color: 'linear-gradient(145deg, #1E3A8A, #0F172A)',
      yr: '2026',
      type: 'Client Delivery',
      role: 'Full-Stack Web Developer (Govt-Aided School)',
      loc: 'M. Chinnaiyapuram, TN',
      summary: 'Designed and built the official bilingual (EN / தமிழ்) school website, Student Portal, and 19-tab Admin CMS for M.C.N.U.P.D.A. Higher Secondary School (Est. 1921).',
      highlights: [
        'Engineered 35 public modules with bilingual EN/தமிழ் support',
        'Built 19-tab Admin CMS & Student Portal with MySQL',
        'Designed 31 database tables/views & automated SQL backup'
      ],
      metrics: [
        ['Database', '31 MySQL Tables & Views'],
        ['Stack', 'PHP · MySQL · Responsive UI']
      ]
    },
    {
      co: 'HCL GUVI Hackathon',
      badge: 'UX',
      color: 'linear-gradient(145deg, #5B3DF5, #291680)',
      yr: 'Nov 2025',
      type: 'Hackathon Win',
      role: 'National UI/UX Design Winner',
      loc: 'National Level Competition',
      summary: 'Awarded Certificate of Appreciation at HCL GUVI Engineering Hackathon 2025 for designing the Hospital Appointment Booking Agent for Elderly People (UI/UX Design).',
      highlights: [
        'Designed 10+ accessible mobile screens in Figma',
        'Created reusable design system component tokens',
        'Reduced appointment booking flow from 5 to 3 taps'
      ],
      metrics: [
        ['Impact Metric', '5 → 3 Taps Booking Flow'],
        ['Award', 'Certificate of Appreciation']
      ],
      certSrc: 'IMG-20260530-WA0009.jpg',
      certTitle: 'HCL GUVI Engineering Hackathon 2025 — Certificate of Appreciation'
    },
    {
      co: 'Jamal Mohamed College',
      badge: 'PP',
      color: 'linear-gradient(145deg, #C98A00, #6B4700)',
      yr: '2026',
      type: 'Paper Presentation',
      role: 'IEEE Research & Technical Presenter',
      loc: 'Autonomous Symposium',
      summary: 'Presented technical paper research including ScamParry (Local Multilingual Scam Defense) at Jamal Mohamed College (Autonomous), alongside Keffi AI at Naan Mudhalvan.',
      highlights: [
        'Prepared IEEE conference paper & presentation deck',
        'Benchmarked local multilingual scam defense models',
        'Presented Keffi AI to 10+ judges at Niral Thiruvizha'
      ],
      metrics: [
        ['Research', 'ScamParry & Keffi AI'],
        ['Venue', 'Jamal Mohamed College & UCE Panruti']
      ]
    }
  ];

  let idx = -1;

  function goToRole(targetIdx) {
    if (innerWidth > 1024) {
      const r = sec.getBoundingClientRect();
      const span = sec.offsetHeight - innerHeight;
      const targetTop = scrollY + r.top + (targetIdx / (ROLES.length - 1)) * span;
      scrollTo({ top: targetTop, behavior: RM ? 'auto' : 'smooth' });
    } else {
      render(targetIdx);
    }
  }

  function render(newIdx) {
    if (newIdx === idx) return;
    idx = newIdx;

    listEl.innerHTML = ROLES.map(
      (r, i) => `
      <li class="${i === idx ? 'on' : ''}">
        <button type="button" data-idx="${i}">
          <b>${r.co}</b>
          <small>${r.yr} · ${r.type}</small>
        </button>
      </li>
    `
    ).join('');

    $$('button', listEl).forEach((btn) => {
      btn.addEventListener('click', () => goToRole(Number(btn.dataset.idx)));
    });

    const r = ROLES[idx];
    detailEl.innerHTML = `
      <div class="tp">
        <b>${r.type}</b>
        <span>${r.co} · ${r.loc}</span>
      </div>
      <h3>${r.role}</h3>
      <div class="du">${r.yr}</div>
      <p>${r.summary}</p>
      <div class="two">
        <div>
          <h4>Key Contributions</h4>
          <ul>${r.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
        </div>
        <div>
          <h4>Highlights</h4>
          <div class="pj">
            ${r.metrics.map((m) => `<span>${m[0]}<i>${m[1]}</i></span>`).join('')}
          </div>
        </div>
      </div>
      ${
        r.certSrc
          ? `<div class="xd-cert-btn"><button type="button" class="btn k" data-lightbox-src="${r.certSrc}" data-lightbox-title="${r.certTitle}">View Verified Credential</button></div>`
          : ''
      }
    `;

    cardEl.style.background = r.color;
    cardEl.innerHTML = `
      <div class="tp2">
        <span>${String(idx + 1).padStart(2, '0')}</span>
        <span>${r.yr}</span>
      </div>
      <div class="lm">${r.badge}</div>
      <div class="ft">
        <b>${r.co}</b>
        <small>${r.role}</small>
      </div>
    `;

    counterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(ROLES.length).padStart(2, '0')}`;
    bindLightboxTriggers(detailEl);
  }

  prevBtn?.addEventListener('click', () => goToRole((idx - 1 + ROLES.length) % ROLES.length));
  nextBtn?.addEventListener('click', () => goToRole((idx + 1) % ROLES.length));

  function updateExpOnScroll() {
    if (innerWidth <= 1024) return;
    const p = prog(sec);
    if (xbar) xbar.style.width = `${p * 100}%`;
    const targetIdx = Math.min(ROLES.length - 1, Math.floor(p * ROLES.length * 0.99));
    render(targetIdx);
  }

  addEventListener('scroll', updateExpOnScroll, { passive: true });
  render(0);
})();

/* --------------------------------------------------------------------------
   7. Interactive Toolkit Inspector
   -------------------------------------------------------------------------- */
(() => {
  const pillsEl = $('#tool-pills');
  const inspectorEl = $('#tool-inspector');
  if (!pillsEl || !inspectorEl) return;

  const TOOLS = [
    { name: 'Python', cat: 'Language', level: 'Primary', desc: 'Used for AI/ML pipelines, EasyOCR/OpenCV automation in DocMind AI, and concurrent programming (Infosys certified).' },
    { name: 'Next.js 15', cat: 'Full-Stack', level: 'Production', desc: 'App Router, server actions, and API routes powering SHIFTER with TypeScript and custom file-processing streams.' },
    { name: 'React & TypeScript', cat: 'Frontend', level: 'Production', desc: 'Component architecture, accessible interactive states, and type-safe frontend engineering.' },
    { name: 'Node.js & Express', cat: 'Backend', level: 'Production', desc: 'RESTful API services, database connectors, and LLM orchestration backends (Keffi AI).' },
    { name: 'Llama 3.1 / Ollama', cat: 'GenAI', level: 'Applied AI', desc: 'Local LLM deployment and prompt engineering with Groq API fallback for low-latency conversational wellness support.' },
    { name: 'EasyOCR & OpenCV', cat: 'Computer Vision', level: 'Applied AI', desc: 'Multi-format document text extraction and image preprocessing pipelines for DocMind AI.' },
    { name: 'MongoDB & MySQL', cat: 'Database', level: 'Production', desc: 'Schema design, Mongoose connection caching, and relational academic/clinical record management.' },
    { name: 'Figma & UI/UX', cat: 'Design', level: 'Hackathon Winner', desc: 'Wireframing, high-fidelity prototyping, and accessible design systems (HCL GUVI Hackathon winning stack).' },
    { name: 'Oracle Cloud (OCI)', cat: 'Cloud', level: 'Certified', desc: 'Oracle Cloud Infrastructure 2025 Certified Foundations Associate (valid until April 2027).' },
    { name: 'HTML5, CSS3 & Tailwind', cat: 'Web Core', level: 'Production', desc: 'Semantic HTML, modern CSS layouts, glassmorphic interfaces, and WCAG-conscious responsive styling.' },
    { name: 'C, C++ & PHP', cat: 'Core', level: 'Intermediate', desc: 'Foundational systems programming, algorithms, and server-side PHP/MySQL web development.' },
    { name: 'Git & GitHub', cat: 'Workflow', level: 'Daily', desc: 'Version control, branching workflows, and continuous deployment across all projects.' }
  ];

  let active = 0;

  function render(popInspector = false) {
    pillsEl.innerHTML = TOOLS.map(
      (t, i) => `
      <button type="button" class="tool-btn ${i === active ? 'on' : ''}" data-idx="${i}">
        <small>${t.cat}</small>
        <b>${t.name}</b>
      </button>
    `
    ).join('');

    $$('.tool-btn', pillsEl).forEach((btn) => {
      const activate = () => {
        const nextIdx = Number(btn.dataset.idx);
        if (nextIdx === active) return;
        active = nextIdx;
        render(true);
      };
      btn.addEventListener('pointerenter', activate);
      btn.addEventListener('focus', activate);
      btn.addEventListener('click', activate);
    });

    const t = TOOLS[active];
    inspectorEl.innerHTML = `
      <span class="mono">${t.cat} · ${t.level}</span>
      <h3>${t.name}</h3>
      <p>${t.desc}</p>
      <div class="tool-meta">
        <span>Tool ${String(active + 1).padStart(2, '0')} of ${TOOLS.length}</span>
        <span>Hover any skill to inspect →</span>
      </div>
    `;

    if (popInspector) {
      inspectorEl.classList.remove('pop');
      void inspectorEl.offsetWidth;
      inspectorEl.classList.add('pop');
    }
  }

  render(false);
})();

/* --------------------------------------------------------------------------
   8. Credentials & Certificates Gallery (13 Verified Items)
   -------------------------------------------------------------------------- */
/* --------------------------------------------------------------------------
   8. Credentials & Certificates Hover-Preview Viewer (10 Verified Items)
   -------------------------------------------------------------------------- */
(() => {
  const listEl = $('#cert-list');
  const filterWrap = $('#cert-filters');
  const previewImg = $('#cert-preview-img');
  const previewIssuer = $('#cert-preview-issuer');
  const previewTitle = $('#cert-preview-title');
  const expandBtn = $('#cert-expand-btn');
  if (!listEl || !previewImg) return;

  const CERTS = [
    { cat: 'cloud-ai', issuer: 'Oracle', title: 'Oracle Cloud Infrastructure 2025 Foundations Associate', src: 'IMG-20260530-WA0014.jpg' },
    { cat: 'awards', issuer: 'HCL GUVI Hackathon', title: 'Certificate of Appreciation — UI/UX Design Winner', src: 'IMG-20260530-WA0009.jpg' },
    { cat: 'cloud-ai', issuer: 'Infosys Springboard', title: 'Python Concurrent Programming', src: 'IMG-20260530-WA0013.jpg' },
    { cat: 'internship', issuer: 'CodeBind Technologies', title: 'Python & AI/ML Internship Certificate', src: 'cropped_IMG20260711205716.jpg' },
    { cat: 'internship', issuer: 'CodeBind Technologies', title: 'DocMind AI Project Completion Certificate', src: 'cropped_IMG20260711205705.jpg' },
    { cat: 'cloud-ai', issuer: 'CodeBind Technologies', title: 'Data Science Workshop Certificate', src: 'cropped_IMG20260711205738.jpg' },
    { cat: 'awards', issuer: 'CodeBind Technologies', title: 'Corporate Training Placement Aptitude Test', src: 'cropped_IMG20260711205808.jpg' },
    { cat: 'internship', issuer: 'TVK Technologies', title: 'Digital Marketing & AI Internship Completion', src: 'cropped_IMG20260711205515.jpg' },
    { cat: 'cloud-ai', issuer: 'CSC Computer Education', title: 'Honours Diploma in Computer Applications (HDCA)', src: 'IMG-20260530-WA0005.jpg' },
    { cat: 'awards', issuer: 'District Sports Competition', title: 'Athletics (1500m) — District Winner (3rd Place)', src: 'WhatsApp Image 2026-05-31 at 12.30.23 PM.jpeg' }
  ];

  let currentCert = CERTS[0];

  function updatePreview(cert) {
    currentCert = cert;
    previewImg.style.opacity = '0.4';
    previewImg.src = cert.src;
    previewImg.alt = `${cert.issuer} — ${cert.title}`;
    previewIssuer.textContent = cert.issuer;
    previewTitle.textContent = cert.title;
    requestAnimationFrame(() => {
      previewImg.style.opacity = '1';
    });
  }

  function renderCerts(cat = 'all') {
    const items = cat === 'all' ? CERTS : CERTS.filter((c) => c.cat === cat);
    listEl.innerHTML = items
      .map(
        (c, i) => `
      <button type="button" class="cert-row ${i === 0 ? 'on' : ''}" data-idx="${i}">
        <div>
          <small class="mono">${c.issuer}</small>
          <h4>${c.title}</h4>
        </div>
        <span class="arrow-ind" aria-hidden="true">→</span>
      </button>
    `
      )
      .join('');

    if (items.length) updatePreview(items[0]);

    $$('.cert-row', listEl).forEach((row) => {
      const cert = items[Number(row.dataset.idx)];
      const hoverActivate = () => {
        $$('.cert-row', listEl).forEach((r) => r.classList.toggle('on', r === row));
        updatePreview(cert);
      };
      row.addEventListener('pointerenter', hoverActivate);
      row.addEventListener('focus', hoverActivate);
      row.addEventListener('click', () => {
        hoverActivate();
        const dlg = $('#lightbox-dialog');
        const img = $('#lightbox-img');
        const title = $('#lightbox-title');
        if (dlg && img && title) {
          img.src = cert.src;
          img.alt = cert.title;
          title.textContent = `${cert.issuer} — ${cert.title}`;
          dlg.showModal();
        }
      });
    });
  }

  expandBtn?.addEventListener('click', () => {
    const dlg = $('#lightbox-dialog');
    const img = $('#lightbox-img');
    const title = $('#lightbox-title');
    if (dlg && img && title && currentCert) {
      img.src = currentCert.src;
      img.alt = currentCert.title;
      title.textContent = `${currentCert.issuer} — ${currentCert.title}`;
      dlg.showModal();
    }
  });

  filterWrap?.querySelectorAll('.cert-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterWrap.querySelectorAll('.cert-filter-btn').forEach((b) => b.classList.toggle('on', b === btn));
      renderCerts(btn.dataset.cat);
    });
  });

  renderCerts('all');
})();

/* --------------------------------------------------------------------------
   9. Native Modal Dialogs (Lightbox & Project Request Form)
   -------------------------------------------------------------------------- */
function bindLightboxTriggers(root = document) {
  const dlg = $('#lightbox-dialog');
  const img = $('#lightbox-img');
  const title = $('#lightbox-title');
  if (!dlg || !img || !title) return;

  $$('[data-lightbox-src]', root).forEach((el) => {
    el.addEventListener('click', () => {
      img.src = el.dataset.lightboxSrc;
      img.alt = el.dataset.lightboxTitle || 'Credential preview';
      title.textContent = el.dataset.lightboxTitle || 'Preview';
      dlg.showModal();
    });
  });
}

(() => {
  bindLightboxTriggers(document);

  const lbDlg = $('#lightbox-dialog');
  $('#lightbox-close')?.addEventListener('click', () => lbDlg?.close());

  const reqDlg = $('#request-dialog');
  $('#open-request-btn')?.addEventListener('click', () => reqDlg?.showModal());
  $('#request-close')?.addEventListener('click', () => reqDlg?.close());

  // Web3Forms submission
  const form = $('#freelance-form');
  const statusEl = $('#form-status');
  const submitBtn = $('#req-submit');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!submitBtn || !statusEl) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.textContent = '';

    try {
      const formData = new FormData(form);
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const json = await res.json();
      if (json.success) {
        statusEl.style.color = '#0B7D56';
        statusEl.textContent = 'Request sent successfully! Balaji will reply shortly.';
        form.reset();
        setTimeout(() => reqDlg?.close(), 1600);
      } else {
        throw new Error(json.message || 'Submission failed');
      }
    } catch {
      statusEl.style.color = '#C93712';
      statusEl.textContent = 'Could not send right now. Please email balajikrishnan031@gmail.com directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Request';
    }
  });
})();

/* --------------------------------------------------------------------------
   10. Top Scroll Progress, Stretchy Footer Letters & Live IST Clock
   -------------------------------------------------------------------------- */
(() => {
  const sbar = $('#sbar');
  const fbig = $('#fbig');
  const clk = $('#clk');
  const heroBg = $('.hero-bg-word');
  const heroPortrait = $('.hero-portrait-wrap');

  // Scroll-entry reveal observer
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          revObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$('.reveal').forEach((el) => revObs.observe(el));

  let spans = [];
  if (fbig) {
    const letters = 'BALAJI'.split('');
    fbig.innerHTML = letters.map((c) => `<span>${c}</span>`).join('');
    spans = $$('span', fbig);
  }
  const amps = [1.3, 0.7, 1.5, 0.85, 1.2, 0.9];

  function onScroll() {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    if (sbar && maxScroll > 0) {
      sbar.style.transform = `scaleX(${cl(scrollY / maxScroll)})`;
    }
    if (!RM) {
      if (heroBg && scrollY < innerHeight * 1.2) {
        heroBg.style.transform = `translateX(-50%) translateY(${(scrollY * 0.18).toFixed(1)}px)`;
      }
      if (heroPortrait && scrollY < innerHeight * 1.2) {
        heroPortrait.style.transform = `translateY(${(scrollY * 0.08).toFixed(1)}px)`;
      }
    }
    if (!RM && fbig && spans.length) {
      const r = fbig.getBoundingClientRect();
      const q = cl(1 - (r.bottom - innerHeight + 40) / (innerHeight * 0.75));
      spans.forEach((s, i) => {
        const k = 0.25 + 0.75 * q + amps[i % amps.length] * Math.sin(q * Math.PI) * 0.35;
        s.style.transform = `scaleY(${k.toFixed(3)})`;
      });
    }
  }

  // 3D Face Card pointer tilt
  const card3d = $('#hero-3d-card');
  if (card3d && !RM) {
    const heroSec = $('#home');
    heroSec?.addEventListener('pointermove', (e) => {
      const rx = (e.clientY / innerHeight - 0.5) * -14;
      const ry = (e.clientX / innerWidth - 0.5) * 18;
      card3d.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    heroSec?.addEventListener('pointerleave', () => {
      card3d.style.transform = '';
    });
  }

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (clk) {
    const tick = () => {
      clk.textContent = new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit'
      });
    };
    tick();
    setInterval(tick, 30000);
  }
})();
