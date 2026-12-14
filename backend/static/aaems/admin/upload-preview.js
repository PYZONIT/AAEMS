/* Shows a photograph the moment it is chosen in any upload box of the admin (Gallery, Facilities, …),
   before anything is saved: the picture itself, its name, its size in pixels and in megabytes, and a plain
   warning when it will not look good on the website. "Remove" undoes the choice.
   Works for rows added later too (Facilities → Add another photograph), as it listens on the whole page. */
(function () {
  "use strict";

  var MIN_SHARP_WIDTH = 800; // narrower than this looks soft in the gallery and the campus tour
  var BIG_FILE = 10 * 1024 * 1024;
  var MAX_FILE = 20 * 1024 * 1024; // the website's limit (cms/media.py MAX_UPLOAD_BYTES, nginx client_max_body_size)

  function size(bytes) {
    return bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function isPhotoInput(input) {
    return input && input.type === "file" && /image/.test(input.getAttribute("accept") || "");
  }

  function clear(input) {
    var box = input._aaPreview;
    if (box) {
      if (box._url) URL.revokeObjectURL(box._url);
      box.remove();
      input._aaPreview = null;
    }
  }

  function show(input) {
    clear(input);
    var file = input.files && input.files[0];
    if (!file) return;

    // Django puts "Currently: … Change: <input>" in one paragraph; the preview goes after it
    var anchor = input.closest(".file-upload") || input;
    var compact = !!input.closest("td");
    var replacing = !!(input.closest(".file-upload") && input.closest(".file-upload").querySelector("a"));

    var box = el("div", "aa-upload" + (compact ? " aa-upload--compact" : ""));
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    input._aaPreview = box;

    var remove = el("button", "aa-upload__remove", "Remove");
    remove.type = "button";
    remove.addEventListener("click", function () {
      input.value = "";
      clear(input);
      input.focus();
    });

    // Refused files are taken out of the form at once, so Save never sends them
    function refuse(title, note) {
      input.value = "";
      box.classList.add("is-bad");
      box.appendChild(el("p", "aa-upload__title", title));
      box.appendChild(el("p", "aa-upload__note", note));
      anchor.insertAdjacentElement("afterend", box);
    }

    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      refuse("This file is not a photograph", "“" + file.name + "” cannot be shown on the website. Choose a JPEG, PNG or WebP photograph.");
      return;
    }
    if (file.size > MAX_FILE) {
      refuse("This photograph is too big", "“" + file.name + "” is " + size(file.size) + ". Photographs can be up to 20 MB. Choose a smaller copy, for example one shared from your phone’s Photos app.");
      return;
    }

    var url = URL.createObjectURL(file);
    box._url = url;
    var figure = el("figure", "aa-upload__pic");
    var img = el("img");
    img.alt = "The photograph you chose";
    img.src = url;
    figure.appendChild(img);

    var body = el("div", "aa-upload__body");
    body.appendChild(el("p", "aa-upload__title", "New photograph, not saved yet"));
    body.appendChild(el("p", "aa-upload__note", replacing
      ? "It replaces the photograph shown now when you press Save."
      : "It is added to the website when you press Save."));
    var meta = el("p", "aa-upload__meta", file.name + " · " + size(file.size));
    body.appendChild(meta);
    var warn = el("p", "aa-upload__warn");
    warn.hidden = true;
    body.appendChild(warn);
    body.appendChild(remove);

    box.appendChild(figure);
    box.appendChild(body);
    anchor.insertAdjacentElement("afterend", box);

    img.addEventListener("load", function () {
      var w = img.naturalWidth, h = img.naturalHeight;
      meta.textContent = file.name + " · " + w + " × " + h + " pixels · " + size(file.size) + " · " + (w > h * 1.15 ? "landscape" : h > w * 1.15 ? "portrait" : "square");
      var problems = [];
      if (w < MIN_SHARP_WIDTH) problems.push("It is only " + w + " pixels wide, so it may look blurry. Use one at least " + MIN_SHARP_WIDTH + " pixels wide if you have it.");
      if (file.size > BIG_FILE) problems.push("It is a large file (" + size(file.size) + "), so it will take a while to upload.");
      if (problems.length) {
        warn.textContent = problems.join(" ");
        warn.hidden = false;
        box.classList.add("has-warning");
      }
    });
    img.addEventListener("error", function () {
      box.classList.add("is-bad");
      figure.remove();
      warn.textContent = "This file could not be opened as a photograph. It may be damaged; try exporting it again.";
      warn.hidden = false;
    });
  }

  document.addEventListener("change", function (e) {
    if (isPhotoInput(e.target)) show(e.target);
  });
})();
