(() => {
  "use strict";

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll(".partners").forEach((section) => {
    const viewport = section.querySelector(".partners-viewport");
    const track = section.querySelector(".partners-track");
    const group = section.querySelector(".partners-group");
    const toggle = section.querySelector(".partners-toggle");
    if (!viewport || !track || !group || !toggle) return;

    const duplicate = group.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    duplicate.setAttribute("inert", "");
    track.appendChild(duplicate);

    let userPaused = false;
    let pointerInside = false;
    let inView = true;

    viewport.tabIndex = 0;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", "Our partners");

    function updateState() {
      const focused = viewport.contains(document.activeElement);
      section.classList.toggle(
        "is-paused",
        userPaused || pointerInside || focused || !inView || document.hidden,
      );
      toggle.hidden = motionPreference.matches;
      toggle.setAttribute(
        "aria-label",
        `${userPaused ? "Play" : "Pause"} partner carousel`,
      );
      toggle.title = `${userPaused ? "Play" : "Pause"} partner carousel`;
      toggle
        .querySelector("use")
        .setAttribute("href", userPaused ? "#i-play" : "#i-pause");
    }

    function updateWidth() {
      section.style.setProperty("--partners-width", `${viewport.clientWidth}px`);
    }

    toggle.addEventListener("click", () => {
      userPaused = !userPaused;
      updateState();
    });

    viewport.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      pointerInside = true;
      updateState();
    });
    viewport.addEventListener("pointerleave", () => {
      pointerInside = false;
      updateState();
    });
    viewport.addEventListener("focusin", updateState);
    viewport.addEventListener("focusout", () => queueMicrotask(updateState));
    document.addEventListener("visibilitychange", updateState);
    motionPreference.addEventListener("change", updateState);

    if ("ResizeObserver" in window) {
      new ResizeObserver(updateWidth).observe(viewport);
    } else {
      window.addEventListener("resize", updateWidth);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          updateState();
        },
        { rootMargin: "40px" },
      ).observe(section);
    }

    updateWidth();
    updateState();
    section.classList.add("is-ready");
  });
})();
