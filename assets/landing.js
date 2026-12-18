(() => {
  "use strict";

  const productScreens = {
    crm: {
      title: "Inside Zerde CRM",
      slides: [
        [
          "crm-workspace.webp",
          "Example Zerde CRM sales pipeline with inquiries organized by stage.",
          "Example pipeline with fictional inquiries and their next steps.",
        ],
        [
          "crm-workspace-detail.webp",
          "Communication actions in the Zerde CRM workflow builder.",
          "The workflow builder lets a team send a customer message or notify a colleague.",
        ],
      ],
    },
    reelsResult: {
      title: "Reels · A real client result",
      slides: [
        [
          "reels-results.jpg",
          "Original Instagram screenshots: 55.8K views, 240 likes, 32 shares, and comments requesting a tour link",
          "55.8K views. 32 shares. Real tour inquiries.",
        ],
      ],
    },
    visibility: {
      title: "ChatGPT visibility · Cinta Aveda Institute",
      slides: [
        [
          "visibility-chatgpt-05-enhanced.webp",
          "AI-enhanced ChatGPT excerpt mentioning Cinta Aveda Institute for hands-on esthetician training in San Francisco",
          "Cinta Aveda Institute in a ChatGPT answer about esthetician training.",
          true,
          "visibility-chatgpt-05-cropped.png",
        ],
        [
          "visibility-chatgpt-03-enhanced.webp",
          "AI-enhanced ChatGPT excerpt mentioning Cinta Aveda Institute among Bay Area cosmetology schools",
          "Cinta Aveda Institute in a ChatGPT answer about Bay Area cosmetology schools.",
          false,
          "visibility-chatgpt-03-cropped.png",
        ],
        [
          "visibility-chatgpt-04-enhanced.webp",
          "AI-enhanced ChatGPT excerpt mentioning Cinta Aveda Institute among San Francisco esthetician schools",
          "Cinta Aveda Institute in a ChatGPT answer about San Francisco esthetician schools.",
          true,
          "visibility-chatgpt-04-cropped.png",
        ],
      ],
    },
    assistant: {
      title: "Booking automation · Client examples",
      slides: [
        [
          "assistant-dashboard.png",
          "Zerde dashboard showing 47 conversations started, 16 appointments booked, and 34 percent conversion in seven days",
          "16 bookings in one 7-day snapshot.",
        ],
        [
          "assistant-conversation-redacted.webp",
          "Zerde assistant answering questions about a hairstyling program; customer phone numbers are blurred",
          "A question answered. A conversation moving forward.",
        ],
        [
          "assistant-conversations-redacted.webp",
          "Zerde conversation inbox with agent, status, and message counts; all customer phone numbers are blurred",
          "Every conversation, in one place.",
        ],
      ],
    },
  };
  const assetPath = "assets/products/";
  const dialog = document.querySelector(".lightbox");
  const modalImage = document.querySelector("#lightbox-image");
  const imageWrap = dialog.querySelector(".lightbox-image-wrap");
  const zoomButton = dialog.querySelector("[data-lightbox-zoom]");
  let activeGallery = null;
  let modalIndex = 0;
  let modalOpener = null;
  const galleries = [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slideLoads = new Map();
  const slideInterval = 6000;

  function readPlaybackPreference(key) {
    try {
      const preference = localStorage.getItem(key);
      return preference === "play" || preference === "pause" ? preference : null;
    } catch {
      return null;
    }
  }

  function hasGalleryMotion(gallery) {
    return !reducedMotion.matches || gallery.playbackPreference === "play";
  }

  function stopGalleryClock(gallery) {
    clearTimeout(gallery.autoTimer);
    gallery.progressAnimation?.cancel();
    gallery.progressAnimation = null;
    gallery.element.classList.remove("is-autoplaying");
  }

  function cancelGalleryChange(gallery) {
    gallery.changeId += 1;
    stopGalleryClock(gallery);
    gallery.panelAnimation?.cancel();
    gallery.panelAnimation = null;
    gallery.panel.removeAttribute("aria-busy");
    gallery.changing = false;
    gallery.requestedIndex = gallery.index;
  }

  function canAutoAdvance(gallery) {
    const focused =
      gallery.element.contains(document.activeElement) &&
      document.activeElement.matches(":focus-visible") &&
      document.activeElement !== gallery.playButton;
    return (
      hasGalleryMotion(gallery) &&
      !gallery.paused &&
      !gallery.dragging &&
      gallery.inView &&
      !focused &&
      !document.hidden &&
      !dialog.open
    );
  }

  function scheduleGallery(gallery) {
    stopGalleryClock(gallery);
    if (!canAutoAdvance(gallery)) {
      if (gallery.changing && gallery.automaticChange)
        cancelGalleryChange(gallery);
      return;
    }
    if (gallery.changing) return;
    gallery.caption?.setAttribute("aria-live", "off");
    gallery.element.classList.add("is-autoplaying");
    gallery.progressAnimation = gallery.progress.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: slideInterval, easing: "linear", fill: "forwards" },
    );
    gallery.autoTimer = setTimeout(() => {
      changeGallery(gallery, gallery.index + 1, false, true);
    }, slideInterval);
  }

  function loadSlide(product, index) {
    const src = assetPath + product.slides[index][0];
    if (!slideLoads.has(src)) {
      const image = new Image();
      image.src = src;
      const loaded = image.decode().then(
        () => true,
        () => {
          slideLoads.delete(src);
          return false;
        },
      );
      slideLoads.set(src, loaded);
    }
    return slideLoads.get(src);
  }

  async function changeGallery(
    gallery,
    index,
    focusTab = false,
    automatic = false,
  ) {
    const focusOrigin = document.activeElement;
    cancelGalleryChange(gallery);
    const next =
      (index + gallery.product.slides.length) % gallery.product.slides.length;
    if (next === gallery.index) {
      if (focusTab)
        gallery.element
          .querySelectorAll('[role="tab"]')
          [next].focus({ preventScroll: true });
      scheduleGallery(gallery);
      return;
    }
    gallery.requestedIndex = next;
    gallery.changing = true;
    gallery.automaticChange = automatic;
    gallery.panel.setAttribute("aria-busy", "true");
    const direction = index > gallery.index ? 1 : -1;
    const changeId = gallery.changeId;
    const loaded = await loadSlide(gallery.product, next);
    if (gallery.changeId !== changeId) return;
    if (!loaded || (automatic && !canAutoAdvance(gallery))) {
      cancelGalleryChange(gallery);
      scheduleGallery(gallery);
      return;
    }
    if (hasGalleryMotion(gallery)) {
      gallery.panelAnimation = gallery.panel.animate(
        [
          { opacity: 1, transform: "translateX(0)" },
          { opacity: 0, transform: `translateX(${-direction * 48}px)` },
        ],
        { duration: 180, easing: "ease-in", fill: "both" },
      );
      await gallery.panelAnimation.finished.catch(() => {});
      if (gallery.changeId !== changeId) return;
      gallery.panelAnimation.cancel();
    }
    gallery.caption?.setAttribute("aria-live", automatic ? "off" : "polite");
    renderGallery(
      gallery,
      next,
      focusTab && document.activeElement === focusOrigin && !dialog.open,
    );
    if (hasGalleryMotion(gallery)) {
      gallery.panelAnimation = gallery.panel.animate(
        [
          { opacity: 0, transform: `translateX(${direction * 48}px)` },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 440, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
      );
      await gallery.panelAnimation.finished.catch(() => {});
      if (gallery.changeId !== changeId) return;
      gallery.panelAnimation.cancel();
    }
    gallery.panelAnimation = null;
    gallery.changing = false;
    gallery.panel.removeAttribute("aria-busy");
    scheduleGallery(gallery);
  }

  function updatePlayButton(gallery) {
    const label = gallery.paused ? "Play slideshow" : "Pause slideshow";
    gallery.element.classList.toggle("motion-enabled", hasGalleryMotion(gallery));
    gallery.playButton.hidden = false;
    gallery.playButton.setAttribute("aria-label", label);
    gallery.playButton.title = label;
    gallery.playButton
      .querySelector("use")
      .setAttribute("href", gallery.paused ? "#i-play" : "#i-pause");
  }

  const galleryObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const gallery = galleries.find((item) => item.element === entry.target);
        gallery.inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        scheduleGallery(gallery);
      });
    },
    { threshold: 0.2 },
  );

  document.addEventListener("visibilitychange", () =>
    galleries.forEach(scheduleGallery),
  );
  reducedMotion.addEventListener("change", () => {
    galleries.forEach((gallery) => {
      if (gallery.playbackPreference === null)
        gallery.paused = reducedMotion.matches;
      cancelGalleryChange(gallery);
      updatePlayButton(gallery);
      scheduleGallery(gallery);
    });
  });

  function setLightboxZoom(zoomed) {
    dialog.classList.toggle("is-zoomed", zoomed);
    if (zoomButton) {
      zoomButton.setAttribute("aria-pressed", String(zoomed));
      zoomButton.setAttribute("aria-label", zoomed ? "Zoom out" : "Zoom in");
      zoomButton.textContent = zoomed ? "Zoom out" : "Zoom in";
    }
    imageWrap.scrollLeft = 0;
    imageWrap.scrollTop = 0;
  }

  function positionTabIndicator(gallery) {
    const selected = gallery.element.querySelector('[role="tab"][aria-selected="true"]');
    if (!selected) return;
    gallery.indicator.style.width = `${selected.offsetWidth}px`;
    gallery.indicator.style.height = `${selected.offsetHeight}px`;
    gallery.indicator.style.top = `${selected.offsetTop}px`;
    gallery.indicator.style.transform = `translateX(${selected.offsetLeft}px)`;
  }

  function renderGallery(gallery, index, focusTab = false) {
    const { element, product } = gallery;
    gallery.index = (index + product.slides.length) % product.slides.length;
    const slide = product.slides[gallery.index];
    const img = element.querySelector(".gallery-image img");
    if (img) {
      img.src = assetPath + slide[0];
      img.alt = slide[1];
      img.classList.toggle("portrait", Boolean(slide[3]));
    }
    const captionNumber = element.querySelector(".caption-number");
    if (captionNumber)
      captionNumber.textContent =
        `${String(gallery.index + 1).padStart(2, "0")} / ${String(product.slides.length).padStart(2, "0")}`;
    const captionText = gallery.caption?.querySelector("p");
    if (captionText) captionText.textContent = slide[2];
    const originalLink = element.querySelector("[data-original-image]");
    if (originalLink) originalLink.href = assetPath + slide[4];
    const tabs = [...element.querySelectorAll('[role="tab"]')];
    tabs.forEach((tab, position) => {
      const selected = position === gallery.index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    element
      .querySelector('[role="tabpanel"]')
      .setAttribute("aria-labelledby", tabs[gallery.index].id);
    element
      .querySelector("[data-open-gallery]")
      .setAttribute(
        "aria-label",
        element.dataset.gallery === "visibility"
          ? `See the ChatGPT answer: ${tabs[gallery.index].textContent}`
          : `Enlarge screenshot: ${tabs[gallery.index].textContent}`,
      );
    if (focusTab) tabs[gallery.index].focus({ preventScroll: true });
    // Keep a keyboard-selected tab visible without moving the page vertically.
    const tablist = element.querySelector('[role="tablist"]');
    const selectedTab = tabs[gallery.index];
    const tabBounds = selectedTab.getBoundingClientRect();
    const listBounds = tablist.getBoundingClientRect();
    if (tabBounds.left < listBounds.left)
      tablist.scrollLeft -= listBounds.left - tabBounds.left;
    if (tabBounds.right > listBounds.right)
      tablist.scrollLeft += tabBounds.right - listBounds.right;
    positionTabIndicator(gallery);
  }

  function renderLightbox(index) {
    setLightboxZoom(false);
    const { product } = activeGallery;
    modalIndex = (index + product.slides.length) % product.slides.length;
    const slide = product.slides[modalIndex];
    modalImage.src = assetPath + slide[0];
    modalImage.alt = slide[1];
    document.querySelector("#lightbox-title").textContent = product.title;
    document.querySelector("#lightbox-count").textContent =
      `${modalIndex + 1} / ${product.slides.length}`;
    document.querySelector("#lightbox-caption").textContent =
      slide[2] + (slide[4] ? " AI-enhanced image; maps omitted." : "");
    dialog
      .querySelectorAll("[data-lightbox-prev], [data-lightbox-next]")
      .forEach((button) => {
        button.hidden = product.slides.length < 2;
      });
  }

  function openLightbox(gallery, opener) {
    if (gallery.element) cancelGalleryChange(gallery);
    activeGallery = gallery;
    modalOpener = opener;
    renderLightbox(gallery.index);
    dialog.showModal();
    galleries.forEach(scheduleGallery);
    document.body.classList.add("modal-open");
    dialog.querySelector(".lightbox-close").focus();
  }

  document.querySelectorAll("[data-gallery]").forEach((element) => {
    const product = productScreens[element.dataset.gallery];
    if (!product?.slides.length) {
      element.hidden = true;
      return;
    }

    if (element.dataset.gallery === "visibility") {
      const tablist = element.querySelector('[role="tablist"]');
      const panel = element.querySelector('[role="tabpanel"]');
      product.slides.forEach((slide, index) => {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.id = `visibility-tab-${index}`;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", panel.id);
        tab.dataset.slide = String(index);
        const number = String(index + 1).padStart(2, "0");
        tab.setAttribute("aria-label", `Answer ${number}`);
        const label = document.createElement("span");
        label.className = "answer-tab-word";
        label.textContent = "Answer ";
        tab.append(label, number);
        tablist.append(tab);
      });
      element.hidden = false;
    }

    const playbackKey = `zerde:gallery:${element.dataset.gallery}:playback`;
    const playbackPreference = readPlaybackPreference(playbackKey);
    const gallery = {
      element,
      product,
      index: 0,
      requestedIndex: 0,
      panel: element.querySelector('[role="tabpanel"]'),
      caption: element.querySelector(".gallery-caption"),
      playbackKey,
      playbackPreference,
      paused:
        playbackPreference === null
          ? reducedMotion.matches
          : playbackPreference === "pause",
      inView: false,
      changeId: 0,
    };
    const tablist = element.querySelector('[role="tablist"]');
    const indicator = document.createElement("span");
    indicator.className = "gallery-tab-indicator";
    indicator.setAttribute("aria-hidden", "true");
    const progress = document.createElement("span");
    progress.className = "gallery-tab-progress";
    indicator.append(progress);
    tablist.append(indicator);
    tablist.classList.add("has-indicator");
    gallery.indicator = indicator;
    gallery.progress = progress;
    const controls = document.createElement("div");
    controls.className = "gallery-controls";
    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.hidden = true;
    playButton.className = "gallery-autoplay";
    playButton.setAttribute("data-gallery-autoplay", "");
    playButton.setAttribute("aria-controls", gallery.panel.id);
    playButton.innerHTML =
      '<svg class="icon" aria-hidden="true"><use href="#i-pause" /></svg>';
    gallery.playButton = playButton;
    tablist.before(controls);
    controls.append(tablist, playButton);
    if (element.dataset.gallery === "visibility") {
      const arrows = document.createElement("div");
      arrows.className = "gallery-arrows";
      arrows.innerHTML =
        '<button type="button" class="gallery-arrow" data-gallery-prev aria-label="Previous ChatGPT answer"><svg class="icon" aria-hidden="true"><use href="#i-arrow" /></svg></button>' +
        '<button type="button" class="gallery-arrow" data-gallery-next aria-label="Next ChatGPT answer"><svg class="icon" aria-hidden="true"><use href="#i-arrow" /></svg></button>';
      controls.append(arrows);
      arrows.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-controls", gallery.panel.id);
        button.addEventListener("click", () =>
          changeGallery(
            gallery,
            gallery.requestedIndex +
              (button.hasAttribute("data-gallery-next") ? 1 : -1),
          ),
        );
      });
    }
    updatePlayButton(gallery);
    playButton.addEventListener("click", () => {
      cancelGalleryChange(gallery);
      gallery.paused = !gallery.paused;
      gallery.playbackPreference = gallery.paused ? "pause" : "play";
      try {
        localStorage.setItem(gallery.playbackKey, gallery.playbackPreference);
      } catch {
        // Keep the selected playback mode even when storage is unavailable.
      }
      updatePlayButton(gallery);
      scheduleGallery(gallery);
    });
    element.addEventListener("pointerdown", () => {
      // Pointer input can clear keyboard focus styling without a focus event.
      requestAnimationFrame(() => scheduleGallery(gallery));
    });
    element.addEventListener("focusin", () => scheduleGallery(gallery));
    element.addEventListener("focusout", () =>
      queueMicrotask(() => scheduleGallery(gallery)),
    );
    element.querySelectorAll('[role="tab"]').forEach((tab) => {
      tab.addEventListener("click", () =>
        changeGallery(gallery, Number(tab.dataset.slide)),
      );
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowRight") next = gallery.requestedIndex + 1;
        if (event.key === "ArrowLeft") next = gallery.requestedIndex - 1;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = gallery.product.slides.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          changeGallery(gallery, next, true);
        }
      });
    });
    const imageButton = element.querySelector("[data-open-gallery]");
    let suppressClick = false;
    if (element.dataset.gallery === "visibility") {
      let gesture = null;
      imageButton.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
        suppressClick = false;
        gallery.dragging = true;
        imageButton.setPointerCapture(event.pointerId);
        scheduleGallery(gallery);
      });
      const finishGesture = (event) => {
        if (!gesture || gesture.id !== event.pointerId) return;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        gesture = null;
        gallery.dragging = false;
        if (
          event.type === "pointerup" &&
          Math.abs(dx) > 45 &&
          Math.abs(dx) > Math.abs(dy) * 1.4
        ) {
          suppressClick = true;
          changeGallery(gallery, gallery.requestedIndex + (dx < 0 ? 1 : -1));
        } else {
          scheduleGallery(gallery);
        }
      };
      imageButton.addEventListener("pointerup", finishGesture);
      imageButton.addEventListener("pointercancel", finishGesture);
      imageButton.addEventListener("lostpointercapture", finishGesture);
    }
    imageButton.addEventListener("click", (event) => {
      if (suppressClick && event.detail > 0) {
        suppressClick = false;
        return;
      }
      openLightbox(gallery, event.currentTarget);
    });
    renderGallery(gallery, 0);
    const tabResizeObserver = new ResizeObserver(() => positionTabIndicator(gallery));
    tabResizeObserver.observe(tablist);
    tablist.querySelectorAll('[role="tab"]').forEach((tab) => tabResizeObserver.observe(tab));
    galleries.push(gallery);
    galleryObserver.observe(element);
  });

  document.querySelectorAll("[data-proof-image]").forEach((button) => {
    const product = productScreens[button.dataset.proofImage];
    if (!product?.slides.length) return;
    button.addEventListener("click", () => {
      openLightbox({ product, index: 0 }, button);
    });
  });

  dialog
    .querySelector(".lightbox-close")
    .addEventListener("click", () => dialog.close());
  zoomButton?.addEventListener("click", () => {
    setLightboxZoom(!dialog.classList.contains("is-zoomed"));
  });
  dialog
    .querySelector("[data-lightbox-prev]")
    .addEventListener("click", () => renderLightbox(modalIndex - 1));
  dialog
    .querySelector("[data-lightbox-next]")
    .addEventListener("click", () => renderLightbox(modalIndex + 1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      renderLightbox(modalIndex + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (activeGallery?.element) {
      cancelGalleryChange(activeGallery);
      renderGallery(activeGallery, modalIndex);
      activeGallery.requestedIndex = activeGallery.index;
    }
    modalOpener?.focus({ preventScroll: true });
    galleries.forEach(scheduleGallery);
  });

  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#mobile-menu");
  function setMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
  }
  menuButton.addEventListener("click", () => setMenu(menu.hidden));
  menu
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setMenu(false);
      menuButton.focus();
    }
  });
  const desktopQuery = window.matchMedia("(min-width: 761px)");
  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
  const navbar = document.querySelector("#mainNavbar");
  const updateNav = () =>
    navbar.classList.toggle("scrolled", window.scrollY > 15);
  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();
})();
