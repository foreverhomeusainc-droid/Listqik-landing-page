(function () {
  const COMPARE_URL = "https://www.listqik.com/pricing";
  const PRICING_URL =
    "https://www.listqik.com/pricing?plan=subsonic&promo=start-now";

  const config = window.LISTQIK_CONFIG || {};

  const isSpanishPage = document.documentElement.lang?.startsWith("es");
  const locale = isSpanishPage ? "es-US" : "en-US";

  /** ListQik site uses ?lang=es on URLs (same as pricing page EN/ES toggle). */
  function withSiteLang(href, lang) {
    if (!href || !href.includes("listqik.com")) return href;
    try {
      const url = new URL(href);
      url.searchParams.set("lang", lang);
      return url.toString();
    } catch {
      return href;
    }
  }

  function formatMoney(amount) {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function initCtaLinks() {
    let pricingUrl = config.ctaPricing || PRICING_URL;
    let compareUrl = config.ctaCompare || COMPARE_URL;
    if (isSpanishPage) {
      pricingUrl = withSiteLang(pricingUrl, "es");
      compareUrl = withSiteLang(compareUrl, "es");
    }

    document.querySelectorAll("[data-cta='pricing']").forEach((el) => {
      el.href = pricingUrl;
    });
    document.querySelectorAll("[data-cta='compare']").forEach((el) => {
      el.href = compareUrl;
    });
  }

  function initListQikLinks() {
    if (!isSpanishPage) return;
    document.querySelectorAll('a[href*="listqik.com"]').forEach((el) => {
      const href = el.getAttribute("href");
      if (!href || /[?&]lang=es\b/.test(href)) return;
      el.href = withSiteLang(href, "es");
    });
  }

  function initVideo() {
    const video = document.getElementById("promo-video");
    if (!video) return;

    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;
    video.autoplay = true;
    video.playsInline = true;
    video.loop = true;
    video.preload = "auto";

    const source = video.querySelector("source");
    if (source) {
      const src = isSpanishPage
        ? config.videoSrcEs
        : config.videoSrcEn || config.videoSrcEs;
      if (src && source.getAttribute("src") !== src) {
        source.src = src;
        video.load();
      }
    }

    const tryPlay = () => {
      video.muted = false;
      video.play().catch(() => {});
    };

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      tryPlay();
    } else {
      video.addEventListener("loadeddata", tryPlay, { once: true });
    }
  }

  function initSavingsTable() {
    const tbody = document.getElementById("savings-tbody");
    if (!tbody) return;

    const flat = config.flatFee ?? 79;
    const closing = config.closingPercent ?? 0.005;
    const traditional = config.traditionalCommissionPercent ?? 0.06;
    const prices = [250000, 500000, 750000];

    tbody.innerHTML = prices
      .map((price) => {
        const tradCost = Math.round(price * traditional);
        const listqikCost = Math.round(flat + price * closing);
        const saved = tradCost - listqikCost;
        return `<tr>
          <td>${formatMoney(price)}</td>
          <td>${formatMoney(tradCost)}</td>
          <td>${formatMoney(listqikCost)}</td>
          <td class="savings-highlight">${formatMoney(saved)}</td>
        </tr>`;
      })
      .join("");
  }

  function initMobileNav() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".mobile-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initFaq() {
    document.querySelectorAll(".faq-item").forEach((item) => {
      const btn = item.querySelector(".faq-question");
      btn.addEventListener("click", () => {
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  function initTestimonials() {
    const track = document.querySelector(".testimonial-slides");
    const slides = document.querySelectorAll(".testimonial-slide");
    const dotsContainer = document.querySelector(".testimonial-dots");
    if (!track || !slides.length) return;

    let index = 0;
    let timer;

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dotsContainer?.querySelectorAll("button").forEach((dot, d) => {
        dot.classList.toggle("is-active", d === index);
        dot.setAttribute("aria-selected", d === index ? "true" : "false");
      });
    }

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      const reviewLabel = locale.startsWith("es") ? "Reseña" : "Review";
      dot.setAttribute("aria-label", `${reviewLabel} ${i + 1}`);
      dot.addEventListener("click", () => {
        goTo(i);
        resetTimer();
      });
      dotsContainer?.appendChild(dot);
    });

    document.querySelector(".testimonial-prev")?.addEventListener("click", () => {
      goTo(index - 1);
      resetTimer();
    });
    document.querySelector(".testimonial-next")?.addEventListener("click", () => {
      goTo(index + 1);
      resetTimer();
    });

    function resetTimer() {
      clearInterval(timer);
      if (document.hidden) return;
      timer = setInterval(() => goTo(index + 1), 6000);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearInterval(timer);
      else resetTimer();
    });

    goTo(0);
    resetTimer();
  }

  function initReveal() {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const reduceMotion =
      prefersReduced ||
      window.matchMedia("(prefers-reduced-data: reduce)").matches;
    if (reduceMotion) {
      document.querySelectorAll(".reveal").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCtaLinks();
    initListQikLinks();
    initVideo();
    initSavingsTable();
    initMobileNav();
    initFaq();
    initTestimonials();
    initReveal();
  });
})();
