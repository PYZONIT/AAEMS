/*
 * AAEMS page editor (templates/admin/cms/page/editor.html, cms/page_admin.py).
 *
 * Builds the editor from the page's schema: one card per section, in the order the sections appear on the
 * website. Every change is saved as a draft a moment later; Publish puts the draft live. Visitors never see
 * a draft. Plain JavaScript, no build step, like the rest of the admin.
 */
(function () {
  "use strict";

  var DATA = JSON.parse(document.getElementById("pe-data").textContent);
  var CSRF = (document.querySelector("[name=csrfmiddlewaretoken]") || {}).value || "";
  var root = document.getElementById("pe-root");
  var PAGE = DATA.page;
  var canEdit = !!DATA.perms.change;
  var canPublish = !!DATA.perms.publish;

  /* ------------------------------------------------------------------ helpers */
  function h(tag, props) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (key) {
        var value = props[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "html") node.innerHTML = value;
        else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2).toLowerCase(), value);
        else if (key === "dataset") Object.keys(value).forEach(function (d) { node.dataset[d] = value[d]; });
        else if (value === true) node.setAttribute(key, "");
        else node.setAttribute(key, value);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }
  function append(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(node, c); });
    else node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function getIn(obj, path) {
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function setIn(obj, path, value) {
    var parts = path.split(".");
    var last = parts.pop();
    var target = parts.reduce(function (o, k) { return o[k]; }, obj);
    target[last] = value;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  /* The website's markup, drawn the way the website draws it (frontend/src/components/Text.tsx) */
  function markup(text) {
    var out = esc(text).replace(/\[\*\]/g, "\u0001");
    out = out.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '<span class="pe-md-link">$1</span>');
    out = out.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*(?!\s)([^*\n]+?)\*/g, "<em>$1</em>");
    return out.replace(/\u0001/g, '<sup class="pe-ast">*</sup>').replace(/\n\n+/g, "</p><p>").replace(/\n/g, "<br>");
  }
  function hasMarkup(text) { return /\*|\[\*\]|\]\(/.test(text || ""); }
  function plain(text) {
    return String(text || "").replace(/\[\*\]/g, "*").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*?/g, "");
  }
  function when(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    var secs = Math.round((Date.now() - d.getTime()) / 1000);
    if (secs < 45) return "just now";
    if (secs < 3600) return Math.round(secs / 60) + " min ago";
    if (secs < 86400 && d.getDate() === new Date().getDate()) return "today at " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return d.toLocaleDateString([], { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }) +
      " at " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  function api(url, options) {
    options = options || {};
    var init = { method: options.method || "GET", credentials: "same-origin", headers: { "X-CSRFToken": CSRF, Accept: "application/json" } };
    if (options.form) init.body = options.form;
    else if (options.body !== undefined) {
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(options.body);
    }
    return fetch(url, init).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
    }, function () { return { ok: false, status: 0, data: {} }; });
  }

  var ICON = {
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    rocket: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  };
  function icon(name) {
    var span = document.createElement("span");
    span.className = "pe-i";
    span.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>";
    return span;
  }
  function button(label, opts) {
    opts = opts || {};
    var b = h("button", { type: "button", class: "pe-btn " + (opts.cls || ""), title: opts.title, "aria-label": opts.aria, disabled: opts.disabled, onclick: opts.onclick });
    if (opts.icon) b.appendChild(icon(opts.icon));
    if (label) b.appendChild(h("span", { text: label }));
    return b;
  }

  /* ------------------------------------------------------------------ state */
  var S = {
    doc: clone(DATA.doc),
    published: DATA.published,
    defaults: DATA.defaults,
    state: DATA.state,
    uploads: DATA.uploads || {},
    serverErrors: {},
    clientErrors: {},
    dirty: false,
    saving: null,
    saveTimer: null,
    retryTimer: null,
    conflict: null,
    lastSaveFailed: false,
  };
  var controllers = {}; // top-level "section.field" → { rerender, refresh }
  var errorSlots = []; // { path, node, wrapper }
  var sectionNodes = {}; // section key → { card, railItem }

  /* ------------------------------------------------------------------ the shell */
  var els = {};
  function buildShell() {
    root.removeAttribute("data-loading");
    root.innerHTML = "";

    els.status = h("span", { class: "pe-status-chip" });
    els.saved = h("span", { class: "pe-saved", "aria-live": "polite" });
    els.publish = button(canPublish ? "Publish" : "Publishing needs permission", {
      cls: "pe-btn--publish", icon: "rocket", disabled: !canPublish || !canEdit,
      title: canPublish ? "Put your changes live on the website" : "You can save drafts. Ask an administrator to publish them.",
      onclick: openPublish,
    });
    els.discard = button("Discard changes", { cls: "pe-btn--quiet", icon: "undo", onclick: confirmDiscard, disabled: !canEdit });
    els.preview = button("Preview", {
      cls: "pe-btn--ghost", icon: "eye", onclick: preview,
      disabled: !DATA.previewEnabled,
      title: DATA.previewEnabled ? "See your unpublished changes on the real page, in a new tab" : "Previews are not switched on for this server yet.",
    });
    var bar = h("div", { class: "pe-bar" },
      h("div", { class: "pe-bar__left" },
        h("a", { class: "pe-bar__back", href: DATA.urls.index, title: "All website pages" }, icon("back"), h("span", { class: "visually-hidden", text: "All website pages" })),
        h("div", { class: "pe-bar__title" },
          h("h1", { text: PAGE.title }),
          h("p", {}, h("a", { href: DATA.urls.site, target: "_blank", rel: "noopener", class: "pe-bar__path" }, PAGE.slug === "site" ? "Appears on every page" : PAGE.path, icon("external")))
        ),
        els.status,
        els.saved
      ),
      h("div", { class: "pe-bar__right" },
        button("History", { cls: "pe-btn--ghost", icon: "history", onclick: openHistory }),
        els.discard,
        els.preview,
        els.publish
      )
    );
    els.banner = h("div", { class: "pe-banner", hidden: true, role: "alert" });
    els.rail = h("nav", { class: "pe-rail", "aria-label": "Sections of this page" });
    els.sections = h("div", { class: "pe-sections" });
    var intro = h("div", { class: "pe-introbar" },
      PAGE.help ? h("p", { class: "pe-intro" }, PAGE.help) : h("span"),
      PAGE.sections.length > 2 ? h("span", { class: "pe-introbar__tools" },
        h("button", { type: "button", class: "pe-textbtn", text: "Open all", onclick: function () { Object.keys(sectionNodes).forEach(function (k) { setOpen(k, true); }); } }),
        h("button", { type: "button", class: "pe-textbtn", text: "Close all", onclick: function () { Object.keys(sectionNodes).forEach(function (k) { setOpen(k, false); }); } })
      ) : null
    );
    var guide = null;
    try { if (canEdit && !localStorage.getItem("pe-guide-seen")) guide = true; } catch (e) { guide = null; }
    if (guide) {
      guide = h("div", { class: "pe-guide", role: "note" },
        h("p", { class: "pe-guide__title", text: "How editing works" }),
        h("ol", { class: "pe-guide__steps" },
          h("li", {}, h("strong", { text: "Change" }), " the words or photographs. Your changes are kept as a draft by themselves."),
          h("li", {}, h("strong", { text: "Preview" }), " to see the draft on the real page. Visitors cannot see it."),
          h("li", {}, h("strong", { text: "Publish" }), " when it looks right. You can always go back in History.")
        ),
        h("button", { type: "button", class: "pe-btn pe-btn--ghost pe-btn--sm", text: "Got it", onclick: function () {
          try { localStorage.setItem("pe-guide-seen", "1"); } catch (e) { /* private browsing */ }
          guide.remove();
        } })
      );
    }
    root.appendChild(bar);
    // The section list sits just under the bar: follow its real height (it grows when it wraps on small screens)
    if (window.ResizeObserver) {
      new ResizeObserver(function () { root.style.setProperty("--pe-bar-h", bar.offsetHeight + "px"); }).observe(bar);
    }
    root.appendChild(els.banner);
    if (!canEdit) showBanner("info", "You can look at this page but not change it. Ask an administrator for editing access.");
    root.appendChild(h("div", { class: "pe-layout" }, h("aside", { class: "pe-railwrap" }, els.rail), h("div", { class: "pe-main" }, guide, intro, els.sections)));
    els.toasts = h("div", { class: "pe-toasts", "aria-live": "polite" });
    document.body.appendChild(els.toasts);
  }

  function showBanner(kind, message, action) {
    els.banner.hidden = false;
    els.banner.className = "pe-banner pe-banner--" + kind;
    els.banner.innerHTML = "";
    append(els.banner, [icon("alert"), h("p", { text: message }), action || null]);
  }

  /* ------------------------------------------------------------------ sections */
  function renderAll() {
    controllers = {};
    errorSlots = [];
    sectionNodes = {};
    els.sections.innerHTML = "";
    els.rail.innerHTML = "";
    var railList = h("ol", { class: "pe-rail__list" });
    PAGE.sections.forEach(function (section, index) {
      var number = section.key === "seo" ? "" : String(index + 1).padStart(2, "0");
      var visibleField = section.optional ? section.fields[0] : null;
      var head = h("header", { class: "pe-section__head" },
        h("div", {},
          h("h2", { class: "pe-section__title" }, number ? h("span", { class: "pe-section__num", text: number }) : null, section.label),
          section.help ? h("p", { class: "pe-section__help", text: section.help }) : null
        ),
        h("div", { class: "pe-section__tools" },
          h("span", { class: "pe-section__state" }),
          section.anchor || index === 0 ? h("a", { class: "pe-link", href: DATA.urls.site + (section.anchor ? "#" + section.anchor : ""), target: "_blank", rel: "noopener" }, "See it on the website", icon("external")) : null,
          h("button", { type: "button", class: "pe-section__toggle", "aria-expanded": "false", "aria-controls": "pe-b-" + section.key },
            h("span", { class: "pe-section__toggle-text", text: "Open" }), icon("down"))
        )
      );
      var body = h("div", { class: "pe-section__body", id: "pe-b-" + section.key });
      // Things visitors see in this section that are edited in one place for every page that shows them
      if (section.elsewhere && section.elsewhere.length) {
        body.appendChild(h("div", { class: "pe-elsewhere" },
          h("p", { class: "pe-elsewhere__title", text: "Also in this section, edited in another place" }),
          h("ul", { class: "pe-elsewhere__list" }, section.elsewhere.map(function (item) {
            return h("li", {},
              h("span", { class: "pe-elsewhere__text", text: item.text }),
              h("a", { class: "pe-elsewhere__go", href: item.href, target: "_blank", rel: "noopener" },
                "Edit in " + item.where, h("span", { class: "visually-hidden", text: " (opens in a new tab)" }), icon("external")));
          }))
        ));
      }
      // Every section starts open, so nothing on the page is out of sight; the editor can close any of them
      // (or all, from the bar above), and a re-render keeps what they closed
      var startOpen = openKeys[section.key] !== false;
      var card = h("section", { class: "pe-section" + (startOpen ? "" : " is-collapsed"), id: "pe-s-" + section.key, "aria-labelledby": "pe-h-" + section.key }, head, body);
      head.addEventListener("click", function (e) {
        if (e.target.closest("a, label, input") ) return;
        setOpen(section.key, card.classList.contains("is-collapsed"));
      });
      head.querySelector("h2").id = "pe-h-" + section.key;
      section.fields.forEach(function (field) {
        var path = section.key + "." + field.key;
        if (field === visibleField) {
          head.querySelector(".pe-section__tools").prepend(visibilitySwitch(section, path));
          return;
        }
        body.appendChild(topField(field, path));
      });
      els.sections.appendChild(card);

      var railItem = h("li", {},
        h("a", { href: "#pe-s-" + section.key, onclick: function (e) { e.preventDefault(); setOpen(section.key, true); card.scrollIntoView({ behavior: "smooth", block: "start" }); } },
          number ? h("span", { class: "pe-rail__num", text: number }) : h("span", { class: "pe-rail__num", html: "&#9679;" }),
          h("span", { class: "pe-rail__label", text: section.label }),
          h("span", { class: "pe-rail__dot", "aria-hidden": "true" })
        )
      );
      railList.appendChild(railItem);
      sectionNodes[section.key] = { card: card, rail: railItem, section: section };
    });
    els.rail.appendChild(h("p", { class: "pe-rail__title", text: "On this page" }));
    els.rail.appendChild(railList);
    els.rail.appendChild(h("div", { class: "pe-rail__legend" },
      h("span", {}, h("i", { class: "pe-dot pe-dot--changed" }), "Not yet published"),
      h("span", {}, h("i", { class: "pe-dot pe-dot--error" }), "Needs attention")
    ));
    Object.keys(sectionNodes).forEach(function (k) { paintOpen(k); });
    observeSections();
    if (!canEdit) els.sections.querySelectorAll("input, textarea, select, button.pe-btn").forEach(function (n) { n.disabled = true; });
    validateAll();
    refreshAll();
  }

  /* Folding sections: remembered while the editor is open, so a re-render keeps what the editor had open */
  var openKeys = {};
  function paintOpen(key) {
    var node = sectionNodes[key];
    if (!node) return;
    var open = !node.card.classList.contains("is-collapsed");
    openKeys[key] = open;
    var t = node.card.querySelector(".pe-section__toggle");
    t.setAttribute("aria-expanded", open ? "true" : "false");
    t.querySelector(".pe-section__toggle-text").textContent = open ? "Close" : "Open";
  }
  function setOpen(key, open) {
    var node = sectionNodes[key];
    if (!node) return;
    node.card.classList.toggle("is-collapsed", !open);
    paintOpen(key);
  }
  /* Opens whatever holds a field (its section) before scrolling to it */
  function reveal(node) {
    var card = node && node.closest(".pe-section");
    if (card) setOpen(card.id.replace("pe-s-", ""), true);
  }

  function visibilitySwitch(section, path) {
    var input = h("input", { type: "checkbox", role: "switch", class: "pe-switch__input" });
    input.checked = !!getIn(S.doc, path);
    var label = h("label", { class: "pe-switch" }, input, h("span", { class: "pe-switch__track", "aria-hidden": "true" }), h("span", { class: "pe-switch__text" }));
    function paint() {
      var on = !!getIn(S.doc, path);
      label.querySelector(".pe-switch__text").textContent = on ? "Shown on the website" : "Hidden from the website";
      var node = sectionNodes[section.key];
      if (node) node.card.classList.toggle("is-hidden", !on);
    }
    input.addEventListener("change", function () {
      setIn(S.doc, path, input.checked);
      paint();
      changed(path);
      toast(input.checked ? "“" + section.label + "” will show on the website." : "“" + section.label + "” will be hidden from the website.");
    });
    controllers[path] = { refresh: paint, rerender: function () { input.checked = !!getIn(S.doc, path); paint(); } };
    setTimeout(paint);
    return label;
  }

  /* Highlights the section being read in the rail */
  var observer;
  function observeSections() {
    if (observer) observer.disconnect();
    if (!("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(sectionNodes).forEach(function (k) { sectionNodes[k].rail.classList.toggle("is-current", sectionNodes[k].card === entry.target); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(sectionNodes).forEach(function (k) { observer.observe(sectionNodes[k].card); });
  }

  /* ------------------------------------------------------------------ a top-level field with its markers */
  function topField(field, path) {
    var holder = h("div", { class: "pe-fieldholder" });
    function render() {
      holder.innerHTML = "";
      holder.appendChild(fieldNode(field, path, true));
      if (!canEdit) holder.querySelectorAll("input, textarea, select, button").forEach(function (n) { if (!n.closest(".pe-field__tools")) n.disabled = true; });
    }
    controllers[path] = { rerender: function () { errorSlots = errorSlots.filter(function (s) { return !(s.path === path || s.path.indexOf(path + ".") === 0); }); render(); paintErrors(); refresh(path); }, refresh: function () { refresh(path); } };
    render();
    return holder;
  }

  function refresh(path) {
    var ctrl = controllers[path];
    var wrapper = document.querySelector('[data-path="' + path + '"]');
    if (!wrapper) return;
    var value = getIn(S.doc, path);
    var isChanged = !same(value, getIn(S.published, path));
    var isOriginal = same(value, getIn(S.defaults, path));
    wrapper.classList.toggle("is-changed", isChanged);
    var tools = wrapper.querySelector(":scope > .pe-field__head .pe-field__tools");
    if (!tools || !canEdit) return;
    tools.innerHTML = "";
    if (isChanged) {
      tools.appendChild(h("span", { class: "pe-tag pe-tag--changed", text: "Changed", title: "Different from what visitors see now" }));
      tools.appendChild(h("button", { type: "button", class: "pe-textbtn", text: "Undo", title: "Go back to what visitors see now", onclick: function () {
        setIn(S.doc, path, clone(getIn(S.published, path)));
        ctrl.rerender();
        changed(path);
      } }));
    }
    if (!isOriginal) {
      tools.appendChild(h("button", { type: "button", class: "pe-textbtn", text: "Original", title: "Go back to the wording the website launched with", onclick: function () {
        var before = clone(getIn(S.doc, path));
        setIn(S.doc, path, clone(getIn(S.defaults, path)));
        ctrl.rerender();
        changed(path);
        toast("Back to the original.", "Undo", function () { setIn(S.doc, path, before); ctrl.rerender(); changed(path); });
      } }));
    }
  }

  function refreshAll() {
    Object.keys(controllers).forEach(function (p) { controllers[p].refresh(); });
    refreshRail();
    refreshBar();
  }

  /* ------------------------------------------------------------------ field nodes */
  function fieldNode(field, path, top) {
    var wrapper = h("div", { class: "pe-field pe-field--" + field.type + (top ? " pe-field--top" : ""), dataset: { path: path } });
    var labelId = "pe-l-" + path.replace(/\./g, "-");
    var head = h("div", { class: "pe-field__head" },
      h("label", { class: "pe-field__label", id: labelId, for: "pe-in-" + path.replace(/\./g, "-") }, field.label, field.required ? h("span", { class: "pe-req", title: "Required", text: " *" }) : null),
      top ? h("span", { class: "pe-field__tools" }) : null
    );
    wrapper.appendChild(head);
    var control = (RENDER[field.type] || RENDER.text)(field, path, labelId);
    wrapper.appendChild(control);
    // The style buttons sit on the label's row and show only while this box is being edited
    var bar = control.querySelector(":scope > .pe-toolwrap > .pe-tools");
    if (bar) head.insertBefore(bar, head.children[1] || null);
    if (field.type === "text" || field.type === "paragraphs") {
      wrapper.addEventListener("focusin", function () { wrapper.classList.add("is-focused"); });
      wrapper.addEventListener("focusout", function () {
        setTimeout(function () { if (!wrapper.contains(document.activeElement)) wrapper.classList.remove("is-focused"); });
      });
    }
    if (field.help) wrapper.appendChild(h("p", { class: "pe-field__help", html: helpText(field.help) }));
    var slot = h("p", { class: "pe-field__error", hidden: true, role: "alert" });
    wrapper.appendChild(slot);
    errorSlots.push({ path: path, node: slot, wrapper: wrapper });
    return wrapper;
  }
  function helpText(text) { return esc(text).replace(/\*([^*\s][^*]*)\*/g, "<em>*$1*</em>").replace(/\[\*\]/g, "<code>[*]</code>"); }

  function inputId(path) { return "pe-in-" + path.replace(/\./g, "-"); }

  var RENDER = {
    text: function (field, path) {
      var value = getIn(S.doc, path) || "";
      var input = field.multiline
        ? h("textarea", { id: inputId(path), class: "pe-input pe-input--area", rows: 2, maxlength: field.maxLength + 200, placeholder: field.placeholder || "" })
        : h("input", { id: inputId(path), class: "pe-input", type: "text", maxlength: field.maxLength + 200, placeholder: field.placeholder || "" });
      input.value = value;
      var counter = h("span", { class: "pe-count", "aria-live": "off" });
      var previewNode = field.markup ? h("div", { class: "pe-reads", "aria-hidden": "true" }) : null;
      function update() {
        var v = input.value;
        var len = field.multiline ? v.trim().length : v.replace(/\s+/g, " ").trim().length;
        counter.textContent = len + " / " + field.maxLength;
        counter.className = "pe-count" + (len > field.maxLength ? " is-over" : len > field.maxLength * 0.85 ? " is-near" : "");
        if (previewNode) {
          var show = hasMarkup(v);
          previewNode.hidden = !show;
          if (show) previewNode.innerHTML = '<span class="pe-reads__label">Reads as</span><div class="pe-reads__text"><p>' + markup(v.trim()) + "</p></div>";
        }
        if (field.multiline) autosize(input);
      }
      input.addEventListener("input", function () {
        setIn(S.doc, path, input.value);
        update();
        changed(path);
      });
      update();
      setTimeout(function () { if (field.multiline) autosize(input); });
      var usesAst = /\[\*\]/.test(value) || /\[\*\]/.test(String(getIn(S.defaults, path) || ""));
      var tools = field.markup ? markupTools(input, field.type === "paragraphs", usesAst) : null;
      return h("div", { class: "pe-control" }, tools, h("div", { class: "pe-inputwrap" }, input, counter), previewNode);
    },
    paragraphs: function (field, path) {
      var node = RENDER.text(Object.assign({}, field, { multiline: true }), path);
      var area = node.querySelector("textarea");
      area.rows = 6;
      area.classList.add("pe-input--long");
      return node;
    },
    url: function (field, path) {
      var input = h("input", { id: inputId(path), class: "pe-input", type: "text", list: "pe-paths", spellcheck: "false", placeholder: "/admissions or https://…" });
      input.value = getIn(S.doc, path) || "";
      input.addEventListener("input", function () { setIn(S.doc, path, input.value.trim()); changed(path); });
      ensurePaths();
      return h("div", { class: "pe-control" }, input);
    },
    link: function (field, path) {
      var value = getIn(S.doc, path) || { label: "", href: "" };
      var words = h("input", { id: inputId(path), class: "pe-input", type: "text", placeholder: "Words on the button", "aria-label": field.label + ": words" });
      var href = h("input", { class: "pe-input", type: "text", list: "pe-paths", spellcheck: "false", placeholder: "/page or https://…", "aria-label": field.label + ": goes to" });
      words.value = value.label || "";
      href.value = value.href || "";
      function sync() { setIn(S.doc, path, { label: words.value, href: href.value.trim() }); changed(path); }
      words.addEventListener("input", sync);
      href.addEventListener("input", sync);
      ensurePaths();
      return h("div", { class: "pe-control pe-linkpair" },
        h("label", { class: "pe-mini" }, h("span", { text: "Words" }), words),
        h("label", { class: "pe-mini" }, h("span", { text: "Goes to" }), href)
      );
    },
    toggle: function (field, path) {
      var input = h("input", { id: inputId(path), type: "checkbox", role: "switch", class: "pe-switch__input" });
      input.checked = !!getIn(S.doc, path);
      input.addEventListener("change", function () { setIn(S.doc, path, input.checked); changed(path); });
      return h("label", { class: "pe-switch" }, input, h("span", { class: "pe-switch__track", "aria-hidden": "true" }), h("span", { class: "pe-switch__text", text: "On" }));
    },
    choice: function (field, path, labelId) {
      var group = h("div", { class: "pe-choices", role: "radiogroup", "aria-labelledby": labelId });
      var name = "pe-c-" + path.replace(/\./g, "-");
      field.choices.forEach(function (choice) {
        var input = h("input", { type: "radio", name: name, value: choice.value });
        input.checked = getIn(S.doc, path) === choice.value;
        input.addEventListener("change", function () { setIn(S.doc, path, choice.value); changed(path); });
        group.appendChild(h("label", { class: "pe-choice" }, input, h("span", { text: choice.label })));
      });
      return group;
    },
    lines: function (field, path) {
      var box = h("div", { class: "pe-lines" });
      function draw(focusIndex) {
        box.innerHTML = "";
        var lines = getIn(S.doc, path) || [];
        var list = h("ul", { class: "pe-lines__list" });
        lines.forEach(function (line, i) {
          var input = h("input", { class: "pe-input", type: "text", "aria-label": field.label + ", line " + (i + 1) });
          input.value = line;
          input.addEventListener("input", function () { lines[i] = input.value; changed(path); });
          input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              if (lines.length >= field.maxItems) return toast("This list holds at most " + field.maxItems + " lines.");
              lines.splice(i + 1, 0, "");
              changed(path);
              draw(i + 1);
            } else if (e.key === "Backspace" && input.value === "" && lines.length > 1) {
              e.preventDefault();
              lines.splice(i, 1);
              changed(path);
              draw(Math.max(0, i - 1));
            }
          });
          list.appendChild(h("li", { class: "pe-lines__row" },
            h("span", { class: "pe-lines__bullet", "aria-hidden": "true" }),
            input,
            h("span", { class: "pe-lines__tools" },
              button("", { cls: "pe-icon-btn", icon: "up", aria: "Move up", disabled: i === 0, onclick: function () { move(lines, i, -1); changed(path); draw(i - 1); } }),
              button("", { cls: "pe-icon-btn", icon: "down", aria: "Move down", disabled: i === lines.length - 1, onclick: function () { move(lines, i, 1); changed(path); draw(i + 1); } }),
              button("", { cls: "pe-icon-btn pe-icon-btn--danger", icon: "close", aria: "Remove this line", onclick: function () { lines.splice(i, 1); changed(path); draw(); } })
            )
          ));
        });
        box.appendChild(list);
        if (lines.length < field.maxItems) {
          box.appendChild(button("Add a line", { cls: "pe-btn--add", icon: "plus", onclick: function () { lines.push(""); changed(path); draw(lines.length - 1); } }));
        }
        if (focusIndex !== undefined) {
          var target = box.querySelectorAll("input")[focusIndex];
          if (target) target.focus();
        }
      }
      draw();
      return box;
    },
    image: function (field, path) { return imageControl(field, path); },
    list: function (field, path) { return listControl(field, path); },
  };

  function move(arr, i, by) {
    var item = arr.splice(i, 1)[0];
    arr.splice(i + by, 0, item);
  }
  function autosize(area) {
    area.style.height = "auto";
    area.style.height = Math.min(area.scrollHeight + 2, 640) + "px";
  }

  /* Accent / Bold / Link / IB asterisk buttons above a text box */
  function markupTools(input, long, withAst) {
    function wrap(mark) {
      var start = input.selectionStart, end = input.selectionEnd, v = input.value;
      if (start === end) {
        // Nothing selected: wrap the word at the cursor
        var left = v.slice(0, start).search(/\S+$/);
        var right = v.slice(start).search(/\s|$/);
        start = left === -1 ? start : left;
        end = end + (right === -1 ? 0 : right);
      }
      // Spaces at either edge of the selection stay outside the style
      while (start < end && /\s/.test(v[start])) start++;
      while (end > start && /\s/.test(v[end - 1])) end--;
      // Inside a phrase that already has this style: take the style off the whole phrase
      var re = mark === "**" ? /\*\*([^*]+?)\*\*/g : /(^|[^*])\*([^*]+?)\*(?!\*)/g, m;
      while ((m = re.exec(v))) {
        var from = m.index + (mark === "*" ? m[1].length : 0), to = m.index + m[0].length;
        if (from <= start && end <= to) {
          input.setRangeText(v.slice(from + mark.length, to - mark.length), from, to, "select");
          input.dispatchEvent(new Event("input"));
          input.focus();
          return;
        }
      }
      // Take in stars just outside the selection, so a word that is already styled is recognised
      while (start > 0 && v[start - 1] === "*") start--;
      while (end < v.length && v[end] === "*") end++;
      var selected = v.slice(start, end);
      var core = selected.replace(/^\*+|\*+$/g, "");
      if (!core.trim()) return toast("Select the words first, then press the button.");
      var lead = selected.length - selected.replace(/^\*+/, "").length;
      var trail = selected.length - selected.replace(/\*+$/, "").length;
      // Same style again: remove it. Other style (or none): this style.
      var replaced = lead === mark.length && trail === mark.length ? core : mark + core + mark;
      input.setRangeText(replaced, start, end, "select");
      input.dispatchEvent(new Event("input"));
      input.focus();
    }
    var linkBox = h("div", { class: "pe-linkbox", hidden: true });
    var linkInput = h("input", { class: "pe-input", type: "text", list: "pe-paths", placeholder: "Where it goes: /admissions or https://…" });
    linkBox.appendChild(h("label", { class: "pe-mini" }, h("span", { text: "Link to" }), linkInput));
    linkBox.appendChild(button("Add link", { cls: "pe-btn--primary pe-btn--sm", onclick: function () {
      var href = linkInput.value.trim();
      if (!/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(href)) return toast("Start the address with / for a page on this site, or https://.");
      var start = Number(linkBox.dataset.start), end = Number(linkBox.dataset.end);
      var words = input.value.slice(start, end) || "link";
      input.setRangeText("[" + words + "](" + href + ")", start, end, "end");
      input.dispatchEvent(new Event("input"));
      linkBox.hidden = true;
      input.focus();
    } }));
    linkBox.appendChild(button("Cancel", { cls: "pe-btn--quiet pe-btn--sm", onclick: function () { linkBox.hidden = true; input.focus(); } }));
    linkInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); linkBox.querySelector(".pe-btn--primary").click(); } });
    ensurePaths();
    var bar = h("div", { class: "pe-tools", role: "toolbar", "aria-label": "Text style" },
      button("Accent", { cls: "pe-tool pe-tool--accent", title: "Gold italics: select words, then press (puts *stars* around them)", onclick: function () { wrap("*"); } }),
      button("Bold", { cls: "pe-tool pe-tool--bold", title: "Bold (puts **two stars** around the words)", onclick: function () { wrap("**"); } }),
      button("Link", { cls: "pe-tool", icon: "link", title: "Turn the selected words into a link", onclick: function () {
        if (input.selectionStart === input.selectionEnd) return toast("Select the words to link first.");
        linkBox.dataset.start = input.selectionStart;
        linkBox.dataset.end = input.selectionEnd;
        linkBox.hidden = false;
        linkInput.value = "";
        linkInput.focus();
      } }),
      withAst ? button("IB *", { cls: "pe-tool", title: "Insert the asterisk that links to the IB candidacy statement (written [*])", onclick: function () {
        input.setRangeText("[*]", input.selectionEnd, input.selectionEnd, "end");
        input.dispatchEvent(new Event("input"));
        input.focus();
      } }) : null,
      long ? h("span", { class: "pe-tools__hint", text: "Leave an empty line between paragraphs." }) : null
    );
    // Pressing a style button must not take the cursor (and the selection) out of the text box
    bar.addEventListener("mousedown", function (e) { if (e.target.closest("button")) e.preventDefault(); });
    return h("div", { class: "pe-toolwrap" }, bar, linkBox);
  }

  /* A list of site addresses for link boxes */
  function ensurePaths() {
    if (document.getElementById("pe-paths")) return;
    var list = h("datalist", { id: "pe-paths" });
    (DATA.sitePaths || []).forEach(function (p) { list.appendChild(h("option", { value: p.path, label: p.title })); });
    document.body.appendChild(list);
  }

  /* ------------------------------------------------------------------ photographs */
  function photoInfo(value) {
    if (!value) return null;
    if (value.upload !== undefined && value.upload !== null) {
      var up = S.uploads[String(value.upload)];
      return up ? { src: up.preview, alt: up.alt, w: up.w, h: up.h, kind: "Uploaded photograph" } : { src: "", alt: "", missing: true };
    }
    var lib = (DATA.library || []).filter(function (p) { return p.asset === value.asset; })[0];
    return lib ? { src: lib.preview, alt: lib.alt, w: lib.w, h: lib.h, kind: "School photograph" } : null;
  }

  function imageControl(field, path) {
    var box = h("div", { class: "pe-photo" });
    function draw() {
      box.innerHTML = "";
      var value = getIn(S.doc, path) || {};
      var info = photoInfo(value);
      if (!info || !info.src) {
        box.appendChild(h("button", { type: "button", class: "pe-photo__none", onclick: function () { openPicker(field, path, draw); } },
          icon("image"), h("span", { text: info && info.missing ? "This photograph was deleted. Choose another." : "Choose a photograph" })));
        // An optional photograph says what the website does while it is empty
        if (field.optional && field.emptyText && !(info && info.missing)) box.appendChild(h("p", { class: "pe-photo__hint", text: field.emptyText }));
        return;
      }
      var position = value.position || "50% 50%";
      var pos = position.split(" ");
      // The whole photograph, so a click lands exactly on the point meant
      var img = h("img", { src: info.src, alt: "", draggable: "false" });
      var dot = h("span", { class: "pe-photo__focus", "aria-hidden": "true" });
      dot.style.left = pos[0];
      dot.style.top = pos[1];
      var whole = h("div", { class: "pe-photo__whole", title: canEdit ? "Click the part of the photograph that must always stay in view" : "" }, img, dot);
      // How the website crops it: a wide frame and a tall frame
      var crops = ["wide", "tall"].map(function (shape) {
        var c = h("img", { src: info.src, alt: "", loading: "lazy" });
        c.style.objectPosition = position;
        return h("figure", { class: "pe-crop pe-crop--" + shape }, c, h("figcaption", { text: shape === "wide" ? "Wide screens" : "Phones" }));
      });
      whole.addEventListener("click", function (e) {
        if (!canEdit) return;
        var r = img.getBoundingClientRect();
        var x = Math.round(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
        var y = Math.round(Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)));
        value.position = x + "% " + y + "%";
        setIn(S.doc, path, value);
        dot.style.left = x + "%";
        dot.style.top = y + "%";
        crops.forEach(function (f) { f.querySelector("img").style.objectPosition = value.position; });
        changed(path);
      });
      var side = h("div", { class: "pe-photo__side" },
        h("p", { class: "pe-photo__kind" }, info.kind || "", info.w ? h("span", { text: " · " + info.w + " × " + info.h + " px" }) : null),
        h("div", { class: "pe-photo__actions" },
          button("Replace", { cls: "pe-btn--ghost pe-btn--sm", icon: "image", onclick: function () { openPicker(field, path, draw); } }),
          field.optional && canEdit ? button("Remove", {
            cls: "pe-btn--ghost pe-btn--sm", icon: "trash",
            onclick: function () { setIn(S.doc, path, { alt: "", position: "50% 50%" }); changed(path); draw(); },
          }) : null
        ),
      );
      // Crop and description are needed now and then: behind a link, so the photograph itself stays the focus
      var more = h("details", { class: "pe-photo__more" },
        h("summary", { text: field.decorative ? "Adjust the crop" : "Adjust crop and description" }),
        h("div", { class: "pe-crops" }, crops),
        h("p", { class: "pe-photo__hint", text: "Click the photograph to choose the point that always stays in view when the website crops it." })
      );
      side.appendChild(more);
      if (!field.decorative) {
        var alt = h("textarea", { class: "pe-input pe-input--area", rows: 2, maxlength: 250, placeholder: info.alt ? "Empty uses: “" + info.alt + "”" : "Describe what the photograph shows" });
        alt.value = value.alt || "";
        alt.addEventListener("input", function () { value.alt = alt.value; setIn(S.doc, path, value); autosize(alt); changed(path); alt.classList.remove("is-prompt"); });
        // An upload described for the first time keeps the description, for every page that uses it
        alt.addEventListener("change", function () {
          var up = value.upload !== undefined && S.uploads[String(value.upload)];
          if (up && !up.alt && alt.value.trim()) {
            api(DATA.urls.photos + value.upload + "/", { method: "POST", body: { alt: alt.value.trim() } }).then(function (res) { if (res.ok) S.uploads[String(value.upload)] = res.data.photo; });
          }
        });
        more.appendChild(h("label", { class: "pe-mini pe-mini--block" }, h("span", { text: "Description, for people who cannot see it (optional)" }), alt));
        more.addEventListener("toggle", function () { autosize(alt); });
        if (value.alt) more.open = true;
      } else {
        more.appendChild(h("p", { class: "pe-photo__hint", text: "Decorative here: screen readers skip it, so no description is needed." }));
      }
      box.appendChild(h("div", { class: "pe-photo__grid" }, whole, side));
    }
    draw();
    return box;
  }

  /* The photo picker: the school's photographs, uploads, and uploading a new one */
  var picker = null;
  function openPicker(field, path, onChosen) {
    if (!canEdit) return;
    if (!picker) picker = buildPicker();
    picker.open(field, path, onChosen);
  }
  function buildPicker() {
    var dialog = h("dialog", { class: "pe-dialog pe-picker", "aria-labelledby": "pe-picker-title" });
    var tabs = { library: null, uploads: null };
    var current = { tab: "library", field: null, path: null, onChosen: null, uploads: null, query: "" };
    var grid = h("div", { class: "pe-picker__grid" });
    var search = h("input", { class: "pe-input", type: "search", placeholder: "Search by what it shows: library, archery, entrance…" });
    var fileInput = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true });
    var drop = h("div", { class: "pe-drop", tabindex: "0", role: "button" },
      icon("upload"),
      h("strong", { text: "Upload a photograph" }),
      h("span", { text: "Drag it here or click to choose. JPEG, PNG or WebP, up to 20 MB. It is resized and optimised for the website automatically." })
    );
    // While it uploads, the photograph itself is shown, so the editor sees at once that it is the right one
    var progressPic = h("img", { class: "pe-drop__pic", alt: "" });
    var progress = h("div", { class: "pe-drop__progress", hidden: true }, progressPic, h("span", { class: "pe-drop__busy" }, h("span", { class: "pe-spinner" }), h("span", { text: "Uploading and optimising…" })));
    drop.appendChild(progress);
    drop.addEventListener("click", function () { fileInput.click(); });
    drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("is-over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("is-over"); }); });
    drop.addEventListener("drop", function (e) { if (e.dataTransfer.files[0]) upload(e.dataTransfer.files[0]); });
    fileInput.addEventListener("change", function () { if (fileInput.files[0]) upload(fileInput.files[0]); fileInput.value = ""; });

    function upload(file) {
      if (file.size > 20 * 1024 * 1024) return toast("That file is larger than 20 MB. Export a smaller copy and try again.");
      var form = new FormData();
      form.append("file", file);
      var localUrl = URL.createObjectURL(file);
      progressPic.src = localUrl;
      progress.hidden = false;
      drop.classList.add("is-busy");
      api(DATA.urls.photos, { method: "POST", form: form }).then(function (res) {
        progress.hidden = true;
        progressPic.removeAttribute("src");
        URL.revokeObjectURL(localUrl);
        drop.classList.remove("is-busy");
        if (!res.ok) return toast(res.data.message || "The upload failed. Check your connection and try again.");
        var photo = res.data.photo;
        S.uploads[String(photo.upload)] = photo;
        if (current.uploads) current.uploads.unshift(photo);
        choose({ upload: photo.upload, alt: "" }, true);
      });
    }

    function choose(value, justUploaded) {
      // A new photograph starts with its own description (shown as the box's placeholder) and centred
      var next = { alt: "", position: "50% 50%" };
      if (value.upload !== undefined) next.upload = value.upload; else next.asset = value.asset;
      setIn(S.doc, current.path, next);
      dialog.close();
      current.onChosen();
      changed(current.path);
      var wrapper = document.querySelector('[data-path="' + current.path + '"]');
      if (wrapper && !current.field.decorative && justUploaded) {
        var alt = wrapper.querySelector(".pe-photo textarea");
        if (alt) { alt.focus(); alt.classList.add("is-prompt"); toast("Uploaded. Now describe what the photograph shows."); }
      } else {
        toast("Photograph changed.");
      }
    }

    function tile(photo, selected) {
      var b = h("button", { type: "button", class: "pe-tile" + (selected ? " is-selected" : ""), title: photo.alt || photo.title || "" },
        h("img", { src: photo.thumb, alt: "", loading: "lazy" }),
        h("span", { class: "pe-tile__alt", text: photo.alt || photo.title || "No description yet" }),
        selected ? h("span", { class: "pe-tile__check" }, icon("check")) : null
      );
      b.addEventListener("click", function () { choose(photo.upload !== undefined ? { upload: photo.upload } : { asset: photo.asset }); });
      return b;
    }

    function draw() {
      grid.innerHTML = "";
      var value = getIn(S.doc, current.path) || {};
      var q = current.query.toLowerCase();
      tabs.library.classList.toggle("is-active", current.tab === "library");
      tabs.uploads.classList.toggle("is-active", current.tab === "uploads");
      tabs.library.setAttribute("aria-selected", current.tab === "library");
      tabs.uploads.setAttribute("aria-selected", current.tab === "uploads");
      var source;
      if (current.tab === "library") {
        source = DATA.library;
      } else {
        if (!current.uploads) {
          grid.appendChild(h("p", { class: "pe-muted", text: "Loading uploaded photographs…" }));
          api(DATA.urls.photos).then(function (res) { current.uploads = (res.data.uploads || []); current.uploads.forEach(function (u) { S.uploads[String(u.upload)] = u; }); draw(); });
          return;
        }
        source = current.uploads;
        if (!source.length) grid.appendChild(h("p", { class: "pe-muted pe-picker__none", text: "Nothing has been uploaded yet. Upload a photograph above and it will be kept here for any page to use." }));
      }
      source.filter(function (p) { return !q || ((p.alt || "") + " " + (p.title || "") + " " + (p.asset || "")).toLowerCase().indexOf(q) !== -1; })
        .forEach(function (p) {
          var sel = p.upload !== undefined ? value.upload === p.upload : value.asset === p.asset;
          grid.appendChild(tile(p, sel));
        });
      if (!grid.children.length) grid.appendChild(h("p", { class: "pe-muted pe-picker__none", text: "No photograph matches “" + current.query + "”." }));
    }

    tabs.library = h("button", { type: "button", role: "tab", class: "pe-tab", onclick: function () { current.tab = "library"; draw(); } }, "School photographs ", h("span", { class: "pe-count-pill", text: String(DATA.library.length) }));
    tabs.uploads = h("button", { type: "button", role: "tab", class: "pe-tab", onclick: function () { current.tab = "uploads"; draw(); } }, "Uploaded");
    search.addEventListener("input", function () { current.query = search.value.trim(); draw(); });

    var title = h("h2", { id: "pe-picker-title" });
    var shapeHint = h("p", { class: "pe-dialog__sub" });
    append(dialog, [
      h("header", { class: "pe-dialog__head" },
        h("div", {}, title, shapeHint),
        button("", { cls: "pe-icon-btn", icon: "close", aria: "Close", onclick: function () { dialog.close(); } })
      ),
      drop, fileInput,
      h("div", { class: "pe-picker__bar" }, h("div", { class: "pe-tabs", role: "tablist" }, tabs.library, tabs.uploads), search),
      grid,
    ]);
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    var SHAPES = { landscape: "Shown wider than tall. A landscape photograph works best.", portrait: "Shown taller than wide. A portrait photograph, or one with its subject in the middle, works best.", wide: "Shown as a wide band. A landscape photograph with space around its subject works best.", square: "Shown square." };
    return {
      open: function (field, path, onChosen) {
        current.field = field; current.path = path; current.onChosen = onChosen; current.query = "";
        search.value = "";
        var value = getIn(S.doc, path) || {};
        current.tab = value.upload !== undefined && value.upload !== null ? "uploads" : "library";
        title.textContent = "Choose: " + field.label;
        shapeHint.textContent = SHAPES[field.shape] || "";
        draw();
        dialog.showModal();
        search.focus();
      },
    };
  }

  /* ------------------------------------------------------------------ repeatable groups (cards, steps, questions) */
  function listControl(field, path) {
    var box = h("div", { class: "pe-list" });
    var open = {}; // index → expanded
    var dragFrom = null;

    function itemTitle(item, i) {
      var v = item[field.itemLabel];
      var text = typeof v === "string" ? plain(v) : (v && v.label) || "";
      return text.trim() || "New " + field.itemName;
    }

    function draw(focusIndex) {
      errorSlots = errorSlots.filter(function (s) { return s.path.indexOf(path + ".") !== 0; });
      box.innerHTML = "";
      var items = getIn(S.doc, path) || [];
      var ol = h("ol", { class: "pe-list__items" });
      items.forEach(function (item, i) {
        var itemPath = path + "." + i;
        var expanded = !!open[i];
        var body = h("div", { class: "pe-item__body", hidden: !expanded });
        field.fields.forEach(function (sub) { body.appendChild(fieldNode(sub, itemPath + "." + sub.key, false)); });
        var titleBtn = h("button", { type: "button", class: "pe-item__toggle", "aria-expanded": String(expanded) },
          h("span", { class: "pe-item__num", text: String(i + 1).padStart(2, "0") }),
          h("span", { class: "pe-item__title", text: itemTitle(item, i) }),
          icon("down")
        );
        titleBtn.addEventListener("click", function () {
          open[i] = !open[i];
          body.hidden = !open[i];
          titleBtn.setAttribute("aria-expanded", String(!!open[i]));
          li.classList.toggle("is-open", !!open[i]);
        });
        var tools = h("span", { class: "pe-item__tools" },
          button("", { cls: "pe-icon-btn", icon: "up", aria: "Move up", title: "Move up", disabled: i === 0, onclick: function () { swapOpen(i, i - 1); move(items, i, -1); changed(path); draw(); } }),
          button("", { cls: "pe-icon-btn", icon: "down", aria: "Move down", title: "Move down", disabled: i === items.length - 1, onclick: function () { swapOpen(i, i + 1); move(items, i, 1); changed(path); draw(); } }),
          items.length < field.maxItems ? button("", { cls: "pe-icon-btn", icon: "copy", aria: "Duplicate", title: "Make a copy", onclick: function () {
            items.splice(i + 1, 0, clone(item));
            shiftOpen(i + 1, 1);
            open[i + 1] = true;
            changed(path);
            draw(i + 1);
          } }) : null,
          button("", { cls: "pe-icon-btn pe-icon-btn--danger", icon: "trash", aria: "Delete", title: items.length <= field.minItems ? "This list needs at least " + plural(field.minItems, field.itemName) : "Delete", disabled: items.length <= field.minItems, onclick: function () {
            var removed = items.splice(i, 1)[0];
            shiftOpen(i, -1);
            changed(path);
            draw();
            toast("Deleted “" + itemTitle(removed, i) + "”.", "Undo", function () {
              items.splice(i, 0, removed);
              shiftOpen(i, 1);
              open[i] = true;
              changed(path);
              draw();
            });
          } })
        );
        var li = h("li", { class: "pe-item" + (expanded ? " is-open" : ""), draggable: "false", dataset: { path: itemPath } },
          h("div", { class: "pe-item__head" },
            h("span", { class: "pe-item__grip", title: "Drag to reorder", "aria-hidden": "true" }, icon("grip")),
            titleBtn,
            tools
          ),
          body
        );
        // Drag to reorder (the handle starts the drag; buttons do the same for keyboards)
        var grip = li.querySelector(".pe-item__grip");
        grip.addEventListener("mousedown", function () { li.draggable = true; });
        li.addEventListener("dragstart", function (e) { dragFrom = i; li.classList.add("is-dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); });
        li.addEventListener("dragend", function () { li.draggable = false; li.classList.remove("is-dragging"); dragFrom = null; ol.querySelectorAll(".is-drop").forEach(function (n) { n.classList.remove("is-drop"); }); });
        li.addEventListener("dragover", function (e) { if (dragFrom === null) return; e.preventDefault(); li.classList.add("is-drop"); });
        li.addEventListener("dragleave", function () { li.classList.remove("is-drop"); });
        li.addEventListener("drop", function (e) {
          e.preventDefault();
          if (dragFrom === null || dragFrom === i) return;
          var moved = items.splice(dragFrom, 1)[0];
          items.splice(i, 0, moved);
          open = {};
          changed(path);
          draw();
        });
        // Keep the collapsed title in step while typing
        body.addEventListener("input", function () { li.querySelector(".pe-item__title").textContent = itemTitle(item, i); });
        ol.appendChild(li);
      });
      box.appendChild(ol);
      var foot = h("div", { class: "pe-list__foot" });
      if (items.length < field.maxItems) {
        foot.appendChild(button("Add a " + field.itemName, { cls: "pe-btn--add", icon: "plus", onclick: function () {
          items.push(clone(field.empty));
          open[items.length - 1] = true;
          changed(path);
          draw(items.length - 1);
        } }));
      } else {
        foot.appendChild(h("span", { class: "pe-muted", text: "This part of the page holds at most " + plural(field.maxItems, field.itemName) + "." }));
      }
      if (items.length > 1) {
        var allOpen = items.every(function (_, i) { return open[i]; });
        foot.appendChild(h("button", { type: "button", class: "pe-textbtn", text: allOpen ? "Collapse all" : "Expand all", onclick: function () {
          items.forEach(function (_, i) { open[i] = !allOpen; });
          draw();
        } }));
      }
      box.appendChild(foot);
      if (!canEdit) box.querySelectorAll("input, textarea, select, .pe-item__tools button, .pe-btn--add").forEach(function (n) { n.disabled = true; });
      paintErrors();
      if (focusIndex !== undefined) {
        var li2 = ol.children[focusIndex];
        if (li2) {
          li2.scrollIntoView({ behavior: "smooth", block: "nearest" });
          var first = li2.querySelector(".pe-item__body input, .pe-item__body textarea");
          if (first) setTimeout(function () { first.focus(); }, 50);
        }
      }
    }
    function shiftOpen(from, by) {
      var next = {};
      Object.keys(open).forEach(function (k) { var n = Number(k); next[n >= from ? n + by : n] = open[k]; });
      open = next;
    }
    function swapOpen(a, b) { var t = open[a]; open[a] = open[b]; open[b] = t; }
    box.openItem = function (i) { open[i] = true; draw(); };
    box.redraw = draw;
    draw();
    return box;
  }

  /* ------------------------------------------------------------------ checks in the browser */
  function validateAll() {
    var errors = {};
    PAGE.sections.forEach(function (section) {
      section.fields.forEach(function (field) { check(field, section.key + "." + field.key, errors); });
    });
    S.clientErrors = errors;
  }
  function check(field, path, errors) {
    var value = getIn(S.doc, path);
    if (field.type === "text" || field.type === "paragraphs") {
      var v = String(value || "").trim();
      var len = field.multiline || field.type === "paragraphs" ? v.length : v.replace(/\s+/g, " ").length;
      if (field.required && !v) errors[path] = field.label + " cannot be empty.";
      else if (len > field.maxLength) errors[path] = "Keep this to " + field.maxLength + " characters (now " + len + ").";
      else if (/\[[^\]\n]+\]\((?!\/(?!\/)|#|https?:\/\/|mailto:|tel:)[^)]*\)/.test(v)) errors[path] = "A link in this text must start with /, #, https://, mailto: or tel:.";
    } else if (field.type === "url") {
      var u = String(value || "").trim();
      if (field.required && !u) errors[path] = field.label + " cannot be empty.";
      else if (u && !/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(u)) errors[path] = "Start with / for a page on this site, or https://, mailto: or tel:.";
    } else if (field.type === "link") {
      var l = value || {};
      var any = (l.label || "").trim() || (l.href || "").trim();
      if (field.required || any) {
        if (!(l.label || "").trim()) errors[path] = "Enter the words shown on the button.";
        else if (!(l.href || "").trim()) errors[path] = "Enter where the button goes.";
        else if (!/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(l.href.trim())) errors[path] = "Start “Goes to” with / for a page on this site, # for a part of this page, or https://.";
      }
    } else if (field.type === "image") {
      var info = photoInfo(value);
      var empty = !value || (value.upload === undefined && !value.asset);
      if (!(field.optional && empty) && (!info || !info.src)) errors[path] = "Choose a photograph.";
    } else if (field.type === "lines") {
      var lines = (value || []).filter(function (x) { return String(x).trim(); });
      if (lines.length < (field.minItems || 0)) errors[path] = "Add at least " + plural(field.minItems, "line") + ".";
      (value || []).forEach(function (line, i) { if (String(line).trim().length > field.maxLength) errors[path + "." + i] = "Keep each line to " + field.maxLength + " characters."; });
    } else if (field.type === "list") {
      var items = value || [];
      if (items.length < field.minItems) errors[path] = "Keep at least " + plural(field.minItems, field.itemName) + ".";
      items.forEach(function (item, i) { field.fields.forEach(function (sub) { check(sub, path + "." + i + "." + sub.key, errors); }); });
    }
  }

  function allErrors() {
    var merged = {};
    Object.keys(S.serverErrors).forEach(function (k) { merged[k] = S.serverErrors[k]; });
    Object.keys(S.clientErrors).forEach(function (k) { merged[k] = S.clientErrors[k]; });
    return merged;
  }

  function paintErrors() {
    var errors = allErrors();
    errorSlots.forEach(function (s) { s.node.hidden = true; s.node.textContent = ""; s.wrapper.classList.remove("has-error"); });
    var bySection = {};
    Object.keys(errors).forEach(function (p) {
      // Show each problem at the most specific field on screen
      var best = null;
      errorSlots.forEach(function (s) {
        if ((p === s.path || p.indexOf(s.path + ".") === 0) && (!best || s.path.length > best.path.length) && document.body.contains(s.node)) best = s;
      });
      if (best && best.node.hidden) {
        best.node.hidden = false;
        best.node.textContent = errors[p];
        best.wrapper.classList.add("has-error");
        // Open a collapsed card that holds a problem
        var item = best.wrapper.closest(".pe-item:not(.is-open)");
        if (item) item.classList.add("has-error");
      }
      bySection[p.split(".")[0]] = true;
    });
    Object.keys(sectionNodes).forEach(function (k) { sectionNodes[k].rail.classList.toggle("has-error", !!bySection[k]); });
    paintStates();
    var count = Object.keys(errors).length;
    els.publish.classList.toggle("has-errors", count > 0);
  }

  /* ------------------------------------------------------------------ saving */
  function changed(path) {
    // A change clears what the server said about this field; the browser's own checks run at once
    Object.keys(S.serverErrors).forEach(function (k) { if (k === path || k.indexOf(path + ".") === 0 || path.indexOf(k + ".") === 0) delete S.serverErrors[k]; });
    validateAll();
    paintErrors();
    var top = path.split(".").slice(0, 2).join(".");
    if (controllers[top]) controllers[top].refresh();
    refreshRail();
    refreshBar();
    scheduleSave();
  }

  function scheduleSave() {
    if (!canEdit || S.conflict) return;
    S.dirty = true;
    setSaved("pending");
    clearTimeout(S.saveTimer);
    S.saveTimer = setTimeout(saveNow, 900);
  }

  function saveNow() {
    clearTimeout(S.saveTimer);
    if (S.conflict) return Promise.resolve(false);
    if (S.saving) {
      S.again = true;
      return S.saving;
    }
    if (!S.dirty) return Promise.resolve(true);
    S.dirty = false;
    setSaved("saving");
    S.saving = api(DATA.urls.save, { method: "POST", body: { doc: S.doc, version: S.state.version } }).then(function (res) {
      S.saving = null;
      if (res.ok) {
        S.state = res.data.state;
        S.serverErrors = res.data.errors || {};
        S.lastSaveFailed = false;
        paintErrors();
        setSaved("saved");
        refreshBar();
      } else if (res.status === 409) {
        onConflict(res.data.message);
        return false;
      } else {
        S.dirty = true;
        S.lastSaveFailed = true;
        setSaved(res.status === 0 ? "offline" : "failed", res.data && res.data.message);
        clearTimeout(S.retryTimer);
        S.retryTimer = setTimeout(saveNow, 6000);
        return false;
      }
      if (S.again) {
        S.again = false;
        return saveNow();
      }
      return true;
    });
    return S.saving;
  }

  function flush() {
    if (S.saving) return S.saving.then(flush);
    if (S.dirty) return saveNow().then(function (ok) { return ok === false ? false : flush(); });
    return Promise.resolve(!S.conflict);
  }

  function onConflict(message) {
    S.conflict = true;
    clearTimeout(S.saveTimer);
    setSaved("conflict");
    showBanner("error", message || "This page changed while you had it open. Reload to see the latest version.",
      button("Reload the page", { cls: "pe-btn--primary", onclick: function () { S.dirty = false; location.reload(); } }));
    els.publish.disabled = true;
  }

  function setSaved(kind, detail) {
    var text = {
      pending: "Editing…",
      saving: "Saving draft…",
      saved: "Draft saved " + when(S.state.draftSavedAt),
      offline: "Offline — your changes will be saved when the connection returns",
      failed: detail || "Could not save. Trying again…",
      conflict: "Not saved",
    }[kind] || "";
    els.saved.textContent = text;
    els.saved.className = "pe-saved pe-saved--" + kind;
  }

  /* The status chip and buttons in the top bar */
  function hasChanges() { return !same(S.doc, S.published); }
  function refreshBar() {
    var changes = hasChanges();
    els.status.className = "pe-status-chip " + (changes ? "is-draft" : "is-live");
    els.status.innerHTML = "";
    els.status.appendChild(h("i", { "aria-hidden": "true" }));
    els.status.appendChild(document.createTextNode(changes ? "Unpublished changes" : S.state.publishedAt ? "Live · published " + when(S.state.publishedAt) : "Live · original wording"));
    els.discard.hidden = !changes;
    els.publish.disabled = !canPublish || !canEdit || !changes || !!S.conflict;
    if (!S.saving && !S.dirty && !S.conflict) {
      els.saved.textContent = changes && S.state.draftSavedAt ? "Draft saved " + when(S.state.draftSavedAt) + (S.state.draftSavedBy ? " by " + S.state.draftSavedBy : "") : "";
      els.saved.className = "pe-saved";
    }
  }
  function changedSections() {
    return PAGE.sections.filter(function (s) { return !same(S.doc[s.key], S.published[s.key]); });
  }
  function refreshRail() {
    var changedKeys = changedSections().map(function (s) { return s.key; });
    Object.keys(sectionNodes).forEach(function (k) { sectionNodes[k].rail.classList.toggle("is-changed", changedKeys.indexOf(k) !== -1); });
    paintStates();
  }
  /* A folded section still says whether it holds changes or a problem */
  function paintStates() {
    var changedKeys = changedSections().map(function (s) { return s.key; });
    Object.keys(sectionNodes).forEach(function (k) {
      var state = sectionNodes[k].card.querySelector(".pe-section__state");
      var bad = sectionNodes[k].rail.classList.contains("has-error");
      state.className = "pe-section__state" + (bad ? " is-error" : changedKeys.indexOf(k) !== -1 ? " is-changed" : "");
      state.textContent = bad ? "Needs attention" : changedKeys.indexOf(k) !== -1 ? "Changed" : "";
    });
  }

  /* ------------------------------------------------------------------ publish, discard, preview, history */
  function firstError() {
    var errors = allErrors();
    var keys = Object.keys(errors);
    if (!keys.length) return null;
    var slot = document.querySelector(".pe-field.has-error");
    return { count: keys.length, node: slot };
  }

  function openPublish() {
    flush().then(function (ok) {
      if (!ok) return;
      var problem = firstError();
      if (problem) {
        toast(plural(problem.count, "field") + " need" + (problem.count === 1 ? "s" : "") + " attention before publishing.");
        if (problem.node) { reveal(problem.node); problem.node.scrollIntoView({ behavior: "smooth", block: "center" }); var f = problem.node.querySelector("input, textarea"); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 300); }
        return;
      }
      var sections = changedSections();
      var note = h("input", { class: "pe-input", type: "text", maxlength: 200, placeholder: "For example: new admissions dates" });
      var dialog = modal({
        title: "Publish changes to " + PAGE.title + "?",
        body: [
          h("p", { text: "Visitors will see these sections as you have them now:" }),
          h("ul", { class: "pe-changelist" }, sections.map(function (s) { return h("li", {}, icon("check"), s.label); })),
          h("label", { class: "pe-mini pe-mini--block" }, h("span", { text: "What changed? (optional, shown in History)" }), note),
          DATA.previewEnabled ? h("p", { class: "pe-muted" }, "Not sure? ", h("button", { type: "button", class: "pe-textbtn", text: "Preview first", onclick: function () { dialog.close(); preview(); } }), ".") : null,
        ],
        confirm: "Publish now",
        confirmIcon: "rocket",
        onConfirm: function (done) {
          api(DATA.urls.publish, { method: "POST", body: { version: S.state.version, note: note.value } }).then(function (res) {
            done();
            if (res.ok) {
              S.state = res.data.state;
              S.published = res.data.published;
              if (!same(S.doc, res.data.published)) {
                // The server tidied something (spaces, empty lines): show its copy
                var y = window.scrollY;
                S.doc = clone(res.data.published);
                renderAll();
                window.scrollTo(0, y);
              }
              refreshAll();
              setSaved("");
              toast(res.data.live ? "Published. The page is live now." : "Published. Visitors will see it within a few minutes.", "View page", function () { window.open(DATA.urls.site, "_blank", "noopener"); }, 8000);
            } else if (res.status === 409) {
              onConflict(res.data.message);
            } else {
              if (res.data.errors) { S.serverErrors = res.data.errors; paintErrors(); }
              toast(res.data.message || "Could not publish. Check your connection and try again.");
            }
          });
        },
      });
      setTimeout(function () { note.focus(); });
    });
  }

  function confirmDiscard() {
    modal({
      title: "Discard your unpublished changes?",
      body: [h("p", { text: "Every section goes back to what visitors see now. This cannot be undone, but published versions stay in History." })],
      confirm: "Discard changes",
      danger: true,
      onConfirm: function (done) {
        clearTimeout(S.saveTimer);
        S.dirty = false;
        flush().then(function () {
          api(DATA.urls.discard, { method: "POST", body: { version: S.state.version } }).then(function (res) {
            done();
            if (res.ok) {
              S.state = res.data.state;
              S.doc = clone(res.data.doc);
              S.serverErrors = {};
              renderAll();
              setSaved("");
              toast("Changes discarded. The editor shows what visitors see.");
            } else if (res.status === 409) onConflict(res.data.message);
            else toast("Could not discard. Try again.");
          });
        });
      },
    });
  }

  function preview() {
    if (!DATA.previewEnabled) return;
    // Open the tab now (browsers block windows opened later), then point it at the preview once saved
    var tab = window.open("", "_blank");
    flush().then(function (ok) {
      if (!ok) { if (tab) tab.close(); return; }
      if (tab) tab.location.href = DATA.urls.preview;
      else window.location.href = DATA.urls.preview;
    });
  }

  function openHistory() {
    var list = h("div", { class: "pe-history" }, h("p", { class: "pe-muted", text: "Loading…" }));
    var dialog = modal({ title: "History of " + PAGE.title, sub: "Every time this page was published. Load an earlier version to bring it back.", body: [list], wide: true });
    api(DATA.urls.revisions).then(function (res) {
      list.innerHTML = "";
      var revisions = (res.data && res.data.revisions) || [];
      if (!revisions.length) {
        list.appendChild(h("div", { class: "pe-empty" }, icon("history"), h("p", { text: "This page has not been published from the editor yet. It shows the wording the website launched with." })));
        return;
      }
      var ol = h("ol", { class: "pe-history__list" });
      revisions.forEach(function (r) {
        ol.appendChild(h("li", { class: "pe-history__row" + (r.current ? " is-current" : "") },
          h("div", {},
            h("strong", { text: new Date(r.at).toLocaleString([], { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) }),
            r.current ? h("span", { class: "pe-tag pe-tag--live", text: "Live now" }) : null,
            h("p", {}, (r.by ? "Published by " + r.by : "Published") + (r.note ? " — “" + r.note + "”" : ""))
          ),
          r.current ? null : button("Load this version", { cls: "pe-btn--ghost pe-btn--sm", icon: "undo", disabled: !canEdit, onclick: function () {
            api(DATA.urls.revisions + r.id + "/").then(function (rev) {
              if (!rev.ok) return toast("Could not load that version.");
              var before = clone(S.doc);
              Object.keys(rev.data.uploads || {}).forEach(function (k) { S.uploads[k] = rev.data.uploads[k]; });
              S.doc = rev.data.doc;
              dialog.close();
              renderAll();
              scheduleSave();
              toast("Loaded the version of " + when(r.at) + " as a draft. Publish to put it live.", "Undo", function () { S.doc = before; renderAll(); scheduleSave(); }, 9000);
            });
          } })
        ));
      });
      list.appendChild(ol);
    });
  }

  /* ------------------------------------------------------------------ dialogs and messages */
  function modal(opts) {
    var dialog = h("dialog", { class: "pe-dialog" + (opts.wide ? " pe-dialog--wide" : "") });
    var confirmBtn = opts.confirm ? button(opts.confirm, { cls: opts.danger ? "pe-btn--danger" : "pe-btn--publish", icon: opts.confirmIcon }) : null;
    append(dialog, [
      h("header", { class: "pe-dialog__head" },
        h("div", {}, h("h2", { text: opts.title }), opts.sub ? h("p", { class: "pe-dialog__sub", text: opts.sub }) : null),
        button("", { cls: "pe-icon-btn", icon: "close", aria: "Close", onclick: function () { dialog.close(); } })
      ),
      h("div", { class: "pe-dialog__body" }, opts.body),
      opts.confirm ? h("footer", { class: "pe-dialog__foot" }, button("Cancel", { cls: "pe-btn--quiet", onclick: function () { dialog.close(); } }), confirmBtn) : null,
    ]);
    if (confirmBtn) {
      confirmBtn.addEventListener("click", function () {
        confirmBtn.disabled = true;
        confirmBtn.classList.add("is-busy");
        opts.onConfirm(function () { dialog.close(); });
      });
    }
    dialog.addEventListener("close", function () { setTimeout(function () { dialog.remove(); }, 200); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    dialog.showModal();
    return dialog;
  }

  function toast(message, actionLabel, action, ms) {
    var node = h("div", { class: "pe-toast", role: "status" }, h("span", { text: message }));
    if (actionLabel) node.appendChild(h("button", { type: "button", class: "pe-toast__action", text: actionLabel, onclick: function () { node.remove(); action(); } }));
    node.appendChild(h("button", { type: "button", class: "pe-toast__close", "aria-label": "Dismiss", onclick: function () { node.remove(); } }, icon("close")));
    els.toasts.appendChild(node);
    while (els.toasts.children.length > 3) els.toasts.firstChild.remove();
    setTimeout(function () { node.classList.add("is-leaving"); setTimeout(function () { node.remove(); }, 300); }, ms || (actionLabel ? 7000 : 3800));
  }

  /* ------------------------------------------------------------------ arriving at a field (#f=section.field) */
  function goToHash() {
    var m = /#f=([\w.\-]+)/.exec(location.hash);
    if (!m) return;
    var path = m[1];
    var parts = path.split(".");
    // A field inside a card: open the card first
    if (parts.length > 2) {
      var listWrap = document.querySelector('[data-path="' + parts.slice(0, 2).join(".") + '"] .pe-list');
      if (listWrap && listWrap.openItem) listWrap.openItem(Number(parts[2]));
    }
    var node = null;
    for (var n = parts.length; n >= 2 && !node; n--) node = document.querySelector('[data-path="' + parts.slice(0, n).join(".") + '"]');
    if (!node) return;
    reveal(node);
    setTimeout(function () {
      node.scrollIntoView({ behavior: "smooth", block: "center" });
      node.classList.add("is-flash");
      setTimeout(function () { node.classList.remove("is-flash"); }, 2200);
      var input = node.querySelector("input, textarea");
      if (input) input.focus({ preventScroll: true });
    }, 120);
  }

  /* ------------------------------------------------------------------ start */
  buildShell();
  renderAll();
  refreshBar();
  goToHash();
  window.addEventListener("hashchange", goToHash);

  window.addEventListener("beforeunload", function (e) {
    if ((S.dirty || S.saving) && !S.conflict) {
      saveNow();
      e.preventDefault();
      e.returnValue = "";
    }
  });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (!canEdit) return;
      S.dirty = true;
      saveNow().then(function (ok) { if (ok) toast("Draft saved. Press Publish when you are ready."); });
    }
  });
  window.addEventListener("online", function () { if (S.dirty) saveNow(); });
  // Keep "saved 2 min ago" honest
  setInterval(function () { if (!S.dirty && !S.saving && !S.conflict) refreshBar(); }, 30000);
})();
