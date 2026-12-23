(() => {
  // Standalone restaurant previews use the same paths without the proxy prefix.
  const base = document.currentScript?.dataset.preview ?? "";
  const dialog = document.querySelector("#owner-preview");
  if (!(dialog instanceof HTMLDialogElement)) return;
  const video = dialog.querySelector("video");
  if (!video) return;
  const play = dialog.querySelector("[data-play]");
  const tour = document.querySelector("[data-tour]");
  const offer = document.querySelector("[data-offer]");
  if (!tour || !offer) return;
  const track = (event) => {
    if (!base && !location.hostname.endsWith(".vercel.app")) return;
    if (navigator.doNotTrack !== "1" && navigator.sendBeacon) {
      navigator.sendBeacon(base + "/api/preview-event?event=" + event);
    }
  };

  function showTour() {
    video.hidden = false;
    if (play) {
      const phone = video.querySelector("source[media]");
      const poster = phone && matchMedia(phone.media).matches
        ? "poster-phone.webp"
        : "poster.webp";
      video.poster = base + "/preview/" + poster;
      video.controls = false;
      video.preload = "metadata";
      play.hidden = false;
    }
    dialog.showModal();
    dialog.scrollTop = 0;
    play?.focus({ preventScroll: true });
  }

  play?.addEventListener("click", () => {
    play.hidden = true;
    video.controls = true;
    video.muted = false;
    video.play().catch(() => {
      // Native controls allow a retry if the browser blocks playback.
      if (dialog.open) video.focus({ preventScroll: true });
    });
  });
  for (const link of [tour, offer]) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      if (link === tour) return showTour();
      video.hidden = true;
      dialog.showModal();
      dialog.scrollTop = 0;
      track("offer");
    });
  }
  dialog.addEventListener("close", () => video.pause());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  for (const link of dialog.querySelectorAll("a[data-action], a[href^='mailto:']")) {
    link.addEventListener("click", () => track(link.dataset.action || "email"));
  }
  video.addEventListener("playing", () => track("play"), { once: true });
  video.addEventListener("ended", () => track("complete"), { once: true });
  track("view");

  // Each restaurant gets one introduction, even when they share a domain.
  const key = "whisp:tour:" + base;
  if (!play) return;
  for (const storage of ["localStorage", "sessionStorage"]) {
    try {
      if (window[storage].getItem(key)) return;
      window[storage].setItem(key, "seen");
      break;
    } catch {
      // In restricted browsers the tour still works without persistent storage.
    }
  }
  showTour();
})();
