(function () {
  'use strict';

  var ROUTES = [
    {
      title: 'Home',
      url: './index.html',
      description: 'Main landing page and platform overview',
      keywords: ['home', 'index', 'main', 'start', 'landing', 'adimplan', 'anasayfa']
    },
    {
      title: 'Pricing',
      url: './pricing.html',
      description: 'Subscription plans, features, and billing details',
      keywords: ['pricing', 'price', 'plan', 'plans', 'subscription', 'billing', 'cost', 'fiyat']
    },
    {
      title: 'Login',
      url: './login.html',
      description: 'Sign in to your Adimplan account',
      keywords: ['login', 'signin', 'sign-in', 'auth', 'account', 'password', 'giris']
    },
    {
      title: 'Score Calculator',
      url: './puan-hesapla.html',
      description: 'Estimate exam scores and net results',
      keywords: ['score', 'calculator', 'calc', 'puan', 'hesapla', 'yks', 'tyt', 'ayt', 'net']
    },
    {
      title: 'Study Program',
      url: './program.html',
      description: 'Weekly study planner and schedule builder',
      keywords: ['study', 'program', 'schedule', 'planner', 'calendar', 'plan', 'ders']
    },
    {
      title: 'Optical Reader',
      url: './optical-reader.html',
      description: 'Scan and grade optical answer sheets',
      keywords: ['optical', 'reader', 'scanner', 'scan', 'omr', 'sheet', 'optik']
    },
    {
      title: 'Preference Robot',
      url: './tercih-robotu.html',
      description: 'Explore and compare university preferences',
      keywords: ['preference', 'robot', 'university', 'college', 'choice', 'tercih', 'robotu']
    },
    {
      title: 'Focus Tools',
      url: './odak-araclari.html',
      description: 'Pomodoro timer and distraction-free study tools',
      keywords: ['focus', 'tools', 'pomodoro', 'timer', 'stopwatch', 'odak', 'araclari']
    },
    {
      title: 'Blog',
      url: './blog.html',
      description: 'Study guides, exam strategies, and articles',
      keywords: ['blog', 'articles', 'posts', 'guides', 'news', 'tips']
    },
    {
      title: 'Student Portal',
      url: './student.html',
      description: 'Student dashboard, tasks, and progress tracking',
      keywords: ['student', 'portal', 'dashboard', 'learner', 'ogrenci']
    },
    {
      title: 'Parent Portal',
      url: './parent-portal.html',
      description: 'Parent overview of student progress and schedules',
      keywords: ['parent', 'portal', 'family', 'guardian', 'veli']
    }
  ];

  function tokenizePath(pathname) {
    return String(pathname || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(function (token) {
        return token.length > 1 && token !== 'html' && token !== 'htm' && token !== '404';
      });
  }

  function scoreRoute(route, tokens) {
    if (!tokens.length) return 0;
    var score = 0;
    var titleLower = route.title.toLowerCase();
    var urlLower = route.url.toLowerCase();

    tokens.forEach(function (token) {
      if (route.keywords.indexOf(token) !== -1) {
        score += 10;
        return;
      }
      if (titleLower.indexOf(token) !== -1 || urlLower.indexOf(token) !== -1) {
        score += 6;
        return;
      }
      route.keywords.forEach(function (kw) {
        if (kw.indexOf(token) !== -1 || token.indexOf(kw) !== -1) {
          score += 4;
        }
      });
    });

    return score;
  }

  function getSuggestedRoutes(pathname) {
    var tokens = tokenizePath(pathname);
    var scored = ROUTES.map(function (route) {
      return { route: route, score: scoreRoute(route, tokens) };
    }).filter(function (item) {
      return item.score > 0;
    });

    scored.sort(function (a, b) {
      return b.score - a.score;
    });

    if (scored.length > 0) {
      return {
        matched: true,
        items: scored.slice(0, 4).map(function (item) {
          return item.route;
        })
      };
    }

    return {
      matched: false,
      items: [ROUTES[0], ROUTES[4], ROUTES[3], ROUTES[2]]
    };
  }

  function filterRoutes(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return ROUTES;
    var parts = q.split(/\s+/).filter(Boolean);
    return ROUTES.filter(function (route) {
      var haystack = [
        route.title,
        route.description,
        route.url,
        route.keywords.join(' ')
      ]
        .join(' ')
        .toLowerCase();
      return parts.every(function (part) {
        return haystack.indexOf(part) !== -1;
      });
    });
  }

  function injectStyles() {
    if (document.getElementById('nfs-styles')) return;
    var style = document.createElement('style');
    style.id = 'nfs-styles';
    style.textContent = [
      '.nfs-card, .nfs-card * { box-sizing: border-box; max-width: 100%; }',
      '.nfs-card {',
      '  --nfs-surface: var(--surface, var(--ap-surface, #ffffff));',
      '  --nfs-surface-alt: var(--ap-surface-2, #f5f5f4);',
      '  --nfs-ink: var(--ink, var(--ap-ink, #1f2937));',
      '  --nfs-muted: #4b5563;',
      '  --nfs-brand: var(--brand, var(--ap-brand, #0d7a5f));',
      '  --nfs-border: var(--border, var(--ap-border, #d6d3d1));',
      '  margin-top: 24px;',
      '  padding: 20px 0 0;',
      '  border-top: 1px solid var(--nfs-border);',
      '  text-align: left;',
      '  color: var(--nfs-ink);',
      '  width: 100%;',
      '}',
      '@media (prefers-color-scheme: dark) {',
      '  .nfs-card {',
      '    --nfs-surface: var(--surface, #1e293b);',
      '    --nfs-surface-alt: #0f172a;',
      '    --nfs-ink: var(--ink, #f8fafc);',
      '    --nfs-muted: #cbd5e1;',
      '    --nfs-brand: var(--brand, #34d399);',
      '    --nfs-border: var(--border, #334155);',
      '  }',
      '}',
      'html.dark .nfs-card, body.dark .nfs-card, [data-theme="dark"] .nfs-card {',
      '  --nfs-surface: var(--surface, #1e293b);',
      '  --nfs-surface-alt: #0f172a;',
      '  --nfs-ink: var(--ink, #f8fafc);',
      '  --nfs-muted: #cbd5e1;',
      '  --nfs-brand: var(--brand, #34d399);',
      '  --nfs-border: var(--border, #334155);',
      '}',
      '.nfs-title {',
      '  margin: 0 0 6px;',
      '  font-size: 1.05rem;',
      '  font-weight: 700;',
      '  color: var(--nfs-ink);',
      '}',
      '.nfs-subtitle {',
      '  margin: 0 0 14px;',
      '  font-size: 0.875rem;',
      '  line-height: 1.45;',
      '  color: var(--nfs-muted);',
      '  overflow-wrap: anywhere;',
      '}',
      '.nfs-search-label {',
      '  display: block;',
      '  margin-bottom: 6px;',
      '  font-size: 0.85rem;',
      '  font-weight: 600;',
      '  color: var(--nfs-ink);',
      '}',
      '.nfs-search-input {',
      '  width: 100%;',
      '  padding: 10px 12px;',
      '  border: 1px solid var(--nfs-border);',
      '  border-radius: 10px;',
      '  background: var(--nfs-surface-alt);',
      '  color: var(--nfs-ink);',
      '  font: inherit;',
      '  font-size: 0.92rem;',
      '  margin-bottom: 16px;',
      '}',
      '.nfs-search-input::placeholder { color: var(--nfs-muted); opacity: 1; }',
      '.nfs-search-input:focus {',
      '  outline: 2px solid var(--nfs-brand);',
      '  outline-offset: 2px;',
      '}',
      '.nfs-section-heading {',
      '  margin: 0 0 8px;',
      '  font-size: 0.8rem;',
      '  font-weight: 700;',
      '  text-transform: uppercase;',
      '  letter-spacing: 0.04em;',
      '  color: var(--nfs-muted);',
      '}',
      '.nfs-list {',
      '  list-style: none;',
      '  margin: 0;',
      '  padding: 0;',
      '  display: grid;',
      '  grid-template-columns: 1fr;',
      '  gap: 8px;',
      '}',
      '.nfs-link {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 2px;',
      '  padding: 10px 12px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--nfs-border);',
      '  background: var(--nfs-surface);',
      '  color: var(--nfs-ink);',
      '  text-decoration: none;',
      '  transition: border-color 0.15s ease, background-color 0.15s ease;',
      '}',
      '.nfs-link:hover, .nfs-link:focus-visible {',
      '  border-color: var(--nfs-brand);',
      '  background: var(--nfs-surface-alt);',
      '  outline: 2px solid var(--nfs-brand);',
      '  outline-offset: 1px;',
      '}',
      '.nfs-link-title {',
      '  font-size: 0.92rem;',
      '  font-weight: 600;',
      '  color: var(--nfs-brand);',
      '}',
      '.nfs-link-desc {',
      '  font-size: 0.82rem;',
      '  color: var(--nfs-muted);',
      '}',
      '.nfs-empty {',
      '  margin: 4px 0 0;',
      '  padding: 12px;',
      '  border-radius: 10px;',
      '  border: 1px dashed var(--nfs-border);',
      '  font-size: 0.875rem;',
      '  color: var(--nfs-muted);',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function buildRouteList(items) {
    var ul = document.createElement('ul');
    ul.className = 'nfs-list';

    items.forEach(function (route) {
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.className = 'nfs-link';
      link.href = route.url;

      var titleSpan = document.createElement('span');
      titleSpan.className = 'nfs-link-title';
      titleSpan.textContent = route.title;

      var descSpan = document.createElement('span');
      descSpan.className = 'nfs-link-desc';
      descSpan.textContent = route.description;

      link.appendChild(titleSpan);
      link.appendChild(descSpan);
      li.appendChild(link);
      ul.appendChild(li);
    });

    return ul;
  }

  function initSuggester() {
    if (document.getElementById('nfs-quick-finder')) return;
    injectStyles();

    var host =
      document.querySelector('main.card') ||
      document.querySelector('main') ||
      document.body;

    var section = document.createElement('section');
    section.id = 'nfs-quick-finder';
    section.className = 'nfs-card';
    section.setAttribute('aria-labelledby', 'nfs-finder-title');

    var heading = document.createElement('h2');
    heading.id = 'nfs-finder-title';
    heading.className = 'nfs-title';
    heading.textContent = 'Quick Page Finder & Suggested Routes';

    var subtitle = document.createElement('p');
    subtitle.className = 'nfs-subtitle';
    var currentPath = window.location.pathname || '/';
    subtitle.textContent = 'Requested path "' + currentPath + '" was not found. Try a suggested route or search all pages below.';

    var label = document.createElement('label');
    label.className = 'nfs-search-label';
    label.setAttribute('for', 'nfs-search-input');
    label.textContent = 'Search pages and tools';

    var input = document.createElement('input');
    input.id = 'nfs-search-input';
    input.className = 'nfs-search-input';
    input.type = 'search';
    input.placeholder = 'Type a page name (e.g. Pricing, Focus, Blog)...';
    input.autocomplete = 'off';

    var resultsRegion = document.createElement('div');
    resultsRegion.setAttribute('aria-live', 'polite');

    var suggested = getSuggestedRoutes(currentPath);

    function render(query) {
      while (resultsRegion.firstChild) {
        resultsRegion.removeChild(resultsRegion.firstChild);
      }

      var trimmed = String(query || '').trim();
      var sectionLabel = document.createElement('p');
      sectionLabel.className = 'nfs-section-heading';

      if (trimmed) {
        var matches = filterRoutes(trimmed);
        sectionLabel.textContent = 'Search Results (' + matches.length + ')';
        resultsRegion.appendChild(sectionLabel);

        if (matches.length === 0) {
          var empty = document.createElement('p');
          empty.className = 'nfs-empty';
          empty.textContent = 'No matching pages found for "' + trimmed + '". Try another keyword.';
          resultsRegion.appendChild(empty);
          return;
        }
        resultsRegion.appendChild(buildRouteList(matches));
        return;
      }

      sectionLabel.textContent = suggested.matched
        ? 'Suggested Routes for This URL'
        : 'Popular Pages';
      resultsRegion.appendChild(sectionLabel);
      resultsRegion.appendChild(buildRouteList(suggested.items));
    }

    input.addEventListener('input', function (event) {
      render(event.target.value);
    });

    section.appendChild(heading);
    section.appendChild(subtitle);
    section.appendChild(label);
    section.appendChild(input);
    section.appendChild(resultsRegion);

    render('');
    host.appendChild(section);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSuggester);
  } else {
    initSuggester();
  }
})();
