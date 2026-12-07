import { SITE_DATA } from "./data.js";

const state = {
  lang: localStorage.getItem("oliver_lang") || "zh",
  theme: localStorage.getItem("oliver_theme") || "dark",
  expFilter: "all",
  projCategory: "all",
  projSearch: "",
  activeProjectId: null,
  paletteIndex: 0,
  paletteItems: [],
  termHistory: [],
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
  localStorage.setItem("oliver_theme", state.theme);
}

function applyLangUI() {
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  localStorage.setItem("oliver_lang", state.lang);
  $$("#lang-toggle .lang-opt").forEach((el) => {
    el.classList.toggle("active", el.dataset.lang === state.lang);
  });
}

/* ---------------- Interactive Terminal ---------------- */
function runTerminalCommand(rawCmd, { scroll = true } = {}) {
  const cmd = rawCmd.trim();
  if (!cmd) return;
  const lower = cmd.toLowerCase();
  const zh = state.lang === "zh";

  if (lower === "clear" || lower === "cls") {
    state.termHistory = [];
    renderTerminal();
    return;
  }

  let output = "";

  if (lower === "whoami" || lower === "about") {
    output = zh
      ? `<span class="k">name:</span>      <span class="v">林席葦 (Oliver Lin)</span>
<span class="k">role:</span>      <span class="v">臺大資工所碩二 · 醫學影像處理實驗室 (2027/08 畢)</span>
<span class="k">bachelor:</span>  <span class="v">臺大資管系 GPA 4.18/4.3 (Top 8% · 校長獎 · 3×書卷獎)</span>
<span class="k">focus:</span>     <span class="s">3D 醫學影像 · LLM 安全 · GPU/HPC (CUDA/MPI/OpenMP) · 微服務自動化</span>
<span class="k">interns:</span>   <span class="v">中研院資訊所 (2026) · 櫃買中心 TPEx (2024) · IBM (2023)</span>
<span class="k">style:</span>     <span class="w">先把模糊問題問清楚，再用乾淨可驗證的程式碼交付。</span>`
      : `<span class="k">name:</span>      <span class="v">Oliver Lin (Si-Wei Lin / 林席葦)</span>
<span class="k">role:</span>      <span class="v">M.S. CSIE @ NTU · Medical Image Lab (grad. Aug 2027)</span>
<span class="k">bachelor:</span>  <span class="v">B.S. NTU IM · GPA 4.18/4.3 (Top 8% · President's Award)</span>
<span class="k">focus:</span>     <span class="s">3D Vision AI · LLM Safety · CUDA/MPI/OpenMP · Microservices</span>
<span class="k">interns:</span>   <span class="v">Academia Sinica IIS (2026) · TPEx (2024) · IBM (2023)</span>
<span class="k">style:</span>     <span class="w">Clarify messy requirements first, then ship verifiable code.</span>`;
  } else if (lower === "projects" || lower === "ls" || lower === "ls projects" || lower === "ls projects/") {
    output = SITE_DATA.projects
      .slice(0, 6)
      .map(
        (p) =>
          `<span class="s">▸</span> <span class="k">${escapeHtml(p.repo)}</span>  <span class="w">[${escapeHtml(t(p, "metric"))}]</span>`
      )
      .join("\n") +
      `\n<span class="m">${zh ? "→ 往下看 #projects 點任一張卡片即可檢視架構圖與截圖" : "→ Scroll to #projects and click any card for architecture & screenshots"}</span>`;
  } else if (lower === "skills" || lower === "stack") {
    output = SITE_DATA.skillGroups
      .map(
        (g) =>
          `<span class="k">${escapeHtml(g.key)}:</span> <span class="v">[${g.items.slice(0, 6).map(escapeHtml).join(", ")}]</span>`
      )
      .join("\n");
  } else if (lower === "git log" || lower === "timeline" || lower === "experience") {
    output = SITE_DATA.timeline
      .map(
        (item) =>
          `<span class="w">${item.hash}</span> <span class="s">(${item.branch})</span> ${escapeHtml(item.commitType)}: ${escapeHtml(t(item, "org"))}`
      )
      .join("\n");
  } else if (lower === "beyond" || lower === "life" || lower === "cat beyond_code.md") {
    output = zh
      ? `<span class="s">✈ 荷蘭 Utrecht 大學交換 (2025)</span> — 10 天新創工作坊、辦台灣之夜認識 50+ 國際友人
<span class="s">🗽 教育部百億圓夢計畫 (2026)</span> — 紐約金融科技學員
<span class="s">🇨🇿 臺大捷克創新創業見習團 (2025)</span> — 參訪歐洲百年企業與新創
<span class="s">🎤 臺大英語優良教學助理 &amp; 多國語言社副社長</span> — IELTS 7.0 (口說 7.5) / TOEIC 935`
      : `<span class="s">✈ Utrecht University Exchange (2025)</span> — 10-day startup workshop, hosted Taiwan Night (50+ friends)
<span class="s">🗽 MOE Youth Dream Fund (2026)</span> — New York FinTech Scholar
<span class="s">🇨🇿 Czechia Innovation Delegation (2025)</span> — European heritage industry &amp; startups
<span class="s">🎤 NTU Outstanding English TA &amp; Multilingual Society VP</span> — IELTS 7.0 (S 7.5) / TOEIC 935`;
  } else if (lower === "contact" || lower === "ping" || lower === "email") {
    output = `<span class="k">email:</span>    <a href="mailto:hellooliver1717@gmail.com">hellooliver1717@gmail.com</a>
<span class="k">github:</span>   <a href="https://github.com/HiOliver0029" target="_blank" rel="noopener noreferrer">github.com/HiOliver0029</a>
<span class="k">linkedin:</span> <a href="https://www.linkedin.com/in/si-wei-lin-cs-it-ds/" target="_blank" rel="noopener noreferrer">linkedin.com/in/si-wei-lin-cs-it-ds</a>
<span class="k">resume:</span>   <a href="assets/cv-zh.pdf" target="_blank" rel="noopener noreferrer">cv-zh.pdf</a> · <a href="assets/cv-en.pdf" target="_blank" rel="noopener noreferrer">cv-en.pdf</a>`;
  } else if (lower === "neofetch") {
    output = `<span class="k">OS:</span>        Taipei, Taiwan (UTC+8)
<span class="k">Kernel:</span>    NTU CSIE M.S. × NTU IM B.S.
<span class="k">Uptime:</span>    2021 – 2027 (Building AI &amp; Systems)
<span class="k">Shell:</span>     Python / C++ / CUDA / Docker / Linux
<span class="k">Languages:</span> Mandarin (Native) · English (IELTS 7.0 / TOEIC 935)`;
  } else if (lower === "en" || lower === "zh") {
    state.lang = lower;
    renderAll();
    return;
  } else if (lower === "theme") {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    output = `<span class="s">✓ switched theme to ${state.theme}</span>`;
  } else if (lower === "help" || lower === "?") {
    output = `<span class="k">Available commands:</span>
  <span class="s">whoami</span>    ${zh ? "30 秒快速認識林席葦" : "Quick intro to Oliver Lin"}
  <span class="s">projects</span>  ${zh ? "列出精選代表專案" : "List featured engineering projects"}
  <span class="s">skills</span>    ${zh ? "查看技術棧 JSON" : "Print technical stack"}
  <span class="s">git log</span>   ${zh ? "實習、研究與學歷紀錄" : "Career & education commit graph"}
  <span class="s">beyond</span>    ${zh ? "荷蘭交換、國際交流與生活面" : "Global exchange, awards & beyond code"}
  <span class="s">contact</span>   ${zh ? "Email / GitHub / LinkedIn / CV" : "Contact & resume links"}
  <span class="s">neofetch</span>  ${zh ? "系統規格風格個人摘要" : "System-style profile spec"}
  <span class="s">zh / en</span>   ${zh ? "切換網站語系" : "Switch website language"}
  <span class="s">theme</span>     ${zh ? "切換深淺色主題" : "Toggle dark / light mode"}
  <span class="s">clear</span>     ${zh ? "清除終端機畫面" : "Clear terminal"}`;
  } else {
    output = `<span class="w">zsh: command not found: ${escapeHtml(cmd)}</span>\n<span class="m">${
      zh ? "輸入 help 查看可用指令，或按 ⌘K 開啟快速搜尋。" : "Type `help` for available commands, or press ⌘K to search."
    }</span>`;
  }

  state.termHistory.push({ cmd, output });
  if (state.termHistory.length > 10) state.termHistory.shift();
  renderTerminal(scroll);
}

function renderTerminal(scrollToBottom = true) {
  const box = $("#terminal-output");
  const welcome = SITE_DATA.ui[state.lang].terminal.welcome;

  let html = `<div class="term-out"><span class="m"># ${escapeHtml(welcome)}</span></div>`;
  html += state.termHistory
    .map(
      (entry) => `
      <div class="term-entry">
        <div class="term-cmd-line"><span class="p-user">oliver@ntu-csie</span>:<span class="p-path">~</span>$ ${escapeHtml(entry.cmd)}</div>
        <div class="term-out">${entry.output}</div>
      </div>`
    )
    .join("");

  box.innerHTML = html;
  if (scrollToBottom) {
    box.scrollTop = box.scrollHeight;
  }
}

/* ---------------- Static Copy & Hero ---------------- */
function renderStaticCopy() {
  const copy = SITE_DATA.ui[state.lang];

  $$("[data-nav]").forEach((a) => {
    const key = a.dataset.nav;
    if (copy.nav[key]) a.textContent = copy.nav[key];
  });
  $("#cmd-hint-text").textContent = copy.cmdHint;

  // Hero
  $("#hero-status").textContent = copy.hero.status;
  $("#hero-greeting").textContent = copy.hero.greeting;
  $("#hero-name-main").textContent = copy.hero.nameMain;
  $("#hero-name-sub").textContent = copy.hero.nameSub;
  $("#hero-tagline").textContent = copy.hero.tagline;
  $("#hero-bio").textContent = copy.hero.bio;
  $("#hero-traits").innerHTML = copy.hero.traits
    .map((tr) => `<span class="trait-pill">${escapeHtml(tr)}</span>`)
    .join("");

  $("#cta-projects").textContent = copy.hero.ctaProjects;
  $("#cta-cv-zh").textContent = copy.hero.ctaCvZh;
  $("#cta-cv-en").textContent = copy.hero.ctaCvEn;
  $("#cta-copy-email").textContent = copy.hero.ctaCopy;

  // Terminal copy
  $("#terminal-title").textContent = copy.terminal.title;
  $("#terminal-input").placeholder = copy.terminal.placeholder;
  $("#terminal-run-btn").textContent = copy.terminal.runBtn;

  // 30s Quick Facts
  $("#quick-facts").innerHTML = copy.quickFacts
    .map(
      (f) => `
      <div class="quick-card">
        <div class="quick-key">// ${escapeHtml(f.key)}</div>
        <h2 class="quick-label">${escapeHtml(f.label)}</h2>
        <p class="quick-val">${escapeHtml(f.value)}</p>
      </div>`
    )
    .join("");

  // Metrics
  $("#metrics-grid").innerHTML = copy.metrics
    .map(
      (m) => `
      <div class="metric-tile">
        <span class="metric-val">${escapeHtml(m.value)}</span>
        <span class="metric-label">${escapeHtml(m.label)}</span>
        <span class="metric-sub">${escapeHtml(m.sub)}</span>
      </div>`
    )
    .join("");

  // Section Headers
  $("#exp-cmd").textContent = copy.timelineSection.cmd;
  $("#exp-title").textContent = copy.timelineSection.title;
  $("#exp-sub").textContent = copy.timelineSection.subtitle;

  $("#proj-cmd").textContent = copy.projectsSection.cmd;
  $("#proj-title").textContent = copy.projectsSection.title;
  $("#proj-sub").textContent = copy.projectsSection.subtitle;
  $("#proj-search").placeholder = copy.projectsSection.searchPlaceholder;
  $("#projects-empty").textContent = copy.projectsSection.emptyState;

  $("#skills-cmd").textContent = copy.skillsSection.cmd;
  $("#skills-title").textContent = copy.skillsSection.title;
  $("#skills-sub").textContent = copy.skillsSection.subtitle;

  $("#beyond-cmd").textContent = copy.beyondSection.cmd;
  $("#beyond-title").textContent = copy.beyondSection.title;
  $("#beyond-sub").textContent = copy.beyondSection.subtitle;
  $("#awards-heading").textContent = copy.beyondSection.awardsTitle;
  $("#global-heading").textContent = copy.beyondSection.globalTitle;
  $("#lang-heading").textContent = copy.beyondSection.langTitle;

  $("#contact-cmd").textContent = copy.contactSection.cmd;
  $("#contact-title").textContent = copy.contactSection.title;
  $("#contact-sub").textContent = copy.contactSection.subtitle;
  $("#contact-copy-btn").textContent = copy.contactSection.copyBtn;
  $("#contact-portfolio-btn").textContent = copy.contactSection.openPortfolio;
  $("#contact-video-btn").textContent = copy.contactSection.watchIntro;

  $("#palette-input").placeholder = copy.palette.placeholder;

  $("#footer-left").textContent = copy.footer.left;
  $("#footer-right").textContent = copy.footer.right;
}

/* ---------------- Git Log Timeline ---------------- */
function renderTimeline() {
  const tabs = SITE_DATA.ui[state.lang].timelineSection.tabs;
  $("#exp-tabs").innerHTML = Object.entries(tabs)
    .map(
      ([key, label]) => `
      <button type="button" class="seg-btn" role="tab" aria-selected="${state.expFilter === key}" data-exp="${key}">
        ${escapeHtml(label)}
      </button>`
    )
    .join("");

  $$("#exp-tabs .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.expFilter = btn.dataset.exp;
      renderTimeline();
    });
  });

  const items = SITE_DATA.timeline.filter(
    (item) => state.expFilter === "all" || item.type === state.expFilter
  );

  $("#timeline-list").innerHTML = items
    .map((item) => {
      const bullets = state.lang === "zh" ? item.highlightsZh : item.highlightsEn;
      const period = state.lang === "zh" ? item.periodFullZh : item.periodFullEn;
      return `
        <article class="commit-card" data-type="${item.type}">
          <span class="commit-node" aria-hidden="true"></span>
          <div class="commit-meta">
            <span class="commit-hash">${escapeHtml(item.hash)}</span>
            <span class="commit-branch">${escapeHtml(item.branch)}</span>
            <span class="commit-type">${escapeHtml(item.commitType)}</span>
            <span class="commit-date">${escapeHtml(period)} · ${escapeHtml(t(item, "location"))}</span>
          </div>
          <h3 class="commit-org">${escapeHtml(t(item, "org"))}</h3>
          <p class="commit-role">${escapeHtml(t(item, "role"))}</p>
          <ul class="commit-bullets">
            ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
          </ul>
          <div class="tag-row">
            ${item.tags.map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
          </div>
        </article>`;
    })
    .join("");
}

/* ---------------- Projects Grid ---------------- */
function renderProjectFilters() {
  const cats = SITE_DATA.ui[state.lang].projectsSection.categories;
  $("#proj-filters").innerHTML = Object.entries(cats)
    .map(
      ([key, label]) => `
      <button type="button" class="filter-pill" role="tab" aria-selected="${state.projCategory === key}" data-cat="${key}">
        ${escapeHtml(label)}
      </button>`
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
    const okCat = state.projCategory === "all" || p.categories.includes(state.projCategory);
    if (!okCat) return false;
    if (!q) return true;
    const hay = [p.repo, p.titleZh, p.titleEn, p.summaryZh, p.summaryEn, p.metricZh, p.metricEn, ...p.tags]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  const grid = $("#projects-grid");
  const empty = $("#projects-empty");

  if (!filtered.length) {
    grid.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = filtered
    .map((p) => {
      const quickLinks = (p.links || []).slice(0, 2);
      return `
        <article class="repo-card" tabindex="0" role="button" data-project-id="${p.id}" aria-label="${escapeHtml(t(p, "title"))}">
          <div class="repo-top">
            <span class="repo-slug">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8Z"/></svg>
              ${escapeHtml(p.repo)}
            </span>
            <span class="repo-year">${escapeHtml(p.year)}</span>
          </div>

          <h3 class="repo-title">${escapeHtml(t(p, "title"))}</h3>
          <span class="repo-metric">${escapeHtml(t(p, "metric"))}</span>
          <p class="repo-summary">${escapeHtml(t(p, "summary"))}</p>

          <div class="tag-row">
            ${p.tags.slice(0, 5).map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
          </div>

          <div class="repo-footer">
            <span class="repo-lang">
              <span class="lang-dot" style="background:${p.langColor}"></span>
              ${escapeHtml(p.langLabel)}
            </span>
            <div class="repo-actions">
              ${quickLinks
                .map(
                  (lnk) =>
                    `<a class="quick-link" href="${lnk.url}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${
                      lnk.type === "github" ? "Code" : lnk.type === "video" ? "Demo" : "PDF"
                    }&nbsp;↗</a>`
                )
                .join("")}
              <span class="inspect-cta">${escapeHtml(copy.viewDetails)} →</span>
            </div>
          </div>
        </article>`;
    })
    .join("");

  $$("#projects-grid .repo-card").forEach((card) => {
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

  $("#modal-meta").textContent = `${project.repo} · ${project.year} · ${t(project, "metric")}`;
  $("#modal-title").textContent = t(project, "title");

  let html = `
    <div class="tag-row">
      ${project.tags.map((tg) => `<span class="tag">${escapeHtml(tg)}</span>`).join("")}
    </div>
    <div>
      <h4 class="modal-sec-title">${escapeHtml(mCopy.problem)}</h4>
      <p class="modal-text">${escapeHtml(t(project, "problem"))}</p>
    </div>
  `;

  if (project.pipeline?.length) {
    html += `
      <div>
        <h4 class="modal-sec-title">${escapeHtml(mCopy.architecture)}</h4>
        <div class="pipeline-flow">
          ${project.pipeline
            .map(
              (n) => `
              <div class="pipeline-node">
                <strong>${escapeHtml(n.step)}</strong>
                <span>${escapeHtml(state.lang === "zh" ? n.descZh : n.descEn)}</span>
              </div>`
            )
            .join("")}
        </div>
      </div>`;
  }

  html += `
    <div>
      <h4 class="modal-sec-title">${escapeHtml(mCopy.approach)}</h4>
      <ul class="modal-list">${approach.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
    </div>
    <div>
      <h4 class="modal-sec-title">${escapeHtml(mCopy.impact)}</h4>
      <ul class="modal-list">${impact.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
    </div>
  `;

  if (project.images?.length) {
    html += `
      <div>
        <h4 class="modal-sec-title">${escapeHtml(mCopy.screenshots)}</h4>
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
      </div>`;
  }

  if (project.links?.length) {
    html += `
      <div>
        <h4 class="modal-sec-title">${escapeHtml(mCopy.links)}</h4>
        <div class="modal-links">
          ${project.links
            .map(
              (lnk) =>
                `<a href="${lnk.url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${escapeHtml(
                  state.lang === "zh" ? lnk.labelZh : lnk.labelEn
                )}&nbsp;↗</a>`
            )
            .join("")}
        </div>
      </div>`;
  }

  $("#modal-body").innerHTML = html;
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

/* ---------------- Tech Stack & Beyond Code ---------------- */
function renderSkills() {
  $("#skills-grid").innerHTML = SITE_DATA.skillGroups
    .map(
      (grp) => `
      <div class="stack-card">
        <div class="stack-key">"${escapeHtml(grp.key)}": [ ]</div>
        <h3>${escapeHtml(t(grp, "title"))}</h3>
        <div class="skill-pills">
          ${grp.items
            .map((item) => {
              const token = item.split(/[ (/]/)[0];
              return `<button type="button" class="skill-pill" data-skill-query="${escapeHtml(token)}">${escapeHtml(item)}</button>`;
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

function renderBeyond() {
  const renderList = (items) =>
    items
      .map((item) => {
        const title = escapeHtml(t(item, "title"));
        const titleHtml = item.url
          ? `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${title}&nbsp;↗</a>`
          : title;
        return `
          <li class="log-item">
            <span class="log-year">${escapeHtml(item.year)}</span>
            <div>
              <h4 class="log-title">${titleHtml}</h4>
              <p class="log-desc">${escapeHtml(t(item, "desc"))}</p>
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
        <div class="lang-head">
          <strong>${escapeHtml(t(l, "name"))}</strong>
          <span>${escapeHtml(t(l, "level"))}</span>
        </div>
        <div class="lang-track" role="progressbar" aria-valuenow="${l.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(t(l, "name"))}">
          <div class="lang-fill" style="width:${l.pct}%"></div>
        </div>
      </div>`
    )
    .join("");
}

/* ---------------- ⌘K Command Palette ---------------- */
function getPaletteActions() {
  const zh = state.lang === "zh";
  const g = SITE_DATA.ui[state.lang].palette.groups;
  const nav = SITE_DATA.ui[state.lang].nav;

  const items = [
    { group: g.nav, label: nav.about, hint: "#about", run: () => $("#about").scrollIntoView({ behavior: "smooth" }) },
    { group: g.nav, label: nav.timeline, hint: "#timeline", run: () => $("#timeline").scrollIntoView({ behavior: "smooth" }) },
    { group: g.nav, label: nav.projects, hint: "#projects", run: () => $("#projects").scrollIntoView({ behavior: "smooth" }) },
    { group: g.nav, label: nav.skills, hint: "#skills", run: () => $("#skills").scrollIntoView({ behavior: "smooth" }) },
    { group: g.nav, label: nav.beyond, hint: "#beyond", run: () => $("#beyond").scrollIntoView({ behavior: "smooth" }) },
    { group: g.nav, label: nav.contact, hint: "#contact", run: () => $("#contact").scrollIntoView({ behavior: "smooth" }) },
    {
      group: g.actions,
      label: zh ? "切換語系 (中 ↔ EN)" : "Switch Language (EN ↔ 中)",
      hint: "i18n",
      run: () => {
        state.lang = state.lang === "zh" ? "en" : "zh";
        renderAll();
      },
    },
    {
      group: g.actions,
      label: zh ? "切換深色 / 淺色主題" : "Toggle Dark / Light Theme",
      hint: "theme",
      run: () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        applyTheme();
      },
    },
    { group: g.actions, label: zh ? "複製 Email" : "Copy Email", hint: SITE_DATA.profile.email, run: copyEmail },
    { group: g.actions, label: "GitHub · HiOliver0029", hint: "external", run: () => window.open(SITE_DATA.profile.github, "_blank", "noopener") },
    { group: g.actions, label: zh ? "開啟中文履歷 PDF" : "Open Chinese CV (PDF)", hint: "pdf", run: () => window.open(SITE_DATA.profile.cvZh, "_blank", "noopener") },
    { group: g.actions, label: zh ? "開啟英文履歷 PDF" : "Open English CV (PDF)", hint: "pdf", run: () => window.open(SITE_DATA.profile.cvEn, "_blank", "noopener") },
  ];

  SITE_DATA.projects.forEach((p) => {
    items.push({
      group: g.projects,
      label: t(p, "title"),
      hint: p.repo,
      searchExtra: `${p.repo} ${p.tags.join(" ")}`,
      run: () => openProjectModal(p.id),
    });
  });

  return items;
}

function renderPalette(query = "") {
  const q = query.trim().toLowerCase();
  const all = getPaletteActions();
  const matched = q
    ? all.filter((item) => `${item.label} ${item.hint} ${item.searchExtra || ""}`.toLowerCase().includes(q))
    : all;

  state.paletteItems = matched;
  state.paletteIndex = 0;

  const listEl = $("#palette-list");
  if (!matched.length) {
    listEl.innerHTML = `<div class="palette-empty">${escapeHtml(SITE_DATA.ui[state.lang].palette.empty)}</div>`;
    return;
  }

  let html = "";
  let currentGroup = null;
  matched.forEach((item, idx) => {
    if (item.group !== currentGroup) {
      currentGroup = item.group;
      html += `<div class="palette-group-label">${escapeHtml(currentGroup)}</div>`;
    }
    html += `
      <button type="button" class="palette-item${idx === 0 ? " selected" : ""}" role="option" data-idx="${idx}">
        <span>${escapeHtml(item.label)}</span>
        <small>${escapeHtml(item.hint)}</small>
      </button>`;
  });
  listEl.innerHTML = html;

  $$("#palette-list .palette-item").forEach((btn) => {
    btn.addEventListener("click", () => executePaletteItem(Number(btn.dataset.idx)));
  });
}

function updatePaletteSelection() {
  $$("#palette-list .palette-item").forEach((btn) => {
    const active = Number(btn.dataset.idx) === state.paletteIndex;
    btn.classList.toggle("selected", active);
    if (active) btn.scrollIntoView({ block: "nearest" });
  });
}

function executePaletteItem(idx) {
  const item = state.paletteItems[idx];
  closePalette();
  if (item) item.run();
}

function openPalette() {
  const el = $("#cmd-palette");
  el.hidden = false;
  document.body.style.overflow = "hidden";
  const input = $("#palette-input");
  input.value = "";
  renderPalette("");
  input.focus();
}

function closePalette() {
  $("#cmd-palette").hidden = true;
  if ($("#project-modal").hidden) {
    document.body.style.overflow = "";
  }
}

/* ---------------- Master Render & Events ---------------- */
function renderAll() {
  applyLangUI();
  renderStaticCopy();
  renderTimeline();
  renderProjectFilters();
  renderProjects();
  renderSkills();
  renderBeyond();

  // Re-evaluate terminal history in the active language
  const prevCmds = state.termHistory
    .map((e) => e.cmd)
    .filter((c) => !["theme", "en", "zh"].includes(c.toLowerCase()));
  const cmdsToRun = prevCmds.length ? prevCmds : ["whoami"];
  state.termHistory = [];
  cmdsToRun.forEach((c) => runTerminalCommand(c, { scroll: false }));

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
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  $("#cta-copy-email").addEventListener("click", copyEmail);
  $("#contact-copy-btn").addEventListener("click", copyEmail);

  // Terminal form & quick buttons
  $("#terminal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#terminal-input");
    runTerminalCommand(input.value);
    input.value = "";
  });
  $$("#terminal-quick-cmds .term-chip").forEach((btn) => {
    btn.addEventListener("click", () => runTerminalCommand(btn.dataset.cmd));
  });

  // Project search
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

  // Case study modal
  $("#modal-close").addEventListener("click", closeProjectModal);
  $("#project-modal").addEventListener("click", (e) => {
    if (e.target.id === "project-modal") closeProjectModal();
  });

  // Command palette
  $("#cmd-trigger").addEventListener("click", openPalette);
  $("#cmd-palette").addEventListener("click", (e) => {
    if (e.target.id === "cmd-palette") closePalette();
  });
  $("#palette-input").addEventListener("input", (e) => renderPalette(e.target.value));
  $("#palette-input").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (state.paletteItems.length) {
        state.paletteIndex = (state.paletteIndex + 1) % state.paletteItems.length;
        updatePaletteSelection();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (state.paletteItems.length) {
        state.paletteIndex = (state.paletteIndex - 1 + state.paletteItems.length) % state.paletteItems.length;
        updatePaletteSelection();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      executePaletteItem(state.paletteIndex);
    }
  });

  // Global keyboard shortcuts (Cmd/Ctrl+K and Escape)
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("#cmd-palette").hidden) openPalette();
      else closePalette();
    } else if (e.key === "Escape") {
      if (!$("#cmd-palette").hidden) closePalette();
      else if (!$("#project-modal").hidden) closeProjectModal();
    }
  });

  // Mobile nav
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

  // Active nav highlight
  const sections = ["about", "timeline", "projects", "skills", "beyond", "contact"]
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

applyTheme();
setupEvents();
renderAll();
