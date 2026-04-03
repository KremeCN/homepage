document.body.classList.add('is-loading');

const state = {
  prefersFinePointer: window.matchMedia('(pointer: fine)').matches,
  prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  toastTimer: 0,
  themeTransitionTimer: 0,
  themeRevealX: '50%',
  themeRevealY: '50%',
  commandInputMode: 'keyboard',
};

const elements = {
  year: document.getElementById('year'),
  themeToggleButton: document.getElementById('theme-toggle-button'),
  themeRevealRing: document.querySelector('.theme-reveal-ring'),
  toast: document.getElementById('toast'),
  commandPalette: document.getElementById('command-palette'),
  commandPanel: document.querySelector('.command-panel'),
  commandListShell: document.querySelector('.command-list-shell'),
  commandList: document.getElementById('command-list'),
  commandPaletteTrigger: document.getElementById('command-palette-trigger'),
  commandBackdrop: document.getElementById('command-backdrop'),
  commandCopyLink: document.getElementById('command-copy-link'),
  commandSearch: document.getElementById('command-search'),
  commandItems: document.querySelectorAll('[data-command-item]'),
  commandEmptyState: document.getElementById('command-empty-state'),
  copyLinkButton: document.getElementById('copy-link-button'),
  mobileNavShell: document.getElementById('mobile-nav-shell'),
  mobileNavToggle: document.getElementById('mobile-nav-toggle'),
  mobileNavPanel: document.getElementById('mobile-nav-panel'),
  topButton: document.querySelector('.utility-button-top'),
  localTime: document.getElementById('local-time'),
  liveStatusText: document.getElementById('live-status-text'),
  floatingCard: document.querySelector('.floating-card'),
  magneticButtons: document.querySelectorAll('.magnetic'),
  interactiveCards: document.querySelectorAll('.repo-item, .info-card, .stack-card, .project-card, .link-card, .showcase-panel, .status-panel, .github-profile-card, .github-repos-card'),
  navLinks: Array.from(document.querySelectorAll('[data-nav-link]')),
  revealItems: document.querySelectorAll('.reveal'),
  starfield: document.querySelector('.starfield'),
  profile: {
    avatar: document.getElementById('github-avatar'),
    name: document.getElementById('github-name'),
    bio: document.getElementById('github-bio'),
    repos: document.getElementById('github-repos'),
    followers: document.getElementById('github-followers'),
    following: document.getElementById('github-following'),
    location: document.getElementById('github-location'),
    profileLink: document.getElementById('github-profile-link'),
    status: document.getElementById('github-status'),
    repoList: document.getElementById('github-repo-list'),
  },
};

const trackedSections = elements.navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const markPageReady = () => {
  document.body.classList.add('is-ready');
  document.body.classList.remove('is-loading');
};

const showToast = (message, type = 'success') => {
  if (!elements.toast) {
    return;
  }

  elements.toast.textContent = message;
  elements.toast.className = `toast is-visible is-${type}`;
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    elements.toast.className = 'toast';
  }, 1600);
};

const applyTheme = (theme) => {
  document.body.setAttribute('data-theme', theme);
  if (elements.themeToggleButton) {
    elements.themeToggleButton.innerHTML = theme === 'light'
      ? `<svg class="utility-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>`
      : `<svg class="utility-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3c0 0-1.21 4.79 1.66 7.66S21 12.79 21 12.79Z"></path></svg>`;
    const themeLabel = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
    elements.themeToggleButton.setAttribute('aria-label', themeLabel);
    elements.themeToggleButton.setAttribute('data-tooltip', themeLabel);
  }
};

const updateTopButton = () => {
  if (!elements.topButton) {
    return;
  }

  elements.topButton.classList.toggle('is-visible', window.scrollY > 520);
};

const toggleTheme = () => {
  const nextTheme = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';

  const applyNextTheme = () => {
    applyTheme(nextTheme);
    window.localStorage.setItem('homepage-theme', nextTheme);
    showToast(nextTheme === 'light' ? 'Light theme enabled.' : 'Dark theme enabled.');
  };

  if (state.prefersReducedMotion || !document.startViewTransition) {
    applyNextTheme();
    return;
  }

  const toggleRect = elements.themeToggleButton?.getBoundingClientRect();
  const revealX = toggleRect ? toggleRect.left + (toggleRect.width / 2) : window.innerWidth / 2;
  const revealY = toggleRect ? toggleRect.top + (toggleRect.height / 2) : window.innerHeight / 2;
  const endRadius = Math.hypot(
    Math.max(revealX, window.innerWidth - revealX),
    Math.max(revealY, window.innerHeight - revealY),
  );

  document.documentElement.style.setProperty('--theme-reveal-x', `${revealX}px`);
  document.documentElement.style.setProperty('--theme-reveal-y', `${revealY}px`);
  document.documentElement.style.setProperty('--theme-reveal-end-radius', `${endRadius}px`);

  const transition = document.startViewTransition(() => {
    applyNextTheme();
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(${endRadius}px at ${revealX}px ${revealY}px)`,
          `circle(0 at ${revealX}px ${revealY}px)`,
        ],
        opacity: [1, 0.95, 0.86],
        filter: ['brightness(1)', 'brightness(0.995)', 'brightness(0.985)'],
      },
      {
        duration: 440,
        easing: 'cubic-bezier(0.55, 0, 1, 0.45)',
        fill: 'forwards',
        pseudoElement: '::view-transition-old(root)',
      },
    );

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0 at ${revealX}px ${revealY}px)`,
          `circle(${endRadius}px at ${revealX}px ${revealY}px)`,
        ],
        opacity: [0.82, 0.94, 1],
        filter: ['brightness(1.04)', 'brightness(1.015)', 'brightness(1)'],
      },
      {
        duration: 860,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
        pseudoElement: '::view-transition-new(root)',
      },
    );

    if (elements.themeRevealRing) {
      elements.themeRevealRing.animate(
        [
          {
            opacity: 0,
            transform: 'translate(-50%, -50%) scale(0.48)',
          },
          {
            opacity: 0.32,
            transform: 'translate(-50%, -50%) scale(0.96)',
          },
          {
            opacity: 0,
            transform: `translate(-50%, -50%) scale(${Math.max(endRadius / 88, 1)})`,
          },
        ],
        {
          duration: 920,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        },
      );
    }
  }).catch(() => {
    applyNextTheme();
  });
};

const setActiveNav = () => {
  const checkpoint = window.scrollY + (window.innerHeight * 0.28);
  let activeId = '';

  trackedSections.forEach((section) => {
    if (checkpoint >= section.offsetTop) {
      activeId = section.id;
    }
  });

  elements.navLinks.forEach((link) => {
    const target = link.getAttribute('href')?.slice(1);
    link.classList.toggle('is-active', target === activeId);
  });
};

const updateScrollProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  document.body.style.setProperty('--scroll-progress', `${Math.min(Math.max(progress, 0), 100)}%`);
};

const getAnchorOffset = () => {
  const topbar = document.querySelector('.topbar');
  const topbarHeight = topbar ? topbar.getBoundingClientRect().height : 0;
  return topbarHeight + 12;
};

const getAnchorTargetTop = (target) => {
  const styles = window.getComputedStyle(target);
  const paddingTop = Number.parseFloat(styles.paddingTop) || 0;
  return window.scrollY + target.getBoundingClientRect().top + paddingTop;
};

const scrollToHashTarget = (hash) => {
  if (!hash || hash === '#') {
    return;
  }

  const target = document.querySelector(hash);
  if (!target) {
    return;
  }

  const targetTop = getAnchorTargetTop(target) - getAnchorOffset();
  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior: state.prefersReducedMotion ? 'auto' : 'smooth',
  });
};

const isMobileNavOpen = () => Boolean(elements.mobileNavShell?.classList.contains('is-open'));

const closeMobileNav = () => {
  if (!elements.mobileNavPanel || !elements.mobileNavToggle) {
    return;
  }

  elements.mobileNavShell?.classList.remove('is-open');
  elements.mobileNavToggle.setAttribute('aria-expanded', 'false');
  elements.mobileNavPanel.setAttribute('aria-hidden', 'true');
};

const openMobileNav = () => {
  if (!elements.mobileNavPanel || !elements.mobileNavToggle) {
    return;
  }

  elements.mobileNavShell?.classList.add('is-open');
  elements.mobileNavToggle.setAttribute('aria-expanded', 'true');
  elements.mobileNavPanel.setAttribute('aria-hidden', 'false');
};

const toggleMobileNav = () => {
  if (!elements.mobileNavPanel || !elements.mobileNavToggle) {
    return;
  }

  if (isMobileNavOpen()) {
    closeMobileNav();
  } else {
    openMobileNav();
  }
};

const setupAnchorScrolling = () => {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') {
        return;
      }

      const target = document.querySelector(hash);
      if (!target) {
        return;
      }

      event.preventDefault();
      scrollToHashTarget(hash);
      closeMobileNav();
    });
  });

  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
};

const setupMobileNavigation = () => {
  if (!elements.mobileNavToggle || !elements.mobileNavPanel) {
    return;
  }

  closeMobileNav();

  elements.mobileNavToggle.addEventListener('click', toggleMobileNav);

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) {
      return;
    }

    if (!elements.mobileNavShell?.contains(target)) {
      closeMobileNav();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 720) {
      closeMobileNav();
    }
  });
};

const updatePointerGlow = (event) => {
  const { innerWidth, innerHeight } = window;
  const pointerX = `${(event.clientX / innerWidth) * 100}%`;
  const pointerY = `${(event.clientY / innerHeight) * 100}%`;

  state.themeRevealX = `${event.clientX}px`;
  state.themeRevealY = `${event.clientY}px`;
  document.body.style.setProperty('--pointer-x', pointerX);
  document.body.style.setProperty('--pointer-y', pointerY);
};

const resetPointerGlow = () => {
  document.body.style.setProperty('--pointer-x', '50%');
  document.body.style.setProperty('--pointer-y', '50%');
};

const copyCurrentLink = async (withButtonState = false) => {
  try {
    await navigator.clipboard.writeText(window.location.href);

    if (withButtonState && elements.copyLinkButton) {
      elements.copyLinkButton.classList.add('is-copied');
      window.setTimeout(() => {
        elements.copyLinkButton.classList.remove('is-copied');
      }, 1400);
    }

    showToast('Link copied successfully.');
    return true;
  } catch {
    showToast('Unable to copy link.', 'error');
    return false;
  }
};

const getCommandItemsInViewOrder = () => Array.from(elements.commandList?.querySelectorAll('[data-command-item]') || elements.commandItems);

const getVisibleCommandItems = () => getCommandItemsInViewOrder().filter((item) => !item.hidden);

const getActiveCommandItem = () => getVisibleCommandItems().find((item) => item.classList.contains('is-active')) || null;

const setActiveCommandItem = (item) => {
  elements.commandItems.forEach((commandItem) => {
    commandItem.classList.remove('is-active', 'is-pointer-active', 'is-keyboard-active');
  });

  if (!item) {
    return;
  }

  item.classList.add('is-active');
  item.classList.add(state.commandInputMode === 'pointer' ? 'is-pointer-active' : 'is-keyboard-active');
};

const setCommandInputMode = (mode) => {
  state.commandInputMode = mode;
  const activeItem = getActiveCommandItem();
  if (activeItem) {
    setActiveCommandItem(activeItem);
  }
};

const setDefaultActiveCommandItem = () => {
  const [firstVisibleItem] = getVisibleCommandItems();
  setActiveCommandItem(firstVisibleItem || null);
};

const setPointerCommandItem = (item) => {
  setCommandInputMode('pointer');
  setActiveCommandItem(item);
};

const setKeyboardCommandItem = (item) => {
  setCommandInputMode('keyboard');
  setActiveCommandItem(item);
};

const resetCommandSelection = () => {
  state.commandInputMode = 'keyboard';
  setDefaultActiveCommandItem();
};

const clearCommandSelection = () => {
  setActiveCommandItem(null);
};

const syncCommandListShellHeight = (startHeight, animate = true) => {
  if (!elements.commandListShell) {
    return;
  }

  const targetHeight = elements.commandListShell.scrollHeight;
  if (!animate || state.prefersReducedMotion) {
    elements.commandListShell.style.height = 'auto';
    return;
  }

  elements.commandListShell.style.height = `${startHeight}px`;
  void elements.commandListShell.offsetHeight;
  elements.commandListShell.style.height = `${targetHeight}px`;

  const handleTransitionEnd = (event) => {
    if (event.propertyName !== 'height') {
      return;
    }
    elements.commandListShell?.style.setProperty('height', 'auto');
    elements.commandListShell?.removeEventListener('transitionend', handleTransitionEnd);
  };

  elements.commandListShell.addEventListener('transitionend', handleTransitionEnd);
};

const filterCommands = (query = '') => {
  const normalizedQuery = query.trim().toLowerCase();
  const startHeight = elements.commandListShell?.getBoundingClientRect().height || 0;

  const rankedItems = Array.from(elements.commandItems).map((item, index) => {
    const title = item.querySelector('strong')?.textContent?.toLowerCase() || '';
    const description = item.querySelector('.command-item-copy span')?.textContent?.toLowerCase() || '';
    const titleIndex = normalizedQuery ? title.indexOf(normalizedQuery) : 0;
    const descriptionIndex = normalizedQuery ? description.indexOf(normalizedQuery) : 0;
    const matchesTitle = normalizedQuery ? titleIndex !== -1 : true;
    const matchesDescription = normalizedQuery ? descriptionIndex !== -1 : true;
    const isMatch = normalizedQuery ? (matchesTitle || matchesDescription) : true;

    item.hidden = !isMatch;

    return {
      item,
      index,
      matchesTitle,
      titleIndex,
      matchesDescription,
      descriptionIndex,
    };
  });

  rankedItems
    .filter(({ item }) => !item.hidden)
    .sort((a, b) => {
      if (a.matchesTitle !== b.matchesTitle) {
        return a.matchesTitle ? -1 : 1;
      }

      if (a.matchesTitle && b.matchesTitle && a.titleIndex !== b.titleIndex) {
        return a.titleIndex - b.titleIndex;
      }

      if (a.matchesDescription !== b.matchesDescription) {
        return a.matchesDescription ? -1 : 1;
      }

      if (a.matchesDescription && b.matchesDescription && a.descriptionIndex !== b.descriptionIndex) {
        return a.descriptionIndex - b.descriptionIndex;
      }

      return a.index - b.index;
    })
    .forEach(({ item }) => {
      elements.commandList?.appendChild(item);
    });

  const visibleItems = getVisibleCommandItems();
  if (elements.commandEmptyState) {
    elements.commandEmptyState.hidden = visibleItems.length > 0;
  }

  state.commandInputMode = 'keyboard';
  setDefaultActiveCommandItem();
  window.requestAnimationFrame(() => syncCommandListShellHeight(startHeight, query.trim().length > 0));
};

const syncCommandPaletteExpandedState = () => {
  if (elements.commandPaletteTrigger) {
    elements.commandPaletteTrigger.setAttribute('aria-expanded', elements.commandPalette?.classList.contains('is-open') ? 'true' : 'false');
  }
};

const openCommandPalette = () => {
  if (!elements.commandPalette) {
    return;
  }

  elements.commandPalette.classList.add('is-open');
  elements.commandPalette.setAttribute('aria-hidden', 'false');
  syncCommandPaletteExpandedState();

  if (elements.commandSearch) {
    elements.commandSearch.value = '';
  }

  resetCommandSelection();
  filterCommands('');
  syncCommandListShellHeight(false);

  if (elements.commandSearch) {
    window.requestAnimationFrame(() => {
      elements.commandSearch.focus({ preventScroll: true });
      elements.commandSearch.select();
      window.setTimeout(() => {
        elements.commandSearch?.focus({ preventScroll: true });
        elements.commandSearch?.select();
      }, 40);
    });
  }
};

const closeCommandPalette = () => {
  if (!elements.commandPalette) {
    return;
  }

  elements.commandPalette.classList.remove('is-open');
  elements.commandPalette.setAttribute('aria-hidden', 'true');
  syncCommandPaletteExpandedState();

  if (elements.commandSearch) {
    elements.commandSearch.value = '';
  }

  elements.commandItems.forEach((item) => {
    item.hidden = false;
  });

  if (elements.commandEmptyState) {
    elements.commandEmptyState.hidden = true;
  }

  clearCommandSelection();
  resetCommandSelection();
};

const moveCommandSelection = (direction) => {
  setCommandInputMode('keyboard');

  const visibleItems = getVisibleCommandItems();
  if (!visibleItems.length) {
    return;
  }

  const currentIndex = visibleItems.findIndex((item) => item.classList.contains('is-active'));
  const nextIndex = currentIndex === -1
    ? 0
    : (currentIndex + direction + visibleItems.length) % visibleItems.length;

  const nextItem = visibleItems[nextIndex];
  setKeyboardCommandItem(nextItem);
  nextItem.scrollIntoView({ block: 'nearest' });
};

const triggerActiveCommand = () => {
  const activeItem = getActiveCommandItem();
  if (activeItem) {
    activeItem.click();
  }
};

const handleCommandPaletteKeydown = (event) => {
  if (!elements.commandPalette?.classList.contains('is-open')) {
    return;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveCommandSelection(1);
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveCommandSelection(-1);
    return;
  }

  if (event.key === 'Enter' && event.target === elements.commandSearch) {
    event.preventDefault();
    triggerActiveCommand();
  }
};

if (elements.commandPanel) {
  elements.commandPanel.setAttribute('tabindex', '-1');
}

if (elements.commandSearch) {
  elements.commandSearch.setAttribute('spellcheck', 'false');
  elements.commandSearch.setAttribute('aria-label', 'Filter commands');
}

if (elements.commandEmptyState) {
  elements.commandEmptyState.hidden = true;
  elements.commandEmptyState.setAttribute('aria-live', 'polite');
}

if (elements.commandPaletteTrigger) {
  elements.commandPaletteTrigger.setAttribute('aria-expanded', 'false');
}

elements.commandItems.forEach((item) => {
  item.addEventListener('pointermove', () => setPointerCommandItem(item));
});

window.addEventListener('keydown', handleCommandPaletteKeydown);


if (elements.commandPanel) {
  elements.commandPanel.addEventListener('click', (event) => {
    const item = event.target instanceof HTMLElement ? event.target.closest('[data-command-item], #command-copy-link') : null;
    if (item instanceof HTMLElement) {
      setActiveCommandItem(item);
    }
  });
}

if (elements.commandSearch) {
  elements.commandSearch.addEventListener('focus', () => {
    setCommandInputMode('keyboard');
    if (!getActiveCommandItem()) {
      setDefaultActiveCommandItem();
    } else {
      setActiveCommandItem(getActiveCommandItem());
    }
  });
}

if (elements.commandPanel) {
  elements.commandPanel.addEventListener('mouseleave', () => {
    if (state.commandInputMode === 'pointer') {
      setDefaultActiveCommandItem();
    }
  });
}

if (elements.commandBackdrop) {
  elements.commandBackdrop.addEventListener('mouseenter', () => {
    if (state.commandInputMode === 'pointer') {
      clearCommandSelection();
    }
  });
}

if (elements.commandBackdrop) {
  elements.commandBackdrop.addEventListener('mousedown', closeCommandPalette);
}

if (elements.commandPanel) {
  elements.commandPanel.addEventListener('mousedown', (event) => {
    event.stopPropagation();
  });
}

resetCommandSelection();
filterCommands('');
syncCommandPaletteExpandedState();

if (elements.commandItems.length) {
  elements.commandItems.forEach((item) => item.setAttribute('role', item.tagName === 'BUTTON' ? 'button' : 'link'));
}

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Recently';
  }

  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getRepoAccent = (repo) => {
  if (repo.stargazers_count > 0) return 'Featured';
  if ((repo.language || '').toLowerCase() === 'java') return 'Java';
  if ((repo.language || '').toLowerCase() === 'html') return 'Web';
  return 'Active';
};

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const renderRepos = (repos) => {
  if (!elements.profile.repoList) {
    return;
  }

  const visibleRepos = repos
    .filter((repo) => !repo.fork)
    .sort((a, b) => {
      if ((b.stargazers_count || 0) !== (a.stargazers_count || 0)) {
        return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      }
      return new Date(b.updated_at) - new Date(a.updated_at);
    })
    .slice(0, 5);

  if (!visibleRepos.length) {
    elements.profile.repoList.innerHTML = `
      <article class="repo-item repo-loading">
        <div>
          <strong>No public repositories found.</strong>
          <p>GitHub returned an empty repository list for now.</p>
        </div>
      </article>
    `;
    return;
  }

  elements.profile.repoList.innerHTML = visibleRepos
    .map(
      (repo) => `
        <article class="repo-item">
          <div class="repo-main">
            <div>
              <span class="repo-badge">${escapeHtml(getRepoAccent(repo))}</span>
              <strong>${escapeHtml(repo.name)}</strong>
              <p>${escapeHtml(repo.description || 'No description provided.')}</p>
            </div>
            <a href="${repo.html_url}" target="_blank" rel="noreferrer">Open</a>
          </div>
          <div class="repo-meta">
            <span>${escapeHtml(repo.language || 'Unknown')}</span>
            <span>★ ${repo.stargazers_count}</span>
            <span>Updated ${formatDate(repo.updated_at)}</span>
          </div>
        </article>
      `
    )
    .join('');
};

const loadGitHubData = async () => {
  if (!elements.profile.status || !elements.profile.repoList) {
    return;
  }

  try {
    const [profileResponse, reposResponse] = await Promise.all([
      fetch('https://api.github.com/users/KremeCN'),
      fetch('https://api.github.com/users/KremeCN/repos?sort=updated&per_page=6'),
    ]);

    if (!profileResponse.ok || !reposResponse.ok) {
      throw new Error('GitHub API request failed');
    }

    const profile = await profileResponse.json();
    const repos = await reposResponse.json();

    if (elements.profile.avatar) elements.profile.avatar.src = profile.avatar_url;
    if (elements.profile.name) elements.profile.name.textContent = profile.name || profile.login;
    if (elements.profile.bio) elements.profile.bio.textContent = profile.bio || 'Enjoy coding.';
    if (elements.profile.repos) elements.profile.repos.textContent = profile.public_repos ?? '-';
    if (elements.profile.followers) elements.profile.followers.textContent = profile.followers ?? '-';
    if (elements.profile.following) elements.profile.following.textContent = profile.following ?? '-';
    if (elements.profile.location) elements.profile.location.textContent = profile.location || 'Unknown';

    if (elements.profile.profileLink && profile.html_url) {
      elements.profile.profileLink.href = profile.html_url;
      elements.profile.profileLink.textContent = profile.html_url.replace('https://', '');
    }

    elements.profile.status.textContent = 'Live data loaded / 数据已同步';
    renderRepos(Array.isArray(repos) ? repos : []);
  } catch {
    elements.profile.status.textContent = 'Live fetch unavailable / 实时拉取暂不可用';
    elements.profile.repoList.innerHTML = `
      <article class="repo-item repo-loading">
        <div>
          <strong>Unable to load live repositories.</strong>
          <p>Please retry later, or open the GitHub profile directly.</p>
        </div>
      </article>
    `;
  }
};

const updateLocalTime = () => {
  if (elements.localTime) {
    elements.localTime.textContent = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }
};

const updateLiveStatus = () => {
  if (!elements.liveStatusText) {
    return;
  }

  const hour = new Date().getHours();
  if (hour >= 1 && hour < 7) {
    elements.liveStatusText.textContent = 'Late-night mode · Building';
  } else if (hour >= 7 && hour < 18) {
    elements.liveStatusText.textContent = 'Online · Building';
  } else {
    elements.liveStatusText.textContent = 'Evening mode · Exploring';
  }
};

const setupObservers = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    },
    { threshold: 0.14 }
  );

  elements.revealItems.forEach((element) => observer.observe(element));
};

const setupTheme = () => {
  const storedTheme = window.localStorage.getItem('homepage-theme');
  applyTheme(storedTheme || 'dark');

  if (elements.themeToggleButton) {
    elements.themeToggleButton.addEventListener('click', toggleTheme);
  }
};

const setupBasics = () => {
  if (elements.year) {
    elements.year.textContent = new Date().getFullYear();
  }

  window.addEventListener('load', () => window.setTimeout(markPageReady, 240));
  window.addEventListener('pageshow', markPageReady);
  window.setTimeout(markPageReady, 1200);
};

const setupNavigation = () => {
  const updatePagePosition = () => {
    setActiveNav();
    updateScrollProgress();
    updateTopButton();
  };

  setActiveNav();
  updateScrollProgress();
  updateTopButton();
  window.addEventListener('scroll', updatePagePosition, { passive: true });
  window.addEventListener('resize', updatePagePosition);
  window.addEventListener('hashchange', setActiveNav);
  window.addEventListener('load', updatePagePosition);
};

const setupCommands = () => {
  filterCommands('');

  if (elements.commandSearch) {
    elements.commandSearch.addEventListener('input', () => {
      filterCommands(elements.commandSearch.value);
    });
  }

  if (elements.commandPaletteTrigger) {
    elements.commandPaletteTrigger.addEventListener('click', () => {
      if (elements.commandPalette?.classList.contains('is-open')) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    });
  }

  if (elements.commandBackdrop) {
    elements.commandBackdrop.addEventListener('click', closeCommandPalette);
  }

  elements.commandItems.forEach((item) => item.addEventListener('click', closeCommandPalette));

  if (elements.commandCopyLink) {
    elements.commandCopyLink.addEventListener('click', async () => {
      const success = await copyCurrentLink(false);
      if (success) {
        closeCommandPalette();
      }
    });
  }

  window.addEventListener('keydown', (event) => {
    const target = event.target;
    const isTypingTarget = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || (target instanceof HTMLElement && target.isContentEditable);

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (elements.commandPalette?.classList.contains('is-open')) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    }

    if (!isTypingTarget && event.key === '/') {
      event.preventDefault();
      openCommandPalette();
    }

    if (event.key === 'Escape') {
      closeCommandPalette();
      closeMobileNav();
    }
  });

  window.addEventListener('keydown', (event) => {
    const target = event.target;
    const isTypingTarget = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || (target instanceof HTMLElement && target.isContentEditable);

    if (!isTypingTarget && event.key.toLowerCase() === 'g') {
      window.open('https://github.com/KremeCN', '_blank', 'noopener,noreferrer');
    }
  });
};

const setupUtilities = () => {
  if (elements.copyLinkButton) {
    elements.copyLinkButton.addEventListener('click', () => {
      void copyCurrentLink(true);
    });
  }

  updateLocalTime();
  updateLiveStatus();
  window.setInterval(updateLocalTime, 1000);
  window.setInterval(updateLiveStatus, 60000);
};

const setupPointerEffects = () => {
  if (window.innerWidth <= 720) {
    resetPointerGlow();

    if (elements.floatingCard && !state.prefersReducedMotion) {
      const mobileBaseTilt = 'perspective(1200px) rotateY(-8deg) rotateX(4deg)';

      const updateMobileCardTilt = (touch) => {
        const rect = elements.floatingCard.getBoundingClientRect();
        const relativeX = ((touch.clientX - rect.left) / rect.width) - 0.5;
        const relativeY = ((touch.clientY - rect.top) / rect.height) - 0.5;
        const rotateY = -8 + (relativeX * 8);
        const rotateX = 4 + (relativeY * -8);
        const offsetX = relativeX * 6;
        const offsetY = relativeY * 6;
        elements.floatingCard.style.transform = `perspective(1200px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) translate3d(${offsetX}px, ${offsetY}px, 0)`;
      };

      elements.floatingCard.addEventListener('touchstart', (event) => {
        const touch = event.touches[0];
        if (touch) {
          updateMobileCardTilt(touch);
        }
      }, { passive: true });

      elements.floatingCard.addEventListener('touchmove', (event) => {
        const touch = event.touches[0];
        if (touch) {
          updateMobileCardTilt(touch);
        }
      }, { passive: true });

      elements.floatingCard.addEventListener('touchend', () => {
        elements.floatingCard.style.transform = mobileBaseTilt;
      }, { passive: true });

      elements.floatingCard.addEventListener('touchcancel', () => {
        elements.floatingCard.style.transform = mobileBaseTilt;
      }, { passive: true });
    }

    return;
  }

  if (state.prefersFinePointer && !state.prefersReducedMotion) {
    window.addEventListener('mousemove', updatePointerGlow);
  }

  window.addEventListener('mouseleave', resetPointerGlow);

  if (elements.floatingCard && state.prefersFinePointer && !state.prefersReducedMotion) {
    window.addEventListener('mousemove', (event) => {
      const { innerWidth, innerHeight } = window;
      const rotateY = ((event.clientX / innerWidth) - 0.5) * 10;
      const rotateX = (((event.clientY / innerHeight) - 0.5) * -1) * 10;
      const offsetX = ((event.clientX / innerWidth) - 0.5) * 10;
      const offsetY = ((event.clientY / innerHeight) - 0.5) * 10;

      elements.floatingCard.style.transform = `perspective(1200px) rotateY(${rotateY - 12}deg) rotateX(${rotateX + 6}deg) translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });

    window.addEventListener('mouseleave', () => {
      elements.floatingCard.style.transform = 'perspective(1200px) rotateY(-12deg) rotateX(6deg)';
    });

    elements.magneticButtons.forEach((button) => {
      button.addEventListener('mousemove', (event) => {
        const rect = button.getBoundingClientRect();
        const offsetX = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
        const offsetY = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
        button.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      });

      button.addEventListener('mouseleave', () => {
        button.style.transform = '';
      });
    });

    elements.interactiveCards.forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * 100;
        const py = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.12), rgba(255,255,255,0.04) 42%), rgba(255,255,255,0.03)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.background = '';
      });
    });
  }
};

const setupStarfield = () => {
  if (!elements.starfield || state.prefersReducedMotion) {
    return;
  }

  const context = elements.starfield.getContext('2d');
  const stars = [];
  const starCount = 140;
  let width = 0;
  let height = 0;
  let animationFrame = 0;

  const createStars = () => {
    stars.length = 0;
    for (let index = 0; index < starCount; index += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.6 + 0.2,
        alpha: Math.random() * 0.7 + 0.2,
        velocity: Math.random() * 0.18 + 0.03,
      });
    }
  };

  const resizeCanvas = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = window.devicePixelRatio || 1;
    elements.starfield.width = Math.floor(width * ratio);
    elements.starfield.height = Math.floor(height * ratio);
    elements.starfield.style.width = `${width}px`;
    elements.starfield.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    createStars();
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);

    stars.forEach((star) => {
      star.y += star.velocity;
      if (star.y > height + 2) {
        star.y = -4;
        star.x = Math.random() * width;
      }

      context.beginPath();
      context.fillStyle = `rgba(180, 210, 255, ${star.alpha})`;
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    });

    for (let i = 0; i < stars.length; i += 1) {
      const starA = stars[i];
      for (let j = i + 1; j < stars.length; j += 1) {
        const starB = stars[j];
        const dx = starA.x - starB.x;
        const dy = starA.y - starB.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 110) {
          context.beginPath();
          context.strokeStyle = `rgba(124, 156, 255, ${(1 - distance / 110) * 0.09})`;
          context.lineWidth = 1;
          context.moveTo(starA.x, starA.y);
          context.lineTo(starB.x, starB.y);
          context.stroke();
        }
      }
    }

    animationFrame = window.requestAnimationFrame(draw);
  };

  resizeCanvas();
  draw();
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('beforeunload', () => window.cancelAnimationFrame(animationFrame));
};

setupTheme();
setupBasics();
setupObservers();
setupNavigation();
setupAnchorScrolling();
setupMobileNavigation();
setupCommands();
setupUtilities();
setupPointerEffects();
setupStarfield();
void loadGitHubData();
