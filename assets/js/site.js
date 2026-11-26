(() => {
  document.documentElement.classList.add("js");
  const header = document.querySelector(".site-header");
  const menuButton = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".primary-nav");
  const heroSections = document.querySelectorAll(".hero, .page-hero");
  const homeHero = document.querySelector(".home-page .hero");
  const parallaxImages = document.querySelectorAll(".home-page [data-scroll-parallax]");
  const storiesSection = document.querySelector("[data-stories-section]");
  const storiesStage = document.querySelector("[data-stories-stage]");
  const storiesViewport = document.querySelector("[data-stories-viewport]");
  const storiesTrack = document.querySelector("[data-stories-track]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let storiesScrollDistance = 0;
  let storiesScrollRange = 1;
  let storiesNeedsMeasure = true;

  const missionLink = document.querySelector("[data-hero-mission-link]");
  const missionTarget = document.getElementById("intro-content");
  const missionStage = homeHero && homeHero.querySelector("[data-hero-stage]");
  if (missionLink && missionTarget && missionStage) {
    missionLink.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || prefersReducedMotion) return;
      event.preventDefault();
      const scrollRange = Math.max(0, homeHero.offsetHeight - missionStage.offsetHeight);
      const destination = window.scrollY + homeHero.getBoundingClientRect().top + scrollRange * 0.98;
      if (window.location.hash !== missionLink.hash) window.history.pushState(null, "", missionLink.hash);
      window.scrollTo({ top: destination, behavior: "smooth" });
    });
  }

  heroSections.forEach((section) => {
    window.requestAnimationFrame(() => section.classList.add("is-loaded"));
  });

  const updateStoriesMotion = () => {
    if (!storiesSection || !storiesStage || !storiesViewport || !storiesTrack) return;
    if (prefersReducedMotion || window.innerWidth <= 767 || window.innerHeight <= 700) {
      storiesSection.style.removeProperty("--stories-scroll-distance");
      storiesTrack.style.removeProperty("transform");
      storiesScrollDistance = 0;
      storiesScrollRange = 1;
      storiesNeedsMeasure = true;
      return;
    }

    if (storiesNeedsMeasure) {
      storiesScrollDistance = Math.max(0, storiesTrack.scrollWidth - storiesViewport.clientWidth);
      storiesSection.style.setProperty("--stories-scroll-distance", `${Math.ceil(storiesScrollDistance)}px`);
      storiesScrollRange = Math.max(1, storiesSection.offsetHeight - storiesStage.offsetHeight);
      storiesNeedsMeasure = false;
    }

    const progress = Math.max(0, Math.min(1, -storiesSection.getBoundingClientRect().top / storiesScrollRange));
    storiesTrack.style.transform = `translate3d(${-storiesScrollDistance * progress}px, 0, 0)`;
  };

  let scrollUpdatePending = false;
  const updateScrollState = () => {
    const heroIsActive = homeHero && homeHero.getBoundingClientRect().bottom > (header ? header.offsetHeight : 0);
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8 && !heroIsActive);
    if (!prefersReducedMotion) {
      heroSections.forEach((section) => {
        const bounds = section.getBoundingClientRect();
        const stage = section.querySelector("[data-hero-stage]");
        const stageHeight = stage ? stage.offsetHeight : section.offsetHeight;
        const distance = Math.max(0, Math.min(stageHeight, -bounds.top + (header ? header.offsetHeight : 0)));
        section.style.setProperty("--hero-parallax", `${Math.round(distance * 0.12)}px`);
        if (section.matches(".home-page .hero")) {
          const scrollRange = Math.max(1, section.offsetHeight - stageHeight);
          const progress = Math.max(0, Math.min(1, -bounds.top / scrollRange));
          const easedProgress = progress * progress * (3 - 2 * progress);
          const maskFade = Math.max(0, Math.min(1, (progress - 0.58) / 0.24));
          const headlineReveal = Math.max(0, Math.min(1, (progress - 0.72) / 0.25));
          section.style.setProperty("--hero-wordmark-scale", (1 + easedProgress * 3.4).toFixed(3));
          section.style.setProperty("--hero-wordmark-opacity", (1 - maskFade).toFixed(3));
          section.style.setProperty("--hero-content-opacity", headlineReveal.toFixed(3));
          section.style.setProperty("--hero-content-shift", `${Math.round((1 - headlineReveal) * 24)}px`);
        }
      });
      const viewportCenter = window.innerHeight / 2;
      parallaxImages.forEach((image) => {
        const bounds = image.getBoundingClientRect();
        const distanceFromCenter = bounds.top + bounds.height / 2 - viewportCenter;
        const shift = Math.max(-28, Math.min(28, -distanceFromCenter * 0.045));
        image.style.setProperty("--scroll-shift", `${Math.round(shift)}px`);
      });
      updateStoriesMotion();
    }
    scrollUpdatePending = false;
  };
  const scheduleScrollUpdate = () => {
    if (scrollUpdatePending) return;
    scrollUpdatePending = true;
    window.requestAnimationFrame(updateScrollState);
  };
  updateScrollState();
  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", () => {
    storiesNeedsMeasure = true;
    scheduleScrollUpdate();
  }, { passive: true });

  if (storiesViewport && storiesSection && storiesStage) {
    storiesViewport.addEventListener("keydown", (event) => {
      if (prefersReducedMotion || window.innerWidth <= 767 || window.innerHeight <= 700 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const scrollRange = Math.max(0, storiesSection.offsetHeight - storiesStage.offsetHeight);
      const scrollStep = Math.max(120, scrollRange / 3);
      window.scrollBy({ top: event.key === "ArrowRight" ? scrollStep : -scrollStep, behavior: "smooth" });
    });
  }

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation menu");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      if (header) header.classList.remove("menu-is-open");
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      navigation.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
      if (header) header.classList.toggle("menu-is-open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuButton.focus();
      }
    });
  }

  const heroVideo = document.querySelector("[data-hero-video]");
  const videoToggle = document.querySelector("[data-video-toggle]");
  if (heroVideo && videoToggle) {
    let userPausedVideo = prefersReducedMotion;
    const updateVideoControl = (isPlaying) => {
      videoToggle.setAttribute("aria-pressed", String(isPlaying));
      videoToggle.setAttribute("aria-label", isPlaying ? "Pause background video" : "Play background video");
      videoToggle.firstChild.textContent = isPlaying ? "Pause film " : "Play film ";
      const icon = videoToggle.querySelector("span");
      if (icon) icon.textContent = isPlaying ? "Ⅱ" : "▶";
    };
    const playVideo = () => {
      heroVideo.play().then(() => updateVideoControl(true)).catch(() => updateVideoControl(false));
    };

    updateVideoControl(false);
    if (userPausedVideo) heroVideo.pause();
    else playVideo();

    videoToggle.addEventListener("click", () => {
      if (heroVideo.paused) {
        userPausedVideo = false;
        playVideo();
      } else {
        userPausedVideo = true;
        heroVideo.pause();
        updateVideoControl(false);
      }
    });

    if ("IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) {
          heroVideo.pause();
          updateVideoControl(false);
        } else if (!userPausedVideo && heroVideo.paused) {
          playVideo();
        }
      }, { threshold: 0.05 });
      videoObserver.observe(heroVideo);
    }
  }

  const revealItems = document.querySelectorAll(".reveal, .site-footer");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const attachSpotlightTracking = (target, radiusScale) => {
    let pointer = null;
    let pendingFrame = 0;

    const clearSpotlight = () => {
      pointer = null;
      if (pendingFrame) window.cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      target.classList.remove("is-spotlit");
      target.style.removeProperty("--spotlight-x");
      target.style.removeProperty("--spotlight-y");
      target.style.removeProperty("--spotlight-radius");
    };

    const updateSpotlight = () => {
      pendingFrame = 0;
      if (!pointer) return;
      const bounds = target.getBoundingClientRect();
      const radius = Math.max(110, Math.min(190, bounds.width * radiusScale));
      target.style.setProperty("--spotlight-x", `${(pointer.x - bounds.left).toFixed(1)}px`);
      target.style.setProperty("--spotlight-y", `${(pointer.y - bounds.top).toFixed(1)}px`);
      target.style.setProperty("--spotlight-radius", `${radius.toFixed(1)}px`);
      target.classList.add("is-spotlit");
    };

    const trackPointer = (event) => {
      if (event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!pendingFrame) pendingFrame = window.requestAnimationFrame(updateSpotlight);
    };

    target.addEventListener("pointerenter", trackPointer);
    target.addEventListener("pointermove", trackPointer);
    target.addEventListener("pointerleave", clearSpotlight);
  };

  document.querySelectorAll("[data-spotlight-wordmark]").forEach((wordmark) => {
    if (prefersReducedMotion) {
      wordmark.addEventListener("pointerenter", () => wordmark.classList.add("is-spotlit"));
      wordmark.addEventListener("pointerleave", () => wordmark.classList.remove("is-spotlit"));
      return;
    }

    attachSpotlightTracking(wordmark, 0.18);
  });

  if (!prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".home-page .service-card").forEach((card) => {
      attachSpotlightTracking(card, 0.32);
    });
  }

  const counters = document.querySelectorAll("[data-count]");
  const animateCounter = (element) => {
    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || "";
    if (!Number.isFinite(target)) return;
    if (prefersReducedMotion) {
      element.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  };

  if (counters.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((counter) => counterObserver.observe(counter));
  }

  const filters = document.querySelectorAll(".filter-button");
  const projects = document.querySelectorAll("[data-category]");
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
      projects.forEach((project) => {
        project.hidden = category !== "all" && project.dataset.category !== category;
      });
    });
  });

  const form = document.querySelector("[data-mailto-form]");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const subject = encodeURIComponent(`Website enquiry: ${data.get("subject")}`);
      const body = encodeURIComponent(
        `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nOrganisation: ${data.get("organisation") || "Not provided"}\n\n${data.get("message")}`
      );
      const status = form.querySelector(".form-status");
      if (status) status.textContent = "Your email app should open with this enquiry ready to send.";
      window.location.href = `mailto:info@apecltd.co.ke?subject=${subject}&body=${body}`;
    });
  }

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
