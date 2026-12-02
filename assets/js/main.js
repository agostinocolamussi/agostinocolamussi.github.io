/* Agostino Colamussi - portfolio: particelle e comparsa allo scroll */
(function () {
  "use strict";

  var riduciMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Comparsa degli elementi allo scroll ---------- */
  var daMostrare = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !riduciMovimento) {
    var osservatore = new IntersectionObserver(
      function (voci) {
        voci.forEach(function (voce) {
          if (voce.isIntersecting) {
            voce.target.classList.add("is-visible");
            osservatore.unobserve(voce.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    daMostrare.forEach(function (el) {
      osservatore.observe(el);
    });
  } else {
    daMostrare.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Particelle collegate da linee ---------- */
  function avviaParticelle(canvas) {
    var colori = (canvas.dataset.colors || "#ffffff,#22c8e5").split(",");
    var quante = 40;
    var distanzaLinee = 100;
    var ctx = canvas.getContext("2d");
    var larghezza = 0;
    var altezza = 0;
    var particelle = [];
    var visibile = false;

    function ridimensiona() {
      var dpr = window.devicePixelRatio || 1;
      larghezza = canvas.clientWidth;
      altezza = canvas.clientHeight;
      canvas.width = larghezza * dpr;
      canvas.height = altezza * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function creaParticella() {
      return {
        x: Math.random() * larghezza,
        y: Math.random() * altezza,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(0.3 + Math.random() * 0.6),
        r: 1 + Math.random() * 1.5,
        colore: colori[Math.floor(Math.random() * colori.length)].trim()
      };
    }

    function disegna() {
      if (!visibile) return;
      ctx.clearRect(0, 0, larghezza, altezza);
      var i, j, a, b, d;
      for (i = 0; i < particelle.length; i++) {
        a = particelle[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.y < -5) { a.y = altezza + 5; a.x = Math.random() * larghezza; }
        if (a.x < -5) a.x = larghezza + 5;
        if (a.x > larghezza + 5) a.x = -5;
        for (j = i + 1; j < particelle.length; j++) {
          b = particelle[j];
          d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < distanzaLinee) {
            ctx.strokeStyle = "rgba(255,255,255," + (0.15 * (1 - d / distanzaLinee)) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = a.colore;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(disegna);
    }

    ridimensiona();
    for (var k = 0; k < quante; k++) particelle.push(creaParticella());
    window.addEventListener("resize", ridimensiona);

    /* Anima solo quando la sezione e' visibile */
    new IntersectionObserver(function (voci) {
      var primaVisibile = visibile;
      visibile = voci[0].isIntersecting;
      if (visibile && !primaVisibile) requestAnimationFrame(disegna);
    }).observe(canvas);
  }

  if (!riduciMovimento) {
    document.querySelectorAll(".particles").forEach(avviaParticelle);
  }

  /* ---------- Parallax leggero (stessa idea del template originale) ---------- */
  var conParallax = document.querySelectorAll("[data-parallax]");
  var parallaxInAttesa = false;

  function aggiornaParallax() {
    parallaxInAttesa = false;
    conParallax.forEach(function (el) {
      var sezione = el.closest(".section");
      if (!sezione) return;
      var r = sezione.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var scarto = r.top + r.height / 2 - window.innerHeight / 2;
      el.style.setProperty("--py", (-scarto * parseFloat(el.dataset.parallax)).toFixed(1) + "px");
    });
  }

  if (conParallax.length && !riduciMovimento) {
    window.addEventListener("scroll", function () {
      if (!parallaxInAttesa) {
        parallaxInAttesa = true;
        requestAnimationFrame(aggiornaParallax);
      }
    }, { passive: true });
    aggiornaParallax();
  }

  /* ---------- Scroll dei pulsanti con effetto "ritorno al futuro" ----------
     Accelerazione fino a 88 mph, scie di fuoco e linee di velocita',
     lampo bianco all'arrivo. Con "riduci movimento" salta direttamente. */
  var viaggio = document.querySelector(".time-travel");
  var animazione = null;

  function yDestinazione(el) {
    return Math.max(0, Math.round(el.getBoundingClientRect().top + window.pageYOffset));
  }

  /* Mostra subito gli elementi con comparsa allo scroll, così all'arrivo il testo è già lì */
  function mostraTutto() {
    document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function concludi(destinazione, hash) {
    mostraTutto();
    if (history.replaceState) history.replaceState(null, "", hash);
    destinazione.setAttribute("tabindex", "-1");
    destinazione.focus({ preventScroll: true });
  }

  function avviaViaggio(destinazione, hash) {
    mostraTutto();
    var canvas = viaggio.querySelector(".time-travel__canvas");
    var ctx = canvas.getContext("2d");
    var lampo = viaggio.querySelector(".time-travel__flash");
    var tachimetro = viaggio.querySelector(".time-travel__speed");
    var valore = viaggio.querySelector(".time-travel__value");

    var partenza = window.pageYOffset;
    var arrivo = yDestinazione(destinazione);
    var distanza = arrivo - partenza;
    if (Math.abs(distanza) < 40) { concludi(destinazione, hash); return; }

    var verso = distanza > 0 ? 1 : -1;
    var durata = Math.min(2600, Math.max(1300, 900 + Math.abs(distanza) * 0.45));
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var colonne = w < 600 ? [w * 0.36, w * 0.64] : [w * 0.42, w * 0.58];
    var linee = [];
    for (var i = 0; i < 70; i++) {
      linee.push({
        x: Math.random() * w,
        y: Math.random() * h,
        s: 0.4 + Math.random() * 0.9,
        c: ["255,255,255", "34,200,229", "255,170,60"][Math.floor(Math.random() * 3)]
      });
    }
    var fiamme = [];

    lampo.classList.remove("is-flash");
    tachimetro.classList.remove("is-88");
    valore.textContent = "00";
    viaggio.classList.add("is-active");
    var t0 = performance.now();

    function disegna(v) {
      ctx.clearRect(0, 0, w, h);

      /* bagliore arancione ai bordi */
      var g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
      g.addColorStop(0, "rgba(255,90,0,0)");
      g.addColorStop(1, "rgba(255,90,0," + (0.5 * v).toFixed(3) + ")");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      /* linee di velocita' */
      ctx.lineCap = "round";
      linee.forEach(function (l) {
        l.y -= verso * (8 + v * 90) * l.s;
        if (l.y < -200) l.y = h + 20;
        if (l.y > h + 200) l.y = -20;
        var lunghezza = 14 + v * 190 * l.s;
        ctx.strokeStyle = "rgba(" + l.c + "," + (0.12 + 0.55 * v).toFixed(3) + ")";
        ctx.lineWidth = 1 + l.s;
        ctx.beginPath();
        ctx.moveTo(l.x, l.y);
        ctx.lineTo(l.x, l.y + verso * lunghezza);
        ctx.stroke();
      });

      /* due scie di fuoco */
      colonne.forEach(function (x) {
        var larghezza = 5 + v * 16 + Math.random() * 4;
        var gr = ctx.createLinearGradient(x - larghezza, 0, x + larghezza, 0);
        gr.addColorStop(0, "rgba(255,80,0,0)");
        gr.addColorStop(0.35, "rgba(255,120,20," + (0.35 + 0.5 * v).toFixed(2) + ")");
        gr.addColorStop(0.5, "rgba(255,245,200," + (0.5 + 0.5 * v).toFixed(2) + ")");
        gr.addColorStop(0.65, "rgba(255,120,20," + (0.35 + 0.5 * v).toFixed(2) + ")");
        gr.addColorStop(1, "rgba(255,80,0,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(x - larghezza, 0, larghezza * 2, h);
        for (var k = 0; k < 3 && fiamme.length < 260; k++) {
          fiamme.push({
            x: x + (Math.random() - 0.5) * larghezza * 2,
            y: Math.random() * h,
            r: 2 + Math.random() * (4 + 6 * v),
            vita: 1,
            blu: v > 0.9 && Math.random() < 0.4
          });
        }
      });
      for (var j = fiamme.length - 1; j >= 0; j--) {
        var f = fiamme[j];
        f.y -= verso * (4 + v * 26);
        f.x += (Math.random() - 0.5) * 3;
        f.vita -= 0.045;
        if (f.vita <= 0) { fiamme.splice(j, 1); continue; }
        ctx.fillStyle = f.blu
          ? "rgba(120,200,255," + (f.vita * 0.8).toFixed(2) + ")"
          : "rgba(255," + Math.round(60 + 160 * f.vita) + ",20," + (f.vita * 0.8).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * f.vita + 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function interrompi() { pulisci(false); }
    function ascolta(attivo) {
      ["wheel", "touchstart", "keydown"].forEach(function (nome) {
        window[attivo ? "addEventListener" : "removeEventListener"](nome, interrompi, { passive: true });
      });
    }

    function pulisci(arrivato) {
      ascolta(false);
      cancelAnimationFrame(animazione);
      animazione = null;
      viaggio.classList.remove("is-active");
      ctx.clearRect(0, 0, w, h);
      if (arrivato) concludi(destinazione, hash);
    }

    function fotogramma(ora) {
      var t = Math.max(0, Math.min(1, (ora - t0) / durata));
      window.scrollTo(0, partenza + distanza * Math.pow(t, 2.6));
      var v = Math.pow(t, 1.6);
      var mph = Math.round(88 * v);
      valore.textContent = (mph < 10 ? "0" : "") + mph;
      disegna(v);
      if (t < 1) {
        animazione = requestAnimationFrame(fotogramma);
        return;
      }
      /* 88 mph: lampo e arrivo */
      window.scrollTo(0, arrivo);
      tachimetro.classList.add("is-88");
      lampo.classList.add("is-flash");
      setTimeout(function () { pulisci(true); }, 750);
    }

    ascolta(true);
    animazione = requestAnimationFrame(fotogramma);
  }

  if (viaggio) {
    document.addEventListener("click", function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link || link.classList.contains("skip-link")) return;
      var hash = link.getAttribute("href");
      var destinazione = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!destinazione) return;
      e.preventDefault();
      if (animazione) return;
      if (riduciMovimento) {
        window.scrollTo(0, yDestinazione(destinazione));
        concludi(destinazione, hash);
        return;
      }
      avviaViaggio(destinazione, hash);
    });
  }

  /* ---------- Logo: al click/tocco mostra il nome per qualche secondo ---------- */
  var logo = document.querySelector(".site-nav__logo");
  if (logo) {
    logo.addEventListener("click", function () {
      logo.classList.add("is-open");
      setTimeout(function () { logo.classList.remove("is-open"); }, 3000);
    });
  }

  /* ---------- Service worker (PWA) ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/service-worker.js");
    });
  }
})();

(function () {
  var nav = document.querySelector('.site-nav');
  if (!nav) return;
  function aggiorna() { nav.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', aggiorna, { passive: true });
  aggiorna();
})();
