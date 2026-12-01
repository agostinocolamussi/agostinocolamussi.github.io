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
