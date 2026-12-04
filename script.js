const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const toast = (t) => {
  const e = $("#toast");
  e.textContent = t;
  e.classList.add("show");
  setTimeout(() => e.classList.remove("show"), 2200);
};
const LS = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch (e) {
    return d;
  }
};
const SV = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};
const today = () =>
  new Date().toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m],
  );
const stars = (r) => {
  const n = Math.round(r);
  return "★".repeat(n) + "<s>" + "★".repeat(5 - n) + "</s>";
};
const store = {
  get: () => LS("favs", []),
  set: (v) => {
    const d = LS("favDates", {});
    v.forEach((n) => (d[n] ??= today()));
    Object.keys(d).forEach((k) => v.includes(k) || delete d[k]);
    SV("favDates", d);
    SV("favs", v);
  },
};
const reviews = {
  get: () => LS("myReviews", []),
  set: (v) => SV("myReviews", v),
};
addEventListener("pageshow", (e) => e.persisted && location.reload());
$(".burger")?.addEventListener("click", () =>
  $("#mnav").classList.toggle("open"),
);

/* ---------- каталог ---------- */
const grid = $("#grid");
const CATALOG = [
  ["Зорька", "Гродненский р-н", 14, 4.4, 28, 620, "11–14", 21, 1],
  ["Купалинка", "Гродненский р-н", 2, 4.8, 47, 720, "6–10", 21, 1],
  ["Сузорье", "Щучинский р-н", 68, 4.1, 19, 550, "11–14", 14, 0],
  ["Берёзка", "Волковысский р-н", 90, 3.7, 12, 480, "15–17", 14, 1],
  ["Юность", "Гродненский р-н", 22, 4.6, 33, 690, "6–10", 21, 1],
  ["Звёздочка", "Мостовский р-н", 80, 4.9, 55, 810, "11–14", 21, 0],
  ["Лесная сказка", "Кореличский р-н", 120, 4.3, 21, 590, "6–10", 14, 1],
  ["Сосновый бор", "Свислочский р-н", 100, 4.5, 16, 650, "15–17", 21, 1],
  ["Радуга", "Островецкий р-н", 130, 4.2, 14, 570, "11–14", 7, 0],
  ["Журавушка", "Лидский р-н", 45, 4.0, 18, 540, "6–10", 14, 1],
  ["Неманские зори", "Гродненский р-н", 18, 4.7, 39, 760, "11–14", 21, 1],
  ["Ромашка", "Слонимский р-н", 140, 3.9, 11, 500, "6–10", 7, 0],
  ["Дубрава", "Новогрудский р-н", 110, 4.4, 25, 600, "15–17", 14, 1],
  ["Солнечный", "Сморгонский р-н", 115, 4.2, 17, 560, "11–14", 14, 1],
  ["Орлёнок", "Ошмянский р-н", 105, 4.6, 29, 680, "11–14", 21, 0],
  ["Лазурный", "Берестовицкий р-н", 60, 4.1, 13, 520, "6–10", 7, 1],
  ["Василёк", "Вороновский р-н", 95, 3.8, 10, 490, "6–10", 14, 0],
  ["Росинка", "Ивьевский р-н", 85, 4.3, 20, 580, "11–14", 14, 1],
  ["Спутник", "Дятловский р-н", 150, 4.5, 22, 630, "15–17", 21, 1],
  ["Чайка", "Зельвенский р-н", 125, 4.0, 15, 530, "11–14", 7, 0],
  ["Лукоморье", "Гродненский р-н", 30, 4.8, 41, 790, "6–10", 21, 1],
  ["Алые паруса", "Лидский р-н", 50, 4.7, 36, 730, "15–17", 21, 0],
  ["Ласточка", "Мостовский р-н", 75, 4.2, 18, 570, "6–10", 14, 1],
  ["Бригантина", "Щучинский р-н", 72, 4.4, 24, 610, "15–17", 21, 1],
];
if (grid)
  grid.innerHTML = CATALOG.map(
    ([n, rg, km, r, c, p, a, d, f]) =>
      `<div class="card" data-name="${n}" data-price="${p}" data-rating="${r}" data-age="${a}" data-dur="${d}" data-free="${f}"><div class="ph"><button class="fav" aria-label="В избранное">♡</button></div><div class="cb"><h3>«${n}»</h3><div class="meta">${rg} · ${km} км от Гродно</div><div class="st">${stars(r)}<em>${r} · ${c} отзывов</em></div><div class="cf"><b>от ${p} BYN</b><button class="btn s">Подробнее</button></div></div></div>`,
  ).join("");
if (grid) {
  const cards = $$(".card", grid),
    PER = 9,
    fb = $("#fbtn"),
    modal = $("#modal");
  let page = 1,
    list = cards;
  const openM = () => {
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    },
    closeM = () => {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    };
  fb.onclick = openM;
  $("#mclose").onclick = closeM;
  modal.onclick = (e) => {
    if (e.target === modal) closeM();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeM();
  });
  const saved = store.get();
  cards.forEach((c) => {
    const b = $(".fav", c);
    if (saved.includes(c.dataset.name)) {
      b.classList.add("on");
      b.textContent = "♥";
    }
    b.onclick = () => {
      const f = store.get(),
        n = c.dataset.name,
        on = !f.includes(n);
      store.set(on ? [...f, n] : f.filter((x) => x !== n));
      b.classList.toggle("on", on);
      b.textContent = on ? "♥" : "♡";
      toast(on ? "Лагерь добавлен в избранное" : "Лагерь убран из избранного");
    };
  });
  function apply() {
    const q = $("#q").value.trim().toLowerCase(),
      p = $("#fp").value,
      r = $("#fr").value,
      a = $("#fa").value,
      d = $("#fd").value,
      s = $("#fs").checked;
    list = cards.filter(
      (c) =>
        c.dataset.name.toLowerCase().includes(q) &&
        (!a || c.dataset.age === a) &&
        (!d || c.dataset.dur === d) &&
        (!s || c.dataset.free === "1"),
    );
    if (p)
      list = [...list].sort(
        (x, y) => (x.dataset.price - y.dataset.price) * (p === "asc" ? 1 : -1),
      );
    else if (r)
      list = [...list].sort(
        (x, y) =>
          (x.dataset.rating - y.dataset.rating) * (r === "asc" ? 1 : -1),
      );
    const n = [p, r, a, d].filter(Boolean).length + (s ? 1 : 0);
    fb.textContent = "Фильтры" + (n ? " (" + n + ")" : "") + " ▾";
    page = 1;
    render();
  }
  function render() {
    $$(".empty", grid).forEach((e) => e.remove());
    cards.forEach((c) => (c.style.display = "none"));
    const pages = Math.max(1, Math.ceil(list.length / PER));
    list.slice((page - 1) * PER, page * PER).forEach((c) => {
      c.style.display = "";
      grid.appendChild(c);
    });
    if (!list.length)
      grid.insertAdjacentHTML(
        "beforeend",
        '<div class="empty">Ничего не найдено — попробуйте изменить фильтры</div>',
      );
    const w = (n) =>
      n === 1 ? "лагерь" : n < 5 && n > 0 ? "лагеря" : "лагерей";
    $("#cnt").textContent = "Найдено: " + list.length + " " + w(list.length);
    $("#pg").innerHTML =
      '<span data-p="-">‹</span>' +
      Array.from(
        { length: 8 },
        (_, i) =>
          `<span data-p="${i + 1}" class="${i + 1 === page ? "on" : ""}${i + 1 > pages ? " off" : ""}">${i + 1}</span>`,
      ).join("") +
      '<span data-p="+">›</span>';
  }
  $("#pg").onclick = (e) => {
    const t = e.target.dataset.p;
    if (!t) return;
    const m = Math.ceil(list.length / PER) || 1;
    if (+t > m) return toast("Эта страница пока пуста");
    page =
      t === "-"
        ? Math.max(1, page - 1)
        : t === "+"
          ? Math.min(m, page + 1)
          : +t;
    render();
    grid.scrollIntoView({ behavior: "smooth" });
  };
  $("#q").addEventListener("input", apply);
  $("#fapply").onclick = () => {
    apply();
    closeM();
  };
  $("#freset").onclick = () => {
    $$("#modal select").forEach((x) => (x.value = ""));
    $("#fs").checked = false;
    apply();
  };
  $(".hero .btn").onclick = () =>
    $(".bar").scrollIntoView({ behavior: "smooth" });
  render();
}

/* ---------- профиль ---------- */
if ($(".prof")) {
  const favBox = $("#favs"),
    revBox = $("#tab-rev");
  const empty = (t) => `<p style="color:var(--mut)">${t}</p>`;
  revBox.innerHTML =
    '<div class="ph2"><h2>Мои отзывы</h2></div><div id="rvs"></div>';
  const drawFavs = () => {
    const d = LS("favDates", {}),
      f = store.get();
    favBox.innerHTML = f.length
      ? f
          .map((n) => {
            const c = CATALOG.find((x) => x[0] === n);
            return `<div class="fc"><div class="th"></div><div class="in"><h4>«${esc(n)}»</h4><small>Добавлено ${d[n] || ""}</small><div class="st">${c ? stars(c[3]) + "<em>" + c[3] + "</em>" : ""}</div><div class="row"><a class="btn" href="camp.html?c=${encodeURIComponent(n)}">Открыть</a><button class="rm" data-n="${esc(n)}">× убрать</button></div></div></div>`;
          })
          .join("")
      : empty("В избранном пока пусто. Загляните в каталог.");
  };
  const drawRevs = () => {
    const r = reviews.get();
    $("#rvs").innerHTML = r.length
      ? r
          .map(
            (x) =>
              `<div class="rv"><button class="rm" data-id="${x.id}">Удалить</button><h4>«${esc(x.camp)}»</h4><div class="st">${stars(x.rating)}</div><p>${esc(x.text)}</p><small>${x.date}</small><span class="tag w">На модерации</span></div>`,
          )
          .join("")
      : empty("Вы ещё не оставляли отзывов.");
  };
  favBox.onclick = (e) => {
    const b = e.target.closest(".rm");
    if (!b) return;
    store.set(store.get().filter((x) => x !== b.dataset.n));
    drawFavs();
    toast("Лагерь убран из избранного");
  };
  revBox.onclick = (e) => {
    const b = e.target.closest(".rm");
    if (!b) return;
    reviews.set(reviews.get().filter((x) => String(x.id) !== b.dataset.id));
    drawRevs();
    toast("Отзыв удалён");
  };
  $$(".side a").forEach(
    (a) =>
      (a.onclick = () => {
        $$(".side a").forEach((x) => x.classList.toggle("on", x === a));
        $("#tab-fav").style.display = a.dataset.tab === "fav" ? "" : "none";
        revBox.style.display = a.dataset.tab === "rev" ? "" : "none";
      }),
  );
  revBox.style.display = "none";
  drawFavs();
  drawRevs();
}

/* ---------- вход / регистрация ---------- */
(() => {
  const m = document.createElement("div");
  m.className = "modal";
  m.id = "auth";
  m.innerHTML = `
    <div class="mbox abox" role="dialog" aria-modal="true">
      <button class="mx" type="button" aria-label="Закрыть">×</button>
      <div class="atabs">
        <button type="button" data-t="login" class="on">Вход</button>
        <button type="button" data-t="reg">Регистрация</button>
      </div>

      <form class="aform on" id="f-login" novalidate>
        <label>Логин или e-mail
          <input name="login" type="text" placeholder="example@mail.com" autocomplete="username" />
          <small></small>
        </label>
        <label>Пароль
          <input name="pass" type="password" placeholder="••••••••" autocomplete="current-password" />
          <small></small>
        </label>
        <a class="forgot" href="#">Забыли пароль?</a>
        <button class="btn s" type="submit">Войти</button>
        <div class="aor">или</div>
        <p class="ahint">Нет аккаунта? Нажмите вкладку «Регистрация» выше и создайте учётную запись за 1 минуту.</p>
      </form>

      <form class="aform" id="f-reg" novalidate>
        <label>Логин
          <input name="login" type="text" placeholder="ivan_ivanov" autocomplete="username" />
          <small>Только буквы, цифры, знак подчёркивания</small>
        </label>
        <label>E-mail
          <input name="email" type="email" placeholder="example@mail.com" autocomplete="email" />
          <small></small>
        </label>
        <label>Пароль
          <input name="pass" type="password" placeholder="минимум 8 символов" autocomplete="new-password" />
          <small></small>
        </label>
        <label>Повторите пароль
          <input name="pass2" type="password" placeholder="••••••••" autocomplete="new-password" />
          <small></small>
        </label>
        <button class="btn s" type="submit">Зарегистрироваться</button>
      </form>
    </div>`;
  document.body.appendChild(m);

  const tabs = [...m.querySelectorAll(".atabs button")],
    forms = {
      login: m.querySelector("#f-login"),
      reg: m.querySelector("#f-reg"),
    };
  const show = (t) => {
    tabs.forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    forms.login.classList.toggle("on", t === "login");
    forms.reg.classList.toggle("on", t === "reg");
  };
  const open = (t) => {
    show(t);
    m.classList.add("open");
    document.body.style.overflow = "hidden";
    document.getElementById("mnav")?.classList.remove("open");
    setTimeout(() => forms[t].querySelector("input").focus(), 50);
  };
  const close = () => {
    m.classList.remove("open");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("button").forEach((b) => {
    const t = b.textContent.trim();
    if (t === "Войти") b.addEventListener("click", () => open("login"));
    if (t === "Зарегистрироваться" && b.closest("header"))
      b.addEventListener("click", () => open("reg"));
  });

  tabs.forEach((b) => (b.onclick = () => show(b.dataset.t)));
  m.querySelector(".mx").onclick = close;
  m.addEventListener("mousedown", (e) => {
    if (e.target === m) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && m.classList.contains("open")) close();
  });
  m.querySelector(".forgot").onclick = (e) => {
    e.preventDefault();
    toast("Восстановление пароля пока недоступно");
  };

  const setErr = (inp, msg) => {
    const l = inp.closest("label");
    l.classList.toggle("err", !!msg);
    const s = l.querySelector("small");
    if (msg) {
      s.dataset.old ??= s.textContent;
      s.textContent = msg;
    } else if (s.dataset.old !== undefined) s.textContent = s.dataset.old;
    return !msg;
  };
  const check = (f, rules) =>
    Object.entries(rules)
      .map(([n, fn]) => setErr(f[n], fn(f[n].value.trim())))
      .every(Boolean);

  forms.login.onsubmit = (e) => {
    e.preventDefault();
    const f = forms.login;
    if (
      check(f, {
        login: (v) => (v ? "" : "Введите логин или e-mail"),
        pass: (v) => (v ? "" : "Введите пароль"),
      })
    ) {
      close();
      toast("Вы вошли в систему");
    }
  };
  forms.reg.onsubmit = (e) => {
    e.preventDefault();
    const f = forms.reg;
    if (
      check(f, {
        login: (v) => (/^\w+$/.test(v) ? "" : "Только буквы, цифры и _"),
        email: (v) =>
          /^\S+@\S+\.\S+$/.test(v) ? "" : "Введите корректный e-mail",
        pass: (v) => (v.length >= 8 ? "" : "Минимум 8 символов"),
        pass2: (v) =>
          v && v === f.pass.value.trim() ? "" : "Пароли не совпадают",
      })
    ) {
      close();
      toast("Регистрация прошла успешно");
    }
  };
})();

/* ---------- переход из каталога на страницу лагеря ---------- */
if ($("#grid")) {
  $$("#grid .card").forEach((c) => {
    const go = () =>
      (location.href = "camp.html?c=" + encodeURIComponent(c.dataset.name));
    $(".cf .btn", c).addEventListener("click", go);
    $("h3", c).style.cursor = "pointer";
    $("h3", c).addEventListener("click", go);
    $(".ph", c).addEventListener("click", (e) => {
      if (!e.target.closest(".fav")) go();
    });
  });
}

/* ---------- страница лагеря ---------- */
if ($("#camp")) {
  const root = $("#camp");
  const name = new URLSearchParams(location.search).get("c") || "Купалинка";
  const c = (window.CAMPS || {})[name];
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m],
    );
  const mapSrc = (v) => {
    v = String(v);
    const um = v.match(/um=([^&"'\s]+)/);
    if (um)
      return (
        "https://yandex.ru/map-widget/v1/?um=" + um[1] + "&source=constructor"
      );
    const s = v.match(/src=["']([^"']+)["']/);
    return (s ? s[1] : v).replace(/&amp;/g, "&");
  };
  const stars = (r) => {
    const n = Math.round(r);
    return "★".repeat(n) + "<s>" + "★".repeat(5 - n) + "</s>";
  };
  const ico = (d) =>
    `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4C8C2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    phone: ico(
      '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    ),
    mail: ico(
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    ),
    pin: ico(
      '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    ),
    inst: ico(
      '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>',
    ),
  };

  document.title = "«" + name + "» — Лагеря Гродненщины";

  if (!c) {
    root.innerHTML = `<div class="cmiss"><h2>Страница лагеря «${esc(name)}» ещё не заполнена</h2>
      <p style="margin-bottom:20px"></p><a class="btn s" href="index.html">В каталог</a></div>`;
  } else {
    const photos =
      c.photos && c.photos.length ? c.photos : [null, null, null, null];
    const slides = photos
      .map((p, i) =>
        p
          ? `<img class="gs" src="${esc(p)}" alt="${esc(name)} — фото ${i + 1}" />`
          : `<div class="gs">[ Фото лагеря ${i + 1} ]</div>`,
      )
      .join("");
    const k = c.contacts || {};
    const contact = (icon, v) =>
      v ? `<li>${icon}<span>${esc(v)}</span></li>` : "";
    const rvHtml = (
      r,
      tag,
    ) => `<div class="rv"><div class="who">${esc(r.author)}</div>
      <div class="st">${stars(r.rating)}</div><p>${esc(r.text)}</p>
      <small>Опубликовано: ${esc(r.date)}</small>${tag ? '<span class="tag w">На модерации</span>' : ""}</div>`;
    const minPrice =
      c.shifts && c.shifts.length
        ? Math.min(...c.shifts.map((s) => s.price))
        : null;

    root.innerHTML = `
      <div class="crumbs"><a href="index.html">Главная</a> / <a href="index.html">Каталог</a> / «${esc(name)}»</div>
      <div class="cp">
        <div class="cmain">
          <div class="gal">
            <div class="gtrack" id="gtrack">${slides}</div>
            <button class="garr l" aria-label="Назад">‹</button><button class="garr r" aria-label="Вперёд">›</button>
            <div class="gdots" id="gdots">${photos.map((_, i) => `<i data-i="${i}"></i>`).join("")}</div>
          </div>
          <div class="cbody">
            <div class="chead">
              <div>
                <h1>«${esc(name)}»</h1>
                <div class="tags">${[c.region, c.distance, c.age, c.season]
                  .filter(Boolean)
                  .map((t) => `<span>${esc(t)}</span>`)
                  .join("")}</div>
              </div>
              <div class="crate"><div class="st" style="font-size:20px">${stars(c.rating)}</div>
                <b>${c.rating.toFixed(1)}</b><small>${c.reviewsCount} отзывов</small></div>
            </div>
            <p class="cdesc">${esc(c.description)}</p>

            <h2>Расписание смен 2026</h2>
            <div class="tw"><table class="sh">
              <tr><th>Смена</th><th>Дата начала</th><th>Дата окончания</th><th>Стоимость</th></tr>
              ${(c.shifts || []).map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.from)}</td><td>${esc(s.to)}</td><td>${s.price} BYN</td></tr>`).join("")}
            </table></div>

            <h2>Местоположение</h2>
            <div class="map">${c.mapEmbed ? `<iframe src="${esc(mapSrc(c.mapEmbed))}" loading="lazy" allowfullscreen></iframe>` : `<div class="pin"></div><span>Интерактивная карта — метка лагеря</span>`}</div>

            <h2 id="reviews">Отзывы</h2>
            <div id="rvlist">${(c.reviews || []).map((r) => rvHtml(r)).join("") || '<p style="color:var(--mut)">Отзывов пока нет — станьте первым.</p>'}</div>
          </div>
        </div>

        <aside class="cside">
          <div><h3>Контактная информация</h3><ul>
            ${contact(I.phone, k.phone)}${contact(I.mail, k.email)}${contact(I.pin, k.address)}${contact(I.inst, k.instagram)}
          </ul></div>
          <div>
            <button class="btn s" id="cfav">♡ Добавить в избранное</button>
            <button class="btn" id="crev">Оставить отзыв</button>
          </div>
          <div><h3>Краткие характеристики</h3><ul class="facts">
            ${(c.facts || []).map(([a, b]) => `<li>${esc(a)}: ${esc(b)}</li>`).join("")}
          </ul></div>
        </aside>
      </div>`;
    $("#rvlist").insertAdjacentHTML(
      "afterbegin",
      reviews
        .get()
        .filter((r) => r.camp === name)
        .map((r) => rvHtml({ author: "Вы", ...r }, true))
        .join(""),
    );

    let cur = 0;
    const dots = $$("#gdots i");
    const go = (i) => {
      cur = (i + photos.length) % photos.length;
      $("#gtrack").style.transform = `translateX(-${cur * 100}%)`;
      dots.forEach((d, j) => d.classList.toggle("on", j === cur));
    };
    $(".garr.l").onclick = () => go(cur - 1);
    $(".garr.r").onclick = () => go(cur + 1);
    dots.forEach((d) => (d.onclick = () => go(+d.dataset.i)));
    go(0);

    const fb = $("#cfav");
    const paint = () => {
      const on = store.get().includes(name);
      fb.classList.toggle("on", on);
      fb.textContent = on ? "♥ В избранном" : "♡ Добавить в избранное";
    };
    fb.onclick = () => {
      const f = store.get(),
        on = !f.includes(name);
      store.set(on ? [...f, name] : f.filter((x) => x !== name));
      paint();
      toast(on ? "Лагерь добавлен в избранное" : "Лагерь убран из избранного");
    };
    paint();

    const m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = `<div class="mbox" style="max-width:480px"><button class="mx" type="button" aria-label="Закрыть">×</button>
      <div class="mt">Оставить отзыв</div>
      <span class="cap">Ваша оценка</span>
      <div class="stars-in">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}">★</button>`).join("")}</div>
      <span class="cap">Текст отзыва</span>
      <textarea placeholder="Расскажите, как прошла смена…"></textarea>
      <div class="mact"><button class="btn s" type="button" id="rsend">Отправить</button></div></div>`;
    document.body.appendChild(m);
    let rate = 0;
    const sb = $$(".stars-in button", m),
      ta = $("textarea", m);
    const close = () => {
      m.classList.remove("open");
      document.body.style.overflow = "";
    };
    sb.forEach(
      (b) =>
        (b.onclick = () => {
          rate = +b.dataset.n;
          sb.forEach((x) => x.classList.toggle("on", +x.dataset.n <= rate));
        }),
    );
    $("#crev").onclick = () => {
      m.classList.add("open");
      document.body.style.overflow = "hidden";
    };
    $(".mx", m).onclick = close;
    m.addEventListener("mousedown", (e) => e.target === m && close());
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
    $("#rsend").onclick = () => {
      if (!rate) return toast("Поставьте оценку");
      if (ta.value.trim().length < 10)
        return toast("Напишите отзыв подробнее (от 10 символов)");
      const d = new Date().toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      reviews.set([
        ...reviews.get(),
        {
          id: Date.now(),
          camp: name,
          rating: rate,
          text: ta.value.trim(),
          date: d,
        },
      ]);
      $("#rvlist").insertAdjacentHTML(
        "afterbegin",
        rvHtml(
          { author: "Вы", rating: rate, text: ta.value.trim(), date: d },
          true,
        ),
      );
      ta.value = "";
      rate = 0;
      sb.forEach((x) => x.classList.remove("on"));
      close();
      toast("Отзыв отправлен на модерацию");
    };
  }
}

/* ---------- карусель в шапке главной ---------- */
if ($(".hero")) {
  const HERO_IMAGES = [
    "img/hero1.jpg",
    "img/hero2.jpg",
    "img/hero3.jpg",
    "img/hero4.jpg",
  ];
  const hero = $(".hero");
  const n = HERO_IMAGES.length || 3;
  const wrap = document.createElement("div");
  wrap.className = "hslides";
  wrap.innerHTML = Array.from({ length: n }, (_, i) =>
    HERO_IMAGES.length
      ? `<div class="hs" style="background-image:url('${HERO_IMAGES[i]}')"></div>`
      : `<div class="hs v${i % 3}"></div>`,
  ).join("");
  const dots = document.createElement("div");
  dots.className = "hdots";
  dots.innerHTML = Array.from(
    { length: n },
    (_, i) => `<i data-i="${i}"></i>`,
  ).join("");
  hero.prepend(wrap);
  hero.insertAdjacentHTML(
    "beforeend",
    '<button class="harr l" aria-label="Назад">‹</button><button class="harr r" aria-label="Вперёд">›</button>',
  );
  hero.appendChild(dots);

  const sl = $$(".hs", wrap),
    dt = $$("i", dots);
  let cur = 0,
    timer;
  const show = (i) => {
    cur = (i + n) % n;
    sl.forEach((s, j) => s.classList.toggle("on", j === cur));
    dt.forEach((d, j) => d.classList.toggle("on", j === cur));
  };
  const play = () => {
    clearInterval(timer);
    timer = setInterval(() => show(cur + 1), 5000);
  };
  $(".harr.l", hero).onclick = () => {
    show(cur - 1);
    play();
  };
  $(".harr.r", hero).onclick = () => {
    show(cur + 1);
    play();
  };
  dt.forEach(
    (d) =>
      (d.onclick = () => {
        show(+d.dataset.i);
        play();
      }),
  );
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", play);
  show(0);
  play();
}

/* ---------- фото на карточках каталога  ---------- */
if ($("#grid")) {
  $$("#grid .card").forEach((c) => {
    const p = window.CAMPS?.[c.dataset.name]?.photos?.[0];
    if (p) {
      const ph = $(".ph", c);
      ph.classList.add("has");
      ph.style.backgroundImage = `url('${p}')`;
    }
  });
}
