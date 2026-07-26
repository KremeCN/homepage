(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THEME_KEY = 'homepage-theme';
  const TIMEZONE = 'Asia/Shanghai';

  const els = {
    head: document.querySelector('.site-head'),
    themeToggle: document.getElementById('theme-toggle'),
    themeColorMeta: document.querySelector('meta[name="theme-color"]'),
    clock: document.getElementById('clock'),
    statusText: document.getElementById('status-text'),
    year: document.getElementById('year'),
    menu: document.getElementById('menu'),
    menuToggle: document.getElementById('menu-toggle'),
    navLinks: Array.from(document.querySelectorAll('[data-nav-link]')),
    palette: document.getElementById('palette'),
    paletteOpen: document.getElementById('palette-open'),
    paletteBackdrop: document.getElementById('palette-backdrop'),
    paletteInput: document.getElementById('palette-input'),
    paletteList: document.getElementById('palette-list'),
    paletteEmpty: document.getElementById('palette-empty'),
    paletteItems: Array.from(document.querySelectorAll('[data-palette-item]')),
    paletteCopy: document.getElementById('palette-copy'),
    paletteTheme: document.getElementById('palette-theme'),
    toast: document.getElementById('toast'),
    gh: {
      avatar: document.getElementById('gh-avatar'),
      name: document.getElementById('gh-name'),
      bio: document.getElementById('gh-bio'),
      repos: document.getElementById('gh-repos'),
      followers: document.getElementById('gh-followers'),
      following: document.getElementById('gh-following'),
      location: document.getElementById('gh-location'),
      joined: document.getElementById('gh-joined'),
      link: document.getElementById('gh-link'),
      status: document.getElementById('gh-status'),
      repoList: document.getElementById('repo-list'),
    },
  };

  /* Toast --------------------------------------------------- */

  let toastTimer = 0;

  const showToast = (message, type = 'success') => {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.className = `toast mono show${type === 'error' ? ' is-error' : ''}`;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.className = 'toast mono';
    }, 1800);
  };

  /* Theme --------------------------------------------------- */

  const currentTheme = () =>
    document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';

  const applyTheme = (theme) => {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    if (els.themeToggle) {
      els.themeToggle.setAttribute(
        'aria-label',
        theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme',
      );
    }

    if (els.themeColorMeta) {
      els.themeColorMeta.setAttribute('content', theme === 'light' ? '#f6f7f9' : '#0b0c0f');
    }
  };

  const storeTheme = (theme) => {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* storage unavailable */
    }
  };

  const toggleTheme = (originEl) => {
    const next = currentTheme() === 'light' ? 'dark' : 'light';
    const commit = () => {
      applyTheme(next);
      storeTheme(next);
    };

    if (prefersReducedMotion || !document.startViewTransition) {
      commit();
      return;
    }

    const rect = originEl?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(commit);

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        /* transition skipped */
      });
  };

  const setupTheme = () => {
    let stored = null;
    try {
      stored = window.localStorage.getItem(THEME_KEY);
    } catch {
      /* storage unavailable */
    }
    applyTheme(stored === 'light' ? 'light' : 'dark');
    els.themeToggle?.addEventListener('click', () => toggleTheme(els.themeToggle));
  };

  /* Clock & status ------------------------------------------ */

  const shanghaiHour = () => {
    const hour = new Date().toLocaleString('en-GB', {
      timeZone: TIMEZONE,
      hour: '2-digit',
      hour12: false,
    });
    return Number.parseInt(hour, 10) || 0;
  };

  const updateClock = () => {
    if (!els.clock) return;
    const now = new Date();
    const time = now.toLocaleTimeString('en-GB', {
      timeZone: TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    els.clock.textContent = `${time} CST`;
    els.clock.setAttribute('datetime', now.toISOString());
  };

  const updateStatus = () => {
    if (!els.statusText) return;
    const hour = shanghaiHour();
    if (hour >= 1 && hour < 7) {
      els.statusText.textContent = 'Late-night mode · Building';
    } else if (hour >= 7 && hour < 18) {
      els.statusText.textContent = 'Online · Building';
    } else {
      els.statusText.textContent = 'Evening mode · Exploring';
    }
  };

  /* Scroll: reveals, nav state, progress -------------------- */

  const setupReveals = () => {
    const revealItems = document.querySelectorAll('[data-reveal], [data-stagger]');
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
    );

    revealItems.forEach((item) => observer.observe(item));
  };

  const sections = Array.from(
    new Set(
      Array.from(document.querySelectorAll('[data-nav-link]'))
        .map((link) => link.getAttribute('href'))
        .filter((href) => href?.startsWith('#')),
    ),
  )
    .map((hash) => document.querySelector(hash))
    .filter(Boolean);

  const updateNavState = () => {
    const checkpoint = window.scrollY + window.innerHeight * 0.3;
    let activeId = '';
    sections.forEach((section) => {
      if (checkpoint >= section.offsetTop) {
        activeId = section.id;
      }
    });

    els.navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
    });
  };

  const updateScrollExtras = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    document.documentElement.style.setProperty(
      '--scroll-progress',
      `${Math.min(Math.max(progress, 0), 100)}%`,
    );
    els.head?.classList.toggle('scrolled', window.scrollY > 8);
  };

  const setupScroll = () => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateNavState();
        updateScrollExtras();
        ticking = false;
      });
    };

    updateNavState();
    updateScrollExtras();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
  };

  /* Mobile menu --------------------------------------------- */

  const menuIsOpen = () => document.body.classList.contains('menu-open');

  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open || paletteIsOpen());
    els.menu?.setAttribute('aria-hidden', open ? 'false' : 'true');
    els.menuToggle?.setAttribute('aria-expanded', open ? 'true' : 'false');
    els.menuToggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  const setupMenu = () => {
    els.menuToggle?.addEventListener('click', () => setMenu(!menuIsOpen()));
    els.menu?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 720 && menuIsOpen()) setMenu(false);
    });
  };

  /* Command palette ----------------------------------------- */

  const paletteIsOpen = () => Boolean(els.palette?.classList.contains('open'));

  const visibleItems = () =>
    Array.from(els.paletteList?.querySelectorAll('[data-palette-item]') || []).filter(
      (item) => !item.hidden,
    );

  const setActiveItem = (item) => {
    els.paletteItems.forEach((entry) => entry.classList.remove('active'));
    item?.classList.add('active');
  };

  const activeItem = () => visibleItems().find((item) => item.classList.contains('active')) || null;

  const filterPalette = (query = '') => {
    const normalized = query.trim().toLowerCase();

    const ranked = els.paletteItems.map((item, index) => {
      const label = item.querySelector('strong')?.textContent?.toLowerCase() || '';
      const matchIndex = normalized ? label.indexOf(normalized) : 0;
      item.hidden = matchIndex === -1;
      return { item, index, matchIndex };
    });

    ranked
      .filter(({ item }) => !item.hidden)
      .sort((a, b) => a.matchIndex - b.matchIndex || a.index - b.index)
      .forEach(({ item }) => els.paletteList?.appendChild(item));

    const visible = visibleItems();
    if (els.paletteEmpty) els.paletteEmpty.hidden = visible.length > 0;
    setActiveItem(visible[0] || null);
  };

  let paletteReturnFocus = null;

  const openPalette = () => {
    if (!els.palette) return;
    paletteReturnFocus = document.activeElement;
    els.palette.classList.add('open');
    els.palette.setAttribute('aria-hidden', 'false');
    els.paletteOpen?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    if (els.paletteInput) els.paletteInput.value = '';
    filterPalette('');
    window.requestAnimationFrame(() => els.paletteInput?.focus({ preventScroll: true }));
  };

  const closePalette = () => {
    if (!paletteIsOpen()) return;
    els.palette.classList.remove('open');
    els.palette.setAttribute('aria-hidden', 'true');
    els.paletteOpen?.setAttribute('aria-expanded', 'false');
    document.body.classList.toggle('no-scroll', menuIsOpen());
    if (paletteReturnFocus instanceof HTMLElement) {
      paletteReturnFocus.focus({ preventScroll: true });
      paletteReturnFocus = null;
    }
  };

  const moveSelection = (direction) => {
    const visible = visibleItems();
    if (!visible.length) return;
    const index = visible.indexOf(activeItem());
    const next = visible[(index + direction + visible.length) % visible.length];
    setActiveItem(next);
    next.scrollIntoView({ block: 'nearest' });
  };

  const setupPalette = () => {
    els.paletteOpen?.addEventListener('click', () => {
      if (paletteIsOpen()) {
        closePalette();
      } else {
        openPalette();
      }
    });

    els.paletteBackdrop?.addEventListener('mousedown', closePalette);

    els.paletteInput?.addEventListener('input', () => filterPalette(els.paletteInput.value));

    els.paletteItems.forEach((item) => {
      item.addEventListener('pointermove', () => setActiveItem(item));
      item.addEventListener('click', () => closePalette());
    });

    els.paletteCopy?.addEventListener('click', () => {
      void copyCurrentLink();
    });

    els.paletteTheme?.addEventListener('click', () => {
      window.setTimeout(() => toggleTheme(null), 60);
    });

    window.addEventListener('keydown', (event) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable);

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (paletteIsOpen()) {
          closePalette();
        } else {
          openPalette();
        }
        return;
      }

      if (event.key === '/' && !isTyping && !paletteIsOpen()) {
        event.preventDefault();
        openPalette();
        return;
      }

      if (event.key === 'Escape') {
        closePalette();
        setMenu(false);
        return;
      }

      if (!paletteIsOpen()) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        moveSelection(1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        moveSelection(-1);
      } else if (event.key === 'Enter' && event.target === els.paletteInput) {
        event.preventDefault();
        activeItem()?.click();
      }
    });
  };

  /* Copy link ----------------------------------------------- */

  const copyCurrentLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link copied.');
    } catch {
      try {
        const field = document.createElement('textarea');
        field.value = url;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        field.remove();
        showToast('Link copied.');
      } catch {
        showToast('Unable to copy link.', 'error');
      }
    }
  };

  /* GitHub live data ---------------------------------------- */

  const escapeHtml = (value) =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    const options = { month: 'short', day: 'numeric' };
    if (date.getFullYear() !== new Date().getFullYear()) {
      options.year = 'numeric';
    }
    return date.toLocaleDateString('zh-CN', options);
  };

  const renderRepos = (repos) => {
    if (!els.gh.repoList) return;

    const visible = repos
      .filter((repo) => !repo.fork)
      .sort((a, b) => {
        const stars = (b.stargazers_count || 0) - (a.stargazers_count || 0);
        return stars !== 0 ? stars : new Date(b.updated_at) - new Date(a.updated_at);
      })
      .slice(0, 5);

    if (!visible.length) {
      els.gh.repoList.innerHTML = `
        <div class="repo-empty">
          <strong>No public repositories found.</strong>
          <p>GitHub returned an empty repository list for now.</p>
        </div>
      `;
      return;
    }

    els.gh.repoList.innerHTML = visible
      .map((repo) => {
        const meta = [
          escapeHtml(repo.language || 'Unknown'),
          `★ ${Number(repo.stargazers_count) || 0}`,
          escapeHtml(formatDate(repo.updated_at)),
        ].join(' · ');
        return `
          <a class="repo-row" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer">
            <span>
              <strong>${escapeHtml(repo.name)}</strong>
              <span class="repo-desc">${escapeHtml(repo.description || 'No description provided.')}</span>
            </span>
            <span class="repo-meta">${meta}</span>
          </a>
        `;
      })
      .join('');
  };

  const loadGitHub = async () => {
    if (!els.gh.status || !els.gh.repoList) return;

    try {
      const [profileResponse, reposResponse] = await Promise.all([
        fetch('https://api.github.com/users/KremeCN'),
        fetch('https://api.github.com/users/KremeCN/repos?sort=updated&per_page=30'),
      ]);

      if (!profileResponse.ok || !reposResponse.ok) {
        throw new Error('GitHub API request failed');
      }

      const profile = await profileResponse.json();
      const repos = await reposResponse.json();

      if (els.gh.avatar && profile.avatar_url) els.gh.avatar.src = profile.avatar_url;
      if (els.gh.name) els.gh.name.textContent = profile.name || profile.login;
      if (els.gh.bio) els.gh.bio.textContent = profile.bio || 'Enjoy coding.';
      if (els.gh.repos) els.gh.repos.textContent = profile.public_repos ?? '–';
      if (els.gh.followers) els.gh.followers.textContent = profile.followers ?? '–';
      if (els.gh.following) els.gh.following.textContent = profile.following ?? '–';
      if (els.gh.location) els.gh.location.textContent = profile.location || 'Unknown';

      if (els.gh.joined && profile.created_at) {
        const joined = new Date(profile.created_at).getFullYear();
        if (!Number.isNaN(joined)) els.gh.joined.textContent = String(joined);
      }

      if (els.gh.link && profile.html_url) {
        els.gh.link.href = profile.html_url;
        els.gh.link.textContent = profile.html_url.replace('https://', '');
      }

      els.gh.status.textContent = 'Live · 数据已同步';
      renderRepos(Array.isArray(repos) ? repos : []);
    } catch {
      els.gh.status.textContent = 'Offline · 实时拉取暂不可用';
      els.gh.repoList.innerHTML = `
        <div class="repo-empty">
          <strong>Unable to load live repositories.</strong>
          <p>请稍后重试，或直接访问 GitHub 主页。</p>
        </div>
      `;
    }
  };

  /* Boot ---------------------------------------------------- */

  setupTheme();
  setupReveals();
  setupScroll();
  setupMenu();
  setupPalette();

  window.requestAnimationFrame(() => document.body.classList.add('ready'));

  if (els.year) els.year.textContent = String(new Date().getFullYear());

  updateClock();
  updateStatus();
  window.setInterval(updateClock, 1000);
  window.setInterval(updateStatus, 60000);

  void loadGitHub();
})();
