/* Facilities admin: place a space's pin by clicking (or dragging on) the campus aerial photograph.
   Writes the position into the "Pin across" and "Pin down" boxes, as percentages of the photograph. */
(function () {
  "use strict";

  function round(n) { return Math.round(n * 10) / 10; }
  function clamp(n) { return Math.min(100, Math.max(0, n)); }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function init(box) {
    var data = JSON.parse(box.getAttribute("data-map"));
    var inX = document.getElementById("id_pin_x");
    var inY = document.getElementById("id_pin_y");
    var nameInput = document.getElementById("id_name");
    if (!inX || !inY) return;

    var frame = el("div", "pin-picker__frame");
    frame.style.aspectRatio = data.aerial.w + " / " + data.aerial.h;
    var img = el("img", "pin-picker__img");
    img.src = data.aerial.src;
    img.alt = "Aerial photograph of the campus";
    img.draggable = false;
    frame.appendChild(img);

    // The other spaces, for reference
    data.others.forEach(function (o) {
      var dot = el("span", "pin-picker__other" + (o.x > 78 ? " is-left" : ""));
      dot.style.left = o.x + "%";
      dot.style.top = o.y + "%";
      dot.title = o.name + (o.approx ? " (approximate)" : "");
      dot.appendChild(el("span", "pin-picker__other-label", o.name));
      frame.appendChild(dot);
    });

    var pin = el("button", "pin-picker__pin");
    pin.type = "button";
    pin.setAttribute("aria-label", "This space's pin. Use the arrow keys to move it.");
    var pinLabel = el("span", "pin-picker__pin-label");
    pin.appendChild(el("span", "pin-picker__pin-dot"));
    pin.appendChild(pinLabel);
    frame.appendChild(pin);

    var status = el("p", "pin-picker__status");
    status.setAttribute("aria-live", "polite");
    var reset = el("button", "pin-picker__reset");
    reset.type = "button";
    reset.textContent = data.default ? "Go back to the approximate position" : "Remove the pin";
    // Small steps without a keyboard (phones and tablets)
    var nudge = el("div", "pin-picker__nudge");
    nudge.setAttribute("role", "group");
    nudge.setAttribute("aria-label", "Move the pin a little");
    nudge.appendChild(el("span", "pin-picker__nudge-label", "Move a little:"));
    [["\u2190", "left", -1, 0], ["\u2191", "up", 0, -1], ["\u2193", "down", 0, 1], ["\u2192", "right", 1, 0]].forEach(function (m) {
      var btn = el("button", "pin-picker__nudge-btn", m[0]);
      btn.type = "button";
      btn.setAttribute("aria-label", "Move the pin " + m[1]);
      btn.addEventListener("click", function () { step(m[2] * 0.5, m[3] * 0.5); });
      nudge.appendChild(btn);
    });
    var bar = el("div", "pin-picker__bar");
    bar.appendChild(status);
    bar.appendChild(nudge);
    bar.appendChild(reset);

    box.appendChild(frame);
    box.appendChild(bar);

    function value(input) {
      var v = parseFloat(String(input.value).replace(",", "."));
      return isNaN(v) ? null : v;
    }

    function draw() {
      var x = value(inX), y = value(inY);
      var placed = x !== null && y !== null;
      var where = placed ? { x: clamp(x), y: clamp(y) } : data.default;
      pin.hidden = !where;
      pin.classList.toggle("is-approx", !placed);
      if (where) {
        pin.style.left = where.x + "%";
        pin.style.top = where.y + "%";
      }
      pinLabel.textContent = (nameInput && nameInput.value.trim()) || "This space";
      if (where) {
        // The name goes on whichever side has room for it
        var room = frame.clientWidth * (1 - where.x / 100);
        pin.classList.toggle("is-left", frame.clientWidth ? pinLabel.offsetWidth + 24 > room : where.x > 78);
      }
      reset.hidden = !placed;
      nudge.hidden = !where;
      if (placed) status.textContent = "Pin placed: " + round(x) + "% across, " + round(y) + "% down. Press Save to keep it.";
      else if (data.default) status.textContent = "The website shows this pin at an approximate position (dashed). Click the photograph to place it exactly.";
      else status.textContent = "No pin yet: visitors will not see this space on the map. Click the photograph where it is.";
    }

    function set(x, y) {
      inX.value = round(clamp(x));
      inY.value = round(clamp(y));
      inX.dispatchEvent(new Event("change", { bubbles: true }));
      draw();
    }

    function fromEvent(e) {
      var r = frame.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    }

    // Click or drag anywhere on the photograph
    var dragging = false;
    frame.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      frame.setPointerCapture(e.pointerId);
      fromEvent(e);
      e.preventDefault();
    });
    frame.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    frame.addEventListener("pointerup", function () { if (dragging) { dragging = false; pin.focus({ preventScroll: true }); } });
    frame.addEventListener("pointercancel", function () { dragging = false; });

    function step(dx, dy) {
      var x = value(inX), y = value(inY);
      if (x === null || y === null) { x = data.default ? data.default.x : 50; y = data.default ? data.default.y : 50; }
      set(x + dx, y + dy);
    }

    // Fine adjustments with the keyboard
    pin.addEventListener("keydown", function (e) {
      var size = e.shiftKey ? 2 : 0.5;
      var moves = { ArrowLeft: [-size, 0], ArrowRight: [size, 0], ArrowUp: [0, -size], ArrowDown: [0, size] };
      if (!moves[e.key]) return;
      e.preventDefault();
      step(moves[e.key][0], moves[e.key][1]);
    });

    reset.addEventListener("click", function () {
      inX.value = "";
      inY.value = "";
      draw();
    });

    inX.addEventListener("input", draw);
    inY.addEventListener("input", draw);
    if (nameInput) nameInput.addEventListener("input", draw);
    img.addEventListener("error", function () {
      frame.classList.add("is-missing");
      status.textContent = "The aerial photograph could not be loaded (is the website running?). You can still type the numbers below.";
    });
    draw();
    if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(frame);
  }

  function start() { Array.prototype.forEach.call(document.querySelectorAll(".pin-picker[data-map]"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
