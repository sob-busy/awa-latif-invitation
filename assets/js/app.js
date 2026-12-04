/* =========================================================================
   AWA & LATIF — Interactions
   Auteur : SOB DEV · Aucune dépendance, aucune base de données.
   ========================================================================= */
(function () {
  "use strict";

  const C = window.CONFIG || {};
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const LS_GUESTS = "al_guests_v1";
  const LS_MSGS   = "al_messages_v1";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 0. OUTILS ---------- */
  const pad = (n) => String(n).padStart(2, "0");

  function parseDate(iso, hour = 9) {
    const [y, m, d] = String(iso).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1, hour, 0, 0);
  }

  function frDate(d) {
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  }

  function initials(name) {
    const parts = String(name).replace(/&/g, " ").trim().split(/\s+/);
    return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function readLS(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch (e) { return fallback; }
  }
  function writeLS(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 3200);
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(ta);
    }
    toast("Copié dans le presse-papiers");
    if (btn) {
      const original = btn.innerHTML;
      btn.classList.add("is-done");
      btn.innerHTML = '<svg class="ico"><use href="#i-check"/></svg> Copié';
      setTimeout(() => { btn.classList.remove("is-done"); btn.innerHTML = original; }, 2000);
    }
  }

  /* ---------- 1. CONTENU DYNAMIQUE ---------- */
  function hydrate() {
    const e = C.event || {};
    const set = (sel, val) => { const el = $(sel); if (el && val) el.textContent = val; };

    set("#heroDate", e.dateLabel);
    set("#cardDate", e.dateLabel);
    set("#cardTime", e.timeLabel);
    set("#cardDoors", e.doorsOpen);
    if (e.dateLabel) document.title = `${C.couple.bride} & ${C.couple.groom} — ${e.dateLabel} · ${e.city}, ${e.district}`;

    const maps = $("#btnMaps");
    if (maps && e.mapsQuery) {
      maps.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.mapsQuery);
    }

    if (C.gift) {
      set("#mmTmoney", C.gift.tmoney);
      set("#mmFlooz", C.gift.flooz);
      set("#mTmoney", C.gift.tmoney);
      set("#mFlooz", C.gift.flooz);
      set("#mBank", C.gift.bank);
      set("#mIban", C.gift.iban);
      const note = $(".modal__note");
      if (note && C.gift.note) note.textContent = C.gift.note;
    }

    const wa = C.contact && C.contact.whatsapp;
    if (wa) {
      const msg = `Bonjour, je vous contacte depuis le site du mariage de ${C.couple.bride} & ${C.couple.groom}.`;
      const link = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
      $("#mWa") && ($("#mWa").href = link);
      $$('a[href^="https://wa.me/22892889112"]').forEach((a) => {
        if (!a.dataset.keep) a.href = a.href.replace("22892889112", wa);
      });
    }
  }

  /* ---------- 2. PRÉLOADER ---------- */
  function initLoader() {
    const loader = $("#loader");
    const bar = $(".loader__progress");
    if (!loader) return;
    let p = 0;
    const t0 = performance.now();
    const tick = () => {
      const elapsed = performance.now() - t0;
      // progression asymptotique : rapide puis lente jusqu'à 92 %
      p = Math.min(92, 92 * (1 - Math.exp(-elapsed / 900)));
      if (bar) bar.style.strokeDashoffset = String(352 - (352 * p) / 100);
      if (p < 91.9) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const finish = () => {
      if (bar) bar.style.strokeDashoffset = "0";
      setTimeout(() => {
        loader.classList.add("is-done");
        document.body.classList.add("is-ready");
        revealVisible();
      }, Math.max(0, 900 - (performance.now() - t0)));
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    setTimeout(finish, 4500); // filet de sécurité
  }

  /* ---------- 3. NAVIGATION ---------- */
  function initNav() {
    const nav = $("#nav");
    const burger = $("#burger");
    const menu = $("#mobileMenu");

    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle("is-stuck", y > 40);
      const bar = $("#scrollBar");
      if (bar) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
      }
      const top = $("#toTop");
      if (top) top.classList.toggle("is-on", y > 700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const closeMenu = () => {
      menu.classList.remove("is-open");
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    burger && burger.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", open);
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", closeMenu));

    const links = $$(".nav__links a");
    const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- 4. RÉVÉLATIONS AU DÉFILEMENT ---------- */
  let revealObserver;
  function initReveal() {
    const els = $$(".reveal");
    if (reduceMotion) { els.forEach((e) => e.classList.add("is-visible")); return; }
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          revealObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => revealObserver.observe(e));
  }
  function revealVisible() {
    $$(".reveal").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) el.classList.add("is-visible");
    });
  }

  /* ---------- 5. COMPTE À REBOURS ---------- */
  function initCountdown() {
    const target = parseDate(C.event.dateISO, 9);
    const els = {
      days: $('[data-cd="days"]'), hours: $('[data-cd="hours"]'),
      minutes: $('[data-cd="minutes"]'), seconds: $('[data-cd="seconds"]')
    };
    if (!els.days) return;
    let prev = {};

    const update = () => {
      const diff = target - new Date();
      const done = diff <= 0;
      const d = done ? 0 : Math.floor(diff / 86400000);
      const h = done ? 0 : Math.floor((diff % 86400000) / 3600000);
      const m = done ? 0 : Math.floor((diff % 3600000) / 60000);
      const s = done ? 0 : Math.floor((diff % 60000) / 1000);
      const vals = { days: pad(d), hours: pad(h), minutes: pad(m), seconds: pad(s) };
      Object.keys(vals).forEach((k) => {
        const el = els[k];
        if (!el || el.textContent === vals[k]) return;
        el.textContent = vals[k];
        if (prev[k] !== undefined && !reduceMotion) {
          el.classList.remove("tick");
          void el.offsetWidth;
          el.classList.add("tick");
        }
        prev[k] = vals[k];
      });
    };
    update();
    setInterval(update, 1000);
  }

  /* ---------- 6. COMPTEURS ---------- */
  function animateCount(el, to) {
    const dur = 1500;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(to * eased));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function initCounters() {
    const els = $$("[data-count]");
    if (!els.length) return;
    if (document.documentElement.classList.contains("nofx")) {
      els.forEach((e) => { e.textContent = String(Number(e.dataset.count) || 0); });
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        animateCount(en.target, Number(en.target.dataset.count) || 0);
        io.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- 7. PROGRAMME ---------- */
  function initTimeline() {
    const list = $("#timeline");
    if (!list) return;
    const items = C.programme || [];
    list.innerHTML = items.map((it, i) => `
      <li class="tl-item reveal" style="--d:${i * 0.07}s">
        <span class="tl-item__time">${escapeHtml(it.time)}</span>
        <h3 class="tl-item__title">${escapeHtml(it.title)}</h3>
        <p class="tl-item__desc">${escapeHtml(it.desc)}</p>
        <span class="tl-item__place">${escapeHtml(it.place)}</span>
      </li>`).join("");
    if (revealObserver) $$(".tl-item", list).forEach((e) => revealObserver.observe(e));
    else $$(".tl-item", list).forEach((e) => e.classList.add("is-visible"));
  }

  /* ---------- 8. GALERIE / LIGHTBOX ---------- */
  function initGallery() {
    const items = $$(".gal");
    const lb = $("#lightbox");
    if (!items.length || !lb) return;
    const img = $("#lbImg"), cap = $("#lbCap");
    let index = 0;

    const show = (i) => {
      index = (i + items.length) % items.length;
      const btn = items[index];
      img.src = btn.dataset.src;
      img.alt = btn.querySelector("img") ? btn.querySelector("img").alt : "";
      cap.textContent = btn.dataset.caption || "";
    };
    const open = (i) => {
      show(i);
      lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add("is-open"));
      document.body.style.overflow = "hidden";
      $("#lbClose").focus();
    };
    const close = () => {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      setTimeout(() => { lb.hidden = true; }, 380);
    };

    items.forEach((btn, i) => btn.addEventListener("click", () => open(i)));
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => show(index - 1));
    $("#lbNext").addEventListener("click", () => show(index + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }

  /* ---------- 9. LISTE DES PRÉSENTS ---------- */
  const guestsState = { filter: "all", query: "" };

  function allGuests() {
    const stored = readLS(LS_GUESTS, []);
    return (C.guests || []).concat(stored);
  }

  function renderGuests() {
    const grid = $("#guestGrid");
    const empty = $("#guestEmpty");
    if (!grid) return;

    const list = allGuests();
    const q = guestsState.query.toLowerCase().trim();

    const filtered = list.filter((g) => {
      const roleMatch = guestsState.filter === "Temoins"
        ? /t[ée]moin/i.test(g.role || "")
        : g.side === guestsState.filter;
      const okFilter = guestsState.filter === "all" || roleMatch;
      const okQuery = !q || (g.name + " " + (g.role || "")).toLowerCase().includes(q);
      return okFilter && okQuery;
    });

    grid.innerHTML = filtered.map((g, i) => {
      const av = initials(g.name);
      const pending = g.status === "attente";
      return `
        <article class="guest ${g.fresh ? "is-new" : ""}" data-status="${pending ? "attente" : "confirme"}" style="animation-delay:${Math.min(i * 35, 420)}ms">
          <span class="guest__av" data-side="${escapeHtml(g.side || "Amis")}">${escapeHtml(av)}${g.fresh ? '<span class="guest__tag">Nouveau</span>' : ""}</span>
          <span class="guest__body">
            <span class="guest__name">${escapeHtml(g.name)}</span>
            <span class="guest__role">${escapeHtml(g.role || (pending ? "Réponse en attente" : "Invité"))}</span>
          </span>
          <span class="guest__dot" title="${pending ? "En attente" : "Confirmé"}"></span>
        </article>`;
    }).join("");

    if (empty) empty.hidden = filtered.length !== 0;

    // statistiques
    const confirmed = list.filter((g) => g.status !== "attente").length;
    const pending = list.filter((g) => g.status === "attente").length;
    const cEl = $("[data-guest-count]"), pEl = $("[data-guest-pending]");
    if (cEl && cEl.textContent !== String(confirmed)) animateCount(cEl, confirmed);
    if (pEl && pEl.textContent !== String(pending)) animateCount(pEl, pending);
  }

  function initGuests() {
    renderGuests();

    const filters = $("#guestFilters");
    filters && filters.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      guestsState.filter = chip.dataset.filter;
      $$(".chip", filters).forEach((c) => {
        const on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-selected", String(on));
      });
      renderGuests();
    });

    const search = $("#guestSearch");
    let t;
    search && search.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => { guestsState.query = search.value; renderGuests(); }, 160);
    });
  }

  /* ---------- 10. RSVP ---------- */
  let lastWaLink = "";

  function initRSVP() {
    const form = $("#rsvpForm");
    if (!form) return;
    const success = $("#rsvpSuccess");
    const wa = C.contact && C.contact.whatsapp;

    const setError = (field, on) => {
      const wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("has-error", on);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#fName");
      const phone = $("#fPhone");
      const seats = $("#fSeats");
      const side = $("#fSide");
      const msg = $("#fMsg");

      const nameOk = name.value.trim().length >= 2;
      const phoneOk = phone.value.replace(/\D/g, "").length >= 8;
      setError(name, !nameOk);
      setError(phone, !phoneOk);
      if (!nameOk) { name.focus(); return; }
      if (!phoneOk) { phone.focus(); return; }

      const payload = {
        name: name.value.trim(),
        phone: phone.value.trim(),
        seats: seats.value,
        side: side.value,
        message: msg.value.trim()
      };

      const text =
        `Bonjour, je confirme ma présence au mariage de ${C.couple.bride} & ${C.couple.groom} ` +
        `(${C.event.dateLabel} — ${C.event.city}, ${C.event.district}).\n\n` +
        `Nom : ${payload.name}\n` +
        `Téléphone : ${payload.phone}\n` +
        `Nombre de personnes : ${payload.seats}\n` +
        `Côté : ${payload.side}` +
        (payload.message ? `\n\nMessage : ${payload.message}` : "");

      lastWaLink = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : "#";
      if (wa) window.open(lastWaLink, "_blank", "noopener");

      // Ajout immédiat dans la liste (stockage local, aucun serveur)
      const stored = readLS(LS_GUESTS, []);
      const exists = stored.some((g) => g.name.toLowerCase() === payload.name.toLowerCase());
      if (!exists) {
        stored.push({
          name: payload.name,
          side: payload.side,
          role: payload.seats > 1 ? `Invité confirmé · ${payload.seats} pers.` : "Invité confirmé",
          status: "confirme",
          fresh: true
        });
        writeLS(LS_GUESTS, stored);
        renderGuests();
      }

      $("#successName").textContent = payload.name.split(" ")[0];
      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });

    $("#waRetry") && $("#waRetry").addEventListener("click", (e) => {
      e.preventDefault();
      if (lastWaLink) window.open(lastWaLink, "_blank", "noopener");
    });

    $("#rsvpAgain") && $("#rsvpAgain").addEventListener("click", () => {
      form.reset();
      form.hidden = false;
      success.hidden = true;
      $$(".field", form).forEach((f) => f.classList.remove("has-error"));
      form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });

    // masque les erreurs à la saisie
    $$("input", form).forEach((inp) => inp.addEventListener("input", () => {
      const w = inp.closest(".field"); if (w) w.classList.remove("has-error");
    }));
  }

  /* ---------- 11. LIVRE D'OR ---------- */
  function renderGuestbook() {
    const grid = $("#guestbookGrid");
    if (!grid) return;
    const msgs = (C.messages || []).concat(readLS(LS_MSGS, []));
    grid.innerHTML = msgs.slice().reverse().map((m, i) => `
      <article class="gb__card" style="animation-delay:${Math.min(i * 45, 400)}ms">
        <p class="gb__text">${escapeHtml(m.text)}</p>
        <div class="gb__meta">
          <span class="gb__av">${escapeHtml(initials(m.name))}</span>
          <span class="gb__name">${escapeHtml(m.name)}</span>
          <span class="gb__date">${escapeHtml(m.date || "")}</span>
        </div>
      </article>`).join("");
  }

  function initGuestbook() {
    renderGuestbook();
    const form = $("#gbForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#gbName").value.trim();
      const text = $("#gbText").value.trim();
      if (name.length < 2 || text.length < 3) { toast("Merci d'indiquer votre nom et un message."); return; }
      const stored = readLS(LS_MSGS, []);
      stored.push({ name, text, date: frDate(new Date()) });
      writeLS(LS_MSGS, stored);
      form.reset();
      renderGuestbook();
      toast("Merci ! Votre message rejoint le livre d'or.");
    });
  }

  /* ---------- 12. MODAL CADEAU ---------- */
  function initGift() {
    const modal = $("#giftModal");
    if (!modal) return;
    let lastFocus = null;

    const open = (trigger) => {
      lastFocus = trigger || document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      const c = $(".modal__close", modal);
      c && c.focus();
    };
    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      lastFocus && lastFocus.focus();
    };

    $$("[data-gift]").forEach((b) => b.addEventListener("click", () => open(b)));
    $$("[data-close]", modal).forEach((b) => b.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") close();
    });

    $$(".copy", modal).forEach((btn) => btn.addEventListener("click", () => {
      const src = $("#" + btn.dataset.copy);
      if (src) copyText(src.textContent.trim(), btn);
    }));
  }

  /* ---------- 13. CALENDRIER / PARTAGE / ADRESSE ---------- */
  function initActions() {
    const e = C.event || {};

    $("#btnCalendar") && $("#btnCalendar").addEventListener("click", () => {
      const start = parseDate(e.dateISO, 9);
      const end = parseDate(e.dateISO, 23);
      const fmt = (d) =>
        `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
      const ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SOB DEV//Invitation//FR",
        "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
        `UID:awa-latif-${Date.now()}@sobdev`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:Mariage de ${C.couple.bride} & ${C.couple.groom}`,
        `LOCATION:${e.venue}, ${e.district}, ${e.city}, ${e.country}`,
        `DESCRIPTION:Pagne traditionnel. Ouverture des portes à ${e.doorsOpen}.`,
        "END:VEVENT", "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `mariage-awa-latif.ics`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      toast("Fichier calendrier téléchargé");
    });

    $("#btnShare") && $("#btnShare").addEventListener("click", async () => {
      const data = {
        title: `${C.couple.bride} & ${C.couple.groom} — ${e.dateLabel}`,
        text: `Vous êtes invités au mariage de ${C.couple.bride} & ${C.couple.groom}, le ${e.dateLabel} à ${e.city}, ${e.district}.`,
        url: location.href
      };
      if (navigator.share) {
        try { await navigator.share(data); return; } catch (err) { /* annulé */ }
      }
      copyText(location.href);
    });

    $("#btnCopyAddress") && $("#btnCopyAddress").addEventListener("click", (ev) => {
      copyText(`${e.venue}, ${e.district}, ${e.city}, ${e.country}`, ev.currentTarget);
    });

    $("#toTop") && $("#toTop").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- 14. PARALLAXE HERO ---------- */
  function initParallax() {
    if (reduceMotion) return;
    const content = $(".hero__content");
    const scrollCue = $(".hero__scroll");
    if (!content) return;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.1) {
        content.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
        content.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.75)));
        if (scrollCue) scrollCue.style.opacity = String(Math.max(0, 1 - y / 240));
      }
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

  /* ---------- 15. DÉMARRAGE ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const noFx = /(\?|&)nofx/.test(location.search);
    if (noFx) {
      document.documentElement.classList.add("nofx");
      $$('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
    }
    if (/(\?|&)clean/.test(location.search)) document.documentElement.classList.add("clean");

    hydrate();
    initLoader();
    initNav();
    initReveal();
    initCountdown();
    initTimeline();
    initGallery();
    initGuests();
    initRSVP();
    initGuestbook();
    initGift();
    initActions();
    initParallax();
    initCounters();
  });
})();
