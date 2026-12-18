/* Прототип «Без заграна» для Яндекс Путешествий. Одностраничное приложение без зависимостей. */
(() => {
  "use strict";

  /* ---------- Утилиты ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  const MONTHS_FULL = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
  const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const WD = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const d = (s) => new Date(s + "T00:00:00");
  const iso = (dt) => dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
  const rub = (n) => n.toLocaleString("ru-RU").replace(/[\s\u00a0\u202f]/g, "\u00a0") + "\u00a0₽";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function rangeLabel(from, to) {
    if (!from) return "";
    const a = d(from); if (!to) return a.getDate() + " " + MONTHS_SHORT[a.getMonth()];
    const b = d(to);
    return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]}` : `${a.getDate()} ${MONTHS_SHORT[a.getMonth()]} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]}`;
  }
  const rangeLong = (from, to) => { const a = d(from), b = d(to); return `${a.getDate()} ${MONTHS_SHORT[a.getMonth()]} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]}`; };
  const dayLabel = (s) => { const x = d(s); return `${WD[x.getDay()]}, ${x.getDate()} ${MONTHS_SHORT[x.getMonth()]}`; };
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Иконки ---------- */
  const I = {
    close: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    back: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>',
    bed: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5V9h-1.2a2 2 0 0 0-1.9-1.4h-2.2A2 2 0 0 0 12 9a2 2 0 0 0-1.7-1.4H8.1A2 2 0 0 0 6.2 9H5zM3 12.5A2.5 2.5 0 0 1 5.5 10h13a2.5 2.5 0 0 1 2.5 2.5V20h-2.6v-2H5.6v2H3z"/></svg>',
    plane: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="M21.4 3.2c.9.9.4 2.6-.7 3.7l-3.4 3.4 2 8.6c.1.4 0 .8-.3 1.1l-1 1c-.4.4-1.1.3-1.4-.2l-3.6-6.9-3.2 3.2.4 2.6c.1.3 0 .7-.3.9l-.7.7c-.4.4-1.1.3-1.3-.2l-1.6-3.1-3.1-1.6c-.5-.3-.6-.9-.2-1.3l.7-.7c.2-.3.6-.4.9-.3l2.6.4 3.2-3.2-6.9-3.6c-.5-.3-.6-1-.2-1.4l1-1c.3-.3.7-.4 1.1-.3l8.6 2 3.4-3.4c1.1-1.1 2.8-1.6 3.7-.7z"/></svg>',
    train: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="M7 2h10a3 3 0 0 1 3 3v10a3 3 0 0 1-2.2 2.9L19.5 21h-2.3l-1.4-3H8.2l-1.4 3H4.5l1.7-3.1A3 3 0 0 1 4 15V5a3 3 0 0 1 3-3zm-.5 3.5v4h11v-4zm1.5 7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
    party: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="M3.2 20.8 8 8.6l7.4 7.4zM12.5 3.2c.6.9.6 2.2 0 3.1l-1.2-.8c.3-.5.3-1.1 0-1.5zM20.8 11.5l-.8-1.2c.4-.3 1-.3 1.5 0l-.8 1.2zM17.6 2.9l1.3.6-1.7 3.6-1.3-.6zM21.1 6.4l.6 1.3-3.6 1.7-.6-1.3z"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="19.5" cy="13.8" r="1.1" fill="currentColor"/><circle cx="9.8" cy="3.5" r="1.1" fill="currentColor"/></svg>',
    passport: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="M6.5 2h10A2.5 2.5 0 0 1 19 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2zm5 4.2a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6zm-1.3 1.6c-.3.6-.5 1.4-.6 2.2H8.3a3 3 0 0 1 1.9-2.2zm2.6 0a3 3 0 0 1 1.9 2.2h-1.3c-.1-.8-.3-1.6-.6-2.2zM11.5 7.6c.3.4.6 1.3.7 2.4h-1.4c.1-1.1.4-2 .7-2.4zM8.3 11h1.3c.1.8.3 1.6.6 2.2A3 3 0 0 1 8.3 11zm2.5 0h1.4c-.1 1.1-.4 2-.7 2.4-.3-.4-.6-1.3-.7-2.4zm2.6 0h1.3a3 3 0 0 1-1.9 2.2c.3-.6.5-1.4.6-2.2zM8 17.2h7v1.6H8z"/></svg>',
    cal: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    person: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/></svg>',
    chev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
    chevL: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
    info: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5" stroke-linecap="round"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    heart: '<svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="M12 20.5s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 8.8 6c1.4 0 2.5.7 3.2 1.7.7-1 1.8-1.7 3.2-1.7a4.3 4.3 0 0 1 4.3 4.3c0 5.8-7.5 10.2-7.5 10.2z" opacity=".9"/></svg>',
    share: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>',
    seat: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 4v9a3 3 0 0 0 3 3h7M7 20h10M17 16v4"/></svg>',
    cloud: '<svg width="34" height="26" viewBox="0 0 34 26"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe3ea"/></linearGradient></defs><circle cx="25" cy="8" r="6" fill="#ffc83d"/><path d="M9 24a7 7 0 0 1-.6-14A9 9 0 0 1 25.7 13 5.5 5.5 0 0 1 25 24z" fill="url(#cg)" stroke="#e3e6ec"/></svg>',
    snow: '<svg width="34" height="28" viewBox="0 0 34 28"><path d="M9 18a7 7 0 0 1-.6-14A9 9 0 0 1 25.7 7 5.5 5.5 0 0 1 25 18z" fill="#eef1f6" stroke="#e1e5eb"/><g fill="#8fc3f0"><circle cx="11" cy="23" r="2"/><circle cx="18" cy="25" r="2"/><circle cx="25" cy="23" r="2"/></g></svg>',
  };
  const TABS = [
    { id: "stay", label: "Жильё", icon: I.bed },
    { id: "avia", label: "Авиа", icon: I.plane },
    { id: "train", label: "Поезда", icon: I.train },
    { id: "weekend", label: "Выходные", icon: I.party },
    { id: "bz", label: "Без заграна", icon: I.passport },
  ];

  /* ---------- Состояние (сохраняется на время сессии) ---------- */
  const KEY = "bz-proto-state-v1";
  const fresh = () => ({
    bz: { ...DEMO.defaults },
    stay: { kind: "any", city: "Казань", from: "2026-12-12", to: "2026-12-14", guests: 2 },
    avia: { fromCity: "Москва", toCity: "Стамбул", from: "2026-12-18", to: "2026-12-22", pax: 1 },
    train: { fromCity: "Москва", toCity: "Санкт-Петербург", from: "2026-12-05", pax: 1 },
    weekend: { city: "", from: "2026-11-28", to: "2026-11-29", adults: 2 },
    lastTab: "stay",
    profile: { hasPassport: false }, // демо: в профиле нет загранпаспорта → целевая аудитория
    onbDismissed: false,
    room: null, // открытая комната «Куда летим?»
    // Остальные комнаты пользователя. Демо: одна прошедшая поездка, чтобы было видно архив
    rooms: [{ id: "r-sep", stage: "live", size: 3, from: "2026-09-12", to: "2026-09-14", myPassport: "internal", picked: ["kzn", "kgd", "mmk"], deckIds: ["kzn", "kgd", "mmk"],
      myLikes: ["kzn", "kgd"], joined: { kate: true, anya: true, dima: false, lesha: false }, dima: null, nudged: true, last: null, result: "kzn" }],
  });
  let S = fresh();
  try { const raw = sessionStorage.getItem(KEY); if (raw) S = { ...S, ...JSON.parse(raw) }; } catch (e) { /* хранилище недоступно */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

  /* ---------- Аналитика (демо): события пишутся в консоль и в панель ---------- */
  const EVENTS = [];
  function track(name, props = {}) {
    EVENTS.push({ t: new Date(), name, props });
    console.info("[analytics]", name, props);
    renderEvents();
  }
  function evLine(e) {
    const tm = e.t.toTimeString().slice(0, 8);
    const pr = Object.entries(e.props).map(([k, v]) => `${k}=${v}`).join(" ");
    return `<li><time>${tm}</time><b>${esc(e.name)}</b>${pr ? `<span>${esc(pr)}</span>` : ""}</li>`;
  }
  function renderEvents() {
    const box = document.getElementById("events");
    if (box) box.innerHTML = EVENTS.length ? EVENTS.slice(-9).reverse().map(evLine).join("") : '<li class="empty">Пройдите сценарий в прототипе, события появятся здесь</li>';
    const sheetList = document.getElementById("eventsSheet");
    if (sheetList) sheetList.innerHTML = EVENTS.slice().reverse().map(evLine).join("") || '<li class="empty">Пока нет событий</li>';
  }

  /* ---------- Навигация ---------- */
  const screen = $("#screen");
  const statusbar = $("#statusbar");
  let current = null, idx = 0, cleanup = null;

  function parse(hash) {
    const raw = (hash || "").replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    return { path, parts, query: new URLSearchParams(qs || "") };
  }
  /* Параметры из ссылки, которой поделились: #/bz/evn?from=2026-12-07&to=2026-12-11&n=3 */
  function applySharedParams(q) {
    const from = q.get("from"), to = q.get("to"), n = Number(q.get("n"));
    const ok = /^\d{4}-\d{2}-\d{2}$/;
    if (from && to && ok.test(from) && ok.test(to) && from < to && n >= 1 && n <= DEMO.maxAdults) {
      S.bz = { from, to, adults: n }; save(); return true;
    }
    return false;
  }
  const shareUrl = (path) => location.origin + location.pathname + "#/" + path + `?from=${S.bz.from}&to=${S.bz.to}&n=${S.bz.adults}`;
  function go(path, opts = {}) {
    idx += 1;
    const method = opts.replace ? "replaceState" : "pushState";
    if (opts.replace) idx -= 1;
    history[method]({ i: idx }, "", "#/" + path);
    render(path, opts.dir || "fwd");
  }
  function parentOf(path) {
    const p = path.split("/");
    if (path === "room/vote") return "room/pick";
    if (path === "room/pick") return "room/new";
    if (path === "room/new") return "";
    if (p[0] === "rooms") return p.length > 1 ? "rooms" : "";
    if (p[0] === "room") return p.length > 1 ? "room" : "";
    if (p[0] === "join") return p.length > 1 ? "join" : "room";
    if (p[0] === "bz" && p.length > 1) return p.slice(0, -1).join("/");
    if (p[0] === "bz") return "search/bz";
    if (p[0] === "results") return "search/" + p[1];
    return "";
  }
  function back() {
    if (history.state && history.state.i > 0) history.back();
    else { const par = parentOf(parse(location.hash).path); history.replaceState({ i: 0 }, "", "#/" + par); render(par, "back"); }
  }
  window.addEventListener("popstate", (e) => {
    const i = (e.state && e.state.i) || 0;
    const dir = i < idx ? "back" : "fwd";
    idx = i;
    render(location.hash.replace(/^#\/?/, ""), dir);
  });

  function render(path, dir) {
    closeSheet(true);
    const parsed = parse("#/" + path);
    if (parsed.parts[0] === "bz" && applySharedParams(parsed.query)) {
      history.replaceState(history.state, "", "#/" + parsed.path);
      track("shared_link_open", { path: parsed.path });
    }
    path = parsed.path;
    syncRole(path);
    const { parts } = parsed;
    let view;
    if (!parts.length) view = Home();
    else if (parts[0] === "search") view = Search(parts[1] || S.lastTab);
    else if (parts[0] === "results") view = OtherResults(parts[1]);
    else if (parts[0] === "bz" && parts.length === 1) view = BzResults();
    else if (parts[0] === "bz" && parts[2] === "flights") view = Flights(parts[1]);
    else if (parts[0] === "bz" && parts[2] === "stays") view = Stays(parts[1]);
    else if (parts[0] === "bz") view = City(parts[1]);
    else if (path === "room/new") view = RoomNew();
    else if (path === "room/pick") view = RoomPick();
    else if (path === "room/vote") view = Vote("me");
    else if (path === "room/match") view = Match();
    else if (path === "rooms") view = RoomsList();
    else if (parts[0] === "rooms") view = RoomPast(parts[1]);
    else if (parts[0] === "room") view = Room();
    else if (path === "join/vote") view = Vote("friend");
    else if (path === "join/done") view = JoinDone();
    else if (path === "join/room") view = GuestRoom();
    else if (parts[0] === "join") view = Join();
    else view = Home();
    mount(view, dir);
  }

  function mount(view, dir) {
    const page = document.createElement("section");
    page.className = "page" + (view.white ? " white" : "") + (view.cls ? " " + view.cls : "");
    page.innerHTML = view.html;
    const old = current;
    if (cleanup) { cleanup(); cleanup = null; }
    statusbar && statusbar.classList.toggle("light", !!view.lightStatus);
    if (!old || dir === "none") {
      if (old) old.remove();
      screen.appendChild(page);
    } else {
      const fwd = dir !== "back";
      page.classList.add(fwd ? "enter-fwd" : "enter-back");
      if (fwd) { screen.appendChild(page); page.classList.add("shadow"); }
      else { screen.insertBefore(page, old); old.classList.add("shadow"); }
      page.getBoundingClientRect();
      page.classList.add("anim"); old.classList.add("anim");
      requestAnimationFrame(() => {
        page.classList.remove("enter-fwd", "enter-back");
        old.classList.add(fwd ? "exit-fwd" : "exit-back");
      });
      const done = () => { old.remove(); page.classList.remove("anim", "shadow"); };
      setTimeout(done, reduced() ? 260 : 520);
    }
    current = page;
    if (view.mount) cleanup = view.mount(page) || null;
  }

  /* ---------- Делегирование событий ---------- */
  screen.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go],[data-act]");
    if (!t || !screen.contains(t)) return;
    if (t.dataset.go !== undefined) { go(t.dataset.go); return; }
    const fn = ACTIONS[t.dataset.act];
    if (fn) fn(t, e);
  });
  document.addEventListener("touchstart", () => {}, { passive: true }); // включает :active в iOS Safari

  const ACTIONS = {
    back: () => back(),
    home: () => go("", { dir: "back" }),
    credits: () => openCredits(),
    toast: (t) => toast(t.dataset.msg),
    reset: () => { if (T.on) stopTour(); try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ } S = fresh(); history.replaceState({ i: 0 }, "", "#/"); idx = 0; render("", "none"); toast("Демо сброшено к исходным параметрам"); },
  };

  /* Направления, куда по внутреннему паспорту не пустят (демо-справочник для подсказки в «Авиа») */
  const NEED_PASSPORT = ["стамбул", "анталья", "турция", "дубай", "оаэ", "египет", "хургада", "шарм", "таиланд", "пхукет", "бангкок", "вьетнам", "нячанг", "тбилиси", "грузия", "батуми", "баку", "ташкент", "самарканд", "пекин", "китай", "шанхай", "санья", "мальдивы", "бали"];
  const needsPassport = (city) => { const c = (city || "").trim().toLowerCase(); return c.length > 2 && NEED_PASSPORT.some((x) => c.includes(x)); };
  const isTarget = () => !S.profile.hasPassport;

  /* ---------- Главная ---------- */
  function Home() {
    const showOnb = isTarget() && !S.onbDismissed;
    const tiles = [
      ["stay-hotels", "tile-hotels.png", "Отели"], ["stay-flats", "tile-apartments.png", "Квартиры и дома"],
      ["avia", "tile-avia.png", "Авиа"], ["train", "tile-trains.png", "Поезда"],
      ["weekend", "tile-weekend.png", "Выходные"], ["bz", "tile-nozagran.svg", "Без заграна", true],
    ];
    return {
      html: `
      <div class="page-scroll">
        <div class="hero">
          <img src="assets/img/hero-autumn.jpg" alt="Осенние скидки, выгода до 35%" width="900" height="1097">
          <button class="hero-search" data-act="openSearch" aria-label="Найти жильё или билет"></button>
        </div>
        <div class="home-body">
          <nav class="tiles" aria-label="Разделы">
            ${tiles.map(([id, img, label, isNew]) => `
              <button class="tile press" data-act="tile" data-tile="${id}">
                <img src="assets/img/${img}" alt="" width="56" height="56">
                ${isNew ? '<em class="new">new</em>' : ""}
                <span>${label}</span>
              </button>`).join("")}
          </nav>
          ${roomBannerHtml()}
          ${roomsStripHtml()}
          ${showOnb ? `
          <section class="onb" id="onb" aria-label="Новый раздел">
            <img src="assets/img/tile-nozagran.svg" alt="" width="60" height="60">
            <div class="onb-tx">
              <b>За границу без загранпаспорта</b>
              <p>Собрали страны, куда можно полететь по внутреннему паспорту уже завтра. С местами на всю компанию.</p>
              <button class="btn btn-yellow btn-small press" data-act="onbOpen">Посмотреть</button>
            </div>
            <button class="onb-x press" data-act="onbClose" aria-label="Скрыть">${I.close.replace('width="26" height="26"', 'width="18" height="18"')}</button>
          </section>` : ""}
          <div class="row-head" style="margin-top:30px"><h2 class="h2">Продолжить поиск</h2></div>
          <button class="continue press" data-act="tile" data-tile="avia">
            <span class="icon-box">${I.plane}</span>
            <span><b>Москва → Стамбул</b><span class="meta"><span>${I.cal} 18 дек</span><span>${I.person} 1</span></span></span>
          </button>
          <div class="row-head"><h2 class="h2">Недавно смотрели</h2><span class="all">Все</span></div>
          <div class="hscroll">
            <div class="recent"><div class="ph"><img src="${WM(PHOTO.flat3, 640)}" alt="" loading="lazy"><span class="heart">${I.heart}</span></div><b>Апарт-отель «Кремлёвский»</b><small>Казань · 4,8</small></div>
            <div class="recent"><div class="ph"><img src="${WM(PHOTO.hotel2, 640)}" alt="" loading="lazy"><span class="heart">${I.heart}</span></div><b>Гостиница «Волжская»</b><small>Казань · 4,7</small></div>
          </div>
          <p class="demo-note">Концепт для продуктового кейса, не официальный сервис. Цены, рейсы и наличие мест демонстрационные. Демо-профиль: <button data-act="toggleProfile">${S.profile.hasPassport ? "с загранпаспортом" : "без загранпаспорта"}</button> · <button data-act="tourRoom">Смотреть сценарий</button> ·<button data-act="events">События аналитики</button> · <button data-act="credits">Фото: Wikimedia Commons</button></p>
        </div>
      </div>`,
      lightStatus: false,
      mount() {
        track("tile_impression", { tile: "no_zagran", place: "home", segment: isTarget() ? "no_passport" : "has_passport" });
        if (showOnb) track("onboarding_shown", { place: "home" });
        track("tile_impression", { tile: "room", place: "home_banner" });
      },
    };
  }
  ACTIONS.onbOpen = () => { S.onbDismissed = true; save(); track("entry_click", { entry: "onboarding" }); go("search/bz"); };
  ACTIONS.onbClose = (t) => {
    S.onbDismissed = true; save(); track("onboarding_dismiss", {});
    const card = document.getElementById("onb");
    if (!card) return;
    card.style.height = card.offsetHeight + "px"; card.getBoundingClientRect();
    card.classList.add("closing");
    setTimeout(() => card.remove(), 380);
  };
  function setProfile(hasPassport) {
    S.profile.hasPassport = hasPassport; S.onbDismissed = false; save();
    track("profile_switch", { has_passport: hasPassport });
    syncProfileUI();
    render(location.hash.replace(/^#\/?/, ""), "none");
  }
  ACTIONS.toggleProfile = () => setProfile(!S.profile.hasPassport);
  function syncProfileUI() {
    document.querySelectorAll("[data-profile]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.profile === "has") === S.profile.hasPassport)));
  }
  ACTIONS.openSearch = () => go("search/" + S.lastTab);
  ACTIONS.tile = (t) => {
    const id = t.dataset.tile;
    if (id === "stay-hotels") { S.stay.kind = "hotels"; save(); go("search/stay"); }
    else if (id === "stay-flats") { S.stay.kind = "flats"; save(); go("search/stay"); }
    else { if (id === "bz") track("entry_click", { entry: "home_tile" }); go("search/" + id); }
  };

  /* ---------- Экран поиска с круглыми вкладками ---------- */
  function Search(tab) {
    if (!TABS.some((x) => x.id === tab)) tab = "stay";
    S.lastTab = tab; save();
    return {
      html: `
      <div class="search-top">
        <div class="top-row"><button class="icon-btn press" data-act="home" aria-label="Закрыть">${I.close}</button></div>
        <div class="tabs" role="tablist">
          ${TABS.map((x) => `<button class="tab" role="tab" data-act="tab" data-tab="${x.id}" aria-selected="${x.id === tab}"><span class="tab-label">${x.label}</span><span class="tab-circle">${x.icon}</span></button>`).join("")}
        </div>
      </div>
      <div class="page-scroll"><div class="form" id="form">${formHtml(tab)}</div></div>
      <div class="bottom-bar" id="bbar">${barHtml(tab)}</div>`,
    };
  }
  ACTIONS.tab = (t) => {
    const tab = t.dataset.tab;
    if (tab === "bz" && S.lastTab !== "bz") track("entry_click", { entry: "search_tab" });
    S.lastTab = tab; save();
    history.replaceState(history.state, "", "#/search/" + tab);
    document.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    const f = $("#form"); f.innerHTML = formHtml(tab); f.classList.remove("swap"); void f.offsetWidth; f.classList.add("swap");
    $("#bbar").innerHTML = barHtml(tab);
  };

  const rowBtn = (act, label, val, empty) => `<button class="row press" data-act="${act}"><span>${label}</span><span class="val${empty ? " empty" : ""}">${esc(val)}</span></button>`;

  function formHtml(tab) {
    if (tab === "bz") {
      const b = S.bz;
      return `
        <div class="card">
          <h2 class="h2">Куда без заграна?</h2>
          <p class="lead">Покажем зарубежные города, куда всю компанию пустят по внутреннему паспорту РФ, и рейсы туда и обратно без пересадок за границей.</p>
        </div>
        ${rowBtn("pickBzDates", "Когда", rangeLabel(b.from, b.to))}
        ${rowBtn("pickBzPeople", "Участники", b.adults + " чел")}
        <div class="hint">${I.info}<span>Детям до 14 лет для выезда нужен загранпаспорт, поэтому считаем участников от 14 лет.</span></div>`;
    }
    if (tab === "stay") {
      const s = S.stay;
      const chip = (k, l) => `<button class="chip press" data-act="stayKind" data-kind="${k}" aria-pressed="${s.kind === k}">${l}</button>`;
      return `
        <div class="card">
          <h2 class="h2">Где будете жить?</h2>
          <div class="chips">${chip("any", "Всё равно")}${chip("hotels", "Отели")}${chip("flats", "Квартиры")}</div>
          <input class="field" data-bind="stay.city" placeholder="Город или название" value="${esc(s.city)}">
        </div>
        ${rowBtn("pickStayDates", "Когда", s.from ? rangeLabel(s.from, s.to) : "Заезд и выезд", !s.from)}
        ${rowBtn("pickStayGuests", "Гости", s.guests + " " + plural(s.guests, "гость", "гостя", "гостей"))}`;
    }
    if (tab === "avia") {
      const s = S.avia;
      return `
        <div class="card">
          <h2 class="h2">Куда полетим?</h2>
          <input class="field" data-bind="avia.fromCity" placeholder="Откуда" value="${esc(s.fromCity)}">
          <input class="field" data-bind="avia.toCity" placeholder="Куда" value="${esc(s.toCity)}">
        </div>
        <div id="aviaHint">${aviaHintHtml()}</div>
        ${rowBtn("pickAviaDates", "Когда", rangeLabel(s.from, s.to))}
        ${rowBtn("pickAviaPax", "Пассажиры", s.pax + " " + plural(s.pax, "пассажир", "пассажира", "пассажиров"))}`;
    }
    if (tab === "train") {
      const s = S.train;
      return `
        <div class="card">
          <h2 class="h2">Куда поедем?</h2>
          <input class="field" data-bind="train.fromCity" placeholder="Откуда" value="${esc(s.fromCity)}">
          <input class="field" data-bind="train.toCity" placeholder="Куда" value="${esc(s.toCity)}">
        </div>
        ${rowBtn("pickTrainDate", "Когда", rangeLabel(s.from))}
        ${rowBtn("pickTrainPax", "Пассажиры", s.pax + " " + plural(s.pax, "пассажир", "пассажира", "пассажиров"))}`;
    }
    const s = S.weekend;
    return `
      <div class="card">
        <h2 class="h2">В какой город?</h2>
        <input class="field" data-bind="weekend.city" placeholder="Куда угодно" value="${esc(s.city)}">
      </div>
      ${rowBtn("pickWeekendDates", "Когда", rangeLabel(s.from, s.to))}
      ${rowBtn("pickWeekendPeople", "Участники", s.adults + " чел")}`;
  }
  let hintShownFor = "";
  function aviaHintHtml() {
    const city = S.avia.toCity;
    if (!isTarget() || !needsPassport(city)) return "";
    if (hintShownFor !== city) { hintShownFor = city; setTimeout(() => track("avia_hint_shown", { to: city }), 0); }
    return `<button class="hint-card press" data-act="aviaHint">
      <img src="assets/img/tile-nozagran.svg" alt="" width="44" height="44">
      <span><b>В профиле нет загранпаспорта</b><small>В ${esc(city)} без него не пустят. Посмотрите города, куда можно по внутреннему паспорту</small></span>
      <span class="chev">${I.chev}</span>
    </button>`;
  }
  ACTIONS.aviaHint = () => { track("entry_click", { entry: "avia_hint" }); S.lastTab = "bz"; ACTIONS.tab({ dataset: { tab: "bz" } }); };
  function barHtml(tab) {
    if (tab === "bz" || tab === "weekend") return `<button class="btn btn-white" data-act="reset-${tab}">Сбросить</button><button class="btn btn-yellow" data-act="find" data-tab="${tab}">Найти</button>`;
    return `<button class="btn btn-yellow" data-act="find" data-tab="${tab}">Найти</button>`;
  }
  screen.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.bind;
    if (!k) return;
    const [a, b] = k.split("."); S[a][b] = e.target.value; save();
    if (k === "avia.toCity") { const h = document.getElementById("aviaHint"); if (h) h.innerHTML = aviaHintHtml(); }
  });
  const refreshForm = () => { const f = $("#form"); if (f) f.innerHTML = formHtml(S.lastTab); };

  ACTIONS.stayKind = (t) => { S.stay.kind = t.dataset.kind; save(); refreshForm(); };
  ACTIONS["reset-bz"] = () => { S.bz = { ...DEMO.defaults }; save(); refreshForm(); toast("Вернули 7–11 декабря и 3 участников"); };
  ACTIONS["reset-weekend"] = () => { S.weekend = fresh().weekend; save(); refreshForm(); };
  ACTIONS.find = (t) => {
    const tab = t.dataset.tab;
    if (tab === "bz") { track("search_submit", { from: S.bz.from, to: S.bz.to, adults: S.bz.adults }); go("bz"); }
    else go("results/" + tab);
  };

  ACTIONS.pickBzDates = () => openCalendar({ mode: "range", from: S.bz.from, to: S.bz.to, title: "Когда" }, (a, b) => { S.bz.from = a; S.bz.to = b; save(); refreshForm(); });
  ACTIONS.pickBzPeople = () => openCounter({ title: "Участники", label: "Взрослые и подростки", sub: "От 14 лет", value: S.bz.adults, min: 1, max: DEMO.maxAdults, hint: "Детям до 14 лет для выезда за границу нужен загранпаспорт" }, (v) => { S.bz.adults = v; save(); refreshForm(); });
  ACTIONS.pickStayDates = () => openCalendar({ mode: "range", from: S.stay.from, to: S.stay.to, title: "Заезд и выезд" }, (a, b) => { S.stay.from = a; S.stay.to = b; save(); refreshForm(); });
  ACTIONS.pickStayGuests = () => openCounter({ title: "Гости", label: "Взрослые", sub: "", value: S.stay.guests, min: 1, max: 10 }, (v) => { S.stay.guests = v; save(); refreshForm(); });
  ACTIONS.pickAviaDates = () => openCalendar({ mode: "range", from: S.avia.from, to: S.avia.to, title: "Туда и обратно" }, (a, b) => { S.avia.from = a; S.avia.to = b; save(); refreshForm(); });
  ACTIONS.pickAviaPax = () => openCounter({ title: "Пассажиры", label: "Взрослые", sub: "", value: S.avia.pax, min: 1, max: 9 }, (v) => { S.avia.pax = v; save(); refreshForm(); });
  ACTIONS.pickTrainDate = () => openCalendar({ mode: "single", from: S.train.from, title: "Дата поездки" }, (a) => { S.train.from = a; save(); refreshForm(); });
  ACTIONS.pickTrainPax = () => openCounter({ title: "Пассажиры", label: "Взрослые", sub: "", value: S.train.pax, min: 1, max: 9 }, (v) => { S.train.pax = v; save(); refreshForm(); });
  ACTIONS.pickWeekendDates = () => openCalendar({ mode: "range", from: S.weekend.from, to: S.weekend.to, title: "Когда" }, (a, b) => { S.weekend.from = a; S.weekend.to = b; save(); refreshForm(); });
  ACTIONS.pickWeekendPeople = () => openCounter({ title: "Участники", label: "Взрослые", sub: "", value: S.weekend.adults, min: 1, max: 10 }, (v) => { S.weekend.adults = v; save(); refreshForm(); });

  /* ---------- Выдача «Без заграна» ---------- */
  const bzPill = () => `
    <button class="pill press" data-act="back" aria-label="Изменить параметры">
      <b>Без заграна</b>
      <span class="meta"><span>${I.cal} ${rangeLabel(S.bz.from, S.bz.to)}</span><span>${I.person} ${S.bz.adults}</span></span>
    </button>`;

  function BzResults() {
    return {
      white: true,
      html: `
        <div class="res-head"><button class="icon-btn press" data-act="back" aria-label="Назад">${I.back}</button>${bzPill()}<button class="icon-btn press" data-act="share" aria-label="Отправить друзьям">${I.share}</button></div>
        <div class="page-scroll" style="background:#fff">
          <div class="res-sub">Только по внутреннему паспорту РФ, без пересадок за границей</div>
          <div style="padding:0 18px 4px">${roomCtaHtml("results")}</div>
          <div class="res-list" id="bzlist">${[0, 1].map(() => '<div class="skel"></div>').join("")}</div>
          <div class="res-foot">Цены и наличие мест демонстрационные · <button data-act="simError">Демо: ошибка сети</button></div>
        </div>`,
      mount(page) { loadBz(page); },
    };
  }
  async function loadBz(page) {
    const list = $("#bzlist", page);
    const p = { ...S.bz };
    try {
      const items = await Api.searchNoZagran(p);
      if (!page.isConnected) return;
      if (!items.length) {
        const sug = Api.suggestDates(p);
        track("empty_shown", { adults: p.adults, suggestions: sug.length });
        list.innerHTML = `
          <div class="state">
            <img src="assets/img/tile-nozagran.svg" alt="">
            <h3 class="h3">На выбранные даты не нашли подходящих перелётов</h3>
            <p>На ${rangeLabel(p.from, p.to)} нет рейсов с местами для ${p.adults} ${plural(p.adults, "человека", "человек", "человек")}.${sug.length ? "" : " Попробуйте другие даты или уменьшите число участников."}</p>
            ${sug.length ? `<div class="suggest"><div class="suggest-title">Места на всех есть в ближайшие даты</div>
              ${sug.map((s) => `<button class="sug press" data-act="useDates" data-from="${s.from}" data-to="${s.to}"><b>${rangeLabel(s.from, s.to)}</b><span>${s.count} ${plural(s.count, "город", "города", "городов")}</span></button>`).join("")}</div>` : ""}
            <button class="btn btn-yellow" data-act="back">Изменить параметры</button>
          </div>`;
        return;
      }
      track("results_shown", { count: items.length, adults: p.adults });
      list.innerHTML = items.map((c, i) => `
        <button class="dest press" data-go="bz/${c.id}" style="animation:swap .45s var(--ease) ${i * 70}ms both">
          <img src="${WM(c.cover, 960)}" alt="" loading="${i ? "lazy" : "eager"}">
          <span class="name"><b>${c.name}</b><span>${c.country}</span></span>
          <span class="foot"><span class="glass">${I.check} Места есть для ${p.adults}</span><span class="glass">от ${rub(c.from)}</span></span>
        </button>`).join("");
    } catch (err) {
      if (!page.isConnected) return;
      track("search_error", { reason: "network" });
      list.innerHTML = `
        <div class="state">
          <div class="ill">${I.info.replace('width="17" height="17"', 'width="48" height="48"')}</div>
          <h3 class="h3">Не получилось загрузить подборку</h3>
          <p>Проверьте подключение к интернету и попробуйте ещё раз.</p>
          <button class="btn btn-yellow" data-act="retryBz">Повторить</button>
        </div>`;
    }
  }
  ACTIONS.simError = () => { Api.simulateErrorOnce(); const pg = current; $("#bzlist", pg).innerHTML = [0, 1].map(() => '<div class="skel"></div>').join(""); loadBz(pg); };
  ACTIONS.useDates = (t) => {
    S.bz.from = t.dataset.from; S.bz.to = t.dataset.to; save();
    track("date_suggestion_click", { from: S.bz.from, to: S.bz.to });
    render("bz", "none");
  };
  ACTIONS.share = async (t) => {
    const city = t.dataset.city ? Api.getCity(t.dataset.city) : null;
    const url = shareUrl(city ? "bz/" + city.id : "bz");
    const n = S.bz.adults;
    const text = city
      ? `Летим в ${city.name}? ${rangeLabel(S.bz.from, S.bz.to)}, нас ${n}. Пускают по внутреннему паспорту`
      : `Куда полетим без заграна: ${rangeLabel(S.bz.from, S.bz.to)}, нас ${n}`;
    track("share_click", { screen: city ? "city" : "results", city: city ? city.id : "-" });
    if (navigator.share) { try { await navigator.share({ title: "Без заграна", text, url }); } catch (e) { /* отменили */ } return; }
    try { await navigator.clipboard.writeText(text + " " + url); } catch (e) {
      const ta = document.createElement("textarea"); ta.value = text + " " + url; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e2) { /* ignore */ } ta.remove();
    }
    toast("Ссылка скопирована. Друзья откроют подборку с теми же датами и составом группы");
  };
  ACTIONS.events = () => openSheet(`
      <div class="s-head"><h2 class="h3">События аналитики</h2><small>демо</small></div>
      <div class="s-body"><ul class="events" id="eventsSheet"></ul></div>
      <div class="s-foot"><button class="btn btn-white" data-close>Закрыть</button></div>`, (sh) => {
      renderEvents();
      sh.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
    });
  ACTIONS.select = (t) => { track("offer_select", { type: t.dataset.type, city: t.dataset.city }); toast(t.dataset.msg); };
  ACTIONS.retryBz = () => { const pg = current; $("#bzlist", pg).innerHTML = [0, 1].map(() => '<div class="skel"></div>').join(""); loadBz(pg); };

  /* ---------- Страница города ---------- */
  function City(id) {
    const c = Api.getCity(id);
    if (!c) return Home();
    const p = { ...S.bz };
    const nights = Api.nightsBetween(p.from, p.to);
    const days = []; for (let x = d(p.from); x <= d(p.to) && days.length < 5; x = new Date(x.getTime() + 86400000)) days.push(iso(x));
    const flights = Api.flightsSync(id, p), stays = Api.staysSync(id, p);
    const minF = Math.min(...flights.map((f) => f.total));
    const wIcon = c.weather.kind === "snow" ? I.snow : I.cloud;
    return {
      white: true, lightStatus: true,
      html: `
        <button class="round-back press" data-act="back" aria-label="Назад">${I.back}</button>
        <button class="round-back round-share press" data-act="share" data-city="${id}" aria-label="Отправить друзьям">${I.share}</button>
        <div class="compact" id="compact"><button class="icon-btn press" data-act="back" aria-label="Назад">${I.back}</button><b>${c.name}</b><button class="icon-btn press" data-act="share" data-city="${id}" aria-label="Отправить друзьям">${I.share}</button></div>
        <div class="page-scroll" id="cityScroll">
          <div class="cover" id="cover">
            <img src="${WM(c.cover, 1100)}" alt="">
            <div class="in">
              <div class="hello">Привет, это</div>
              <div class="city">${c.name}</div>
              <div class="chips-row"><span class="glass">${I.cal} ${rangeLong(p.from, p.to)}</span><span class="glass">${I.person} ${p.adults}</span></div>
            </div>
          </div>
          <div class="city-body">
            <div class="rule">
              <img src="assets/img/tile-nozagran.svg" alt="">
              <div><b>По внутреннему паспорту РФ</b><small>${c.country}: въезд для граждан РФ от 14 лет. Правило проверено ${c.ruleChecked}. Рейсы без пересадок за границей.</small></div>
            </div>

            <div class="sec"><h2 class="h2">Погода</h2>
              <div class="hscroll">${days.map((day) => `<div class="weather"><small>${dayLabel(day)} обычно</small><div class="t">${wIcon}${c.weather.day > 0 ? "+" : ""}${c.weather.day}°<i>${c.weather.night}°</i><span>· ${c.weather.label}</span></div></div>`).join("")}</div>
            </div>

            <div class="sec"><h2 class="h2">Куда сходить</h2>
              <div class="hscroll">${c.places.map((pl) => `<div class="place"><div class="ph"><img src="${WM(pl.photo, 640)}" alt="" loading="lazy"></div><b>${pl.name}</b><small>${pl.note}</small></div>`).join("")}</div>
            </div>

            <div class="sec">
              <div class="row-head" style="margin-top:0"><h2 class="h2">Где остановиться</h2><button class="all" data-go="bz/${id}/stays">Все</button></div>
              <div class="hscroll">${stays.map((s) => `
                <button class="stay-card press" data-go="bz/${id}/stays">
                  <span class="ph"><img src="${WM(s.photo, 400)}" alt="" loading="lazy"></span>
                  <span class="info"><b>${s.name}</b><span class="rating"><em>${s.rating.toFixed(1).replace(".", ",")}</em>${s.reviews} ${plural(s.reviews, "отзыв", "отзыва", "отзывов")}</span>
                  <span class="price"><b>${rub(s.total)}</b><s>${rub(s.old)}</s><small>${nights} ${plural(nights, "ночь", "ночи", "ночей")}</small></span></span>
                </button>`).join("")}</div>
            </div>

            <div class="sec"><h2 class="h2">Как добраться</h2>
              <button class="route press" data-go="bz/${id}/flights">
                <span class="icon-box">${I.plane}</span>
                <span><b>Москва → ${c.name}</b><small>Прямой рейс · ${flights[0].out.dur}</small>
                <span class="big">от ${rub(minF)}<span>за ${p.adults} чел, туда-обратно</span></span></span>
                <span class="chev">${I.chev}</span>
              </button>
            </div>
            <p class="demo-note" style="text-align:center">Цены и наличие мест демонстрационные</p>
          </div>
        </div>`,
      mount(page) {
        track("city_open", { city: id });
        const sc = $("#cityScroll", page), compact = $("#compact", page), coverImg = $("#cover img", page);
        let ticking = false;
        const onScroll = () => {
          if (ticking) return; ticking = true;
          requestAnimationFrame(() => {
            const y = sc.scrollTop;
            compact.classList.toggle("show", y > 330);
            statusbar && statusbar.classList.toggle("light", y <= 330);
            if (y < 0) coverImg.style.transform = `scale(${1 + -y / 400})`; // растяжение обложки при оттягивании
            ticking = false;
          });
        };
        sc.addEventListener("scroll", onScroll, { passive: true });
        return () => sc.removeEventListener("scroll", onScroll);
      },
    };
  }

  /* ---------- Рейсы ---------- */
  const listHead = (title, sub) => `<div class="list-head"><button class="icon-btn press" data-act="back" aria-label="Назад">${I.back}</button><div class="t"><b>${title}</b><small>${sub}</small></div><span class="icon-btn" aria-hidden="true"></span></div>`;
  function seg(label, s) {
    return `<div class="seg"><span class="lbl">${label}, ${dayLabel(s.date).toLowerCase()}</span>
      <span><span class="tm">${s.dep}</span><div class="ap">${s.depAp}</div></span>
      <span class="mid">${s.dur}</span>
      <span class="r"><span class="tm">${s.arr}${s.arrPlus ? "<sup>+1</sup>" : ""}</span><div class="ap">${s.arrAp}</div></span></div>`;
  }
  function Flights(id) {
    const c = Api.getCity(id); if (!c) return Home();
    const p = { ...S.bz };
    const fl = Api.flightsSync(id, p);
    return {
      white: true,
      html: `
        ${listHead("Москва → " + c.name, `${rangeLabel(p.from, p.to)} · ${p.adults} ${plural(p.adults, "пассажир", "пассажира", "пассажиров")} · туда-обратно`)}
        <div class="page-scroll" style="background:#fff">
          <div class="note-strip">${I.passport.replace('width="30" height="30"', 'width="20" height="20"')}<span>По внутреннему паспорту РФ: прямые рейсы, без пересадок за границей</span></div>
          <div class="list">${fl.map((f, i) => `
            <article class="offer" style="animation:swap .4s var(--ease) ${i * 60}ms both">
              <div class="top"><div class="sum"><b>${rub(f.total)}</b><small>за ${p.adults} ${plural(p.adults, "пассажира", "пассажиров", "пассажиров")}</small><small>${rub(f.perPerson)} за человека</small></div>
              <span class="seats">Осталось ${f.seats} ${plural(f.seats, "место", "места", "мест")}</span></div>
              ${seg("Туда", f.out)}${seg("Обратно", f.ret)}
              <div class="bottom"><small>Багаж 23 кг включён</small><button class="btn btn-yellow btn-small" data-act="select" data-type="flight" data-city="${id}" data-msg="Демо: здесь начинается оформление билетов на ${p.adults} ${plural(p.adults, "пассажира", "пассажиров", "пассажиров")}. Даты и состав группы уже подставлены.">Выбрать</button></div>
            </article>`).join("")}</div>
          <div class="small-print">Время местное. Цены и наличие мест демонстрационные.</div>
        </div>`,
      mount() { track("flights_open", { city: id }); },
    };
  }

  /* ---------- Жильё ---------- */
  function Stays(id) {
    const c = Api.getCity(id); if (!c) return Home();
    const p = { ...S.bz };
    const st = Api.staysSync(id, p);
    const nights = Api.nightsBetween(p.from, p.to);
    return {
      white: true,
      html: `
        ${listHead("Где остановиться · " + c.name, `${rangeLabel(p.from, p.to)} · ${nights} ${plural(nights, "ночь", "ночи", "ночей")} · ${p.adults} ${plural(p.adults, "гость", "гостя", "гостей")}`)}
        <div class="page-scroll" style="background:#fff">
          <div class="list">${st.map((s, i) => `
            <article class="stay-big" style="animation:swap .4s var(--ease) ${i * 60}ms both">
              <div class="ph"><img src="${WM(s.photo, 800)}" alt="" loading="lazy"></div>
              <div class="body">
                <b class="n">${s.name}</b>
                <div class="rating"><em>${s.rating.toFixed(1).replace(".", ",")}</em>${s.reviews} ${plural(s.reviews, "отзыв", "отзыва", "отзывов")}</div>
                <div class="area">${s.area}</div>
                <div class="offer-bottom" style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:14px;gap:10px">
                  <div class="price"><b>${rub(s.total)}</b><s>${rub(s.old)}</s><small>за ${nights} ${plural(nights, "ночь", "ночи", "ночей")} · ${s.type === "hotel" ? s.units + " " + plural(s.units, "номер", "номера", "номеров") : s.units > 1 ? s.units + " квартиры" : "вся квартира"}</small></div>
                  <button class="btn btn-yellow btn-small" data-act="select" data-type="stay" data-city="${id}" data-msg="Демо: здесь начинается бронирование на ${rangeLabel(p.from, p.to)} для ${p.adults} ${plural(p.adults, "гостя", "гостей", "гостей")}.">Выбрать</button>
                </div>
              </div>
            </article>`).join("")}</div>
          <div class="small-print">Цена за весь период. Цены демонстрационные.</div>
        </div>`,
      mount() { track("stays_open", { city: id }); },
    };
  }

  /* ---------- Демо-выдача остальных разделов ---------- */
  function OtherResults(tab) {
    const o = DEMO.other;
    let title, metaHtml, items;
    const dm = (txt, n) => `<span class="meta"><span>${I.cal} ${txt}</span><span>${I.person} ${n}</span></span>`;
    if (tab === "stay") {
      const s = S.stay; title = (s.city || "Любой город") + (s.kind === "hotels" ? " · отели" : s.kind === "flats" ? " · квартиры" : "");
      metaHtml = dm(rangeLabel(s.from, s.to), s.guests);
      const nights = Math.max(1, Api.nightsBetween(s.from, s.to));
      const list = s.kind === "flats" ? [o.stay[2], o.stay[1]] : s.kind === "hotels" ? [o.stay[0], o.stay[1]] : o.stay;
      items = list.map((h) => `<button class="stay-card press" style="width:100%" data-act="toast" data-msg="В прототипе подробно проработан раздел «Без заграна». Здесь демо-выдача.">
        <span class="ph"><img src="${WM(h.photo, 400)}" alt="" loading="lazy"></span>
        <span class="info"><b>${h.name}</b><span class="rating">${h.meta}</span><span class="price"><b>${rub(h.price * nights)}</b><small>за ${nights} ${plural(nights, "ночь", "ночи", "ночей")}</small></span></span></button>`).join("");
    } else if (tab === "avia" || tab === "train") {
      const s = S[tab]; const isA = tab === "avia";
      title = `${s.fromCity || "Москва"} → ${s.toCity || (isA ? "Сочи" : "Санкт-Петербург")}`;
      metaHtml = dm(isA ? rangeLabel(s.from, s.to) : rangeLabel(s.from), s.pax);
      items = o[tab].map((f) => `<button class="offer press" style="text-align:left;width:100%" data-act="toast" data-msg="В прототипе подробно проработан раздел «Без заграна». Здесь демо-выдача.">
        <div class="top"><div class="sum"><b>${rub(f.price * s.pax)}</b><small>${f.note} · ${f.dur}</small></div></div>
        <div style="margin-top:12px;font-size:20px;font-weight:700">${f.time}</div><div class="muted" style="font-size:14px;margin-top:2px">${f.route}</div></button>`).join("");
    } else {
      const s = S.weekend; title = s.city || "Куда угодно";
      metaHtml = dm(rangeLabel(s.from, s.to), s.adults);
      items = o.weekend.map((w) => `<button class="weekend-card press" data-act="toast" data-msg="${w.name}: демо-выдача раздела «Выходные». Подробно проработан раздел «Без заграна».">
        <img src="${w.photo}" alt="${w.name}" loading="lazy"></button>`).join("");
    }
    return {
      white: true,
      html: `
        <div class="res-head"><button class="icon-btn press" data-act="back" aria-label="Назад">${I.back}</button><button class="pill press" data-act="back"><b>${esc(title)}</b>${metaHtml}</button><span class="icon-btn" aria-hidden="true"></span></div>
        <div class="page-scroll" style="background:#fff"><div class="res-list">${items}</div><div class="res-foot">Демо-выдача. Цены вымышленные.</div></div>`,
    };
  }

  /* =====================================================================
     Комната «Куда летим?»: компания выбирает город вместе.
     Организатор создаёт комнату → отправляет ссылку в свой чат → друзья
     отвечают в браузере (паспорт + свайпы) → комната сама убирает города,
     куда кого-то не пустят или где не хватит мест → матч → билеты.
     ===================================================================== */
  const R = DEMO.room;
  /* Логика организатора:
     1) условия: откуда, когда, сколько вас, ваш паспорт;
     2) сервис подбирает города, как «Куда угодно»: прямой рейс туда и обратно
        на эти даты и места на всю компанию; организатор убирает лишние;
     3) организатор голосует первым и отправляет одну ссылку в общий чат;
     4) друзья появляются в комнате, только когда сами открыли ссылку и ответили:
        имена и паспорта приходят от них, сервис их заранее не знает. */
  const newRoom = () => ({
    id: "r" + Date.now().toString(36),
    from: S.bz.from, to: S.bz.to, // у каждой комнаты свои даты
    result: null, // город, на котором остановились
    stage: "new", // new → voted (голос организатора есть) → live (ссылка отправлена)
    size: 4, // сколько вас, вместе с организатором
    myPassport: S.profile.hasPassport ? "foreign" : "internal",
    picked: null, // выбранные организатором города; null = все подобранные
    myLikes: [],
    joined: { kate: false, anya: false, dima: false, lesha: false },
    dima: null, // ответ, если за Диму прошли в прототипе
    nudged: false,
    last: null, // последнее событие для ленты
  });
  const room = () => (S.room || (S.room = newRoom()));
  const G = () => room().size;
  const roomFrom = (r = room()) => r.from || S.bz.from;
  const roomTo = (r = room()) => r.to || S.bz.to;
  const seatsOf = (c) => (c.bz ? Api.seats(c.id, { from: roomFrom(), to: roomTo() }) : 9);

  /* ---------- Несколько комнат ----------
     Открытая комната лежит в S.room, остальные в S.rooms. Пустой черновик (не дошли до голоса) в список не попадает. */
  const MAX_ACTIVE = 5;
  const WD_GEN = ["воскресенья", "понедельника", "вторника", "среды", "четверга", "пятницы", "субботы"];
  const dateOf = (iso) => new Date(iso + "T12:00:00");
  const dm = (d) => `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
  /* Голосование закрывается за 3 дня до вылета: остаётся время купить билеты */
  const deadlineOf = (r = room()) => { const d = dateOf(roomFrom(r)); d.setDate(d.getDate() - 3); return d; };
  const cityById = (id) => R.deck.find((c) => c.id === id);
  function withRoom(r, fn) { const cur = S.room; S.room = r; try { return fn(); } finally { S.room = cur; } }
  const allRooms = () => [...(S.room && S.room.stage !== "new" ? [S.room] : []), ...(S.rooms || [])];
  const isPast = (r) => roomTo(r) < DEMO.today;
  const activeRooms = () => allRooms().filter((r) => !isPast(r));
  function roomStatus(r) {
    if (isPast(r)) return { key: "past", text: r.result ? `Поездка в ${cityById(r.result).name} прошла` : "Даты прошли" };
    if (r.result) return { key: "decided", text: `Выбрали ${cityById(r.result).name}` };
    if (r.stage !== "live") return { key: "draft", text: "Ссылка ещё не отправлена" };
    return withRoom(r, () => {
      const c = roomCalc();
      if (c.all) return { key: "ready", text: "Все ответили · подведите итог" };
      return { key: "wait", text: `Ждём ещё ${r.size - c.joined.length} · лидирует ${c.winner ? c.winner.name : "пока никто"}` };
    });
  }
  function switchRoom(id) {
    if (S.room && S.room.id === id) return S.room;
    const i = (S.rooms || []).findIndex((x) => x.id === id);
    if (i < 0) return null;
    const r = S.rooms.splice(i, 1)[0];
    if (S.room && S.room.stage !== "new") S.rooms.unshift(S.room);
    S.room = r; clearSim(); save(); return r;
  }

  /* Подборка под условия организатора. Паспорта друзей пока неизвестны, поэтому их не учитываем:
     такие города уберутся сами, когда кто-то из друзей ответит. */
  function candidates() {
    const r = room();
    return R.deck.map((c) => {
      let skip = null;
      if (seatsOf(c) < r.size) skip = `На рейсе только ${seatsOf(c)} ${plural(seatsOf(c), "место", "места", "мест")}`;
      else if (c.needPassport && r.myPassport === "internal") skip = "Вам нужен загранпаспорт";
      return { ...c, skip };
    });
  }
  const pickedIds = () => {
    const ok = candidates().filter((c) => !c.skip).map((c) => c.id);
    const r = room();
    return r.picked ? r.picked.filter((id) => ok.includes(id)) : ok;
  };
  /* После голоса организатора набор городов фиксируется. Если потом поменяется состав, город не пропадает молча,
     а уходит в «Не подходят компании» с причиной (например, мест на рейсе меньше, чем людей) */
  const roomDeck = () => { const r = room(); const ids = r.deckIds || pickedIds(); return R.deck.filter((c) => ids.includes(c.id)); };

  function members() {
    const r = room();
    const me = { id: "me", name: "Вы", initial: R.organizer[0], color: "#fbd439", passport: r.myPassport, likes: r.myLikes, joined: true };
    const fr = R.friends
      .map((f) => { const m = { ...f, ...(f.id === "dima" && r.dima ? r.dima : {}) }; return { ...m, initial: m.name[0].toUpperCase(), joined: !!r.joined[f.id] }; })
      .filter((f) => f.joined)
      .slice(0, r.size - 1);
    const slots = Array.from({ length: Math.max(0, r.size - 1 - fr.length) }, (_, k) => ({ id: "slot" + k, name: "", initial: "", color: "#fff", joined: false, slot: true }));
    return [me, ...fr, ...slots];
  }
  const freeSlots = () => members().filter((m) => m.slot).length;
  /* Главное правило комнаты: город остаётся, только если туда пустят каждого ответившего и на рейсе хватит мест на всю компанию */
  function roomCalc() {
    const r = room();
    const ms = members(), joined = ms.filter((m) => m.joined);
    const cities = roomDeck().map((c, i) => {
      const seats = seatsOf(c);
      const blocker = c.needPassport ? joined.find((m) => m.passport === "internal") : null;
      // Итог подвели раньше: паспорт не ответивших неизвестен, поэтому города, где нужен загранпаспорт, не берём
      const unknown = c.needPassport && r.early && joined.length < r.size;
      let reason = null;
      // Чей паспорт, не раскрываем: компании достаточно знать, что город подходит не всем
      if (blocker) reason = "Загранпаспорт есть не у всех";
      else if (unknown) reason = "Не все указали паспорт";
      else if (seats < r.size) reason = `На рейсе только ${seats} ${plural(seats, "место", "места", "мест")}`;
      const voters = joined.filter((m) => (m.likes || []).includes(c.id));
      return { ...c, i, seats, reason, voters };
    });
    const ok = cities.filter((c) => !c.reason).sort((a, b) => b.voters.length - a.voters.length || a.i - b.i);
    const out = cities.filter((c) => c.reason);
    return { ms, joined, ok, out, winner: ok[0], all: joined.length === r.size };
  }
  const avatar = (m, cls = "") => m.slot
    ? `<span class="ava slot ${cls}" aria-label="Свободное место"></span>`
    : `<span class="ava ${cls}" style="--c:${m.color}" title="${esc(m.name)}">${esc(m.initial)}</span>`;
  const cardBg = (c, w = 900) => c.photo ? `<img src="${WM(c.photo, w)}" alt="" loading="lazy">` : "";
  const countWord = (n) => ["", "один", "двое", "трое", "четверо", "пятеро", "шестеро", "семеро", "восьмеро"][n] || n;
  const slotsHtml = (n, cls = "sm") => `<span class="ava ${cls}" style="--c:#fbd439">Вы</span>` + Array.from({ length: n - 1 }, () => `<span class="ava slot ${cls}"></span>`).join("");

  /* Главная точка входа: отдельная плашка раздела на главной */
  function roomBannerHtml() {
    const fan = [R.deck[3], R.deck[0], R.deck[4]];
    return `<button class="room-banner press" data-act="roomStart" data-place="home_banner" aria-label="Поездка компанией: куда летим?">
      <span class="rb-tx">
        <span class="rb-eyebrow">Поездка компанией <em class="new">new</em></span>
        <span class="rb-title">Куда летим?</span>
        <span class="rb-sub">Одна ссылка в чат, каждый свайпает города, а мы находим тот, куда полетят все</span>
        <span class="rb-foot"><span class="rb-btn">Собрать компанию</span></span>
      </span>
      <span class="rb-fan" aria-hidden="true">${fan.map((c, i) => `<span class="rb-card c${i}" style="background:${c.grad || "#c9b48f"}">${cardBg(c, 300)}</span>`).join("")}</span>
    </button>`;
  }
  /* Перекрёстный вход из подборки «Без заграна» */
  function roomCtaHtml(place) {
    return `<button class="room-cta press" data-act="roomStart" data-place="${place}">
      <span class="room-cta-avas">${slotsHtml(3)}</span>
      <span class="room-cta-tx"><b>Едете компанией?</b><small>Соберите голоса в «Куда летим?»: учтём паспорт каждого и места на рейсе</small></span>
      <span class="chev">${I.chev}</span>
    </button>`;
  }
  ACTIONS.roomStart = (t) => {
    track("entry_click", { entry: "room_" + (t.dataset.place || "form") });
    if (activeRooms().length >= MAX_ACTIVE) { toast(`Активных комнат может быть до ${MAX_ACTIVE}. Завершите или удалите одну из них`); return; }
    if (S.room && S.room.stage !== "new") { S.rooms = [S.room, ...(S.rooms || [])]; }
    clearSim();
    S.room = newRoom();
    if (t.dataset.again) { const src = allRooms().find((x) => x.id === t.dataset.again); if (src) S.room.size = src.size; }
    save();
    go("room/new");
  };

  /* ---------- 1. Условия поездки (организатор) ---------- */
  function RoomNew() {
    const r = room();
    const seg = (v, l) => `<button class="seg-btn" data-act="roomPassport" data-v="${v}" aria-pressed="${r.myPassport === v}">${l}</button>`;
    return {
      white: true,
      html: `
        ${listHead("Поездка компанией", "Шаг 1 из 3")}
        <div class="page-scroll" style="background:#fff">
          <div class="rn-hero">
            <div class="rn-slots" id="rnSlots">${slotsHtml(r.size, "lg")}</div>
            <h2 class="h2">Куда летим компанией?</h2>
            <p>Подберём города, куда полетят все</p>
          </div>
          <div class="form" style="padding-bottom:150px">
            ${rowBtn("toast", "Откуда", R.fromCity).replace('data-act="toast"', 'data-act="toast" data-msg="Демо: город вылета берём из прошлых поисков или геопозиции"')}
            ${rowBtn("pickRoomDates", "Когда", rangeLabel(roomFrom(), roomTo()))}
            ${rowBtn("pickRoomSize", "Сколько вас", `${r.size} ${plural(r.size, "человек", "человека", "человек")}`)}
            <div class="card tight"><div class="seg-title">Ваш паспорт</div><div class="seg2" id="pass">${seg("internal", "Только внутренний")}${seg("foreign", "Есть загран")}</div></div>
          </div>
        </div>
        <div class="bottom-bar"><button class="btn btn-yellow" data-act="roomToPick">Подобрать города</button></div>`,
      mount() { track("room_create_open", {}); },
    };
  }
  ACTIONS.roomPassport = (t) => {
    room().myPassport = t.dataset.v; save();
    document.querySelectorAll("#pass .seg-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === t.dataset.v)));
  };
  ACTIONS.pickRoomDates = () => openCalendar({ mode: "range", from: roomFrom(), to: roomTo(), title: "Когда" }, (a, b) => { const r = room(); r.from = S.bz.from = a; r.to = S.bz.to = b; save(); render("room/new", "none"); });
  ACTIONS.pickRoomSize = () => openCounter({ title: "Сколько вас", label: "Вместе с вами", sub: "Можно примерно: точное число соберётся по ответам", value: room().size, min: 2, max: 8 },
    (v) => { room().size = v; save(); render("room/new", "none"); });
  ACTIONS.roomToPick = () => {
    const r = room(); r.picked = null; r.deckIds = null; save();
    track("room_create", { passport: r.myPassport, size: r.size, from: roomFrom(), to: roomTo() });
    go("room/pick");
  };

  /* ---------- 2. Города для голосования: подбирает сервис, правит организатор ---------- */
  function RoomPick() {
    const r = room();
    const all = candidates(), ok = all.filter((c) => !c.skip), skipped = all.filter((c) => c.skip);
    const sel = new Set(pickedIds());
    const tag = (c) => c.bz ? "Без загранпаспорта" : c.needPassport ? "Нужен загранпаспорт" : "Россия";
    return {
      html: `
        ${listHead("Города", `Шаг 2 из 3 · ${rangeLabel(roomFrom(), roomTo())}`)}
        <div class="page-scroll">
          <div class="pick">
            <div class="pick-sum">
              <b>${ok.length} ${plural(ok.length, "город", "города", "городов")} для ${r.size}</b>
              <span>Прямые рейсы, места есть на всех. Лишнее можно снять</span>
            </div>
            <div class="pick-grid" id="pickGrid">${ok.map((c) => `
              <button class="pk press" data-act="togglePick" data-id="${c.id}" aria-pressed="${sel.has(c.id)}" style="background:${c.grad || "#c9b48f"}">
                ${cardBg(c, 400)}
                <span class="pk-check" aria-hidden="true">${I.check}</span>
                <span class="pk-tx"><span class="pk-tag">${tag(c)}</span><b>${c.name}</b><small>от ${rub(c.price)}</small></span>
              </button>`).join("")}
              <button class="pk pk-add press" data-act="toast" data-msg="Демо: можно добавить свой город, если туда есть прямой рейс и места на всех">${I.plus || "+"}<span>Свой город</span></button>
            </div>
            ${skipped.length ? `<h3 class="rl-h muted-h">Не вошли <span>${skipped.length}</span></h3>
            <div class="rlist">${skipped.map((c) => `<div class="rc out"><span class="rc-ph" style="background:${c.grad || "#c9b48f"}">${cardBg(c, 200)}</span><span class="rc-tx"><b>${c.name}</b><span class="why">${esc(c.skip)}</span></span></div>`).join("")}</div>` : ""}
          </div>
        </div>
        <div class="bottom-bar"><button class="btn btn-yellow" id="pickGo" data-act="roomToVote"></button></div>`,
      mount(page) {
        const sync = () => {
          const n = pickedIds().length, b = $("#pickGo", page);
          b.textContent = n >= 2 ? `Голосовать первым · ${n} ${plural(n, "город", "города", "городов")}` : "Оставьте хотя бы 2 города";
          b.disabled = n < 2;
        };
        sync(); page.addEventListener("pick-change", sync);
        track("room_candidates_shown", { shown: ok.length, skipped: skipped.map((c) => c.id).join(",") || "-" });
      },
    };
  }
  ACTIONS.togglePick = (t) => {
    const r = room(); const ids = new Set(pickedIds()); const id = t.dataset.id;
    ids.has(id) ? ids.delete(id) : ids.add(id);
    r.picked = R.deck.map((c) => c.id).filter((x) => ids.has(x)); save();
    t.setAttribute("aria-pressed", String(ids.has(id)));
    track("room_candidate_toggle", { city: id, on: ids.has(id) });
    t.closest(".page").dispatchEvent(new Event("pick-change"));
  };
  ACTIONS.roomToVote = () => { room().deckIds = pickedIds(); save(); track("room_candidates_done", { picked: pickedIds().length }); go("room/vote"); };

  /* ---------- 2. Свайп-голосование (организатор и друг по ссылке) ---------- */
  function Vote(mode) {
    const r = room();
    const passport = mode === "me" ? r.myPassport : (r.dimaDraft || "foreign");
    const base = roomDeck();
    const hidden = passport === "internal" ? base.filter((c) => c.needPassport) : [];
    const deck = base.filter((c) => !hidden.includes(c));
    const chip = (c) => c.bz ? `${I.check} По внутреннему паспорту` : c.needPassport ? "Нужен загранпаспорт" : "Россия";
    return {
      cls: "violet", lightStatus: true,
      html: `
        ${mode === "friend" ? browserBar() : ""}
        <div class="vote-top"><button class="icon-btn press" data-act="back" aria-label="Назад">${I.back}</button><div class="t"><b>${mode === "me" ? "Шаг 3 из 3" : "Куда хочется?"}</b><small id="vProg">1 из ${deck.length}</small></div><span class="icon-btn"></span></div>
        ${hidden.length ? `<div class="vote-note">${hidden.map((c) => c.name).join(" и ")} скрыли: нужен загранпаспорт</div>` : ""}
        <div class="deck" id="deck">${deck.map((c, i) => `
          <div class="swipe" data-id="${c.id}" style="z-index:${deck.length - i};background:${c.grad || "#c9b48f"}">
            ${cardBg(c, 900)}
            <span class="stamp yes">Хочу</span><span class="stamp no">Не то</span>
            <div class="sw-in"><span class="sw-chip">${chip(c)}</span><b>${c.name}</b><small>${c.country} · ${c.note}</small></div>
          </div>`).join("")}
        </div>
        <div class="vote-btns">
          <button class="vb no press" data-vote="0" aria-label="Не то">${I.close}</button>
          <button class="vb undo press" data-undo aria-label="Вернуть прошлую карточку" disabled><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
          <button class="vb yes press" data-vote="1" aria-label="Хочу">${I.heart}</button>
        </div>
        <div class="vote-hint"></div>`,
      mount(page) {
        /* Карточки ведут себя как физические (WWDC «Designing Fluid Interfaces»):
           1:1 за пальцем с учётом точки захвата, порог 10 px до начала жеста,
           решение по спроецированной точке остановки (импульс), вылет со скоростью
           пальца, мягкий возврат с лёгким перелётом, перехват карточки на лету
           и отмена последнего свайпа без блокировки ввода. */
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const cards = [...page.querySelectorAll(".swipe")];
        const votes = []; // [{id, like}] — история для отмены
        let i = 0, finishTimer = 0;
        const prog = $("#vProg", page), undoBtn = $("[data-undo]", page), deckEl = $("#deck", page);
        const W = () => deckEl.clientWidth || 320;
        const haptic = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { /* нет вибрации */ } };
        const stamps = (c, x) => {
          c.querySelector(".yes").style.opacity = String(Math.max(0, Math.min(1, x / 90)));
          c.querySelector(".no").style.opacity = String(Math.max(0, Math.min(1, -x / 90)));
        };
        // Стопка: карточки под верхней. progress 0..1 — насколько верхнюю уже утащили (следующая «подрастает» навстречу)
        const layout = (progress = 0) => cards.forEach((c, k) => {
          const d2 = k - i;
          if (d2 <= 0) return;
          const depth = Math.max(0, Math.min(d2, 2) - (d2 === 1 ? progress : 0));
          c.style.transition = progress ? "none" : "";
          c.style.transform = `translateY(${depth * 14}px) scale(${1 - depth * 0.05})`;
          c.style.opacity = d2 > 2 ? "0" : "1";
        });
        const sync = () => {
          prog.textContent = `${Math.min(i + 1, cards.length)} из ${cards.length}`;
          undoBtn.disabled = votes.length === 0;
        };
        layout(); sync();

        const finish = () => {
          const likes = votes.filter((v) => v.like).map((v) => v.id);
          track("vote_done", { who: mode, likes: likes.length, of: cards.length });
          if (mode === "me") { r.myLikes = likes; r.stage = "voted"; save(); go("room", { replace: true }); }
          else {
            r.dima = { passport, likes, name: r.dimaName || "Дима" }; r.joined.dima = true;
            r.last = `Голос от гостя: ${r.dimaName || "Дима"}`;
            save(); go("join/done", { replace: true });
          }
        };
        /* Вылет: продолжаем движение со скоростью пальца (vx, vy в px/с) */
        const fly = (c, like, x = 0, y = 0, vx = 0, vy = 0) => {
          const dir = like ? 1 : -1;
          const targetX = dir * (W() + 160);
          const speed = Math.max(Math.abs(vx), 1400); // кнопка = условный бросок 1400 px/с
          const dur = Math.max(0.18, Math.min(0.42, Math.abs(targetX - x) / speed));
          const ty = y + (vy || -120) * dur;
          c.style.transition = reduce ? "opacity .2s ease" : `transform ${dur}s cubic-bezier(.2,.7,.3,1), opacity ${dur}s ease`;
          if (reduce) c.style.opacity = "0";
          else c.style.transform = `translate(${targetX}px, ${ty}px) rotate(${dir * 22}deg)`;
          c.dataset.gone = "1";
          c.style.pointerEvents = "none";
        };
        const decide = (like, g = {}) => {
          if (i >= cards.length) return;
          const c = cards[i];
          votes.push({ id: c.dataset.id, like });
          track("vote", { who: mode, city: c.dataset.id, like, via: g.vx !== undefined ? "swipe" : "button" });
          stamps(c, like ? 90 : -90);
          fly(c, like, g.x, g.y, g.vx, g.vy);
          haptic();
          i += 1; layout(); sync();
          if (i >= cards.length) finishTimer = setTimeout(finish, reduce ? 250 : 420);
        };
        const undo = () => {
          if (!votes.length) return;
          clearTimeout(finishTimer);
          const v = votes.pop(); i -= 1;
          const c = cards[i];
          delete c.dataset.gone; c.style.pointerEvents = "";
          track("vote_undo", { who: mode, city: v.id });
          // Возвращается тем же путём, каким ушла (пространственная согласованность)
          c.style.transition = reduce ? "opacity .2s ease" : "transform .5s cubic-bezier(.34,1.25,.64,1), opacity .2s ease";
          c.style.opacity = "1"; c.style.transform = ""; stamps(c, 0);
          layout(); sync();
        };
        page.querySelectorAll("[data-vote]").forEach((b) => b.addEventListener("click", () => decide(b.dataset.vote === "1")));
        undoBtn.addEventListener("click", undo);

        // ---- Жест ----
        let g = null; // {c, id, ox, oy, x, y, started, sign, hist}
        const live = (c) => { const m = new DOMMatrixReadOnly(getComputedStyle(c).transform); return { x: m.m41, y: m.m42 }; };
        const onDown = (e) => {
          const c = cards[i];
          if (!c || !c.contains(e.target) || c.dataset.gone) return;
          // Перехват на лету: стартуем с текущего положения на экране, а не с целевого
          const p = reduce ? { x: 0, y: 0 } : live(c);
          c.style.transition = "none"; c.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.x / 18}deg)`;
          const rect = c.getBoundingClientRect();
          g = { c, id: e.pointerId, ox: e.clientX - p.x, oy: e.clientY - p.y, x: p.x, y: p.y, started: Math.abs(p.x) > 2,
            sign: e.clientY - rect.top < rect.height * 0.6 ? 1 : -1, hist: [{ x: p.x, y: p.y, t: e.timeStamp }] };
          c.setPointerCapture(e.pointerId);
        };
        const onMove = (e) => {
          if (!g || e.pointerId !== g.id) return;
          const x = e.clientX - g.ox, y = e.clientY - g.oy;
          if (!g.started && Math.hypot(x - g.x, y - g.y) < 10) return; // гистерезис: случайное касание не двигает карточку
          g.started = true; g.x = x; g.y = y;
          g.hist.push({ x, y, t: e.timeStamp }); if (g.hist.length > 6) g.hist.shift();
          g.c.style.transform = `translate(${x}px, ${y * 0.35}px) rotate(${(x / 18) * g.sign}deg)`;
          stamps(g.c, x);
          layout(Math.min(1, Math.abs(x) / (W() * 0.5)));
        };
        const onUp = (e) => {
          if (!g || e.pointerId !== g.id) return;
          const { c, x, y, hist, started } = g; g = null;
          if (!started) { c.style.transition = ""; c.style.transform = ""; return; }
          // Скорость по последним ~100 мс
          const last = hist[hist.length - 1];
          const first = hist.find((h) => last.t - h.t <= 100) || hist[0];
          const dt = Math.max(16, last.t - first.t) / 1000;
          const vx = (last.x - first.x) / dt, vy = (last.y - first.y) / dt;
          // Проекция точки остановки (функция Apple, затухание 0.99 — бодрее обычного скролла)
          const projected = x + (vx / 1000) * 0.99 / (1 - 0.99);
          // Бросок засчитываем, если импульс и смещение смотрят в одну сторону и палец прошёл хотя бы 48 px
          const flick = Math.abs(projected) > W() * 0.38 && Math.abs(x) > 48 && Math.sign(projected) === Math.sign(x);
          if (flick || Math.abs(x) > W() * 0.45) decide(x > 0, { x, y: y * 0.35, vx, vy });
          else {
            // Возврат с небольшим перелётом: перед этим был импульс пальца
            c.style.transition = reduce ? "transform .2s ease" : "transform .45s cubic-bezier(.34,1.3,.64,1)";
            c.style.transform = ""; stamps(c, 0); layout();
          }
        };
        deckEl.addEventListener("pointerdown", onDown);
        deckEl.addEventListener("pointermove", onMove);
        deckEl.addEventListener("pointerup", onUp);
        deckEl.addEventListener("pointercancel", onUp);
        const onKey = (e) => {
          if (e.key === "ArrowRight") decide(true);
          else if (e.key === "ArrowLeft") decide(false);
          else if ((e.metaKey || e.ctrlKey) && e.key === "z") undo();
        };
        document.addEventListener("keydown", onKey);
        return () => { clearTimeout(finishTimer); document.removeEventListener("keydown", onKey); };
      },
    };
  }

  /* ---------- 3. Приглашение: так ссылка выглядит в чате друзей ---------- */
  const inviteUrl = () => location.origin + location.pathname + "#/join";
  async function copyInvite() {
    if (T.on) return; // в автопроходе буфер обмена не трогаем
    try { await navigator.clipboard.writeText(inviteUrl()); } catch (e) { /* нет доступа к буферу */ }
  }
  /* Приглашение — просто ссылка. Своего чата нет: организатор отправляет её компании там, где они и так общаются */
  function openInvite() {
    openSheet(`
      <div class="s-head"><h2 class="h3">Позовите друзей</h2><small>ждём ещё ${freeSlots()}</small></div>
      <div class="s-body">
        <p class="sheet-lead">Отправьте компании, куда удобно</p>
        <div class="link-box"><span>${R.invite}</span><button class="btn btn-yellow btn-small press" data-invite="copy">Скопировать</button></div>
        <p class="sheet-note">Откроется в приложении, а без него в браузере, без регистрации</p>
      </div>`, (sh) => {
      track("invite_preview", {});
      sh.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-invite]"); if (!b) return;
        if (b.dataset.invite === "copy") {
          await copyInvite();
          track("invite_copied", { place: "invite_sheet" });
          const r = room(); r.stage = "live"; r.last = "Ссылка скопирована. Ждём ответы"; save();
          closeSheet(); render("room", "none");
          toast("Ссылка скопирована. Друзья появятся в комнате, когда ответят");
        }
      });
    });
  }

  /* ---------- 4. Живая комната ---------- */
  let simTimers = [];
  const clearSim = () => { simTimers.forEach(clearTimeout); simTimers = []; };
  function joinFriend(id, text) {
    const r = room(); if (r.joined[id] || freeSlots() === 0) return;
    const before = new Set(roomCalc().out.map((c) => c.id));
    r.joined[id] = true;
    const after = roomCalc();
    const dropped = after.out.filter((c) => !before.has(c.id));
    r.last = text + (dropped.length ? ` → убрали ${dropped.map((c) => c.name).join(", ")}` : "");
    save();
    track("room_answer", { member: id, dropped: dropped.map((c) => c.id).join(",") || "-" });
    dropped.forEach((c) => track("room_city_excluded", { city: c.id, reason: c.reason.startsWith("На ") ? "seats" : "passport" }));
    if (current && current.isConnected && (current.dataset.view === "room" || current.dataset.view === "guest")) paintRoom(current, new Set(dropped.map((c) => c.id)), id);
  }
  function roomBodyHtml(calc, fresh = new Set(), newMember = "", viewer = "org") {
    const r = room();
    const guest = viewer === "guest";
    // Гость видит ту же комнату, но «Вы» — это он, а организатор подписан по имени
    const label = (m) => m.slot ? "&nbsp;" : guest && m.id === "me" ? R.organizer : guest && m.id === "dima" ? "Вы" : m.name;
    const answered = calc.joined.length;
    const waiting = calc.ms.filter((m) => !m.joined);
    const status = (m) => m.slot ? (r.stage === "live" ? "ждём" : "свободно") : m.id === "me" ? "организатор" : "голос есть";
    const row = (c, out) => `
      <div class="rc${out ? " out" : ""}${fresh.has(c.id) ? " just" : ""}" data-city="${c.id}">
        <span class="rc-ph" style="background:${c.grad || "#c9b48f"}">${cardBg(c, 200)}</span>
        <span class="rc-tx"><b>${c.name}</b>${out ? `<span class="why">${esc(c.reason)}</span>` : `<small>${c.country}${c.bz ? " · по внутреннему паспорту" : ""}</small>`}</span>
        ${out ? "" : `<span class="rc-votes"><span class="stack">${c.voters.map((m) => avatar(m, "xs")).join("")}</span><small>${c.voters.length} из ${G()}</small></span>`}
      </div>`;
    return `
      ${r.last ? `<div class="live" id="live"><i></i><span>${esc(r.last)}</span></div>` : ""}
      <div class="card members">
        <div class="mem-head"><b>Компания</b><small>${answered} из ${G()} ответили</small>${!guest && !r.result ? `<button class="mem-edit press" data-act="roomSize">Изменить</button>` : ""}</div>
        <div class="bar"><i style="width:${Math.round((answered / G()) * 100)}%"></i></div>
        <div class="mem-list">${calc.ms.map((m) => `
          <div class="mem${m.slot ? " wait" : ""}${newMember === m.id ? " pop" : ""}" data-id="${m.id}">${avatar(m)}${m.slot ? "" : `<b>${label(m)}</b>`}<small>${status(m)}</small></div>`).join("")}
        </div>
        ${guest ? (waiting.length ? `<button class="nudge press" data-act="guestCopy">Ждём ещё ${waiting.length} · скопировать ссылку</button>` : "")
          : r.stage !== "live" ? `<button class="nudge press" data-act="invite">Скопировать ссылку для компании</button>`
          : waiting.length ? `<button class="nudge press" data-act="nudge"${r.nudged ? " disabled" : ""}>${r.nudged ? "Ссылка скопирована" : `Ждём ещё ${waiting.length} · скопировать ссылку`}</button>` : ""}
      </div>
      <div class="deadline">${I.cal} Голосование до ${WD_GEN[deadlineOf().getDay()]}, ${dm(deadlineOf())}</div>
      <h3 class="rl-h">Подходят всем <span>${calc.ok.length}</span></h3>
      <div class="rlist" id="okList">${calc.ok.map((c) => row(c, false)).join("")}</div>
      ${calc.out.length ? `<h3 class="rl-h muted-h">Не подходят компании <span>${calc.out.length}</span></h3>
      <div class="rlist">${calc.out.map((c) => row(c, true)).join("")}</div>` : ""}`;
  }
  const finishLabel = (calc) => room().result ? `Итог: ${cityById(room().result).name} · билеты и жильё` : calc.all ? `Подвести итог: ${calc.winner ? calc.winner.name : "нет города"}`
    : room().stage === "live" && calc.joined.length >= 2 ? `Подвести итог раньше · ${calc.joined.length} из ${G()}`
    : `Ждём ответы · ${calc.joined.length} из ${G()}`;
  function paintRoom(page, fresh, newMember) {
    // Город сначала уходит из «Подходят всем» (сжимается на месте), потом появляется внизу с причиной
    const leaving = [...page.querySelectorAll("#okList .rc")].filter((el) => fresh.has(el.dataset.city));
    if (leaving.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      leaving.forEach((el) => { el.style.height = el.offsetHeight + "px"; el.getBoundingClientRect(); el.classList.add("leaving"); });
      setTimeout(() => paintNow(page, fresh, newMember), 420);
    } else paintNow(page, fresh, newMember);
  }
  function paintNow(page, fresh, newMember) {
    if (!page.isConnected) return;
    const calc = roomCalc();
    $("#roomBody", page).innerHTML = roomBodyHtml(calc, fresh, newMember, page.dataset.view === "guest" ? "guest" : "org");
    const btn = $("#finish", page);
    if (btn) { btn.textContent = finishLabel(calc); btn.classList.toggle("ready", calc.all); }
    const gs = $("#guestState", page);
    if (gs) gs.innerHTML = guestStateHtml(calc);
  }
  function Room() {
    const r = room();
    if (r.stage === "new") { r.stage = "voted"; save(); }
    const calc = roomCalc();
    return {
      html: `
        <div class="list-head"><button class="icon-btn press" data-act="roomBack" aria-label="Назад">${I.back}</button><div class="t"><b>Куда летим?</b><small>${R.fromCity} · ${rangeLabel(roomFrom(), roomTo())} · ${G()} ${plural(G(), "человек", "человека", "человек")}</small></div><button class="icon-btn press" data-act="invite" aria-label="Позвать друзей">${I.share}</button></div>
        <div class="page-scroll"><div class="room-body" id="roomBody">${roomBodyHtml(calc)}</div></div>
        <div class="bottom-bar"><button class="btn btn-yellow${calc.all ? " ready" : ""}" id="finish" data-act="finish">${finishLabel(calc)}</button></div>`,
      mount(page) {
        page.dataset.view = "room";
        track("room_open", { answered: calc.joined.length, stage: r.stage });
        if (r.stage === "voted") { simTimers.push(setTimeout(openInvite, 450)); }
        // Демо: Катя открывает ссылку почти сразу, Аня — через пару секунд, Дима молчит до напоминания
        if (r.stage === "live" && !r.joined.kate) simTimers.push(setTimeout(() => joinFriend("kate", "Катя открыла ссылку и проголосовала"), 1400));
        if (r.stage === "live" && !r.joined.anya) simTimers.push(setTimeout(() => joinFriend("anya", "Аня проголосовала"), 4600));
        if (r.stage === "live" && r.nudged && !r.joined.dima) simTimers.push(setTimeout(() => joinFriend("dima", "Дима проголосовал после напоминания"), 2200));
        if (r.stage === "live" && r.nudged && r.size >= 5 && !r.joined.lesha) simTimers.push(setTimeout(() => joinFriend("lesha", "Лёша проголосовал"), 3400));
        return clearSim;
      },
    };
  }
  ACTIONS.invite = () => openInvite();
  /* Из комнаты назад ведём не к шагам создания, а туда, где комнаты живут: в список или на главную */
  ACTIONS.roomBack = () => { const to = allRooms().length > 1 ? "rooms" : ""; history.replaceState({ i: 0 }, "", "#/" + to); idx = 0; render(to, "back"); };
  /* Состав можно менять, пока нет итога. Меньше, чем уже ответили, поставить нельзя.
     Если мест на рейсе не хватает на новый состав, город уходит в «Не подходят» с причиной. */
  ACTIONS.roomSize = () => {
    const r = room(), answered = roomCalc().joined.length;
    openCounter({ title: "Сколько вас", label: "Вместе с вами", sub: answered > 1 ? `Уже ответили ${answered}, меньше поставить нельзя` : "Можно поменять, пока нет итога", value: r.size, min: Math.max(2, answered), max: 8 }, (v) => {
      if (v === r.size) return;
      const old = r.size, before = new Set(roomCalc().out.map((c) => c.id));
      r.size = v;
      const dropped = roomCalc().out.filter((c) => !before.has(c.id));
      const back = (() => { r.size = old; const o = new Set(roomCalc().out.map((c) => c.id)); r.size = v; return roomCalc().ok.filter((c) => o.has(c.id)); })();
      r.last = (v > old ? `Добавили ${v - old === 1 ? "место" : (v - old) + " места"}` : "Убрали свободное место")
        + (dropped.length ? ` → убрали ${dropped.map((c) => c.name).join(", ")}` : "")
        + (back.length ? ` → вернули ${back.map((c) => c.name).join(", ")}` : "");
      if (v > old && r.stage === "live") r.nudged = false; // новым людям нужна ссылка
      save();
      track("room_size_change", { from: old, to: v, dropped: dropped.map((c) => c.id).join(",") || "-" });
      dropped.forEach((c) => track("room_city_excluded", { city: c.id, reason: "seats" }));
      render("room", "none");
      if (v > old) setTimeout(openInvite, 350);
    });
  };
  ACTIONS.nudge = (t) => {
    const r = room(); r.nudged = true; save();
    track("nudge_click", { waiting: freeSlots() });
    copyInvite();
    t.disabled = true; t.textContent = "Ссылка скопирована";
    toast("Ссылка скопирована. Напомните о ней компании");
    if (!r.joined.kate) simTimers.push(setTimeout(() => joinFriend("kate", "Катя проголосовала"), 1200));
    if (!r.joined.anya) simTimers.push(setTimeout(() => joinFriend("anya", "Аня проголосовала"), 2400));
    if (!r.joined.dima) simTimers.push(setTimeout(() => joinFriend("dima", "Дима проголосовал после напоминания"), 3600));
    if (r.size >= 5 && !r.joined.lesha) simTimers.push(setTimeout(() => joinFriend("lesha", "Лёша проголосовал"), 4800));
  };
  ACTIONS.finish = () => {
    if (room().result) { go("room/match"); return; }
    const calc = roomCalc();
    if (calc.all) {
      if (!calc.winner) { toast("Нет города, который подходит всем. Сдвиньте даты или добавьте свой город"); return; }
      go("room/match"); return;
    }
    if (room().stage !== "live") { toast("Сначала скопируйте ссылку и отправьте компании"); return; }
    if (calc.joined.length < 2) { toast("Пока ответили только вы. Подождите хотя бы одного друга"); return; }
    openEarly(calc);
  };
  /* Итог раньше срока: не ждём последних. Их голоса не учитываем, а паспорт неизвестен,
     поэтому города, где нужен загранпаспорт, в итог не берём. Места на рейсе по-прежнему считаем на всю компанию */
  function openEarly(calc) {
    const r = room(), left = r.size - calc.joined.length;
    const preview = (() => { r.early = true; const c = roomCalc(); r.early = false; return c; })();
    const lost = calc.ok.filter((c) => !preview.ok.some((x) => x.id === c.id));
    openSheet(`
      <div class="s-head"><h2 class="h3">Итог раньше?</h2><small>ответили ${calc.joined.length} из ${r.size}</small></div>
      <div class="s-body">
        <p class="sheet-lead">${left === 1 ? "Не ждём последнего: его голос не учтём" : `Не ждём ещё ${left}: их голоса не учтём`}. Места на рейсе всё равно держим на всех ${r.size}.</p>
        ${lost.length ? `<p class="sheet-note">Мы не знаем их паспорт, поэтому ${lost.map((c) => c.name).join(" и ")} в итог не попадут.</p>` : ""}
        ${preview.winner ? `<div class="early-win"><span class="rc-ph" style="background:${preview.winner.grad || "#c9b48f"}">${cardBg(preview.winner, 200)}</span><span><small>Итог сейчас</small><b>${preview.winner.name}</b></span><em>${preview.winner.voters.length} из ${calc.joined.length}</em></div>` : `<p class="sheet-note">Без их ответов подходящего города нет. Лучше подождать.</p>`}
      </div>
      <div class="s-foot col">
        ${preview.winner ? `<button class="btn btn-yellow" data-early="go">Подвести итог</button>` : ""}
        <button class="btn btn-white bordered" data-early="wait">Подождать ещё</button>
      </div>`, (sh) => {
      track("finish_early_open", { answered: calc.joined.length, size: r.size });
      sh.addEventListener("click", (e) => {
        const b = e.target.closest("[data-early]"); if (!b) return;
        closeSheet();
        if (b.dataset.early === "go") { r.early = true; save(); track("finish_early", { answered: calc.joined.length, size: r.size }); go("room/match"); }
      });
    });
  }

  /* ---------- 5. Матч ---------- */
  function Match() {
    const calc = roomCalc(), w = calc.winner;
    if (!w) return Room();
    const n = w.voters.length, everyone = n === G();
    const next = calc.ok.slice(1, 3);
    return {
      cls: "violet", lightStatus: true,
      html: `
        <div class="vote-top"><button class="icon-btn press" data-act="back" aria-label="Назад">${I.back}</button><div class="t"></div><span class="icon-btn"></span></div>
        <div class="page-scroll">
          <div class="match">
            <div class="m-fan">
              ${next.map((c, k) => `<div class="m-card m-side s${k}" style="background:${c.grad || "#c9b48f"}">${cardBg(c, 400)}<b>${c.name}</b></div>`).join("")}
              <div class="m-card main" style="background:${w.grad || "#c9b48f"}">${cardBg(w, 700)}<b>${w.name}</b><span class="stack">${w.voters.map((m) => avatar(m, "xs")).join("")}</span></div>
            </div>
            <h2 class="m-title">${everyone ? `Все ${countWord(G())} за ${w.name}!` : `${n} из ${G()} за ${w.name}`}</h2>
            <p class="m-sub">${room().early ? `Итог подвели раньше: ответили ${calc.joined.length} из ${G()} · ` : ""}${R.fromCity} · ${rangeLabel(roomFrom(), roomTo())} · места на рейсе есть для ${G()}${w.bz ? " · пускают по внутреннему паспорту" : ""}</p>
            <div class="promo" id="promo"><b>Вместе дешевле</b><span>−5% на жильё каждому, если бронируете от 3 человек</span></div>
          </div>
        </div>
        <div class="bottom-bar violet-bar">
          <button class="btn btn-yellow" data-act="matchGo">Смотреть билеты и жильё</button>
        </div>`,
      mount() {
        if (!room().result) { room().result = w.id; save(); }
        track("match_shown", { city: w.id, votes: n, group: G() });
        try { navigator.vibrate && navigator.vibrate([12, 60, 18]); } catch (e) { /* нет вибрации */ }
        track("group_promo_shown", { city: w.id });
      },
    };
  }
  ACTIONS.matchGo = () => {
    const w = roomCalc().winner;
    track("match_cta", { city: w.id, target: "offers" });
    if (w.bz) { S.bz.adults = G(); S.bz.from = roomFrom(); S.bz.to = roomTo(); save(); go("bz/" + w.id); }
    else toast(`Демо: откроется поиск билетов Москва → ${w.name} на ${G()} пассажиров`);
  };
  /* ---------- Мои комнаты: без отдельной плитки, вход со строки под плашкой и из комнаты ---------- */
  const thumbOf = (r) => cityById(r.result) || withRoom(r, () => (roomCalc().winner || roomDeck()[0] || R.deck[0]));
  function roomsStripHtml() {
    const list = allRooms(); if (!list.length) return "";
    const act = activeRooms();
    const sub = act.length ? (act.length === 1 ? roomStatus(act[0]).text : `${act.length} ${plural(act.length, "активная", "активные", "активных")}`) : `Прошедших: ${list.length}`;
    return `<button class="rooms-strip press" data-act="myRooms">
      <span class="rs-ph">${list.slice(0, 3).map((r) => { const c = thumbOf(r); return `<span style="background:${c.grad || "#c9b48f"}">${cardBg(c, 120)}</span>`; }).join("")}</span>
      <span class="rs-tx"><b>Мои комнаты</b><small>${esc(sub)}</small></span><span class="chev">${I.chev}</span></button>`;
  }
  ACTIONS.myRooms = () => { track("rooms_open", { count: allRooms().length }); go("rooms"); };
  function roomCard(r) {
    const st = roomStatus(r), c = thumbOf(r);
    const ms = withRoom(r, () => members());
    return `<button class="rm-card press st-${st.key}" data-act="openRoom" data-id="${r.id}">
      <span class="rm-ph" style="background:${c.grad || "#c9b48f"}">${cardBg(c, 240)}</span>
      <span class="rm-tx"><b>${rangeLabel(roomFrom(r), roomTo(r))}</b><small>${R.fromCity} · ${r.size} ${plural(r.size, "человек", "человека", "человек")}</small>
        <span class="stack">${ms.map((m) => avatar(m, "xs")).join("")}</span></span>
      <span class="rm-st">${esc(st.text)}</span></button>`;
  }
  function RoomsList() {
    const list = allRooms(), act = list.filter((r) => !isPast(r)), past = list.filter(isPast);
    return {
      html: `
        ${listHead("Мои комнаты", `${act.length} ${plural(act.length, "активная", "активные", "активных")}`)}
        <div class="page-scroll"><div class="rooms">
          ${act.length ? `<h3 class="rl-h">Активные <span>${act.length}</span></h3>${act.map(roomCard).join("")}` : `<div class="rooms-empty">Активных комнат нет. Соберите компанию, и мы подберём города, куда полетят все</div>`}
          ${past.length ? `<h3 class="rl-h muted-h">Прошедшие <span>${past.length}</span></h3>${past.map(roomCard).join("")}<p class="rooms-note">Комнаты прошедших поездок хранятся здесь. Ссылка на них больше не открывается для голосования</p>` : ""}
        </div></div>
        <div class="bottom-bar"><button class="btn btn-yellow" data-act="roomStart" data-place="rooms">Новая комната</button></div>`,
    };
  }
  ACTIONS.openRoom = (t) => {
    const r = allRooms().find((x) => x.id === t.dataset.id); if (!r) return;
    track("room_reopen", { status: roomStatus(r).key });
    if (isPast(r)) { go("rooms/" + r.id); return; }
    switchRoom(r.id);
    go(r.result ? "room/match" : r.stage === "new" ? "room/new" : "room");
  };
  /* Прошедшая поездка: комната только для просмотра, с быстрым повтором той же компанией */
  function RoomPast(id) {
    const r = allRooms().find((x) => x.id === id);
    if (!r) return RoomsList();
    const c = thumbOf(r), ms = withRoom(r, () => members().filter((m) => !m.slot));
    return {
      html: `
        ${listHead("Комната", rangeLabel(roomFrom(r), roomTo(r)))}
        <div class="page-scroll"><div class="past">
          <div class="past-hero" style="background:${c.grad || "#c9b48f"}">${cardBg(c, 800)}<span><small>${r.result ? "Выбрали всей компанией" : "Итог не подвели"}</small><b>${r.result ? c.name : "Даты прошли"}</b></span></div>
          <div class="card past-card">
            <div class="mem-head"><b>Компания</b><small>${ms.length} из ${r.size}</small></div>
            <div class="stack big">${ms.map((m) => avatar(m)).join("")}</div>
            <p>Поездка прошла ${dm(dateOf(roomTo(r)))}. Голоса и состав сохранены, ссылка для голосования закрыта.</p>
          </div>
        </div></div>
        <div class="bottom-bar col">
          <button class="btn btn-yellow" data-act="roomStart" data-place="past_again" data-again="${r.id}">Собрать эту компанию снова</button>
          <button class="btn btn-white" data-act="roomDelete" data-id="${r.id}">Удалить из списка</button>
        </div>`,
      mount() { track("room_past_open", { result: r.result || "-" }); },
    };
  }
  ACTIONS.roomDelete = (t) => {
    S.rooms = (S.rooms || []).filter((x) => x.id !== t.dataset.id);
    if (S.room && S.room.id === t.dataset.id) S.room = null;
    save(); track("room_delete", {}); toast("Комната удалена"); back();
  };

  /* ---------- Гость: открыл ссылку. Есть приложение — открывается в нём; нет — браузер, без регистрации ---------- */
  const browserBar = () => `<div class="browser-bar"><span>${I.info.replace('width="17" height="17"', 'width="13" height="13"')} ${R.invite}</span></div>`;
  const appStrip = () => `<button class="app-strip press" data-act="toast" data-msg="Если приложение установлено, ссылка сразу открывает комнату в нём. В прототипе показываем вход гостем из браузера">
      <img src="assets/img/tile-nozagran.svg" alt="" width="32" height="32"><span><b>Яндекс Путешествия</b><small>Открыть комнату в приложении</small></span><em>Открыть</em></button>`;
  function Join() {
    const r = room();
    const calc = roomCalc();
    const draft = r.dimaDraft || "foreign";
    const seg = (v, l) => `<button class="seg-btn" data-act="joinPassport" data-v="${v}" aria-pressed="${draft === v}">${l}</button>`;
    return {
      white: true,
      html: `
        ${browserBar()}
        <div class="page-scroll" style="background:#fff">
          ${appStrip()}
          <div class="join">
            <div class="stack big">${calc.ms.map((m) => avatar(m.id === "me" ? { ...m, name: R.organizer } : m)).join("")}</div>
            <small class="join-who">${R.organizer} зовёт в поездку · ответили ${calc.joined.length} из ${G()}</small>
            <h2 class="h2">Куда летим ${rangeLabel(roomFrom(), roomTo())}?</h2>
            <p>Вылет из ${R.fromCity === "Москва" ? "Москвы" : R.fromCity} · ${roomDeck().length} городов на выбор</p>
            <div class="card tight soft"><div class="seg-title">Как вас зовут</div><input class="field" id="guestName" value="${esc(r.dimaName || "Дима")}" maxlength="20" autocomplete="given-name" aria-label="Имя"></div>
            <div class="card tight soft"><div class="seg-title">Ваш паспорт</div><div class="seg2" id="jpass">${seg("internal", "Только внутренний")}${seg("foreign", "Есть загран")}</div>
              <small class="seg-note">Друзья не увидят ваш ответ</small></div>
          </div>
        </div>
        <div class="bottom-bar" style="background:linear-gradient(to top,#fff 70%,rgba(255,255,255,0))"><button class="btn btn-yellow" data-act="joinVote">Выбрать города</button></div>`,
      mount() { track("invite_open", { source: "link", app_installed: false }); },
    };
  }
  ACTIONS.joinPassport = (t) => {
    room().dimaDraft = t.dataset.v; save();
    document.querySelectorAll("#jpass .seg-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === t.dataset.v)));
  };
  ACTIONS.joinVote = () => {
    const r = room();
    const inp = document.querySelector(".page:last-child #guestName") || document.getElementById("guestName");
    const name = (inp && inp.value.trim()) || "Гость";
    r.dimaName = name.slice(0, 20); save();
    track("join_passport", { passport: r.dimaDraft || "foreign", guest: true });
    go("join/vote");
  };
  function JoinDone() {
    const calc = roomCalc(), w = calc.winner;
    return {
      white: true,
      html: `
        ${browserBar()}
        <div class="page-scroll" style="background:#fff">
          <div class="state join-done">
            <div class="ok-badge">${I.check.replace('width="15" height="15"', 'width="44" height="44"')}</div>
            <h3 class="h3">Голос учтён!</h3>
            <p>${w ? `Пока лидирует ${w.name}` : ""}</p>
            <button class="btn btn-yellow" data-act="guestRoom">Открыть комнату</button>
          </div>
        </div>`,
      mount() { track("join_done", { passport: (room().dima || {}).passport || "-" }); },
    };
  }
  ACTIONS.guestRoom = () => go("join/room");
  /* Комната гостя: та же живая комната, но без управления. Подвести итог может только организатор */
  function guestStateHtml(calc) {
    return calc.all
      ? `<b>Ответили все.</b> ${R.organizer} подведёт итог, и здесь появится город и билеты для компании.`
      : `<b>Ждём ещё ${G() - calc.joined.length}.</b> Итог подведёт ${R.organizer}, когда ответят все.`;
  }
  function GuestRoom() {
    const r = room(), calc = roomCalc();
    return {
      html: `
        ${browserBar()}
        <div class="list-head"><span class="icon-btn" aria-hidden="true"></span><div class="t"><b>Куда летим?</b><small>Комната ${R.organizer === "Саша" ? "Саши" : R.organizer} · ${rangeLabel(roomFrom(), roomTo())}</small></div><span class="icon-btn" aria-hidden="true"></span></div>
        <div class="page-scroll">
          <div class="room-body" id="roomBody">${roomBodyHtml(calc, new Set(), "", "guest")}</div>
        </div>
        <div class="bottom-bar col guest-bar">
          <div class="guest-state" id="guestState">${guestStateHtml(calc)}</div>
          <button class="btn btn-yellow" data-act="toast" data-msg="Демо: бронировать билеты и жильё гость будет уже в приложении, комната перенесётся туда вместе с голосом">Скачать приложение для брони</button>
        </div>`,
      mount(page) {
        page.dataset.view = "guest";
        track("guest_room_open", { answered: calc.joined.length });
        // Пока гость смотрит, остальные тоже отвечают
        if (r.stage === "live" && !r.joined.kate) simTimers.push(setTimeout(() => joinFriend("kate", "Катя проголосовала"), 1500));
        if (r.stage === "live" && !r.joined.anya) simTimers.push(setTimeout(() => joinFriend("anya", "Аня проголосовала"), 3500));
        return clearSim;
      },
    };
  }
  ACTIONS.guestCopy = (t) => { copyInvite(); track("invite_copied", { place: "guest_room" }); t.textContent = "Ссылка скопирована"; t.disabled = true; toast("Ссылка скопирована"); };
  ACTIONS.joinBack = () => { history.replaceState({ i: 0 }, "", "#/room"); idx = 0; render("room", "back"); };

  /* ---------- Нижняя шторка с перетаскиванием ---------- */
  let sheetState = null;
  function openSheet(html, onMount) {
    closeSheet(true);
    const ov = document.createElement("div"); ov.className = "overlay";
    const sh = document.createElement("div"); sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    sh.innerHTML = '<div class="grab"></div>' + html;
    screen.appendChild(ov); screen.appendChild(sh);
    sh.getBoundingClientRect();
    sh.classList.add("anim");
    requestAnimationFrame(() => { ov.classList.add("show"); sh.style.transform = "translateY(0)"; });
    ov.addEventListener("click", () => closeSheet());
    // Перетаскивание: 1:1 за пальцем, на отпускании учитываем скорость.
    let startY = 0, lastY = 0, lastT = 0, vel = 0, dragging = false;
    const onDown = (e) => {
      if (e.target.closest(".s-body") && $(".s-body", sh).scrollTop > 0) return;
      if (e.target.closest("button")) return;
      dragging = true; startY = lastY = e.clientY; lastT = performance.now(); vel = 0;
      sh.classList.remove("anim"); sh.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const now = performance.now(), dy = e.clientY - startY;
      vel = (e.clientY - lastY) / Math.max(1, now - lastT); lastY = e.clientY; lastT = now;
      const y = dy < 0 ? dy / (1 + -dy / 60) * 0.5 : dy; // сопротивление при тяге вверх
      sh.style.transform = `translateY(${y}px)`;
    };
    const onUp = (e) => {
      if (!dragging) return; dragging = false;
      const dy = e.clientY - startY;
      const projected = dy + vel * 1000 * 0.998 / (1 - 0.998) / 1000 * 0.2; // проекция инерции
      sh.classList.add("anim");
      if (projected > sh.offsetHeight * 0.35 || vel > 0.9) closeSheet();
      else sh.style.transform = "translateY(0)";
    };
    sh.addEventListener("pointerdown", onDown);
    sh.addEventListener("pointermove", onMove);
    sh.addEventListener("pointerup", onUp);
    sh.addEventListener("pointercancel", onUp);
    sheetState = { ov, sh };
    if (onMount) onMount(sh);
    return sh;
  }
  function closeSheet(instant) {
    if (!sheetState) return;
    const { ov, sh } = sheetState; sheetState = null;
    if (instant) { ov.remove(); sh.remove(); return; }
    ov.classList.remove("show"); sh.classList.add("anim"); sh.style.transform = "translateY(100%)";
    setTimeout(() => { ov.remove(); sh.remove(); }, 420);
  }

  /* Календарь */
  function openCalendar(opts, onDone) {
    let a = opts.from, b = opts.mode === "range" ? opts.to : null;
    let view = d(a || DEMO.today); view = new Date(view.getFullYear(), view.getMonth(), 1);
    const min = new Date(2026, 10, 1), max = new Date(2027, 2, 1);
    const head = () => {
      if (!a) return "Выберите даты";
      if (opts.mode === "single") return rangeLabel(a);
      if (!b) return rangeLabel(a) + ", выберите выезд";
      const n = Api.nightsBetween(a, b);
      return `${rangeLabel(a, b)}, ${n} ${plural(n, "ночь", "ночи", "ночей")}`;
    };
    const grid = () => {
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1), shift = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      let h = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((w, i) => `<div class="wd${i > 4 ? " we" : ""}">${w}</div>`).join("");
      for (let i = 0; i < shift; i++) h += "<div></div>";
      for (let day = 1; day <= days; day++) {
        const s = iso(new Date(y, m, day)), wd = (shift + day - 1) % 7;
        const cls = ["day"];
        if (s < DEMO.today) cls.push("off");
        if (wd > 4) cls.push("we");
        if (s === DEMO.today) cls.push("today");
        if (a && s === a) cls.push("start");
        if (b && s === b) cls.push("end");
        if (a && b && s >= a && s <= b) cls.push("in");
        h += `<button class="${cls.join(" ")}" data-day="${s}"><span>${day}</span></button>`;
      }
      return h;
    };
    const sh = openSheet(`
      <div class="s-head"><h2 class="h3">${opts.title}</h2><small id="calHead">${head()}</small></div>
      <div class="cal-nav"><button data-nav="-1" aria-label="Предыдущий месяц">${I.chevL}</button><b id="calMonth"></b><button data-nav="1" aria-label="Следующий месяц">${I.chev}</button></div>
      <div class="s-body"><div class="cal" id="calGrid"></div></div>
      <div class="s-foot"><button class="btn btn-yellow" id="calDone">Готово</button></div>`);
    const upd = () => {
      $("#calGrid", sh).innerHTML = grid();
      $("#calMonth", sh).textContent = MONTHS_FULL[view.getMonth()] + " " + view.getFullYear();
      $("#calHead", sh).textContent = head();
      sh.querySelector('[data-nav="-1"]').disabled = view <= min;
      sh.querySelector('[data-nav="1"]').disabled = view >= max;
      $("#calDone", sh).disabled = opts.mode === "range" ? !(a && b) : !a;
    };
    upd();
    sh.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-nav]");
      if (nav) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.nav), 1); upd(); return; }
      const dayEl = e.target.closest("[data-day]");
      if (dayEl) {
        const s = dayEl.dataset.day;
        if (opts.mode === "single") a = s;
        else if (!a || b || s <= a) { a = s; b = null; }
        else b = s;
        upd(); return;
      }
      if (e.target.closest("#calDone")) { onDone(a, b); closeSheet(); }
    });
  }

  /* Счётчик участников */
  function openCounter(o, onDone) {
    let v = o.value;
    const sh = openSheet(`
      <div class="s-head"><h2 class="h3">${o.title}</h2></div>
      <div class="counter"><div><b>${o.label}</b>${o.sub ? `<small>${o.sub}</small>` : ""}</div>
        <div class="stepper"><button data-step="-1" aria-label="Меньше">−</button><output id="cnt" aria-live="polite">${v}</output><button data-step="1" aria-label="Больше">+</button></div></div>
      ${o.hint ? `<div class="hint" style="padding:8px 0 4px">${I.info}<span>${o.hint}</span></div>` : ""}
      <div class="s-foot"><button class="btn btn-yellow" id="cntDone">Готово</button></div>`);
    const upd = () => {
      const out = $("#cnt", sh); out.textContent = v; out.classList.remove("bump"); void out.offsetWidth; out.classList.add("bump");
      sh.querySelector('[data-step="-1"]').disabled = v <= o.min;
      sh.querySelector('[data-step="1"]').disabled = v >= o.max;
    };
    upd();
    sh.addEventListener("click", (e) => {
      const st = e.target.closest("[data-step]");
      if (st) { v = Math.min(o.max, Math.max(o.min, v + Number(st.dataset.step))); upd(); return; }
      if (e.target.closest("#cntDone")) { onDone(v); closeSheet(); }
    });
  }

  function openCredits() {
    openSheet(`
      <div class="s-head"><h2 class="h3">Фото</h2><small>Wikimedia Commons</small></div>
      <div class="s-body credits">${DEMO.credits.map(([f, a]) => `<a href="${WM_PAGE(f)}" target="_blank" rel="noopener">${esc(f)} <span>· ${esc(a)}</span></a>`).join("")}
      <p class="demo-note" style="margin:12px 0 0">Иконки категорий и баннер взяты со скриншотов приложения Яндекс Путешествия для демонстрации концепта.</p></div>
      <div class="s-foot"><button class="btn btn-white" data-close>Закрыть</button></div>`, (sh) => {
      sh.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
    });
  }
  renderEvents();
  syncProfileUI();
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-side]");
    if (!t) return;
    if (t.dataset.side === "credits") openCredits();
    if (t.dataset.side === "reset") ACTIONS.reset();
    if (t.dataset.side === "tourRoom") (T.on ? stopTour() : startTour(curRole() === "guest" ? "guest" : "room"));
    if (t.dataset.side === "role") setRole(t.dataset.role);
    if (t.dataset.side === "scrollCase") document.getElementById("casePage").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    if (t.dataset.side === "profile") { if (T.on) stopTour(); setProfile(t.dataset.profile === "has"); }
  });

  /* ---------- Чей экран: организатор или гость. Переключатель только для проверяющего, в интерфейсе его нет ---------- */
  const curRole = () => (location.hash.replace(/^#\/?/, "").startsWith("join") ? "guest" : "org");
  function syncRole(path) {
    const role = (path || "").startsWith("join") ? "guest" : "org";
    document.querySelectorAll('[data-side="role"]').forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.role === role)));
  }
  /* Гость приходит в живую комнату: организатор уже проголосовал и отправил ссылку, друзья ещё не ответили */
  function prepGuestRoom(force) {
    if (!force && S.room && S.room.dima) return "join/room";
    if (!force && S.room && S.room.stage === "live" && !S.room.joined.dima) return "join";
    if (S.room && S.room.stage !== "new") S.rooms = [S.room, ...(S.rooms || [])];
    const r = newRoom(); r.myPassport = "foreign"; r.stage = "live"; r.last = "Ссылка отправлена. Ждём ответы";
    S.room = r;
    const ids = pickedIds(); r.deckIds = ids;
    r.myLikes = ["evn", "ist", "msq", "kzn", "tbs", "mmk"].filter((id) => ids.includes(id));
    save(); return "join";
  }
  function setRole(role) {
    if (T.on) stopTour();
    clearSim();
    const r = S.room;
    const path = role === "guest" ? prepGuestRoom(false) : (r && r.stage !== "new" ? "room" : "");
    track("demo_role", { role });
    history.replaceState({ i: 0 }, "", "#/" + path); idx = 0; render(path, "none");
  }

  /* ---------- Автопроход сценария: подсвечивает шаги стеклянной рамкой и нажимает сам ---------- */
  const T = { on: false, layer: null, ring: null, cap: null, run: 0 };
  const STOP = new Error("tour-stopped");
  const rawWait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function pause(ms) { await rawWait(reduced() ? Math.min(ms, 900) : ms); if (!T.on) throw STOP; }
  const inScope = (el) => el.offsetParent !== null && (el.closest(".sheet") || el.closest(".page") === current);
  async function waitFor(sel, timeout = 4500) {
    const t0 = performance.now();
    while (performance.now() - t0 < timeout) {
      if (!T.on) throw STOP;
      const el = [...screen.querySelectorAll(sel)].find(inScope);
      if (el) return el;
      await rawWait(80);
    }
    throw new Error("Не найден элемент " + sel);
  }
  function caption(text, step, total, place) {
    const tx = $(".tx", T.cap);
    tx.innerHTML = `<small>Шаг ${step} из ${total}</small><b>${text}</b>`;
    tx.classList.remove("swap"); void tx.offsetWidth; tx.classList.add("swap");
    T.cap.classList.toggle("top", place === "top"); T.cap.classList.toggle("bottom", place !== "top");
    $(".tour-bar i", T.cap).style.width = Math.round((step / total) * 100) + "%";
  }
  let stepNo = 0, stepTotal = 0;
  async function focus(el, text, ms) {
    const sc = el.closest(".page-scroll, .s-body");
    if (sc) {
      const r = el.getBoundingClientRect(), s = sc.getBoundingClientRect();
      if (r.top < s.top + 70 || r.bottom > s.bottom - 90) {
        sc.scrollTo({ top: sc.scrollTop + (r.top - s.top) - (s.height - Math.min(r.height, s.height * 0.6)) / 2, behavior: reduced() ? "auto" : "smooth" });
        await pause(700);
      }
    }
    const r = el.getBoundingClientRect(), base = screen.getBoundingClientRect(), pad = 6;
    const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14;
    Object.assign(T.ring.style, { left: r.left - base.left - pad + "px", top: r.top - base.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px", borderRadius: rad + pad + "px" });
    T.ring.classList.remove("hide");
    const centerY = r.top - base.top + r.height / 2;
    caption(text, ++stepNo, stepTotal, centerY > base.height * 0.52 ? "top" : "bottom");
    await pause(ms);
  }
  async function tap(el) {
    T.ring.classList.remove("tap"); void T.ring.offsetWidth; T.ring.classList.add("tap");
    await pause(380);
    T.ring.classList.add("hide");
    el.click();
    await pause(750);
  }
  async function tourBack() { T.ring.classList.add("hide"); await pause(250); back(); await pause(800); }

  const TOUR = [
    async () => { const el = await waitFor("#onb"); await focus(el, "Пользователь без загранпаспорта в профиле видит разовую подсказку о новом разделе", 3400); },
    async () => { const el = await waitFor('[data-tile="bz"]'); await focus(el, "Для всех остальных раздел живёт в ряду плиток, рядом с другими категориями", 3000); await tap(el); },
    async () => { const el = await waitFor('[data-tab="bz"] .tab-circle'); await focus(el, "Тот же раздел открывается из поиска: круглая вкладка справа от «Выходных»", 3200); },
    async () => { const el = await waitFor("#form .card"); await focus(el, "Город назначения вводить не нужно: его выбирают в подборке", 3000); },
    async () => { const el = await waitFor('[data-act="pickBzDates"]'); await focus(el, "Даты поездки уже стоят: 7–11 декабря", 2400); },
    async () => { const el = await waitFor('[data-act="pickBzPeople"]'); await focus(el, "В компании четверо, меняем число участников", 2400); await tap(el); },
    async () => { const el = await waitFor('.sheet [data-step="1"]'); await focus(el, "Плюс один участник: теперь их 4", 2000); await tap(el); const d2 = await waitFor("#cntDone"); await focus(d2, "Готово", 1200); await tap(d2); },
    async () => { const el = await waitFor('[data-act="find"][data-tab="bz"]'); await focus(el, "Ищем города, куда можно полететь всем вчетвером", 2400); await tap(el); },
    async () => { await waitFor(".dest"); await pause(500); const el = await waitFor("#bzlist"); await focus(el, "Остались Ереван и Минск. В Алматы на эти даты только 3 места, поэтому его в подборке нет", 3800); },
    async () => { const el = await waitFor('.res-head [data-act="share"]'); await focus(el, "Подборку можно отправить друзьям: ссылка сохранит даты и состав группы", 3000); },
    async () => { const el = await waitFor(".dest"); await focus(el, "Открываем Ереван", 1800); await tap(el); },
    async () => { const el = await waitFor(".rule"); await focus(el, "Правило въезда проверено редакцией, указана дата проверки", 3000); },
    async () => { const el = await waitFor(".route"); await focus(el, "Как добраться: рейсы туда и обратно на те же даты", 2600); await tap(el); },
    async () => { const el = await waitFor(".offer"); await focus(el, "Прямые рейсы, цена сразу за всю группу и сколько мест осталось", 3600); await tourBack(); },
    async () => { const el = await waitFor(".stay-card"); await focus(el, "Где остановиться: цена за все 4 ночи", 2600); await tap(el); },
    async () => { const el = await waitFor(".stay-big"); await focus(el, "Жильё на те же даты и для того же числа гостей", 3000); await tourBack(); await tourBack(); },
    async () => { const el = await waitFor(".res-head .pill"); await focus(el, "Вернулись к подборке: даты и участники сохранились", 3200); },
  ];

  /* Сценарий компании: комната «Куда летим?» от входа до матча и билетов */
  const vote = async (like, text, ms = 900) => { const el = await waitFor(`.vb.${like ? "yes" : "no"}`); if (text) await focus(el, text, ms); await tap(el); };
  /* Короткий сценарий: только ключевые моменты, очевидное не подсвечиваем */
  const TOUR_ROOM = [
    async () => { const el = await waitFor(".room-banner"); await focus(el, "Саша хочет слетать с друзьями 7–11 декабря", 2400); await tap(el); },
    async () => { await tap(await waitFor('#pass [data-v="foreign"]')); const el = await waitFor('[data-act="roomToPick"]'); await focus(el, "Откуда, когда и сколько их. И всё", 2200); await tap(el); },
    async () => { const el = await waitFor("#pickGrid"); await focus(el, "Города подобрал сервис: прямой рейс и места на всех четверых", 3000); await tap(await waitFor("#pickGo")); },
    async () => { const el = await waitFor(".swipe"); await focus(el, "Саша свайпает первым", 1800); T.ring.classList.add("hide");
      for (const like of [true, true, true, true, false, true, true]) { const b = await waitFor(`.vb.${like ? "yes" : "no"}`); await tap(b); } },
    async () => { const el = await waitFor(".sheet .link-box"); await focus(el, "Одна ссылка для компании. Друг ответит без регистрации, прямо в браузере", 3200); await tap(await waitFor('.sheet [data-invite="copy"]')); },
    async () => { await waitFor(".rc.just", 9000); await pause(400); const el = await waitFor(".rlist .rc.out"); await focus(el, "Ответили Катя и Аня. Загранпаспорт есть не у всех, поэтому Стамбул и Тбилиси отпали сами", 3800); },
    async () => { const el = await waitFor('[data-act="nudge"]'); await focus(el, "Дима молчит. Напоминаем той же ссылкой", 2200); await tap(el); },
    async () => { await waitFor('.mem.pop[data-id="dima"]', 9000); const el = await waitFor("#finish.ready"); await focus(el, "Все ответили", 1600); await tap(el); },
    async () => { const el = await waitFor(".m-title"); await focus(el, "Все четверо за Ереван, и места на рейсе есть", 2800); },
    async () => { const el = await waitFor('[data-act="matchGo"]'); await focus(el, "Билеты и жильё уже на четверых", 2000); await tap(el); },
  ];

  /* Сценарий гостя: ссылка из чата → имя и паспорт → свайпы → комната гостя */
  const TOUR_GUEST = [
    async () => { const el = await waitFor(".join .stack"); await focus(el, "Дима получил ссылку от Саши. Приложения у него нет, и комната открылась в браузере", 3400); },
    async () => { const el = await waitFor("#guestName"); await focus(el, "Только имя. Без регистрации и установки", 2200); },
    async () => { await tap(await waitFor('#jpass [data-v="foreign"]')); const el = await waitFor("#jpass"); await focus(el, "Паспорт нужен, чтобы убрать города, куда не пустят. Другие этот ответ не увидят", 3000); await tap(await waitFor('[data-act="joinVote"]')); },
    async () => { const el = await waitFor(".swipe"); await focus(el, "Те же города, что выбрал Саша. Вправо хочу, влево нет", 2400); T.ring.classList.add("hide");
      for (const like of [true, false, true, true, true, false, false, true]) { const b = [...screen.querySelectorAll(`.vb.${like ? "yes" : "no"}`)].find(inScope); if (!b) break; await tap(b); } },
    async () => { const el = await waitFor(".join-done"); await focus(el, "Голос учтён. Ушло меньше минуты", 2000); await tap(await waitFor('[data-act="guestRoom"]')); },
    async () => { await waitFor(".rc.just", 9000); const el = await waitFor("#roomBody"); await focus(el, "Комната живая: видно, кто ответил и какой город лидирует", 3000); },
    async () => { const el = await waitFor(".rlist .rc.out", 9000); await focus(el, "Ответила Аня: у неё только внутренний паспорт, и Стамбул с Тбилиси ушли вниз", 3400); },
    async () => { const el = await waitFor(".guest-bar .btn"); await focus(el, "Бронировать уже в приложении. Так гость становится новым пользователем, а потом и организатором", 3600); },
  ];

  async function startTour(kind) {
    if (T.on) return;
    const steps = kind === "room" ? TOUR_ROOM : kind === "guest" ? TOUR_GUEST : TOUR;
    T.on = true; const runId = ++T.run;
    stepNo = 0; stepTotal = steps.length + 1;
    const btn = document.getElementById(kind === "room" || kind === "guest" ? "tourRoomBtn" : "tourBtn");
    T.btn = btn;
    if (btn) { btn.classList.add("on"); btn.dataset.label = $("span", btn).textContent; $("span", btn).textContent = "Остановить"; }
    // Начинаем с чистого состояния на главной
    clearSim();
    S = fresh(); if (kind !== "bz") S.onbDismissed = true;
    const startPath = kind === "guest" ? prepGuestRoom(true) : "";
    save(); history.replaceState({ i: 0 }, "", "#/" + startPath); idx = 0; render(startPath, "none");
    T.layer = document.createElement("div"); T.layer.className = "tour-layer";
    T.layer.innerHTML = '<div class="tour-ring hide"></div><div class="tour-cap bottom" role="status" aria-live="polite"><div class="tx"></div><button data-tour="stop">Стоп</button><div class="tour-bar"><i></i></div></div>';
    screen.appendChild(T.layer);
    T.ring = $(".tour-ring", T.layer); T.cap = $(".tour-cap", T.layer);
    T.layer.addEventListener("click", (e) => {
      if (e.target.closest('[data-tour="stop"]') || e.target.closest('[data-tour="close"]')) stopTour();
      if (e.target.closest('[data-tour="guest"]')) { stopTour(); startTour("guest"); }
    });
    caption(kind === "room" ? "Саша собирает друзей в поездку. Смотрим со стороны организатора"
      : kind === "guest" ? "Теперь та же комната глазами друга, которому пришла ссылка"
      : "Покажу весь путь: от плитки на главной до рейсов и жилья", 0, stepTotal, "bottom");
    try {
      await pause(2200);
      for (const step of steps) { if (runId !== T.run) return; await step(); }
      T.ring.classList.add("hide");
      caption(kind === "room" ? "Сторона организатора готова. Теперь посмотрим, что видит друг, которому пришла ссылка"
        : kind === "guest" ? "Это весь путь гостя. Переключатель «Чей экран» слева меняет сторону"
        : "Это весь сценарий. Попробуйте сами: поставьте 9 участников и посмотрите, какие даты предложит сервис", stepTotal, stepTotal, "bottom");
      T.cap.classList.add("final");
      $('[data-tour="stop"]', T.cap).outerHTML = kind === "room"
        ? '<div class="tour-acts"><button class="primary" data-tour="guest" style="flex:1">Смотреть как гость</button><button data-tour="close">Пройти самому</button></div>'
        : '<button class="primary" data-tour="close">Пройти самому</button>';
    } catch (err) {
      if (err !== STOP) { console.warn("[tour]", err); stopTour(); }
    }
  }
  function stopTour() {
    T.on = false; T.run++;
    if (T.layer) T.layer.remove();
    T.layer = T.ring = T.cap = null;
    const btn = T.btn;
    if (btn) { btn.classList.remove("on"); $("span", btn).textContent = btn.dataset.label || "Смотреть сценарий"; }
    T.btn = null;
  }
  ACTIONS.tour = () => startTour();
  ACTIONS.tourRoom = () => startTour("room");
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && T.on) stopTour(); });

  /* Тост */
  let toastTimer = null;
  function toast(msg) {
    let el = $(".toast", screen);
    if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); screen.appendChild(el); }
    el.textContent = msg; el.getBoundingClientRect(); el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* Если фото не загрузилось, оставляем аккуратную подложку вместо значка битой картинки */
  document.addEventListener("error", (e) => {
    const el = e.target;
    if (el && el.tagName === "IMG") { el.style.visibility = "hidden"; el.setAttribute("data-failed", ""); }
  }, true);

  /* ---------- Старт ---------- */
  const start = location.hash.replace(/^#\/?/, "");
  history.replaceState({ i: 0 }, "", "#/" + start);
  render(start, "none");
})();
