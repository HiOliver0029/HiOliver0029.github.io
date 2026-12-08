import { SITE_DATA } from "./data.js";

const state = {
  lang: localStorage.getItem("oliver_lang") || "zh",
  theme: localStorage.getItem("oliver_theme_v2") || "light",
  activeLens: "all",
  expFilter: "all",
  projCategory: "all",
  projSearch: "",
  activeProjectId: null,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function t(obj, field) {
  const key = state.lang === "zh" ? `${field}Zh` : `${field}En`;
  return obj[key] ?? obj[field] ?? "";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

async function copyEmail() {
  const email = SITE_DATA.profile.email;
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const input = document.createElement("input");
    input.value = email;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    input.remove();
  }
  showToast(SITE_DATA.ui[state.lang].hero.copied);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("oliver_theme_v2", state.theme);
}

function applyLangToggleUI() {
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  localStorage.setItem("oliver_lang", state.lang);
  $$("#lang-toggle .lang-opt").forEach((el) => {
    el.classList.toggle("active", el.dataset.lang === state.lang);
  });
}

function renderStaticCopy() {
  const copy = SITE_DATA.ui[state.lang];

  $("#brand-name").textContent = state.lang === "zh" ? "林席葦 Oliver" : "Oliver Lin";
  $("#brand-sub").textContent = copy.brandSub;

  $$("[data-nav]").forEach((link) => {
    const key = link.dataset.nav;
    if (copy.nav[key]) link.textContent = copy.nav[key];
  });

  // Hero
  $("#hero-badge").textContent = copy.hero.badge;
  $("#hero-title-prefix").textContent = copy.hero.titlePrefix;
  $("#hero-title-accent").textContent = copy.hero.titleAccent;
  $("#hero-headline").textContent = copy.hero.headline;
  $("#hero-subhead").textContent = copy.hero.subhead;
  $("#cta-projects").textContent = copy.hero.ctaProjects;
  $("#cta-cv-zh").textContent = copy.hero.ctaCvZh;
  $("#cta-cv-en").textContent = copy.hero.ctaCvEn;
  $("#cta-copy-email").textContent = copy.hero.ctaCopyEmail;

  // Profile Snapshot Card
  $("#card-name").textContent = state.lang === "zh" ? "林席葦 · Oliver Lin" : "Oliver Lin (Si-Wei)";
  $("#card-role").textContent =
    state.lang === "zh"
      ? "臺大資工碩二 · 醫學影像處理實驗室"
      : "NTU CSIE M.S. · Medical Image Lab";

  const facts =
    state.lang === "zh"
      ? [
          ["學歷", "臺大資工所碩士（2027/08 畢）· 臺大資管學士"],
          ["研究方向", "自監督醫學影像（JEPA）· 3D 分割 · LLM 安全"],
          ["實習經歷", "中研院資訊所 · 櫃買中心 TPEx · IBM"],
          ["國際交流", "荷蘭 Utrecht 交換 · 紐約金融科技學員 · 捷克團"],
        ]
      : [
          ["Education", "M.S. CSIE (Aug 2027) · B.S. IM, NTU (GPA 4.18)"],
          ["Research", "JEPA Self-Supervised Vision, 3D Medical AI, LLM Safety"],
          ["Internships", "Academia Sinica IIS · Taipei Exchange · IBM"],
          ["Global", "Utrecht Exchange (NL) · NY FinTech · Czechia"],
        ];

  $("#profile-facts").innerHTML = facts
    .map(
      ([k, v]) =>
        `<div class="fact-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`
    )
    .join("");

  // Metrics
  $("#metrics-grid").innerHTML = copy.metrics
    .map(
      (m) => `
      <div class="metric-card">
        <div class="metric-val">${escapeHtml(m.value)}</div>
        <div class="metric-label">${escapeHtml(m.label)}</div>
        <div class="metric-sub">${escapeHtml(m.sub)}</div>
      </div>`
    )
    .join("");

  // Section Headers
  $("#lens-eyebrow").textContent = copy.lensSection.eyebrow;
  $("#lens-title").textContent = copy.lensSection.title;
  $("#lens-subtitle").textContent = copy.lensSection.subtitle;

  $("#exp-eyebrow").textContent = copy.experienceSection.eyebrow;
  $("#exp-title").textContent = copy.experienceSection.title;
  $("#exp-subtitle").textContent = copy.experienceSection.subtitle;

  $("#proj-eyebrow").textContent = copy.projectsSection.eyebrow;
  $("#proj-title").textContent = copy.projectsSection.title;
  $("#proj-subtitle").textContent = copy.projectsSection.subtitle;
  $("#proj-search").placeholder = copy.projectsSection.searchPlaceholder;
  $("#projects-empty").textContent = copy.projectsSection.emptyState;

  $("#skills-eyebrow").textContent = copy.skillsSection.eyebrow;
  $("#skills-title").textContent = copy.skillsSection.title;
  $("#skills-subtitle").textContent = copy.skillsSection.subtitle;

  $("#honors-eyebrow").textContent = copy.honorsSection.eyebrow;
  $("#honors-title").textContent = copy.honorsSection.title;
  $("#honors-subtitle").textContent = copy.honorsSection.subtitle;
  $("#awards-heading").textContent = copy.honorsSection.awardsTitle;
  $("#global-heading").textContent = copy.honorsSection.globalTitle;
  $("#lang-heading").textContent = copy.honorsSection.langTitle;

  $("#contact-eyebrow").textContent = copy.contactSection.eyebrow;
  $("#contact-title").textContent = copy.contactSection.title;
  $("#contact-subtitle").textContent = copy.contactSection.subtitle;
  $("#contact-copy-btn").textContent = copy.contactSection.copyBtn;
  $("#contact-portfolio-btn").textContent = copy.contactSection.openPortfolio;

  $("#footer-note").textContent = copy.footer.note;
  $("#footer-updated").textContent = copy.footer.updated;
}

function renderLens() {
  const copy = SITE_DATA.ui[state.lang].lensSection;
  const tabsEl = $("#lens-tabs");
  tabsEl.innerHTML = SITE_DATA.lenses
    .map(
      (lens) => `
      <button
        type="button"
        class="lens-tab"
        role="tab"
        aria-selected="${lens.id === state.activeLens}"
        data-lens-id="${lens.id}"
      >
        <span aria-hidden="true">${lens.icon}</span>
        <span>${escapeHtml(t(lens, "label"))}</span>
      </button>`
    )
    .join("");

  const current = SITE_DATA.lenses.find((l) => l.id === state.activeLens) || SITE_DATA.lenses[0];
  const bullets = state.lang === "zh" ? current.bulletsZh : current.bulletsEn;

  $("#lens-panel").innerHTML = `
    <div class="lens-panel-grid">
      <div>
        <h3 class="lens-tagline">${escapeHtml(t(current, "tagline"))}</h3>
        <p class="lens-summary">${escapeHtml(t(current, "summary"))}</p>
        <button type="button" class="btn btn-primary" id="lens-jump-btn" data-filter="${current.filterCategory}">
          ${escapeHtml(copy.jumpToProjects)} ↓
        </button>
      </div>
      <div>
        <p class="lens-evidence-label">${escapeHtml(copy.highlightsLabel)}</p>
        <ul class="lens-bullets">
          ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
        </ul>
      </div>
    </div>
  `;

  $$("#lens-tabs .lens-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeLens = btn.dataset.lensId;
      renderLens();
    });
  });

  $("#lens-jump-btn")?.addEventListener("click", (e) => {
    const cat = e.currentTarget.dataset.filter;
    state.projCategory = cat;
    state.projSearch = "";
    $("#proj-search").value = "";
    $("#proj-search-clear").hidden = true;
    renderProjectFilters();
    renderProjects();
    $("#projects").scrollIntoView({ behavior: "smooth" });
  });
}

function renderTimeline() {
  const tabs = SITE_DATA.ui[state.lang].experienceSection.tabs;
  $("#exp-tabs").innerHTML = Object.entries(tabs)
    .map(
      ([key, label]) => `
      <button
        type="button"
        class="seg-btn"
        role="tab"
        aria-selected="${state.expFilter === key}"
        data-exp-filter="${key}"
      >${escapeHtml(label)}</button>`
    )
    .join("");

  $$("#exp-tabs .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.expFilter = btn.dataset.expFilter;
      renderTimeline();
    });
  });

  const items = SITE_DATA.timeline.filter(
    (item) => state.expFilter === "all" || item.type === state.expFilter
  );

  $("#timeline-list").innerHTML = items
    .map((item) => {
      const period = state.lang === "zh" ? item.periodZh : item.period;
      const bullets = state.lang === "zh" ? item.highlightsZh : item.highlightsEn;
      return `
        <article class="timeline-item" data-type="${item.type}">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-head">
            <span class="timeline-period">${escapeHtml(period)}</span>
            <span class="timeline-loc">${escapeHtml(t(item, "location"))}</span>
          </div>
          <h3 class="timeline-org">${escapeHtml(t(item, "org"))}</h3>
          <p class="timeline-role">${escapeHtml(t(item, "role"))}</p>
          <ul class="timeline-bullets">
            ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
          </ul>
          <div class="tag-row">
            ${item.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </article>`;
    })
    .join("");
}

function renderProjectFilters() {
  const cats = SITE_DATA.ui[state.lang].projectsSection.categories;
  $("#proj-filters").innerHTML = Object.entries(cats)
    .map(
      ([key, label]) => `
      <button
        type="button"
        class="filter-pill"
        role="tab"
        aria-selected="${state.projCategory === key}"
        data-cat="${key}"
      >${escapeHtml(label)}</button>`
    )
    .join("");

  $$("#proj-filters .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.projCategory = btn.dataset.cat;
      renderProjectFilters();
      renderProjects();
    });
  });
}

function renderProjects() {
  const copy = SITE_DATA.ui[state.lang].projectsSection;
  const q = state.projSearch.trim().toLowerCase();

  const filtered = SITE_DATA.projects.filter((p) => {
    const matchCat =
      state.projCategory === "all" || p.categories.includes(state.projCategory);
    if (!matchCat) return false;
    if (!q) return true;
    const haystack = [
      p.titleZh,
      p.titleEn,
      p.summaryZh,
      p.summaryEn,
      p.metricZh,
      p.metricEn,
      ...p.tags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const grid = $("#projects-grid");
  const empty = $("#projects-empty");

  if (filtered.length === 0) {
    grid.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = filtered
    .map((p) => {
      const seenTypes = new Set();
      const quickLinks = (p.links || [])
        .filter((lnk) => {
          if (seenTypes.has(lnk.type)) return false;
          seenTypes.add(lnk.type);
          return true;
        })
        .slice(0, 2);
      return `
        <article class="project-card" tabindex="0" role="button" data-project-id="${p.id}" aria-label="${escapeHtml(t(p, "title"))}">
          <div class="project-card-top">
            <span class="project-metric">${escapeHtml(t(p, "metric"))}</span>
            <span class="project-year">${escapeHtml(p.year)}</span>
          </div>
          <h3 class="project-title">${escapeHtml(t(p, "title"))}</h3>
          <p class="project-role">${escapeHtml(t(p, "role"))}</p>
          <p class="project-summary">${escapeHtml(t(p, "summary"))}</p>
          <div class="tag-row">
            ${p.tags.slice(0, 6).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
          <div class="project-card-footer">
            <span class="project-cta">${escapeHtml(copy.viewDetails)} →</span>
            <div class="project-quick-links">
              ${quickLinks
                .map((lnk) => {
                  const label = state.lang === "zh" ? lnk.labelZh : lnk.labelEn;
                  const shortText =
                    lnk.type === "github" ? "GitHub" : lnk.type === "video" ? "Demo" : "PDF";
                  return `<a class="quick-link" href="${lnk.url}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(label)}" onclick="event.stopPropagation()">${shortText}&nbsp;↗</a>`;
                })
                .join("")}
            </div>
          </div>
        </article>`;
    })
    .join("");

  $$("#projects-grid .project-card").forEach((card) => {
    const open = () => openProjectModal(card.dataset.projectId);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

function openProjectModal(projectId) {
  const project = SITE_DATA.projects.find((p) => p.id === projectId);
  if (!project) return;
  state.activeProjectId = projectId;

  const mCopy = SITE_DATA.ui[state.lang].modal;
  const approach = state.lang === "zh" ? project.approachZh : project.approachEn;
  const impact = state.lang === "zh" ? project.impactZh : project.impactEn;

  $("#modal-meta").textContent = `${project.year} · ${t(project, "metric")} · ${t(project, "role")}`;
  $("#modal-title").textContent = t(project, "title");

  let bodyHtml = `
    <div class="tag-row">
      ${project.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
    </div>
    <div>
      <h4 class="modal-section-title">${escapeHtml(mCopy.problem)}</h4>
      <p class="modal-text">${escapeHtml(t(project, "problem"))}</p>
    </div>
  `;

  if (project.pipeline && project.pipeline.length) {
    bodyHtml += `
      <div>
        <h4 class="modal-section-title">${escapeHtml(mCopy.architecture)}</h4>
        <div class="pipeline-flow">
          ${project.pipeline
            .map(
              (node) => `
              <div class="pipeline-node">
                <strong>${escapeHtml(node.step)}</strong>
                <span>${escapeHtml(state.lang === "zh" ? node.descZh : node.descEn)}</span>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  bodyHtml += `
    <div>
      <h4 class="modal-section-title">${escapeHtml(mCopy.approach)}</h4>
      <ul class="modal-list">
        ${approach.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
    <div>
      <h4 class="modal-section-title">${escapeHtml(mCopy.impact)}</h4>
      <ul class="modal-list">
        ${impact.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
  `;

  if (project.images && project.images.length) {
    bodyHtml += `
      <div>
        <h4 class="modal-section-title">${escapeHtml(mCopy.screenshots)}</h4>
        <div class="modal-images">
          ${project.images
            .map(
              (img) => `
              <figure class="modal-figure">
                <a href="${img.src}" target="_blank" rel="noopener noreferrer">
                  <img src="${img.src}" alt="${escapeHtml(state.lang === "zh" ? img.captionZh : img.captionEn)}" loading="lazy" />
                </a>
                <figcaption>${escapeHtml(state.lang === "zh" ? img.captionZh : img.captionEn)}</figcaption>
              </figure>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  if (project.links && project.links.length) {
    bodyHtml += `
      <div>
        <h4 class="modal-section-title">${escapeHtml(mCopy.links)}</h4>
        <div class="modal-links">
          ${project.links
            .map(
              (lnk) =>
                `<a href="${lnk.url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">${escapeHtml(
                  state.lang === "zh" ? lnk.labelZh : lnk.labelEn
                )} ↗</a>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  $("#modal-body").innerHTML = bodyHtml;
  const modal = $("#project-modal");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-dialog").focus();
}

function closeProjectModal() {
  state.activeProjectId = null;
  $("#project-modal").hidden = true;
  document.body.style.overflow = "";
}

function renderSkills() {
  $("#skills-grid").innerHTML = SITE_DATA.skillGroups
    .map(
      (grp) => `
      <div class="skill-card">
        <div class="skill-card-head">
          <span class="skill-icon" aria-hidden="true">${grp.icon}</span>
          <h3>${escapeHtml(t(grp, "title"))}</h3>
        </div>
        <div class="skill-pills">
          ${grp.items
            .map((item) => {
              const queryToken = item.split(/[ (/]/)[0];
              return `<button type="button" class="skill-pill" data-skill-query="${escapeHtml(queryToken)}">${escapeHtml(item)}</button>`;
            })
            .join("")}
        </div>
      </div>`
    )
    .join("");

  $$(".skill-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.skillQuery;
      state.projCategory = "all";
      state.projSearch = q;
      $("#proj-search").value = q;
      $("#proj-search-clear").hidden = false;
      renderProjectFilters();
      renderProjects();
      $("#projects").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderHonors() {
  const renderList = (items) =>
    items
      .map((item) => {
        const title = escapeHtml(t(item, "title"));
        const titleHtml = item.url
          ? `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${title}&nbsp;↗</a>`
          : title;
        return `
          <li class="honor-item">
            <span class="honor-year">${escapeHtml(item.year)}</span>
            <div>
              <h4 class="honor-title">${titleHtml}</h4>
              <p class="honor-desc">${escapeHtml(t(item, "desc"))}</p>
            </div>
          </li>`;
      })
      .join("");

  $("#awards-list").innerHTML = renderList(SITE_DATA.honors.awards);
  $("#global-list").innerHTML = renderList(SITE_DATA.honors.global);

  $("#lang-bars").innerHTML = SITE_DATA.honors.languages
    .map(
      (l) => `
      <div>
        <div class="lang-row-head">
          <strong>${escapeHtml(t(l, "name"))}</strong>
          <span>${escapeHtml(t(l, "level"))}</span>
        </div>
        <div class="lang-track" role="progressbar" aria-valuenow="${l.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(t(l, "name"))}">
          <div class="lang-fill" style="width: ${l.pct}%"></div>
        </div>
      </div>`
    )
    .join("");
}

function renderAll() {
  applyLangToggleUI();
  renderStaticCopy();
  renderLens();
  renderTimeline();
  renderProjectFilters();
  renderProjects();
  renderSkills();
  renderHonors();
  if (state.activeProjectId) {
    openProjectModal(state.activeProjectId);
  }
}

function setupEvents() {
  $("#lang-toggle").addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    renderAll();
  });

  $("#theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    applyTheme();
  });

  $("#cta-copy-email").addEventListener("click", copyEmail);
  $("#contact-copy-btn").addEventListener("click", copyEmail);

  const searchInput = $("#proj-search");
  const searchClear = $("#proj-search-clear");
  searchInput.addEventListener("input", (e) => {
    state.projSearch = e.target.value;
    searchClear.hidden = !state.projSearch;
    renderProjects();
  });
  searchClear.addEventListener("click", () => {
    state.projSearch = "";
    searchInput.value = "";
    searchClear.hidden = true;
    renderProjects();
    searchInput.focus();
  });

  // Modal close handlers
  $("#modal-close").addEventListener("click", closeProjectModal);
  $("#project-modal").addEventListener("click", (e) => {
    if (e.target.id === "project-modal") closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#project-modal").hidden) {
      closeProjectModal();
    }
  });

  // Mobile menu
  const menuBtn = $("#mobile-menu-btn");
  const mobileNav = $("#mobile-nav");
  menuBtn.addEventListener("click", () => {
    const isOpen = !mobileNav.hidden;
    mobileNav.hidden = isOpen;
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
  });
  $$("#mobile-nav a").forEach((a) => {
    a.addEventListener("click", () => {
      mobileNav.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  // Active nav highlight on scroll
  const sections = ["lens", "experience", "projects", "skills", "honors", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            $$("#desktop-nav a").forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }
}

// Init
applyTheme();
setupEvents();
renderAll();
