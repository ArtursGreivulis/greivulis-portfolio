/*
 * Portfolio UI — plain JavaScript, no framework or build step.
 * Edit projects.js for content, styles.css for appearance, and ui below for labels.
 */
(() => {
  "use strict";

  const projects = window.PROJECTS;
  const ui = {
    lv: {
      work: "Darbu izlase", playVideo: "Atskaņot video",
      all: "Visi darbi", previous: "Iepriekšējais", next: "Nākamais",
      nextProject: "Nākamais projekts", previousProject: "Iepriekšējais projekts",
      contents: "Sadaļas", home: "Sākums",
      skip: "Uz saturu", openProject: "Skatīt projektu", video: "Video",
      image: "Attēls", time: "Rīgas vietējais laiks",
      projectNavigation: "Projektu navigācija", newTab: " (jaunā cilnē)"
    },
    en: {
      work: "Selected work", playVideo: "Play video",
      all: "All work", previous: "Previous", next: "Next",
      nextProject: "Next project", previousProject: "Previous project",
      contents: "Sections", home: "Home",
      skip: "Skip to content", openProject: "View project", video: "Video",
      image: "Image", time: "Riga local time",
      projectNavigation: "Project navigation", newTab: " (new tab)"
    }
  };

  const main = document.querySelector("#main");
  const projectNav = document.querySelector("#project-nav");
  const brand = document.querySelector(".brand");
  const clock = document.querySelector("#clock");
  const skipLink = document.querySelector("#skip-link");
  const languageButtons = [...document.querySelectorAll("[data-language]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const getPref = (key, fallback) => {
    try { return localStorage.getItem("greivulis-" + key) ?? fallback; }
    catch { return fallback; }
  };
  const setPref = (key, value) => {
    try { localStorage.setItem("greivulis-" + key, value); } catch { /* Optional preference. */ }
  };
  let lang = getPref("language", "lv") === "en" ? "en" : "lv";
  // No visible animation control: follow the visitor’s system motion preference.
  let animations = !reducedMotion.matches;
  let homeScroll = 0;
  let lastProject = null;
  let currentRoute = null;

  // Small DOM helpers keep project copy out of HTML strings.
  function el(tag, className = "", text = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function link(href, className, text) {
    const node = el("a", className, text);
    node.href = href;
    return node;
  }
  function button(className, label, onClick) {
    const node = el("button", className, label);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }
  function externalLink(href, caption) {
    const node = link(href, "", caption + " →");
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    node.setAttribute("aria-label", caption + ui[lang].newTab);
    return node;
  }
  const pad = number => String(number).padStart(2, "0");
  const routeFor = project => "#" + project.id;
  const adjacentProject = (index, offset) => projects[(index + offset + projects.length) % projects.length];

  function parseRoute() {
    let path;
    try { path = decodeURIComponent(location.hash.slice(1)); }
    catch { path = ""; }
    const [slug, section] = path.split("/");
    const index = projects.findIndex(project => project.id === slug || project.legacyId === slug);
    return { index, section: index === -1 ? null : section || null };
  }

  function updateHeader() {
    const t = ui[lang];
    document.documentElement.lang = lang;
    languageButtons.forEach(node => node.setAttribute("aria-pressed", String(node.dataset.language === lang)));
    brand.setAttribute("aria-label", "Artūrs Greivulis — " + t.home);
    clock.setAttribute("aria-label", t.time);
    skipLink.textContent = t.skip;
    document.body.classList.toggle("home", currentRoute.index === -1);
    document.body.classList.toggle("detail", currentRoute.index !== -1);
    projectNav.replaceChildren();
    if (currentRoute.index !== -1) renderProjectNav();
  }

  function updateClock() {
    clock.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Riga", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).format(new Date());
  }
  updateClock();
  setInterval(updateClock, 15_000);

  function image(src, alt = "", className = "") {
    const node = el("img", className);
    node.src = src;
    node.alt = alt;
    node.decoding = "async";
    return node;
  }

  function workItem(project, i) {
    const card = link(routeFor(project), "work-card");
    card.dataset.project = project.id;
    card.setAttribute("aria-label", project[lang].title + " — " + ui[lang].openProject);
    const frame = el("div", "work-image");
    const preview = image(animations ? project.preview : project.poster);
    frame.append(preview);

    const caption = el("div", "work-caption");
    // The compact title is visible at rest; the number, year and bigger
    // title are revealed when the card is hovered or keyboard-focused.
    const rest = el("div", "work-rest");
    const smallTitle = el("h2", "work-small-title", project[lang].title);
    const restArrow = el("span", "work-arrow", "→");
    restArrow.setAttribute("aria-hidden", "true");
    rest.append(smallTitle, restArrow);

    const details = el("div", "work-details");
    const meta = el("div", "work-meta");
    meta.append(el("span", "", pad(i + 1)), el("span", "", project[lang].year));
    const expanded = el("div", "work-expanded");
    const bigTitle = el("span", "work-title", project[lang].title);
    const arrow = el("span", "work-arrow", "→");
    arrow.setAttribute("aria-hidden", "true");
    expanded.append(bigTitle, arrow);
    details.append(meta, expanded);
    details.setAttribute("aria-hidden", "true"); // the link already has its full title.
    caption.append(rest, details);
    card.append(frame, caption);
    return card;
  }

  function renderHome() {
    const content = el("div", "home-content");
    // Keep an accessible heading without a visible control row.
    const heading = el("h1", "sr-only", ui[lang].work);
    const listing = el("div", "work-grid");
    projects.forEach((project, i) => listing.append(workItem(project, i)));
    content.append(heading, listing);
    main.replaceChildren(content);
    document.title = "Artūrs Greivulis — Portfolio";
  }

  function renderProjectNav() {
    const t = ui[lang];
    const index = currentRoute.index;
    const nav = el("nav", "shell project-nav");
    nav.setAttribute("aria-label", t.projectNavigation);
    nav.append(link("#", "back-link", "← " + t.all));
    const controls = el("div", "nav-controls");
    function direction(offset, text, glyph) {
      const project = adjacentProject(index, offset);
      const node = link(routeFor(project), "");
      node.setAttribute("aria-label", text + ": " + project[lang].title);
      const arrow = el("span", "", glyph);
      arrow.setAttribute("aria-hidden", "true");
      const word = el("span", "nav-word", text);
      if (offset < 0) node.append(arrow, word);
      else node.append(word, arrow);
      return node;
    }
    controls.append(
      direction(-1, t.previous, "←"),
      el("span", "project-count", pad(index + 1) + " / " + pad(projects.length)),
      direction(1, t.next, "→")
    );
    nav.append(controls);
    projectNav.append(nav);
  }

  // Group the original content blocks into named sections; build a jump index.
  function groupBlocks(blocks) {
    const groups = [{ id: null, title: null, blocks: [] }];
    for (const block of blocks) {
      if (block.type === "text") {
        groups.push({ id: "section-" + groups.length, title: block.content[lang], blocks: [] });
      } else {
        groups.at(-1).blocks.push(block);
      }
    }
    return groups.filter(group => group.blocks.length || group.title);
  }

  // Native video dimensions from the existing Vimeo oEmbed metadata.
  // New videos can also declare width and height in projects.js.
  const vimeoDimensions = {
    "1096160330": [960, 540],
    "1096160241": [960, 540],
    "1096160287": [960, 540],
    "1093503413": [1080, 1920],
    "1147361906": [1920, 1080],
    "1147362330": [1080, 1920],
    "1147369474": [1920, 1080],
    "1156766949": [1920, 1080],
    "1148272017": [1920, 1080],
    "1148260453": [1920, 900],
    "1148111362": [1920, 1080],
    "1147285713": [1920, 1080],
  };

  function renderVideo(block, project, section, i) {
    const title = [project[lang].title, section.title, ui[lang].video + " " + (i + 1)].filter(Boolean).join(" — ");
    const url = new URL(block.src);
    // Keep any Vimeo privacy/share tokens. Background mode hides Vimeo's UI
    // and requests muted, looping autoplay for modern browser policies.
    url.searchParams.set("background", "1");
    url.searchParams.set("autoplay", "1");
    url.searchParams.set("loop", "1");
    url.searchParams.set("muted", "1");
    url.searchParams.set("autopause", "0");
    url.searchParams.set("controls", "0");
    url.searchParams.set("title", "0");
    url.searchParams.set("byline", "0");
    url.searchParams.set("portrait", "0");
    const figure = el("figure", "video-figure");
    const videoID = url.pathname.match(/\/video\/(\d+)/)?.[1];
    const nativeSize = vimeoDimensions[videoID] || [16, 9];
    const dims = Number(block.width) > 0 && Number(block.height) > 0
      ? [Number(block.width), Number(block.height)]
      : nativeSize;
    const ratio = dims[0] / dims[1];
    figure.style.setProperty("--video-aspect", String(ratio));
    // Keep portrait videos at a comfortable height instead of stretching
    // them to the full landscape gallery width. The iframe fits the video.
    figure.style.setProperty("--video-width", String(Math.min(1, ratio / (16 / 9)) * 100) + "%");
    figure.classList.toggle("is-portrait", ratio < 1);

    function loadVideo() {
      const frame = el("iframe", "video-frame");
      frame.src = url.toString();
      frame.title = title;
      frame.loading = "lazy";
      frame.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
      frame.allowFullscreen = true;
      figure.replaceChildren(frame);
    }
    // Only users who explicitly prefer reduced motion see a local play button.
    // Once pressed, the same control-free player loads.
    if (reducedMotion.matches) {
      const play = button("video-motion-play", ui[lang].playVideo + " →", loadVideo);
      play.setAttribute("aria-label", ui[lang].playVideo + ": " + title);
      figure.append(play);
    } else loadVideo();
    return figure;
  }

  // A fixed desktop rail replaces the horizontal section index.
  // Labels remain in the artwork flow; the rail reflects the current section.
  function renderSectionRail(project, groups) {
    const rail = el("nav", "section-rail");
    rail.setAttribute("aria-label", ui[lang].contents);
    const status = el("span", "section-rail-label", groups[0].title);
    const links = el("div", "section-rail-links");
    groups.forEach((group, i) => {
      const node = link(routeFor(project) + "/" + group.id, "section-rail-link", pad(i + 1));
      node.dataset.section = group.id;
      node.dataset.title = group.title;
      node.title = group.title;
      node.setAttribute("aria-label", group.title);
      links.append(node);
    });
    rail.append(status, links);
    return rail;
  }

  let railUpdatePending = false;
  function updateSectionRail() {
    const rail = main.querySelector(".section-rail");
    if (!rail) return;
    const items = [...rail.querySelectorAll(".section-rail-link")];
    const cutoff = document.querySelector(".site-header").getBoundingClientRect().bottom + 28;
    let active = items[0];
    for (const item of items) {
      const section = document.getElementById(item.dataset.section);
      if (section && section.getBoundingClientRect().top <= cutoff) active = item;
    }
    if (!active) return;
    rail.querySelector(".section-rail-label").textContent = active.dataset.title;
    items.forEach(item => {
      if (item === active) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  }
  function scheduleRailUpdate() {
    if (railUpdatePending) return;
    railUpdatePending = true;
    requestAnimationFrame(() => { railUpdatePending = false; updateSectionRail(); });
  }
  window.addEventListener("scroll", scheduleRailUpdate, { passive: true });
  window.addEventListener("resize", scheduleRailUpdate);

  function renderBlock(block, project, section, i) {
    if (block.type === "image") {
      const alt = block.alt?.[lang] || [project[lang].title, section.title, ui[lang].image + " " + (i + 1)].filter(Boolean).join(" — ");
      const art = image(block.src, alt, "artwork");
      art.loading = "lazy";
      if (block.width) art.width = block.width;
      if (block.height) art.height = block.height;
      return art;
    }
    if (block.type === "video") return renderVideo(block, project, section, i);
    if (block.type === "link") {
      const links = el("div", "resource-links");
      block.links.forEach(item => links.append(externalLink(item.href, item.content[lang])));
      return links;
    }
    return null;
  }

  function renderDetail(index) {
    const project = projects[index];
    const t = ui[lang];
    const content = el("article", "detail-content");
    const intro = el("header", "project-intro");
    const title = el("div");
    const meta = el("div", "project-meta");
    meta.append(el("span", "", project[lang].year), el("span", "", project.category[lang]));
    title.append(meta, el("h1", "", project[lang].title));
    intro.append(title);
    if (project[lang].desc) {
      const description = el("p", "project-desc");
      const copy = project[lang].desc;
      const note = copy.match(/^\*([^*]+)\*\s*/);
      if (note) description.append(el("em", "concept-note", note[1]), document.createTextNode("\n" + copy.slice(note[0].length)));
      else description.textContent = copy;
      intro.append(description);
    }
    content.append(intro);

    const groups = groupBlocks(project.blocks);
    const named = groups.filter(group => group.id);
    if (named.length > 1) content.append(renderSectionRail(project, named));

    const media = el("div", "project-media");
    groups.forEach(group => {
      const section = el("section", "media-section");
      if (group.id) {
        section.id = group.id;
        const heading = el("h2", "media-heading", group.title);
        section.append(heading);
      }
      group.blocks.forEach((block, i) => {
        const node = renderBlock(block, project, group, i);
        if (node) section.append(node);
      });
      media.append(section);
    });
    content.append(media);

    const end = el("nav", "project-end");
    end.setAttribute("aria-label", t.projectNavigation);
    const prev = adjacentProject(index, -1);
    const next = adjacentProject(index, 1);
    function endLink(target, label, position) {
      const node = link(routeFor(target), "");
      node.append(el("span", "end-label", position < 0 ? "← " + label : label + " →"));
      node.append(el("span", "end-title", target[lang].title));
      return node;
    }
    end.append(endLink(prev, t.previousProject, -1), endLink(next, t.nextProject, 1));
    content.append(end);
    main.replaceChildren(content);
    document.title = project[lang].title + " — Artūrs Greivulis";
    scheduleRailUpdate();
  }

  function render() {
    updateHeader();
    if (currentRoute.index === -1) renderHome();
    else renderDetail(currentRoute.index);
  }

  function scrollToSection(section) {
    if (!section) return false;
    const target = document.getElementById(section);
    if (!target || !target.classList.contains("media-section")) return false;
    target.scrollIntoView({ block: "start" });
    return true;
  }

  function navigate(initial = false) {
    const old = currentRoute;
    currentRoute = parseRoute();
    if (old && old.index === -1 && currentRoute.index !== -1) {
      homeScroll = window.scrollY;
      lastProject = projects[currentRoute.index].id;
    }
    if (old && old.index === currentRoute.index && old.section !== currentRoute.section) {
      if (!scrollToSection(currentRoute.section)) window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    render();
    if (currentRoute.index === -1) {
      window.scrollTo({ top: homeScroll, behavior: "instant" });
      if (!initial && lastProject) main.querySelector('[data-project="' + lastProject + '"]')?.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (!initial) main.focus({ preventScroll: true });
      if (currentRoute.section) requestAnimationFrame(() => scrollToSection(currentRoute.section));
    }
  }

  languageButtons.forEach(node => node.addEventListener("click", () => {
    if (lang === node.dataset.language) return;
    lang = node.dataset.language;
    setPref("language", lang);
    const scroll = window.scrollY;
    render();
    window.scrollTo({ top: scroll, behavior: "instant" });
  }));
  skipLink.addEventListener("click", event => {
    event.preventDefault();
    main.focus();
    main.scrollIntoView({ block: "start" });
  });
  document.addEventListener("keydown", event => {
    const active = document.activeElement;
    if (event.key === "Escape" && currentRoute.index !== -1 &&
        !active?.matches("iframe, input, textarea, select") && !document.fullscreenElement) {
      location.hash = "";
    }
  });
  reducedMotion.addEventListener("change", event => {
    animations = !event.matches;
    if (currentRoute.index === -1) renderHome();
    else {
      const scroll = window.scrollY;
      renderDetail(currentRoute.index);
      window.scrollTo({ top: scroll, behavior: "instant" });
    }
  });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", () => navigate());
  navigate(true);
})();
