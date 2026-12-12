(function () {
  "use strict";

  const DATA = window.SCHOLAR_DATA;
  if (!DATA) return;

  const state = {
    lang: resolveInitialLang(),
    theme: resolveInitialTheme(),
    filter: "all",
    search: ""
  };

  let toastTimer = null;

  const ICONS = {
    mapPin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    mail:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>',
    scholar:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>',
    orcid:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="9" y1="10" x2="9" y2="16"></line><circle cx="9" cy="7.5" r="0.6" fill="currentColor"></circle><path d="M12.5 16v-6h2.2a2.8 2.8 0 0 1 0 5.6h-2.2"></path></svg>',
    globe:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="3" y1="12" x2="21" y2="12"></line><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"></path></svg>',
    copy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>',
    quote:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"></path><path d="M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"></path></svg>',
    code:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>'
  };

  function resolveInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get("lang");
      if (qLang === "zh" || qLang === "en") return qLang;
      const saved = localStorage.getItem("bingwei_lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch (_) {}
    return navigator.language && navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  function resolveInitialTheme() {
    try {
      const saved = localStorage.getItem("bingwei_theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function t(val) {
    if (val && typeof val === "object" && ("zh" in val || "en" in val)) {
      return val[state.lang] ?? val.en ?? val.zh ?? "";
    }
    return val ?? "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function highlightSelfAuthor(authorsStr) {
    const escaped = escapeHtml(authorsStr);
    return escaped.replace(/(Li,\s*B\.)/g, '<strong class="self-author">$1</strong>');
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("bingwei_theme", theme);
    } catch (_) {}
  }

  function setLang(lang) {
    state.lang = lang;
    try {
      localStorage.setItem("bingwei_lang", lang);
    } catch (_) {}
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    renderAll();
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 2200);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (_) {
      showToast(t(DATA.ui.copyFailed));
    }
    document.body.removeChild(ta);
  }

  function renderHeader() {
    document.title = t(DATA.meta.pageTitle);
    document.getElementById("brand-name").textContent = t(DATA.profile.brandName);

    const navKeys = ["about", "publications", "projects", "service", "education"];
    document.querySelectorAll("[data-section]").forEach((link) => {
      const key = link.getAttribute("data-section");
      if (navKeys.includes(key)) {
        link.textContent = t(DATA.ui.nav[key]);
      }
    });

    const skip = document.querySelector(".skip-link");
    if (skip) skip.textContent = t(DATA.ui.skipToContent);

    const zhBtn = document.getElementById("lang-zh");
    const enBtn = document.getElementById("lang-en");
    zhBtn.classList.toggle("active", state.lang === "zh");
    enBtn.classList.toggle("active", state.lang === "en");
    zhBtn.setAttribute("aria-pressed", String(state.lang === "zh"));
    enBtn.setAttribute("aria-pressed", String(state.lang === "en"));

    const themeBtn = document.getElementById("theme-toggle");
    themeBtn.title = t(DATA.ui.toggleTheme);
    themeBtn.setAttribute("aria-label", t(DATA.ui.toggleTheme));
  }

  function renderSidebar() {
    const p = DATA.profile;
    document.getElementById("scholar-name").textContent = t(p.name);
    document.getElementById("scholar-alt-name").textContent = t(p.altName);
    document.getElementById("scholar-role").textContent = t(p.role);
    document.getElementById("scholar-affiliation").textContent = t(p.affiliation);

    document.getElementById("meta-rows").innerHTML = `
      <div class="meta-row">${ICONS.mapPin}<span>${escapeHtml(t(p.location))}</span></div>
      <div class="meta-row">${ICONS.calendar}<span>${escapeHtml(t(p.expectedCompletion))}</span></div>
    `;

    document.getElementById("metrics-strip").innerHTML = p.metrics
      .map(
        (m) => `
        <div class="metric-item">
          <span class="metric-value">${escapeHtml(m.value)}</span>
          <span class="metric-label">${escapeHtml(t(m.label))}</span>
        </div>`
      )
      .join("");

    document.getElementById("contact-actions").innerHTML = `
      <div class="email-row">
        <a class="contact-link" href="mailto:${escapeHtml(p.email)}" title="${escapeHtml(p.email)}">
          <span class="contact-link-left">${ICONS.mail}<span>${escapeHtml(p.email)}</span></span>
        </a>
        <button type="button" class="copy-mini-btn" id="copy-email-btn" title="${escapeHtml(t(DATA.ui.copyEmail))}" aria-label="${escapeHtml(t(DATA.ui.copyEmail))}">
          ${ICONS.copy}
        </button>
      </div>
      <a class="contact-link" href="${escapeHtml(p.links.scholar)}" target="_blank" rel="noopener noreferrer">
        <span class="contact-link-left">${ICONS.scholar}<span>Google Scholar</span></span>
        <span class="contact-link-tag">↗</span>
      </a>
      <a class="contact-link" href="${escapeHtml(p.links.orcid)}" target="_blank" rel="noopener noreferrer">
        <span class="contact-link-left">${ICONS.orcid}<span>ORCID</span></span>
        <span class="contact-link-tag">${escapeHtml(p.links.orcidId)}</span>
      </a>
      <a class="contact-link" href="${escapeHtml(p.links.researchgate)}" target="_blank" rel="noopener noreferrer">
        <span class="contact-link-left">${ICONS.globe}<span>ResearchGate</span></span>
        <span class="contact-link-tag">↗</span>
      </a>
    `;

    document.getElementById("copy-email-btn").addEventListener("click", () => {
      copyToClipboard(p.email, t(DATA.ui.emailCopied));
    });

    document.getElementById("print-cv-label").textContent = t(DATA.ui.printCv);
  }

  function renderAbout() {
    document.getElementById("kicker-about").textContent = t(DATA.ui.sections.about.kicker);
    document.getElementById("heading-about").textContent = t(DATA.ui.sections.about.title);
    document.getElementById("bio-lead").textContent = t(DATA.about.lead);
    document.getElementById("bio-body").textContent = t(DATA.about.body);

    document.getElementById("heading-interests").textContent = t(DATA.ui.sections.interestsTitle);
    document.getElementById("interests-grid").innerHTML = DATA.interests
      .map(
        (item) => `
        <article class="interest-card">
          <h4 class="interest-title">${escapeHtml(t(item.title))}</h4>
          <p class="interest-desc">${escapeHtml(t(item.desc))}</p>
        </article>`
      )
      .join("");
  }

  function getFilteredPublications() {
    const q = state.search.trim().toLowerCase();
    return DATA.publications.filter((pub) => {
      if (state.filter === "first" && pub.authorship !== "first") return false;
      if (state.filter === "ssci_sci" && pub.category !== "ssci_sci") return false;
      if (state.filter === "cssci" && pub.category !== "cssci") return false;

      if (q) {
        const haystack = [
          pub.title,
          pub.titleZh || "",
          pub.authors,
          pub.journal,
          pub.journalZh || "",
          pub.year,
          pub.indexBadge,
          (pub.keywords || []).join(" ")
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }

  function renderPubFilters() {
    const counts = {
      all: DATA.publications.length,
      first: DATA.publications.filter((p) => p.authorship === "first").length,
      ssci_sci: DATA.publications.filter((p) => p.category === "ssci_sci").length,
      cssci: DATA.publications.filter((p) => p.category === "cssci").length
    };

    const tabs = [
      { id: "all", label: t(DATA.ui.filters.all), count: counts.all },
      { id: "first", label: t(DATA.ui.filters.first), count: counts.first },
      { id: "ssci_sci", label: t(DATA.ui.filters.ssciSci), count: counts.ssci_sci },
      { id: "cssci", label: t(DATA.ui.filters.cssci), count: counts.cssci }
    ];

    const container = document.getElementById("pub-filters");
    container.innerHTML = tabs
      .map(
        (tab) => `
        <button type="button" role="tab" aria-selected="${state.filter === tab.id}" class="filter-tab ${state.filter === tab.id ? "active" : ""}" data-filter="${tab.id}">
          <span>${escapeHtml(tab.label)}</span>
          <span class="filter-count">${tab.count}</span>
        </button>`
      )
      .join("");

    container.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.getAttribute("data-filter");
        renderPubFilters();
        renderPubList();
      });
    });

    const searchInput = document.getElementById("pub-search");
    searchInput.placeholder = t(DATA.ui.searchPlaceholder);
  }

  function renderPubList() {
    const listEl = document.getElementById("pub-list");
    const items = getFilteredPublications();

    if (items.length === 0) {
      listEl.innerHTML = `<div class="pub-empty">${escapeHtml(t(DATA.ui.noPublications))}</div>`;
      return;
    }

    listEl.innerHTML = items
      .map((pub) => {
        const indexClass =
          pub.indexBadge === "SCI"
            ? "badge-sci"
            : pub.indexBadge === "CSSCI"
            ? "badge-cssci"
            : "badge-ssci";
        const roleClass = pub.authorship === "first" ? "badge-first" : "badge-second";
        const roleText =
          pub.authorship === "first"
            ? t(DATA.ui.authorship.first)
            : t(DATA.ui.authorship.second);

        const doiUrl = pub.doi ? `https://doi.org/${pub.doi}` : "";
        const titleHtml = doiUrl
          ? `<a href="${escapeHtml(doiUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.title)}</a>`
          : escapeHtml(pub.title);

        const zhSubtitle =
          pub.titleZh
            ? `<p class="pub-subtitle-zh">${escapeHtml(pub.titleZh)}</p>`
            : "";

        const venueDetail = pub.venueDetails ? `, ${escapeHtml(pub.venueDetails)}` : "";
        const journalDisplay =
          state.lang === "zh" && pub.journalZh
            ? `<em>${escapeHtml(pub.journal)}</em>（${escapeHtml(pub.journalZh)}）`
            : `<em>${escapeHtml(pub.journal)}</em>`;

        return `
          <article class="pub-card" data-pub-id="${escapeHtml(pub.id)}">
            <div class="pub-meta-top">
              <div class="pub-badges">
                <span class="badge ${indexClass}">${escapeHtml(pub.indexBadge)}</span>
                <span class="badge ${roleClass}">${escapeHtml(roleText)}</span>
              </div>
              <span class="pub-year">${escapeHtml(pub.year)}</span>
            </div>
            <h3 class="pub-title">${titleHtml}</h3>
            ${zhSubtitle}
            <p class="pub-authors">${highlightSelfAuthor(pub.authors)}</p>
            <p class="pub-venue">${journalDisplay}${venueDetail}.</p>
            <div class="pub-actions">
              ${
                doiUrl
                  ? `<a class="pub-btn pub-btn-doi" href="${escapeHtml(doiUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>DOI: ${escapeHtml(pub.doi)}</span></a>`
                  : ""
              }
              <button type="button" class="pub-btn" data-action="copy-apa" data-id="${escapeHtml(pub.id)}">
                ${ICONS.quote}<span>${escapeHtml(t(DATA.ui.copyApa))}</span>
              </button>
              <button type="button" class="pub-btn" data-action="toggle-bib" data-id="${escapeHtml(pub.id)}" aria-expanded="false">
                ${ICONS.code}<span>BibTeX</span>
              </button>
            </div>
            <div class="bibtex-drawer" id="bib-${escapeHtml(pub.id)}" hidden>
              <div class="bibtex-header">
                <span>BibTeX</span>
                <button type="button" class="bibtex-copy-btn" data-action="copy-bib" data-id="${escapeHtml(pub.id)}">${escapeHtml(t(DATA.ui.copyBib))}</button>
              </div>
              <pre class="bibtex-code">${escapeHtml(pub.bibtex)}</pre>
            </div>
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-action");
        const id = btn.getAttribute("data-id");
        const pub = DATA.publications.find((item) => item.id === id);
        if (!pub) return;

        if (action === "copy-apa") {
          copyToClipboard(pub.apa, t(DATA.ui.apaCopied));
        } else if (action === "copy-bib") {
          copyToClipboard(pub.bibtex, t(DATA.ui.bibCopied));
        } else if (action === "toggle-bib") {
          const drawer = document.getElementById(`bib-${id}`);
          if (!drawer) return;
          const willOpen = drawer.hidden;
          drawer.hidden = !willOpen;
          btn.setAttribute("aria-expanded", String(willOpen));
        }
      });
    });
  }

  function renderPublications() {
    document.getElementById("kicker-publications").textContent = t(
      DATA.ui.sections.publications.kicker
    );
    document.getElementById("heading-publications").textContent = t(
      DATA.ui.sections.publications.title
    );
    document.getElementById("pub-note").textContent = t(DATA.ui.sections.publications.note);

    renderPubFilters();
    renderPubList();

    const ur = DATA.underReview;
    document.getElementById("under-review-box").innerHTML = `
      <div class="under-review-left">
        <span class="under-review-label">${escapeHtml(t(DATA.ui.underReviewLabel))}</span>
        <span class="under-review-journal"><em>${escapeHtml(ur.journal)}</em></span>
      </div>
      <span class="under-review-pill">${escapeHtml(t(ur.status))}</span>
    `;
  }

  function renderProjects() {
    document.getElementById("kicker-projects").textContent = t(DATA.ui.sections.projects.kicker);
    document.getElementById("heading-projects").textContent = t(DATA.ui.sections.projects.title);

    document.getElementById("projects-list").innerHTML = DATA.projects
      .map(
        (proj) => `
        <article class="project-card">
          <div class="project-period">${escapeHtml(t(proj.period))}</div>
          <div>
            <div class="project-head">
              <h3 class="project-title">${escapeHtml(t(proj.title))}</h3>
              <span class="project-role-badge ${proj.isPi ? "pi" : ""}">${escapeHtml(t(proj.role))}</span>
            </div>
            <p class="project-meta">${escapeHtml(t(proj.sponsor))}</p>
          </div>
        </article>`
      )
      .join("");
  }

  function renderService() {
    document.getElementById("kicker-service").textContent = t(DATA.ui.sections.service.kicker);
    document.getElementById("heading-service").textContent = t(DATA.ui.sections.service.title);
    document.getElementById("service-intro").textContent = t(DATA.service.intro);

    document.getElementById("journals-grid").innerHTML = DATA.service.journals
      .map(
        (journal) => `
        <li class="journal-item">
          <span class="journal-dot" aria-hidden="true"></span>
          <span>${escapeHtml(journal)}</span>
        </li>`
      )
      .join("");
  }

  function renderEducationAndSkills() {
    document.getElementById("kicker-education").textContent = t(DATA.ui.sections.education.kicker);
    document.getElementById("heading-education").textContent = t(DATA.ui.sections.education.title);

    document.getElementById("education-timeline").innerHTML = DATA.education
      .map(
        (ed) => `
        <article class="timeline-item ${ed.current ? "current" : ""}">
          <div class="timeline-top">
            <h3 class="timeline-degree">${escapeHtml(t(ed.degree))}</h3>
            <span class="timeline-period">${escapeHtml(ed.period)}</span>
          </div>
          <p class="timeline-school">${escapeHtml(t(ed.institution))}</p>
          ${ed.note ? `<p class="timeline-note">${escapeHtml(t(ed.note))}</p>` : ""}
        </article>`
      )
      .join("");

    document.getElementById("heading-skills").textContent = t(DATA.ui.sections.skillsTitle);
    document.getElementById("skills-grid").innerHTML = DATA.skills
      .map(
        (group) => `
        <article class="skill-card">
          <h4 class="skill-cat">${escapeHtml(t(group.category))}</h4>
          <div class="skill-tags">
            ${group.items
              .map((item) => `<span class="skill-tag">${escapeHtml(t(item))}</span>`)
              .join("")}
          </div>
        </article>`
      )
      .join("");
  }

  function renderFooter() {
    document.getElementById("footer-copy").textContent = t(DATA.meta.copyright);
    document.getElementById("footer-updated").textContent = t(DATA.meta.lastUpdated);
  }

  function renderAll() {
    renderHeader();
    renderSidebar();
    renderAbout();
    renderPublications();
    renderProjects();
    renderService();
    renderEducationAndSkills();
    renderFooter();
  }

  function initEvents() {
    document.getElementById("lang-zh").addEventListener("click", () => setLang("zh"));
    document.getElementById("lang-en").addEventListener("click", () => setLang("en"));

    document.getElementById("theme-toggle").addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    document.getElementById("print-cv-btn").addEventListener("click", () => {
      window.print();
    });

    const searchInput = document.getElementById("pub-search");
    searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderPubList();
    });

    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    menuBtn.addEventListener("click", () => {
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      menuBtn.setAttribute("aria-expanded", String(willOpen));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Active nav highlight on scroll
    if ("IntersectionObserver" in window) {
      const sections = document.querySelectorAll("main section[id]");
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              document.querySelectorAll("[data-section]").forEach((el) => {
                el.classList.toggle("active", el.getAttribute("data-section") === id);
              });
            }
          });
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  applyTheme(state.theme);
  document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
  initEvents();
  renderAll();
})();
