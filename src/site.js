(() => {
  const stories = Array.isArray(window.BH_STORIES) ? window.BH_STORIES : [];
  const currentSlug = window.BH_CURRENT_SLUG || "";
  const HISTORY_KEY = "bh_recent_stories";
  const MAX_RECENT = Math.min(4, Math.max(1, stories.length - 1));

  function readRecent() {
    try {
      const value = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(value) ? value.filter((slug) => typeof slug === "string") : [];
    } catch (_) {
      return [];
    }
  }

  function saveRecent(slugs) {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(slugs.slice(0, MAX_RECENT)));
    } catch (_) {
      // Navigation remains available when browser storage is disabled.
    }
  }

  function remember(slug) {
    if (!slug) return;
    const next = [slug, ...readRecent().filter((item) => item !== slug)];
    saveRecent(next);
  }

  function chooseAnother() {
    if (stories.length < 2) return;
    const recent = readRecent();
    let options = stories.filter((story) =>
      story.slug !== currentSlug && !recent.includes(story.slug)
    );
    if (!options.length) {
      options = stories.filter((story) => story.slug !== currentSlug);
    }
    if (!options.length) return;

    const choice = options[Math.floor(Math.random() * options.length)];
    remember(choice.slug);
    window.location.assign(choice.url);
  }

  if (currentSlug) remember(currentSlug);

  document.querySelectorAll("[data-generate]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      chooseAnother();
    });
  });

  if (!currentSlug && stories.length) {
    const recent = readRecent();
    let options = stories.filter((story) => !recent.includes(story.slug));
    if (!options.length) options = stories;
    const target = options[Math.floor(Math.random() * options.length)];
    remember(target.slug);
    window.location.replace(target.url);
  }
})();
