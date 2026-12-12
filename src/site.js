(() => {
  const stories = Array.isArray(window.BH_STORIES) ? window.BH_STORIES : [];
  const currentSlug = window.BH_CURRENT_SLUG || "";

  function chooseAnother() {
    const options = stories.filter((story) => story.slug !== currentSlug);
    if (!options.length) return;
    let choice = options[Math.floor(Math.random() * options.length)];
    try {
      const previous = sessionStorage.getItem("bh_previous_slug");
      if (options.length > 1 && choice.slug === previous) {
        choice = options[(options.indexOf(choice) + 1) % options.length];
      }
      sessionStorage.setItem("bh_previous_slug", choice.slug);
    } catch (_) {
      // Random navigation still works when storage is unavailable.
    }
    window.location.assign(choice.url);
  }

  document.querySelectorAll("[data-generate]").forEach((button) => {
    button.addEventListener("click", chooseAnother);
  });

  if (!currentSlug && stories.length) {
    const target = stories[Math.floor(Math.random() * stories.length)];
    window.location.replace(target.url);
  }
})();
