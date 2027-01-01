/* FOUNDRY-BUILT · Text Overlay on Image — Foundry Tools (web surface).
   Native Canvas. Add styled, draggable text (font, size, color, outline, shadow)
   over any image. Download PNG. Image stays on your device. */
(function () {
  "use strict";
  const { el, dropzone, download, readFile } = RW;
  const app = document.getElementById("app");
  let img = null, pos = { x: 0.5, y: 0.5 }, dragging = false;
  const VIEW = 560;

  function render() {
    const dz = el("div.rw-drop", { id: "drop" }, "Drop an image here, or click to choose.");
    dropzone(dz, async files => { const url = await readFile(files[0], "url"); const im = new Image(); await new Promise(r => { im.onload = r; im.src = url; }); img = im; pos = { x: 0.5, y: 0.5 }; draw(); }, { accept: "image/*" });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-field", { style: { marginTop: ".8rem" } }, el("label.rw-label", null, "Text"),
        el("input", { id: "txt", type: "text", value: "Your caption", oninput: draw })),
      el("div.rw-grid.cols-2", null,
        el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, "Font"),
          sel("font", ["Impact", "Georgia", "system-ui", "Courier New", "Arial Black"], "Impact")),
        el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, "Color / Outline"),
          el("div.rw-row", null, el("input", { id: "fill", "aria-label": "Text color", type: "color", value: "#ffffff", oninput: draw }), el("input", { id: "stroke", "aria-label": "Outline color", type: "color", value: "#000000", oninput: draw })))),
      el("div.rw-row", null,
        el("label.rw-label", { style: { margin: 0 } }, "Size:"), el("input", { id: "size", type: "range", min: "3", max: "20", value: "8", oninput: draw }),
        el("label.rw-label", { style: { margin: 0 } }, "Outline:"), el("input", { id: "ow", type: "range", min: "0", max: "20", value: "8", oninput: draw }),
        el("label", { style: { display: "flex", gap: ".3rem", alignItems: "center" } }, el("input", { id: "shadow", type: "checkbox", onchange: draw }), "Shadow")),
      el("div", { id: "wrap", style: { textAlign: "center", margin: "1rem 0" } }),
      el("div.rw-row", { style: { justifyContent: "center" } }, el("button.rw-btn", { onclick: save }, "Download PNG"))));
    document.getElementById("font").addEventListener("change", draw);
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    draw();
  }
  function sel(id, opts, val) { const s = el("select", { id }); opts.forEach(o => s.append(el("option", { value: o, selected: o === val ? "" : null }, o))); return s; }

  function paint(ctx, w, h, scale) {
    const txt = document.getElementById("txt").value;
    const fs = w * (+document.getElementById("size").value / 100);
    ctx.font = `900 ${fs}px ${document.getElementById("font").value}, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    const x = pos.x * w, y = pos.y * h;
    if (document.getElementById("shadow").checked) { ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = fs / 5; ctx.shadowOffsetY = fs / 14; }
    const ow = +document.getElementById("ow").value / 100 * fs;
    if (ow > 0) { ctx.strokeStyle = document.getElementById("stroke").value; ctx.lineWidth = ow; ctx.strokeText(txt, x, y); }
    ctx.shadowColor = "transparent";
    ctx.fillStyle = document.getElementById("fill").value; ctx.fillText(txt, x, y);
  }

  function draw() {
    const wrap = document.getElementById("wrap");
    if (!img) { wrap.replaceChildren(el("p.rw-note", null, "Add an image to start.")); return; }
    const scale = Math.min(1, VIEW / Math.max(img.naturalWidth, img.naturalHeight));
    const vw = Math.round(img.naturalWidth * scale), vh = Math.round(img.naturalHeight * scale);
    const cv = document.createElement("canvas"); cv.width = vw; cv.height = vh;
    const ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, vw, vh);
    paint(ctx, vw, vh, scale);
    cv.style.cursor = "move"; cv.style.maxWidth = "100%"; cv.style.borderRadius = "8px"; cv.style.border = "1px solid var(--rw-line)";
    bindDrag(cv, vw, vh);
    wrap.replaceChildren(cv, el("p.rw-note", null, "Drag the text to position it."));
  }
  function bindDrag(cv, vw, vh) {
    const at = e => { const r = cv.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; pos = { x: (t.clientX - r.left) / r.width, y: (t.clientY - r.top) / r.height }; draw(); };
    cv.addEventListener("mousedown", e => { dragging = true; at(e); });
    window.addEventListener("mousemove", e => { if (dragging) at(e); });
    window.addEventListener("mouseup", () => dragging = false);
    cv.addEventListener("touchstart", e => { dragging = true; at(e); e.preventDefault(); }, { passive: false });
    cv.addEventListener("touchmove", e => { if (dragging) { at(e); e.preventDefault(); } }, { passive: false });
  }
  function save() {
    if (!img) return;
    const cv = document.createElement("canvas"); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0);
    paint(ctx, cv.width, cv.height, 1);
    cv.toBlob(b => download(b, "text-overlay.png"), "image/png");
  }
  render();
})();
