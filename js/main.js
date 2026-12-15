/* ==========================================================================
   Academia MedLongevity · Landing — interacciones
   Sin dependencias. Respeta prefers-reduced-motion.
   ========================================================================== */
(() => {
  'use strict';

  /* ── Configuración editable ──────────────────────────────────────────────
     FORM_ENDPOINT: URL que recibirá la inscripción por POST (JSON).
     Ej.: un servicio de formularios, una Edge Function de Supabase, etc.
     Mientras esté vacío, el formulario funciona en "modo demostración":
     valida y muestra la confirmación, pero NO envía los datos a ningún lugar. */
  const CONFIG = {
    FORM_ENDPOINT: ''
  };

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer  = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── Efecto Blur Text: separa en palabras ───────────────────────────── */
  function splitWords(el) {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          const prev = n.previousSibling;
          let glue = prev && prev.nodeType === 1 && !/^\s/.test(n.textContent);
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (glue) { // signo de puntuación pegado a una palabra con formato (<em>): va dentro de esa palabra
              glue = false;
              const words = prev.querySelectorAll('.bw');
              if (words.length && !/^\s+$/.test(part)) { words[words.length - 1].textContent += part; return; }
            }
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const s = document.createElement('span');
            s.className = 'bw';
            s.setAttribute('aria-hidden', 'true');
            s.style.setProperty('--i', i++);
            s.textContent = part;
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    walk(el);
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = label;
    el.prepend(sr);
    const step = el.dataset.blurStep;
    if (step) el.style.setProperty('--blur-step', step + 'ms');
  }
  $$('[data-blur]').forEach(splitWords);

  /* ── Observador de entrada en pantalla ──────────────────────────────── */
  const inView = (els, cb, opts = {}) => {
    if (!('IntersectionObserver' in window)) { els.forEach((e) => cb(e)); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px', ...opts });
    els.forEach((e) => io.observe(e));
  };

  inView($$('[data-blur]:not([data-blur-now])'), (e) => e.classList.add('is-in'));
  inView($$('.reveal, .reveal-scale'), (e) => e.classList.add('is-in'), { threshold: 0.12 });

  // El título del hero entra cuando las tipografías están listas (evita saltos)
  const heroReady = () => $$('[data-blur-now]').forEach((e) => e.classList.add('is-in'));
  if (document.fonts && document.fonts.ready && !reduceMotion) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(() => requestAnimationFrame(heroReady));
  } else { heroReady(); }

  /* ── Contadores animados ────────────────────────────────────────────── */
  const fmt = (n) => n.toLocaleString('es-CL');
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = fmt(target); return; }
    el.textContent = '0';
    inView([el], () => {
      const dur = target > 1000 ? 1800 : 1300;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(2, -10 * p); // easeOutExpo
        el.textContent = fmt(Math.round(target * (p === 1 ? 1 : eased)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
  });

  /* ── Cabecera: estado, progreso y enlace activo ─────────────────────── */
  const header = $('.site-header');
  const bar = $('.progress span');
  const sticky = $('.sticky-cta');
  const hero = $('#inicio');
  const formSec = $('#inscripcion');
  let formVisible = false;
  if ('IntersectionObserver' in window && formSec) {
    new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; onScroll(); }, { threshold: 0.15 }).observe(formSec);
  }
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (sticky) sticky.classList.toggle('is-visible', y > hero.offsetHeight * 0.7 && !formVisible);
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const links = $$('.nav a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.remove('is-active'));
          const l = map.get(en.target.id); if (l) l.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    [...map.keys(), 'inscripcion', 'inicio'].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ── Menú móvil ─────────────────────────────────────────────────────── */
  const burger = $('.burger'), nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    burger.firstElementChild.firstElementChild.setAttribute('href', open ? '#i-close' : '#i-menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 960px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* ── Pestañas del programa (WAI-ARIA tabs) ──────────────────────────── */
  $$('[data-tabs]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const select = (i, focus) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (matchMedia('(max-width: 959px)').matches) tabs[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const n = tabs.length; let j = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % n;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + n) % n;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); select(j, true); }
      });
    });
  });

  /* ── Foco de luz bajo el cursor en tarjetas ─────────────────────────── */
  if (finePointer) {
    $$('.spot').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ── Parallax suave del hero con el puntero ─────────────────────────── */
  if (finePointer && !reduceMotion && hero) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      hero.style.setProperty('--px', cx.toFixed(3));
      hero.style.setProperty('--py', cy.toFixed(3));
      raf = (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) ? requestAnimationFrame(loop) : 0;
    };
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  /* ── Cuenta regresiva por sede ──────────────────────────────────────── */
  const venues = $$('.venue[data-date]').map((v) => ({
    el: v, t: new Date(v.dataset.date).getTime(),
    u: Object.fromEntries($$('[data-u]', v).map((b) => [b.dataset.u, b]))
  }));
  const pad = (n) => String(n).padStart(2, '0');
  const tickCount = () => {
    const now = Date.now();
    venues.forEach((v) => {
      const d = v.t - now;
      if (d <= 0) {
        const box = $('.count', v.el);
        if (box && !box.dataset.done) { box.dataset.done = '1'; box.innerHTML = '<p class="count__label">Jornada en curso o realizada</p>'; }
        return;
      }
      v.u.d.textContent = Math.floor(d / 864e5);
      v.u.h.textContent = pad(Math.floor(d / 36e5) % 24);
      v.u.m.textContent = pad(Math.floor(d / 6e4) % 60);
      v.u.s.textContent = pad(Math.floor(d / 1e3) % 60);
    });
  };
  tickCount(); setInterval(tickCount, 1000);

  /* ── Botones que preseleccionan sede / interés ──────────────────────── */
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => {
    const r = $(`input[name="sede"][value="${b.dataset.pick}"]`); if (r) r.checked = true;
  }));
  $$('[data-interest="diplomado"]').forEach((b) => b.addEventListener('click', () => { $('#f-dip').checked = true; }));

  /* ── Formulario de inscripción ──────────────────────────────────────── */
  const form = $('#form'), status = $('.form__status');
  const msgs = {
    nombre: 'Ingresa tu nombre completo.',
    email: 'Ingresa un correo electrónico válido.',
    telefono: 'Ingresa un teléfono o WhatsApp válido.',
    sede: 'Elige la sede en la que quieres participar.',
    enfermeria: 'Este programa es exclusivo para profesionales de enfermería.'
  };
  const errEl = (input) => {
    const f = input.closest('.field'); if (f) return $('.field__err', f);
    const n = input.closest('label')?.nextElementSibling; return n && n.classList.contains('field__err') ? n : null;
  };
  const setErr = (input, text) => {
    const e = errEl(input); if (e) e.textContent = text || '';
    input.closest('.field')?.classList.toggle('is-invalid', !!text);
    if (input.type !== 'radio') input.setAttribute('aria-invalid', text ? 'true' : 'false');
  };
  const validate = (input) => {
    let ok = input.checkValidity();
    if (ok && input.name === 'telefono') ok = /^[+\d][\d\s().-]{7,}$/.test(input.value.trim());
    if (ok && input.name === 'nombre') ok = input.value.trim().split(/\s+/).length >= 2 || input.value.trim().length >= 5;
    setErr(input, ok ? '' : (msgs[input.name] || 'Revisa este campo.'));
    return ok;
  };
  if (form) {
    $$('input:not([type=checkbox]):not([type=radio]):not(.hp)', form).forEach((i) => {
      i.addEventListener('blur', () => { if (i.value) validate(i); });
      i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') validate(i); });
    });
    $$('input[type=radio], input[name=enfermeria]', form).forEach((i) => i.addEventListener('change', () => validate(i)));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form__status'; status.textContent = '';
      const required = $$('input[required]:not([type=radio]), input[type=radio][name=sede]', form);
      let first = null;
      const seen = new Set();
      required.forEach((i) => {
        if (i.type === 'radio') { if (seen.has(i.name)) return; seen.add(i.name); }
        if (!validate(i) && !first) first = i;
      });
      if (first) { first.focus(); return; }

      const data = Object.fromEntries(new FormData(form).entries());
      if (data.empresa) { return finish(data, true); } // honeypot: descarta bots en silencio
      delete data.empresa;
      data.diplomado = !!$('#f-dip').checked;
      form.classList.add('is-sending');
      try {
        if (CONFIG.FORM_ENDPOINT) {
          const res = await fetch(CONFIG.FORM_ENDPOINT, {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ ...data, origen: 'landing-medlongevity', fecha: new Date().toISOString() })
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
        } else {
          console.warn('[MedLongevity] Formulario en modo demostración: configura CONFIG.FORM_ENDPOINT en js/main.js para recibir las inscripciones.');
          await new Promise((r) => setTimeout(r, 700));
        }
        finish(data, false);
      } catch (err) {
        status.className = 'form__status is-err';
        status.textContent = 'No pudimos enviar tu inscripción. Inténtalo de nuevo en unos minutos.';
      } finally { form.classList.remove('is-sending'); }
    });
  }
  function finish(data, silent) {
    const first = (data.nombre || '').trim().split(/\s+/)[0] || '';
    status.className = 'form__status is-ok';
    status.textContent = `¡Gracias${first ? ', ' + first : ''}! Recibimos tu solicitud para ${data.sede}. Te contactaremos para confirmar tu cupo.`;
    if (!CONFIG.FORM_ENDPOINT && !silent) {
      const s = document.createElement('small');
      s.textContent = 'Modo demostración: este formulario aún no está conectado a un servicio de envío.';
      status.append(s);
    }
    form.reset();
    $$('.is-invalid', form).forEach((f) => f.classList.remove('is-invalid'));
  }

  /* ── Pie ────────────────────────────────────────────────────────────── */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
