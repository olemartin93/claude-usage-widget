// Minimal browser emulation of the Scriptable APIs the widget uses.
// Lays widgets out with flexbox to approximate SwiftUI stacks.
(function () {
  const SCALE = 2;
  const W = (window.SCR = {});

  class Color {
    constructor(hex, alpha = 1) {
      const h = hex.replace("#", "");
      this.hex = h;
      this.alpha = alpha;
      const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
      this.css = `rgba(${r},${g},${b},${alpha})`;
    }
    static white() { return new Color("FFFFFF"); }
    static black() { return new Color("000000"); }
    static clear() { return new Color("000000", 0); }
  }
  class Size { constructor(w, h) { this.width = w; this.height = h; } }
  class Point { constructor(x, y) { this.x = x; this.y = y; } }
  class Rect { constructor(x, y, w, h) { this.x = x; this.y = y; this.width = w; this.height = h; } }
  const weights = { heavy: 900, bold: 800, semibold: 700, medium: 600, regular: 500 };
  class Font {
    constructor(weight, size) { this.weight = weight; this.size = size; }
    get css() { return `${this.weight} ${this.size}px Nunito, sans-serif`; }
  }
  Object.keys(weights).forEach((k) => {
    Font[`${k}RoundedSystemFont`] = (s) => new Font(weights[k], s);
    Font[`${k}SystemFont`] = (s) => new Font(weights[k], s);
  });
  class Path {
    constructor() { this.p = new Path2D(); }
    move(pt) { this.p.moveTo(pt.x, pt.y); }
    addLine(pt) { this.p.lineTo(pt.x, pt.y); }
    addRect(r) { this.p.rect(r.x, r.y, r.width, r.height); }
    addRoundedRect(r, cw, ch) { this.p.roundRect(r.x, r.y, r.width, r.height, Math.min(cw, r.width / 2, r.height / 2)); }
    addEllipse(r) { this.p.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2, 0, 0, Math.PI * 2); }
    closeSubpath() { this.p.closePath(); }
  }
  class Image { constructor(url, size) { this.url = url; this.size = size; } }
  class DrawContext {
    set size(s) {
      this._size = s;
      this.c = document.createElement("canvas");
      this.c.width = Math.ceil(s.width * SCALE);
      this.c.height = Math.ceil(s.height * SCALE);
      this.g = this.c.getContext("2d");
      this.g.scale(SCALE, SCALE);
      this.align = "left";
    }
    get size() { return this._size; }
    setFillColor(c) { this.g.fillStyle = c.css; }
    setStrokeColor(c) { this.g.strokeStyle = c.css; }
    setLineWidth(w) { this.g.lineWidth = w; }
    addPath(p) { this.path = p.p; }
    strokePath() { this.g.stroke(this.path); this.path = null; }
    fillPath() { this.g.fill(this.path); this.path = null; }
    fillRect(r) { this.g.fillRect(r.x, r.y, r.width, r.height); }
    fillEllipse(r) { this.g.beginPath(); this.g.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2, 0, 0, Math.PI * 2); this.g.fill(); }
    setFont(f) { this.g.font = f.css; }
    setTextColor(c) { this.textColor = c.css; }
    setTextAlignedLeft() { this.align = "left"; }
    setTextAlignedCenter() { this.align = "center"; }
    setTextAlignedRight() { this.align = "right"; }
    drawTextInRect(t, r) {
      this.g.fillStyle = this.textColor;
      this.g.textBaseline = "top";
      this.g.textAlign = this.align;
      const x = this.align === "left" ? r.x : this.align === "right" ? r.x + r.width : r.x + r.width / 2;
      this.g.fillText(t, x, r.y + 1);
    }
    getImage() { return new Image(this.c.toDataURL(), this._size); }
  }

  // ── widget tree ──
  class Node {
    constructor(kind) { this.kind = kind; this.children = []; }
  }
  class WidgetText extends Node {
    constructor(t) { super("text"); this.text = t; this.lineLimit = 0; }
    leftAlignText() { this.align = "left"; }
    centerAlignText() { this.align = "center"; }
    rightAlignText() { this.align = "right"; }
  }
  class WidgetImage extends Node {
    constructor(img) { super("image"); this.image = img; }
  }
  class WidgetSpacer extends Node {
    constructor(len) { super("spacer"); this.length = len; }
  }
  class Container extends Node {
    constructor(kind) { super(kind); this.dir = "column"; this.align = "start"; this.spacing = 0; this.pad = null; }
    addText(t) { const n = new WidgetText(t); this.children.push(n); return n; }
    addImage(i) { const n = new WidgetImage(i); this.children.push(n); return n; }
    addSpacer(len) { const n = new WidgetSpacer(len); this.children.push(n); return n; }
    addStack() { const n = new WidgetStack(); this.children.push(n); return n; }
    addDate(d) { return this.addText(String(d)); }
    setPadding(t, l, b, r) { this.pad = [t, r, b, l]; }
    useDefaultPadding() { this.pad = null; }
  }
  class WidgetStack extends Container {
    constructor() { super("stack"); this.dir = "row"; this.pad = [0, 0, 0, 0]; }
    layoutHorizontally() { this.dir = "row"; }
    layoutVertically() { this.dir = "column"; }
    topAlignContent() { this.align = "start"; }
    centerAlignContent() { this.align = "center"; }
    bottomAlignContent() { this.align = "end"; }
  }
  class ListWidget extends Container {
    constructor() { super("widget"); this.dir = "column"; this.align = "center"; }
  }

  function flexInfo(n) {
    if (n.kind === "text" || n.kind === "image") return { w: false, h: false };
    if (n.kind === "spacer") return { w: false, h: false };
    let fw = false, fh = false;
    n.children.forEach((c) => {
      if (c.kind === "spacer" && c.length == null) { if (n.dir === "row") fw = true; else fh = true; }
      const ci = flexInfo(c);
      c._flex = ci;
      if (ci.w) fw = true;
      if (ci.h) fh = true;
    });
    if (n.size && n.size.width > 0) fw = false;
    if (n.size && n.size.height > 0) fh = false;
    return { w: fw, h: fh };
  }

  function render(n, parentDir) {
    const el = document.createElement("div");
    const st = el.style;
    st.minWidth = "0"; st.minHeight = "0"; st.flexShrink = "1";
    const f = n._flex || { w: false, h: false };
    if (f.w) { if (parentDir === "row") st.flexGrow = "1"; else st.alignSelf = "stretch"; }
    if (f.h) { if (parentDir === "column") st.flexGrow = "1"; else st.alignSelf = "stretch"; }
    if (n.kind === "text") {
      el.textContent = n.text;
      st.font = n.font ? n.font.css : "600 15px Nunito";
      st.color = n.textColor ? n.textColor.css : "#fff";
      if (n.textOpacity != null) st.opacity = n.textOpacity;
      st.lineHeight = "1.18";
      if (n.lineLimit === 1) { st.whiteSpace = "nowrap"; st.overflow = "hidden"; st.textOverflow = "ellipsis"; }
      st.flexShrink = "1";
      el.dataset.scale = n.minimumScaleFactor || 1;
      el.dataset.fs = n.font ? n.font.size : 15;
      el.className = "wtext";
      return el;
    }
    if (n.kind === "image") {
      const img = document.createElement("img");
      img.src = n.image.url;
      const s = n.imageSize || n.image.size;
      img.style.width = s.width + "px"; img.style.height = s.height + "px"; img.style.flexShrink = "0"; img.style.display = "block";
      return img;
    }
    if (n.kind === "spacer") {
      st.flexShrink = "0";
      if (n.length == null) { st.flexGrow = "1"; st.flexShrink = "1"; }
      else if (parentDir === "row") st.width = n.length + "px";
      else st.height = n.length + "px";
      return el;
    }
    st.display = "flex";
    st.flexDirection = n.dir;
    st.alignItems = { start: "flex-start", center: "center", end: "flex-end" }[n.align];
    if (n.kind === "widget") st.justifyContent = "center";
    if (n.spacing) st.gap = n.spacing + "px";
    if (n.pad) st.padding = n.pad.map((v) => v + "px").join(" ");
    if (n.backgroundColor) st.background = n.backgroundColor.css;
    if (n.cornerRadius) st.borderRadius = n.cornerRadius + "px";
    if (n.size) {
      if (n.size.width > 0) { st.width = n.size.width + "px"; st.flexShrink = "0"; }
      if (n.size.height > 0) { st.height = n.size.height + "px"; }
    }
    n.children.forEach((c) => el.appendChild(render(c, n.dir)));
    return el;
  }

  W.sizes = {
    small: [158, 158], medium: [338, 158], large: [338, 354],
    accessoryCircular: [76, 76], accessoryRectangular: [172, 76], accessoryInline: [234, 24],
  };

  W.mount = function (widget, family, host) {
    widget._flex = flexInfo(widget);
    const el = render(widget, "column");
    const [w, h] = W.sizes[family];
    el.style.width = w + "px"; el.style.height = h + "px"; el.style.boxSizing = "border-box";
    el.style.overflow = "hidden"; el.style.alignItems = "center"; el.style.flexShrink = "0";
    if (!family.startsWith("accessory")) {
      el.style.borderRadius = "22px";
      el.style.padding = (widget.pad || [16, 16, 16, 16]).map((v) => v + "px").join(" ");
      if (widget.backgroundImage) { el.style.backgroundImage = `url(${widget.backgroundImage.url})`; el.style.backgroundSize = "cover"; }
      el.style.boxShadow = "0 10px 30px rgba(0,0,0,.35)";
    } else if (widget.addAccessoryWidgetBackground) {
      el.style.borderRadius = "50%"; el.style.background = "rgba(255,255,255,.16)";
    }
    // children of the widget stretch like SwiftUI's VStack(maxWidth: .infinity)
    [...el.children].forEach((c) => { if (c.style.alignSelf === "") c.style.maxWidth = "100%"; });
    host.appendChild(el);
    // minimumScaleFactor
    el.querySelectorAll(".wtext").forEach((t) => {
      const min = parseFloat(t.dataset.scale);
      let fs = parseFloat(t.dataset.fs);
      const base = fs;
      while (t.scrollWidth > t.clientWidth + 0.5 && fs > base * min) {
        fs -= 0.25;
        t.style.fontSize = fs + "px";
      }
    });
    return el;
  };

  // ── environment ──
  W.env = function ({ family, param, keychain, files, lang, fetchMap }) {
    const kc = keychain;
    const fsMap = files;
    let widgetOut = null;
    class Request {
      constructor(url) { this.url = url; this.headers = {}; }
      async loadString() {
        const hit = Object.keys(fetchMap).find((k) => this.url.includes(k));
        if (!hit) { this.response = { statusCode: 404 }; return '{"error":{"message":"not mocked"}}'; }
        const r = fetchMap[hit];
        W.requests.push({ url: this.url, headers: this.headers });
        this.response = { statusCode: r.status || 200 };
        return typeof r.body === "string" ? r.body : JSON.stringify(r.body);
      }
    }
    return {
      Color, Size, Point, Rect, Font, Path, DrawContext, ListWidget, Request,
      LinearGradient: class { },
      Keychain: {
        contains: (k) => k in kc, get: (k) => kc[k], set: (k, v) => { kc[k] = v; }, remove: (k) => { delete kc[k]; },
      },
      FileManager: {
        local: () => ({
          documentsDirectory: () => "/docs",
          joinPath: (a, b) => `${a}/${b}`,
          fileExists: (p) => p in fsMap || p === "/docs/claude-usage-widget",
          createDirectory: () => {},
          readString: (p) => fsMap[p],
          writeString: (p, s) => { fsMap[p] = s; },
          remove: (p) => { delete fsMap[p]; },
        }),
      },
      Device: { preferredLanguages: () => [lang], language: () => lang },
      URLScheme: { forRunningScript: () => "scriptable:///run/Claude" },
      Alert: class { },
      config: { runsInWidget: true, runsInAccessoryWidget: family.startsWith("accessory"), widgetFamily: family },
      args: { widgetParameter: param || null },
      Script: { setWidget: (w) => { widgetOut = w; }, complete: () => {} },
      get widget() { return widgetOut; },
    };
  };
  W.requests = [];

  W.run = async function (code, opts) {
    const env = W.env(opts);
    const names = Object.keys(env).filter((k) => k !== "widget");
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    const fn = new AsyncFunction(...names, code);
    await fn(...names.map((k) => env[k]));
    return env.widget;
  };
})();
