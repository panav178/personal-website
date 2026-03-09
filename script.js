(() => {
  'use strict';

  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ==================== CURSOR GLOW ====================

  if (!isMobile && !prefersReduced) {
    const glow = document.getElementById('cursorGlow');
    let glowActive = false;

    document.addEventListener('mousemove', (e) => {
      if (!glowActive) {
        glow.classList.add('active');
        glowActive = true;
      }
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
  }

  // ==================== SCROLL PROGRESS BAR ====================

  const progressBar = document.getElementById('scrollProgress');

  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });

  // ==================== HERO LETTER ANIMATION ====================

  const heroName = document.getElementById('heroName');
  const nameText = 'Panav Kalra';

  nameText.split('').forEach((char, i) => {
    const span = document.createElement('span');
    if (char === ' ') {
      span.className = 'hero-letter space';
      span.innerHTML = '&nbsp;';
    } else {
      span.className = 'hero-letter';
      span.textContent = char;
    }
    span.style.animationDelay = `${0.1 + i * 0.05}s`;
    heroName.appendChild(span);
  });

  // ==================== WORD-BY-WORD REVEAL ====================

  const revealEls = document.querySelectorAll('[data-reveal]');

  revealEls.forEach((el) => {
    const text = el.textContent.trim();
    el.textContent = '';
    el.style.opacity = '1';

    text.split(/(\s+)/).forEach((part) => {
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(' '));
      } else {
        const word = document.createElement('span');
        word.className = 'reveal-word';
        word.textContent = part;
        el.appendChild(word);
      }
    });

    const words = el.querySelectorAll('.reveal-word');

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          words.forEach((w, i) => {
            setTimeout(() => w.classList.add('revealed'), i * 45);
          });
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    revealObserver.observe(el);
  });

  // ==================== FLIP-CLOCK COUNTER ====================

  const buildStart = new Date('2021-11-01');
  const counterEl = document.getElementById('dayCounter');

  function getDays() {
    return Math.floor((Date.now() - buildStart) / (1000 * 60 * 60 * 24));
  }

  function renderFlipCounter(value) {
    const str = value.toLocaleString();
    counterEl.innerHTML = '';
    str.split('').forEach((ch) => {
      if (ch === ',') {
        const sep = document.createElement('span');
        sep.className = 'flip-separator';
        sep.textContent = ',';
        counterEl.appendChild(sep);
      } else {
        const digit = document.createElement('span');
        digit.className = 'flip-digit';
        const inner = document.createElement('span');
        inner.className = 'flip-digit-inner';
        inner.textContent = ch;
        digit.appendChild(inner);
        counterEl.appendChild(digit);
      }
    });
  }

  let currentDays = getDays();
  renderFlipCounter(currentDays);

  setInterval(() => {
    const newDays = getDays();
    if (newDays !== currentDays) {
      currentDays = newDays;
      const digits = counterEl.querySelectorAll('.flip-digit-inner');
      const newStr = newDays.toLocaleString().replace(/,/g, '');
      let digitIdx = 0;
      digits.forEach((d) => {
        const newChar = newStr[digitIdx];
        if (d.textContent !== newChar) {
          d.style.transform = 'translateY(-100%)';
          setTimeout(() => {
            d.textContent = newChar;
            d.style.transform = 'translateY(100%)';
            requestAnimationFrame(() => {
              d.style.transform = 'translateY(0)';
            });
          }, 250);
        }
        digitIdx++;
      });
    }
  }, 60000);

  // ==================== THEME TOGGLE ====================

  const toggle = document.querySelector('.theme-toggle');
  const html = document.documentElement;
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) html.setAttribute('data-theme', savedTheme);

  toggle?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // ==================== MAGNETIC BUTTONS ====================

  if (!isMobile) {
    const magnetics = document.querySelectorAll('.magnetic');
    const MAGNETIC_RADIUS = 80;
    const MAGNETIC_STRENGTH = 0.3;

    document.addEventListener('mousemove', (e) => {
      magnetics.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAGNETIC_RADIUS) {
          const pull = (1 - dist / MAGNETIC_RADIUS) * MAGNETIC_STRENGTH;
          el.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
        } else {
          el.style.transform = '';
        }
      });
    });
  }

  // ==================== 3D TILT CARDS ====================

  if (!isMobile && !prefersReduced) {
    const tiltCards = document.querySelectorAll('.tilt-card');
    const TILT_MAX = 4;

    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${-y * TILT_MAX}deg) rotateY(${x * TILT_MAX}deg)`;
        card.style.boxShadow = `${-x * 10}px ${-y * 10}px 20px rgba(0,0,0,0.05)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
    });
  }

  // ==================== EXPANDABLE BENTO CARDS ====================

  const bentoToggles = document.querySelectorAll('[data-expand-toggle]');

  bentoToggles.forEach((t) => {
    t.addEventListener('click', () => {
      const card = t.closest('.bento-card');
      const wasExpanded = card.classList.contains('expanded');

      document.querySelectorAll('.bento-card.expanded').forEach((c) => {
        c.classList.remove('expanded');
      });

      if (!wasExpanded) card.classList.add('expanded');
    });
  });

  // ==================== VERTICAL EXPERIENCE TIMELINE ====================

  const expItems = document.querySelectorAll('.exp-item');

  const EXP_DATA = [
    {
      details: [
        'Made lab equipment controllable remotely — saved researchers ~11 hrs/week',
        'Built an app so non-coders can run experiments without training'
      ],
      tools: 'Python, MATLAB'
    },
    {
      details: [
        'Designed the sensor hardware that goes inside cars for driver scoring',
        'Granted a patent (HK30098849) — IP licensed to two companies'
      ],
      tools: 'Python, PyTorch, KiCad'
    },
    {
      details: [
        'Worked on a $2.6M government-funded satellite mission',
        'Helped validate the signal link for a successful Oct 2024 launch'
      ],
      tools: 'MATLAB, Python'
    },
    {
      details: [
        'Built automation for ocean-cleaning robots — 10,500 kg of waste removed'
      ],
      tools: 'Python, OpenCV'
    },
    {
      details: [
        'Designed the walking mechanism and head for the Mini Sophia humanoid robot'
      ],
      tools: 'Fusion 360'
    }
  ];

  let activeExp = -1;

  expItems.forEach((item) => {
    const idx = parseInt(item.dataset.exp, 10);
    const detailsEl = document.getElementById('expDetails' + idx);
    const data = EXP_DATA[idx];

    const listItems = data.details.map((d) => `<li>${d}</li>`).join('');
    detailsEl.innerHTML = `
      <ul class="exp-detail-list">${listItems}</ul>
      <div class="exp-detail-tools">${data.tools}</div>
    `;

    item.addEventListener('click', () => {
      if (activeExp === idx) {
        item.classList.remove('active');
        activeExp = -1;
        return;
      }

      expItems.forEach((el) => el.classList.remove('active'));
      item.classList.add('active');
      activeExp = idx;
    });
  });

  // ==================== STAT COUNTERS ====================

  const statNumbers = document.querySelectorAll('.bento-stat-number[data-count]');

  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  statNumbers.forEach((el) => statObserver.observe(el));

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1800;
    const start = performance.now();
    el.classList.add('counting');

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.floor(easeOutExpo(progress) * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // ==================== INTERACTIVE TERMINAL ====================

  const terminalBody = document.getElementById('terminalBody');
  const terminalHistory = document.getElementById('terminalHistory');
  const terminalInput = document.getElementById('terminalInput');
  let termBusy = false;
  let inputBuffer = '';

  const COMMANDS = {
    'cat stack.txt': () => [
      '<span class="terminal-key">languages:</span> Python, C/C++, MATLAB',
      '<span class="terminal-key">ai/ml:</span> PyTorch, TensorFlow/Keras, scikit-learn',
      '<span class="terminal-key">cv:</span> OpenCV, segmentation, detection, tracking, multi-cam calibration',
      '<span class="terminal-key">robotics:</span> ROS, CUDA, NVIDIA Jetson, SLAM, path planning',
      '<span class="terminal-key">hardware:</span> Fusion 360, SolidWorks, KiCad, Altium Designer'
    ],
    'ls projects/': () => [
      '<span class="terminal-key">metiri-ai/</span>      driver safety AI — Singapore',
      '<span class="terminal-key">sparai/</span>          rescue drone AI — HK Fire Services',
      '<span class="terminal-key">gnss-sat/</span>        LEO satellite signal processing',
      '<span class="terminal-key">clearbot/</span>        autonomous ocean cleaning',
      '<span class="terminal-key">mini-sophia/</span>     humanoid robot gait design'
    ],
    'help': () => [
      '<span class="terminal-success">available commands:</span>',
      '  cat stack.txt    — view tech stack',
      '  ls projects/     — list projects',
      '  whoami           — about me',
      '  clear            — clear terminal',
      '  help             — show this message'
    ],
    'whoami': () => [
      '<span class="terminal-success">panav kalra</span>',
      'builder. engineer. founder.',
      'georgia tech \'28 — electrical engineering',
      'currently at: atlanta, ga'
    ],
    'clear': () => 'CLEAR'
  };

  const EASTER_EGGS = [
    "command not found. try 'help' — i built that one.",
    "nope. but nice try. type 'help' for the real commands.",
    "404: command not found. i only know a few tricks.",
    "unknown command. i'm a website, not bash.",
    "error: that's above my pay grade. try 'help'."
  ];

  function typeCommand(cmd) {
    return new Promise((resolve) => {
      let i = 0;
      terminalInput.textContent = '';
      const interval = setInterval(() => {
        terminalInput.textContent += cmd[i];
        i++;
        if (i >= cmd.length) {
          clearInterval(interval);
          resolve();
        }
      }, 35);
    });
  }

  function addOutputLines(lines) {
    return new Promise((resolve) => {
      const outputDiv = document.createElement('div');
      outputDiv.className = 'terminal-output';
      terminalHistory.appendChild(outputDiv);

      let i = 0;
      const interval = setInterval(() => {
        const row = document.createElement('div');
        row.className = 'terminal-output-row';
        row.style.animationDelay = `${i * 0.03}s`;
        row.innerHTML = lines[i];
        outputDiv.appendChild(row);
        i++;
        if (i >= lines.length) {
          clearInterval(interval);
          setTimeout(resolve, 100);
        }
      }, 50);
    });
  }

  function addCommandToHistory(cmd) {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    line.innerHTML = `<span class="terminal-prompt">$</span> <span class="terminal-cmd">${cmd}</span>`;
    terminalHistory.appendChild(line);
  }

  async function executeCommand(cmd) {
    if (termBusy) return;
    termBusy = true;

    addCommandToHistory(cmd);
    terminalInput.textContent = '';

    const handler = COMMANDS[cmd.trim().toLowerCase()];

    if (handler) {
      const result = handler();
      if (result === 'CLEAR') {
        terminalHistory.innerHTML = '';
      } else {
        await addOutputLines(result);
      }
    } else {
      const msg = EASTER_EGGS[Math.floor(Math.random() * EASTER_EGGS.length)];
      await addOutputLines([`<span class="terminal-error">${msg}</span>`]);
    }

    terminalBody.scrollTop = terminalBody.scrollHeight;
    termBusy = false;
  }

  terminalBody.addEventListener('keydown', (e) => {
    if (termBusy) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputBuffer.trim()) {
        const cmd = inputBuffer;
        inputBuffer = '';
        executeCommand(cmd);
      }
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      inputBuffer = inputBuffer.slice(0, -1);
      terminalInput.textContent = inputBuffer;
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      inputBuffer += e.key;
      terminalInput.textContent = inputBuffer;
    }
  });

  const terminalEl = document.getElementById('terminal');
  let terminalBooted = false;

  const termObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(async (entry) => {
        if (entry.isIntersecting && !terminalBooted) {
          terminalBooted = true;
          termObserver.unobserve(entry.target);
          await typeCommand('cat stack.txt');
          await executeCommand('cat stack.txt');
        }
      });
    },
    { threshold: 0.3 }
  );

  termObserver.observe(terminalEl);

  terminalBody.addEventListener('click', () => {
    terminalBody.focus();
  });

  // ==================== SCROLL ANIMATIONS ====================

  const animEls = document.querySelectorAll('[data-animate]');
  let staggerIndex = 0;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = (staggerIndex % 6) * 70;
          staggerIndex++;
          setTimeout(() => entry.target.classList.add('visible'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  animEls.forEach((el) => observer.observe(el));
})();
