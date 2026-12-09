// Interactive Controller for Ош Жаңы Базары

(function () {
  "use strict";

  const state = {
    lang: "ru",
    activePointId: "block-a",
    pointsCategory: "all",
    pointsQuery: "",
    transportType: "all",
    transportDistrict: "all",
    transportQuery: ""
  };

  // Canonical district tags mapped to RU / KY labels
  const DISTRICT_OPTIONS = [
    { key: "all", ru: "Все районы", ky: "Бардык аймактар" },
    { key: "Масалиева / Центр", ru: "Масалиева / Центр", ky: "Масалиев / Борбор" },
    { key: "Кольцо Ак-Тилек", ru: "Кольцо Ак-Тилек", ky: "Ак-Тилек айлампасы" },
    { key: "КПП Достук", ru: "КПП Достук", ky: "«Достук» КӨП" },
    { key: "ЦОН / Касымбекова", ru: "ЦОН / Касымбекова", ky: "КТБ / Касымбеков" },
    { key: "ОшТУ / Исанова", ru: "ОшТУ / Исанова", ky: "ОшТУ / Исанов" },
    { key: "ул. Ж. Раимбекова", ru: "ул. Ж. Раимбекова", ky: "Ж. Раимбеков көч." },
    { key: "Амир-Тимур", ru: "мкр. Амир-Тимур", ky: "Амир-Тимур кичи р-ну" },
    { key: "Сёла и пригороды", ru: "Сёла и пригороды", ky: "Айылдар жана конуштар" }
  ];

  // SVG Icons for Essentials Cards
  const ESSENTIAL_ICONS = {
    pin: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    parking: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`
  };

  // DOM References
  const el = {
    essentialsGrid: document.getElementById("essentialsGrid"),
    quickBlockStrip: document.getElementById("quickBlockStrip"),
    mapInspector: document.getElementById("mapInspector"),
    pointsGrid: document.getElementById("pointsGrid"),
    pointsSearch: document.getElementById("pointsSearch"),
    pointsFilterChips: document.getElementById("pointsFilterChips"),
    transportTypeTabs: document.getElementById("transportTypeTabs"),
    transportSearch: document.getElementById("transportSearch"),
    districtChips: document.getElementById("districtChips"),
    routesGrid: document.getElementById("routesGrid"),
    faqList: document.getElementById("faqList"),
    copyAddressBtn: document.getElementById("copyAddressBtn"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileNav: document.getElementById("mobileNav"),
    routeModal: document.getElementById("routeModal"),
    modalHeaderBadges: document.getElementById("modalHeaderBadges"),
    modalBody: document.getElementById("modalBody"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    toast: document.getElementById("toast")
  };

  function t(key) {
    return TRANSLATIONS[state.lang][key] || key;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getPointCode(p) {
    return state.lang === "ky" && p.codeKy ? p.codeKy : p.code;
  }

  // Update all static [data-i18n] nodes & inputs
  function applyTranslations() {
    document.documentElement.lang = state.lang;
    document.title = t("pageTitle");
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (TRANSLATIONS[state.lang][key] !== undefined) {
        node.textContent = TRANSLATIONS[state.lang][key];
      }
    });

    el.pointsSearch.placeholder = t("searchPointsPlaceholder");
    el.transportSearch.placeholder = t("trSearchPlaceholder");
    updateSvgLabels();
  }

  // Update key SVG labels when switching RU <-> KY
  function updateSvgLabels() {
    const svgLabels = {
      "block-g": state.lang === "ru"
        ? ["БЛОК G", "Оптовый двор", "Мука • Рис • Корма"]
        : ["G БЛОГУ", "Дүң короо", "Ун • Күрүч • Жем"],
      "block-f": state.lang === "ru"
        ? ["БЛОК F", "Электроника", "Авто • Телефоны"]
        : ["F БЛОГУ", "Электроника", "Авто • Телефон"],
      "block-a": state.lang === "ru"
        ? ["БЛОК A", "Овощи и Фрукты", "«Жаңы Тешик-Таш»"]
        : ["A БЛОГУ", "Жашылча-Жемиш", "«Жаңы Тешик-Таш»"],
      "block-b": state.lang === "ru"
        ? ["БЛОК B", "Мясо и Молочка", "Ветконтроль • Рыба"]
        : ["B БЛОГУ", "Эт жана Сүт", "Веткөзөмөл • Балык"],
      "block-c": state.lang === "ru"
        ? ["БЛОК C", "Одежда и Обувь", "Вещевой комплекс"]
        : ["C БЛОГУ", "Кийим-Кече", "Бут кийим • Кийим"],
      "food-court": state.lang === "ru"
        ? ["ФУД-КОРТ", "Чайхана и Еда", "Плов • Самса • Тандыр"]
        : ["ТАМАКТАНУУ", "Чайкана жана Аш", "Палоо • Самса • Нан"],
      "block-e": state.lang === "ru"
        ? ["БЛОК E", "Хозтовары", "Посуда • Инструмент"]
        : ["E БЛОГУ", "Чарба буюмдары", "Идиш-аяк • Шайман"],
      "block-d": state.lang === "ru"
        ? ["БЛОК D", "Ткани и Ковры", "Шторы • Көрпө-төшөк"]
        : ["D БЛОГУ", "Кездеме-Килем", "Парда • Көрпө-төшөк"]
    };

    Object.entries(svgLabels).forEach(([id, texts]) => {
      const group = document.querySelector(`.map-zone[data-id="${id}"]`);
      if (!group) return;
      const tNodes = group.querySelectorAll("text");
      texts.forEach((txt, idx) => {
        if (tNodes[idx]) tNodes[idx].textContent = txt;
      });
    });

    const byId = {
      svgNorthRoad: state.lang === "ru"
        ? "Северный подъезд • Оптовая разгрузка (P2)"
        : "Түндүк кирүү жолу • Дүң жүк түшүрүү (P2)",
      svgNorthGate: state.lang === "ru" ? "СЕВЕРНЫЕ ВОРОТА" : "ТҮНДҮК ДАРБАЗА",
      svgSouthGate: state.lang === "ru" ? "ГЛАВНЫЙ ВХОД (ЮГ)" : "БАШКЫ КИРЕ БЕРИШ (ТҮШТҮК)",
      svgWestGate: state.lang === "ru" ? "ЗАПАД" : "БАТЫШ",
      svgEastGate: state.lang === "ru" ? "ВОСТОК" : "ЧЫГЫШ",
      svgRoadLeft: state.lang === "ru" ? "← Кольцо «Ак-Тилек»" : "← «Ак-Тилек» айлампасы",
      svgRoadCenter: state.lang === "ru" ? "ул. Бекмамата Осмонова, 10/21" : "Бекмамат Осмонов көч., 10/21",
      svgRoadRight: state.lang === "ru" ? "ул. Г. Айтиева / Центр →" : "Г. Айтиев көч. / Борбор →",
      svgPinP2: state.lang === "ru" ? "Груз. парковка" : "Жүк парковкасы",
      svgPinMosque: state.lang === "ru" ? "Мечеть" : "Мечит",
      svgPinP1: state.lang === "ru" ? "P1 Парковка" : "P1 Парковка",
      svgPinMed: state.lang === "ru" ? "Мед/Милиция" : "Мед/Милиция",
      svgPinAdmin: state.lang === "ru" ? "Админ/Банк" : "Админ/Банк",
      svgPinWc: state.lang === "ru" ? "Санузлы" : "Даараткана",
      svgPinBus: state.lang === "ru"
        ? "🚌 Остановка «Жаңы Базар» (16 линий)"
        : "🚌 «Жаңы Базар» аялдамасы (16 каттам)"
    };

    Object.entries(byId).forEach(([id, txt]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = txt;
    });
  }

  // Render Quick Block Selector Strip (great on phone & desktop)
  function renderQuickBlockStrip() {
    el.quickBlockStrip.setAttribute(
      "aria-label",
      state.lang === "ru" ? "Быстрый выбор блока" : "Блокту тез тандоо"
    );
    el.quickBlockStrip.innerHTML = MARKET_POINTS.map((p) => {
      const active = p.id === state.activePointId ? "active" : "";
      return `
        <button type="button" class="quick-block-btn ${active}" data-quick-id="${p.id}">
          <span class="q-dot" style="background:${p.color}"></span>
          <span>${escapeHtml(getPointCode(p))}</span>
        </button>
      `;
    }).join("");
  }

  // Render Essentials Section
  function renderEssentials() {
    const cards = TRANSLATIONS[state.lang].essentialCards;
    el.essentialsGrid.innerHTML = cards
      .map(
        (card) => `
      <article class="essential-card">
        <div class="essential-icon">${ESSENTIAL_ICONS[card.icon] || ESSENTIAL_ICONS.pin}</div>
        <h3>${escapeHtml(card.title)}</h3>
        <p>${escapeHtml(card.text)}</p>
      </article>
    `
      )
      .join("");
  }

  // Render Map Inspector for Selected Point/Block
  function renderInspector() {
    const point = MARKET_POINTS.find((p) => p.id === state.activePointId) || MARKET_POINTS[0];
    const lang = state.lang;

    el.mapInspector.innerHTML = `
      <div class="inspector-top">
        <span class="inspector-badge" style="background:${point.color}">${escapeHtml(getPointCode(point))}</span>
        <span class="inspector-hours">${escapeHtml(t("inspectorHours"))}: ${escapeHtml(point.hours)}</span>
      </div>
      <h3 class="inspector-title">${escapeHtml(point.name[lang])}</h3>
      <p class="inspector-desc">${escapeHtml(point.desc[lang])}</p>
      <div class="inspector-meta">
        <div class="meta-row">
          <span>${escapeHtml(t("inspectorNearestGate"))}</span>
          <strong>${escapeHtml(point.gate[lang])}</strong>
        </div>
        <div class="meta-row">
          <span>${escapeHtml(t("inspectorRows"))}</span>
          <strong>${escapeHtml(point.rows[lang])}</strong>
        </div>
      </div>
      <div>
        <h4 class="inspector-goods-title">${escapeHtml(t("inspectorGoods"))}</h4>
        <ul class="goods-list">
          ${point.goods[lang].map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>
    `;

    // Sync active highlight on SVG
    document.querySelectorAll(".map-zone, .map-pin").forEach((node) => {
      node.classList.toggle("active", node.getAttribute("data-id") === point.id);
    });
  }

  // Render Market Points & Blocks Grid
  function renderPointsGrid() {
    const lang = state.lang;
    const query = state.pointsQuery.trim().toLowerCase();

    const filtered = MARKET_POINTS.filter((p) => {
      const catMatch =
        state.pointsCategory === "all" ||
        (state.pointsCategory === "blocks" && p.isBlock) ||
        p.category === state.pointsCategory;

      if (!catMatch) return false;
      if (!query) return true;

      const haystack = [
        p.code,
        p.name.ru,
        p.name.ky,
        p.shortTag.ru,
        p.shortTag.ky,
        p.desc.ru,
        p.desc.ky,
        ...p.goods.ru,
        ...p.goods.ky
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    if (!filtered.length) {
      el.pointsGrid.innerHTML = `<div class="empty-state">${escapeHtml(t("noPointsFound"))}</div>`;
      return;
    }

    el.pointsGrid.innerHTML = filtered
      .map((p) => {
        const isActive = p.id === state.activePointId;
        const previewTags = p.goods[lang].slice(0, 3);
        return `
        <article class="point-card ${isActive ? "active" : ""}" data-point-id="${p.id}" tabindex="0">
          <div class="point-card-head">
            <span class="point-code" style="background:${p.color}">${escapeHtml(getPointCode(p))}</span>
            <span class="point-time">${escapeHtml(p.hours)}</span>
          </div>
          <h3>${escapeHtml(p.name[lang])}</h3>
          <p>${escapeHtml(p.shortTag[lang])}</p>
          <div class="point-tags">
            ${previewTags.map((g) => `<span class="point-tag">${escapeHtml(g)}</span>`).join("")}
          </div>
        </article>
      `;
      })
      .join("");
  }

  function selectMarketPoint(pointId, scrollToInspector = false) {
    state.activePointId = pointId;
    renderQuickBlockStrip();
    renderInspector();
    renderPointsGrid();
    if (scrollToInspector && window.innerWidth < 1040) {
      el.mapInspector.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  // Render District Chips for Transport Filter
  function renderDistrictChips() {
    el.districtChips.innerHTML = DISTRICT_OPTIONS.map((d) => {
      const active = state.transportDistrict === d.key ? "active" : "";
      const label = state.lang === "ru" ? d.ru : d.ky;
      return `<button type="button" class="district-chip ${active}" data-district="${escapeHtml(d.key)}">${escapeHtml(label)}</button>`;
    }).join("");
  }

  // Render Transport Routes Grid
  function renderRoutesGrid() {
    const lang = state.lang;
    const query = state.transportQuery.trim().toLowerCase();

    const filtered = TRANSPORT_ROUTES.filter((r) => {
      if (state.transportType !== "all" && r.type !== state.transportType) return false;
      if (state.transportDistrict !== "all" && !r.districtTags.includes(state.transportDistrict)) return false;

      if (!query) return true;

      const haystack = [
        r.number,
        "№" + r.number,
        r.terminalA.ru,
        r.terminalA.ky,
        r.terminalB.ru,
        r.terminalB.ky,
        r.otherTerminal.ru,
        r.otherTerminal.ky,
        ...r.districtTags,
        ...r.roads.map((s) => s.ru + " " + s.ky)
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    if (!filtered.length) {
      el.routesGrid.innerHTML = `<div class="empty-state">${escapeHtml(t("trNoRoutesFound"))}</div>`;
      return;
    }

    const typeWord = {
      bus: lang === "ru" ? "Муниципальный автобус" : "Муниципалдык автобус",
      marshrutka: lang === "ru" ? "Маршрутка" : "Маршрутка"
    };

    el.routesGrid.innerHTML = filtered
      .map((r) => {
        const roadNames = r.roads.map((step) => step[lang]);
        const previewRoad = roadNames.join(" → ");
        const isTerminal = r.role === "terminal";

        return `
        <article class="route-card">
          <div class="route-card-top">
            <div class="route-identity">
              <span class="route-num ${r.type}">№${escapeHtml(r.number)}</span>
              <div>
                <div class="route-type-label">${escapeHtml(typeWord[r.type])}</div>
                <div class="route-schedule-mini">⏱ ${escapeHtml(r.interval)} • ${escapeHtml(r.hours)}</div>
              </div>
            </div>
            <span class="route-role-pill ${isTerminal ? "is-terminal" : ""}">
              ${escapeHtml(r.roleLabel[lang])}
            </span>
          </div>

          <div class="terminals-box">
            <div class="terminal-endpoints">
              <span>${escapeHtml(r.terminalA[lang])}</span>
              <span class="terminal-arrow">↔</span>
              <span>${escapeHtml(r.terminalB[lang])}</span>
            </div>
            <div class="other-terminal-row">
              <span>${escapeHtml(t("trOtherTerminal"))}:</span>
              <strong>${escapeHtml(r.otherTerminal[lang])}</strong>
            </div>
          </div>

          <div class="road-preview">
            <strong>${escapeHtml(t("trRoadPreview"))}</strong>
            ${escapeHtml(previewRoad)}
          </div>

          <div class="route-card-footer">
            <span class="route-schedule-mini">${escapeHtml(r.roads.length)} ${lang === "ru" ? "ключевых точек" : "негизги түйүн"}</span>
            <button type="button" class="btn-route-road" data-route-id="${r.id}">
              ${escapeHtml(t("trShowFullRoad"))} →
            </button>
          </div>
        </article>
      `;
      })
      .join("");
  }

  // Open Full Road Modal for a Route
  function openRouteModal(routeId) {
    const r = TRANSPORT_ROUTES.find((item) => item.id === routeId);
    if (!r) return;
    const lang = state.lang;

    const typeWord =
      r.type === "bus"
        ? lang === "ru"
          ? "Автобус"
          : "Автобус"
        : lang === "ru"
        ? "Маршрутка"
        : "Маршрутка";

    el.modalHeaderBadges.innerHTML = `
      <div class="route-identity">
        <span class="route-num ${r.type}">№${escapeHtml(r.number)}</span>
        <div>
          <div class="route-type-label">${escapeHtml(typeWord)} • ${escapeHtml(r.roleLabel[lang])}</div>
          <div class="route-schedule-mini">⏱ ${escapeHtml(r.interval)} • ${escapeHtml(r.hours)}</div>
        </div>
      </div>
    `;

    el.modalBody.innerHTML = `
      <h3 class="modal-route-title" id="modalRouteTitle">
        ${escapeHtml(r.terminalA[lang])} ↔ ${escapeHtml(r.terminalB[lang])}
      </h3>
      <div class="terminals-box">
        <div class="other-terminal-row">
          <span>${escapeHtml(t("modalTerminalA"))}:</span>
          <strong>${escapeHtml(r.terminalA[lang])}</strong>
        </div>
        <div class="other-terminal-row">
          <span>${escapeHtml(t("modalTerminalB"))}:</span>
          <strong>${escapeHtml(r.terminalB[lang])}</strong>
        </div>
      </div>
      <ol class="road-timeline">
        ${r.roads
          .map(
            (step) => `
          <li class="road-step ${step.isBazaar ? "is-bazaar" : ""}">
            ${escapeHtml(step[lang])}
          </li>
        `
          )
          .join("")}
      </ol>
    `;

    el.routeModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeRouteModal() {
    el.routeModal.hidden = true;
    document.body.style.overflow = "";
  }

  // Render FAQ Section
  function renderFaq() {
    const items = TRANSLATIONS[state.lang].guideItems;
    el.faqList.innerHTML = items
      .map(
        (item) => `
      <article class="faq-item">
        <h3>${escapeHtml(item.q)}</h3>
        <p>${escapeHtml(item.a)}</p>
      </article>
    `
      )
      .join("");
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  // Event Listeners
  function bindEvents() {
    // Language switch
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-lang");
        if (lang === state.lang) return;
        state.lang = lang;
        document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderAll();
      });
    });

    // Mobile Menu
    el.mobileMenuBtn.addEventListener("click", () => {
      const isHidden = el.mobileNav.hidden;
      el.mobileNav.hidden = !isHidden;
      el.mobileMenuBtn.setAttribute("aria-expanded", String(isHidden));
    });

    el.mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        el.mobileNav.hidden = true;
        el.mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Copy Address
    el.copyAddressBtn.addEventListener("click", () => {
      const addr = t("quickAddressValue");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(() => showToast(t("copiedAddress"))).catch(() => fallbackCopy(addr));
      } else {
        fallbackCopy(addr);
      }
    });

    // SVG Map Click & Keyboard Interaction
    document.querySelectorAll(".map-zone, .map-pin").forEach((node) => {
      const handler = () => {
        const id = node.getAttribute("data-id");
        if (id) selectMarketPoint(id, true);
      };
      node.addEventListener("click", handler);
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handler();
        }
      });
    });

    // Quick Block Strip Click
    el.quickBlockStrip.addEventListener("click", (e) => {
      const btn = e.target.closest(".quick-block-btn");
      if (!btn) return;
      const id = btn.getAttribute("data-quick-id");
      if (id) selectMarketPoint(id, false);
    });

    // Points Grid Card Click
    el.pointsGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".point-card");
      if (!card) return;
      const id = card.getAttribute("data-point-id");
      if (id) {
        selectMarketPoint(id, false);
        document.getElementById("map-section").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    // Points Filter Chips
    el.pointsFilterChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".filter-chip");
      if (!chip) return;
      state.pointsCategory = chip.getAttribute("data-cat");
      el.pointsFilterChips.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderPointsGrid();
    });

    // Points Search
    el.pointsSearch.addEventListener("input", (e) => {
      state.pointsQuery = e.target.value;
      renderPointsGrid();
    });

    // Transport Type Tabs
    el.transportTypeTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".type-tab");
      if (!tab) return;
      state.transportType = tab.getAttribute("data-type");
      el.transportTypeTabs.querySelectorAll(".type-tab").forEach((b) => b.classList.toggle("active", b === tab));
      renderRoutesGrid();
    });

    // District Chips
    el.districtChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".district-chip");
      if (!chip) return;
      state.transportDistrict = chip.getAttribute("data-district");
      renderDistrictChips();
      renderRoutesGrid();
    });

    // Transport Search
    el.transportSearch.addEventListener("input", (e) => {
      state.transportQuery = e.target.value;
      renderRoutesGrid();
    });

    // Open Route Road Modal
    el.routesGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-route-road");
      if (!btn) return;
      const id = btn.getAttribute("data-route-id");
      if (id) openRouteModal(id);
    });

    // Close Modal
    el.closeModalBtn.addEventListener("click", closeRouteModal);
    el.routeModal.addEventListener("click", (e) => {
      if (e.target === el.routeModal) closeRouteModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.routeModal.hidden) closeRouteModal();
    });
  }

  function fallbackCopy(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showToast(t("copiedAddress"));
    } catch (_) {
      showToast(text);
    }
    document.body.removeChild(temp);
  }

  function renderAll() {
    applyTranslations();
    renderEssentials();
    renderQuickBlockStrip();
    renderInspector();
    renderPointsGrid();
    renderDistrictChips();
    renderRoutesGrid();
    renderFaq();
  }

  // Initialize
  bindEvents();
  renderAll();
})();
