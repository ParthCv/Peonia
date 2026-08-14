// peonia.js v2 — configurator logic with dynamic color theming

function rgb2hsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return [h * 360, s, l];
}

function hsl2rgb(h, s, l) {
  h /= 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [
    Math.round(hue(p, q, h + 1 / 3) * 255),
    Math.round(hue(p, q, h) * 255),
    Math.round(hue(p, q, h - 1 / 3) * 255),
  ];
}

const rgb2hex = ([r, g, b]) =>
  "#" +
  [r, g, b]
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// Calculate a full UI theme from a background RGB color
function calculate_theme(bg_rgb) {
  const [r, g, b] = bg_rgb;
  const [h, s, l] = rgb2hsl(r, g, b);
  const is_light = l > 0.5;

  // Text: high contrast, same hue family, neutral
  const text = hsl2rgb(h, Math.min(s * 0.15, 0.1), is_light ? 0.08 : 0.92);

  // Muted: mid-tone, slightly more saturated than text
  const muted = hsl2rgb(h, Math.min(s * 0.35, 0.22), is_light ? 0.48 : 0.56);

  // Accent: hue-shifted for contrast, boosted saturation
  const accent_h = (h + 35) % 360;
  const accent_s = Math.max(s + 0.25, 0.6);
  const accent = hsl2rgb(accent_h, accent_s, is_light ? 0.38 : 0.64);

  // Panel background
  const panel_base = is_light
    ? [255, 255, 255]
    : [
        Math.round(r * 0.4 + 8),
        Math.round(g * 0.4 + 6),
        Math.round(b * 0.4 + 10),
      ];

  // Track color for sliders
  const track = hsl2rgb(h, s * 0.08, is_light ? 0.82 : 0.22);

  // Thumb background
  const thumb = is_light ? [255, 255, 255] : [240, 238, 252];

  // Control surface background
  const ctrl_base = is_light
    ? `rgba(0, 0, 0, 0.04)`
    : `rgba(255, 255, 255, 0.06)`;

  // Input bg
  const input_base = is_light
    ? `rgba(0, 0, 0, 0.03)`
    : `rgba(255, 255, 255, 0.04)`;

  return {
    text,
    muted,
    accent,
    panel_base,
    panel_a: is_light ? 0.9 : 0.93,
    track,
    thumb,
    ctrl_base,
    input_base,
    is_light,
  };
}

function apply_theme(theme) {
  const root = document.documentElement;
  const [ar, ag, ab] = theme.accent;
  const [pr, pg, pb] = theme.panel_base;
  const [tr, tg, tb] = theme.track;

  root.style.setProperty("--text", rgb2hex(theme.text));
  root.style.setProperty("--muted", rgb2hex(theme.muted));
  root.style.setProperty("--accent", rgb2hex(theme.accent));
  root.style.setProperty("--accent-r", ar);
  root.style.setProperty("--accent-g", ag);
  root.style.setProperty("--accent-b", ab);
  root.style.setProperty(
    "--panel-bg",
    `rgba(${pr}, ${pg}, ${pb}, ${theme.panel_a})`,
  );
  root.style.setProperty(
    "--track",
    `rgba(${tr}, ${tg}, ${tb}, ${theme.is_light ? 0.35 : 0.45})`,
  );
  root.style.setProperty("--thumb-bg", rgb2hex(theme.thumb));
  root.style.setProperty("--ctrl-bg", theme.ctrl_base);
  root.style.setProperty("--input-bg", theme.input_base);
  root.style.setProperty(
    "--border",
    `rgba(${ar}, ${ag}, ${ab}, ${theme.is_light ? 0.16 : 0.22})`,
  );

  // Refresh all slider fills since track color changed
  refresh_all_slider_fills();
}

function apply_theme_from_bg(rgb) {
  const theme = calculate_theme(rgb);
  apply_theme(theme);
}

let live_config = null;
let current_preset = "peony";
let custom_code = null;
let current_grid_size = 12;

const BASE_CONFIGS = {
  peony: () =>
    deep_clone(typeof FLOWER_CONFIG !== "undefined" ? FLOWER_CONFIG : {}),
  lotus: () =>
    deep_clone(typeof LOTUS_CONFIG !== "undefined" ? LOTUS_CONFIG : {}),
  rose: () => deep_clone(typeof ROSE_CONFIG !== "undefined" ? ROSE_CONFIG : {}),
  gerbera: () =>
    deep_clone(typeof GERBERA_CONFIG !== "undefined" ? GERBERA_CONFIG : {}),
  marigold: () =>
    deep_clone(typeof MARIGOLD_CONFIG !== "undefined" ? MARIGOLD_CONFIG : {}),
  sunflower: () =>
    deep_clone(typeof SUNFLOWER_CONFIG !== "undefined" ? SUNFLOWER_CONFIG : {}),
  calibrachoa: () =>
    deep_clone(
      typeof CALIBRACHOA_CONFIG !== "undefined" ? CALIBRACHOA_CONFIG : {},
    ),
  pericallis: () =>
    deep_clone(
      typeof PERICALLIS_CONFIG !== "undefined" ? PERICALLIS_CONFIG : {},
    ),
  hibiscus: () =>
    deep_clone(typeof HIBISCUS_CONFIG !== "undefined" ? HIBISCUS_CONFIG : {}),
  lily: () => deep_clone(typeof LILY_CONFIG !== "undefined" ? LILY_CONFIG : {}),
};

const CODE_PRESETS = {
  sine: "  // smooth arc — default\n  return sin(tt * PI) * width;",
  pointed:
    "  // pointed tip — lotus style\n  return pow(sin(tt * PI), 0.55) * width;",
  rose: "  // asymmetric — wider base\n  return pow(sin(tt * PI * 0.9), 0.7) * width * (1 - tt * 0.3);",
  fan: "  // wide fan base\n  return pow(sin(tt * PI * 0.7), 0.7) * width * 1.3;",
  spiky:
    "  // textured edges\n  let base = sin(tt * PI) * width;\n  let spike = sin(tt * PI * 6) * width * 0.18 * tt;\n  return base + spike;",
};

function deep_clone(config) {
  if (!config) return {};
  const fn = config.petal_shape;
  const clone = JSON.parse(
    JSON.stringify(config, (k, v) => (typeof v === "function" ? undefined : v)),
  );
  clone.petal_shape = fn || null;
  return clone;
}

window._on_sketch_ready = function () {
  window._portfolio_rot = 0.008;
  window._peonia_grid = 12;

  if (!try_restore_from_hash()) {
    load_preset("peony");
    // default to digital bg
    apply_bg_color("#04050f");
  }
};

function apply_bg_color(hex) {
  const rgb = hex2rgb(hex);
  canvas_bg_color = rgb;
  document.body.style.setProperty("--bg", hex);

  // update picker display
  const picker = document.getElementById("c-bg");
  const hex_el = document.getElementById("hex-bg");
  if (picker) picker.value = hex;
  if (hex_el) hex_el.textContent = hex;

  // recalculate entire UI theme
  apply_theme_from_bg(rgb);

  // update decorative gradient
  const deco = document.getElementById("canvas-decoration");
  if (deco) deco.style.opacity = "1";
}

function load_preset(name) {
  if (!BASE_CONFIGS[name]) return;
  current_preset = name;
  live_config = BASE_CONFIGS[name]();
  window.live_config = live_config;

  bloom = 0;
  wilt = 0;
  stem_growth = 0;
  auto_rotX = 0;
  auto_rotY = 0;
  rot_ease_in = 0;
  rot_t = 0;

  custom_code = null;
  const editor = document.getElementById("code-editor");
  if (editor) editor.value = "  return sin(tt * PI) * width;";
  hide_code_feedback();

  update_ui_from_config();
  update_preset_buttons(name);
}

function update_ui_from_config() {
  if (!live_config) return;

  set_slider("layers", live_config.total_layers, 0);
  set_slider("pet-min", live_config.petals_per_layer.min, 0);
  set_slider("pet-max", live_config.petals_per_layer.max, 0);
  set_slider("tilt-in", live_config.tilt.inner, 2);
  set_slider("tilt-out", live_config.tilt.outer, 2);
  set_slider("ruffle", live_config.ruffle_amt, 1);
  set_slider("stagger", live_config.layer_stagger || 0.4, 2);
  set_slider("len-min", live_config.len.min, 0);
  set_slider("len-max", live_config.len.max, 0);
  set_slider("wid-min", live_config.wid.min, 0);
  set_slider("wid-max", live_config.wid.max, 0);
  set_slider("bloom-speed", live_config.bloom_speed, 4);
  set_slider("bloom-delay", live_config.bloom_delay, 2);

  set_color("petal-inner", live_config.petal_color.inner);
  set_color("petal-outer", live_config.petal_color.outer);
  set_color("center-inner", live_config.center_color?.inner || [120, 80, 200]);
  set_color("center-outer", live_config.center_color?.outer || [150, 110, 240]);
  set_color("center-dot", live_config.center_dot_color || [100, 60, 180]);
  set_color("stem", live_config.stem_color || [55, 90, 40]);

  update_render_buttons(render_mode);
  set_slider("grid", current_grid_size, 0);
  set_slider("rot", window._portfolio_rot || 0.008, 3);

  sync_toggle("fx-scanlines", POST_FX.scanlines.on);
  sync_toggle("fx-aberration", POST_FX.aberration.on);
  sync_toggle("fx-glitch", POST_FX.glitch.on);
  sync_toggle("fx-grain", POST_FX.grain.on);
  sync_toggle("fx-bloom", POST_FX.bloom.on);

  set_slider("sl-alpha", POST_FX.scanlines.alpha, 0);
  set_slider("sl-spacing", POST_FX.scanlines.spacing, 0);
  set_slider("ab-offset", POST_FX.aberration.offset, 0);
  set_slider("gr-amount", POST_FX.grain.amount, 0);
  set_slider("bl-strength", POST_FX.bloom.strength, 2);
  set_slider("bl-radius", POST_FX.bloom.radius, 0);
}

function set_slider(id, val, decimals) {
  const el = document.getElementById("s-" + id);
  const vel = document.getElementById("v-" + id);
  if (el) {
    el.value = val;
    update_slider_fill(el);
  }
  if (vel) vel.textContent = Number(val).toFixed(decimals);
}

function update_slider_fill(el) {
  const min = parseFloat(el.min) || 0;
  const max = parseFloat(el.max) || 1;
  const val = parseFloat(el.value);
  const pct = ((val - min) / (max - min)) * 100;
  el.style.setProperty("--fill", pct.toFixed(1) + "%");
}

function refresh_all_slider_fills() {
  document.querySelectorAll(".ctrl-slider").forEach(update_slider_fill);
}

function set_color(id, rgb) {
  const picker = document.getElementById("c-" + id);
  const hex_el = document.getElementById("hex-" + id);
  if (!picker || !rgb) return;
  const h = rgb2hex(rgb);
  picker.value = h;
  if (hex_el) hex_el.textContent = h;
}

function sync_toggle(id, val) {
  const el = document.getElementById(id);
  if (el) el.checked = Boolean(val);
}

function update_preset_buttons(name) {
  document.querySelectorAll(".preset-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.preset === name);
  });
}

function update_render_buttons(mode) {
  document.querySelectorAll(".render-btn").forEach((b) => {
    b.classList.toggle("active", parseInt(b.dataset.mode) === mode);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Panel toggle
  const panel = document.getElementById("panel");
  const toggle_btn = document.getElementById("panel-toggle");
  const canvas_el = document.getElementById("canvas-container");

  toggle_btn.addEventListener("click", () => {
    const open = panel.classList.toggle("open");
    toggle_btn.classList.toggle("panel-open", open);
    canvas_el.classList.toggle("panel-open", open);
    toggle_btn.setAttribute("aria-expanded", open);
    toggle_btn.innerHTML = open
      ? `<svg viewBox="0 0 14 14" fill="none" stroke-width="1.5" stroke-linecap="round"><rect x="1" y="1" width="12" height="12" rx="2"/><line x1="9" y1="1" x2="9" y2="13"/></svg> Close`
      : `<svg viewBox="0 0 14 14" fill="none" stroke-width="1.5" stroke-linecap="round"><rect x="1" y="1" width="12" height="12" rx="2"/><line x1="9" y1="1" x2="9" y2="13"/></svg> Controls`;
    if (open) update_share_url();
  });

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      document
        .querySelectorAll(".tab-content")
        .forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const content = document.querySelector(
        `[data-tab-content="${btn.dataset.tab}"]`,
      );
      if (content) content.classList.add("active");
      if (btn.dataset.tab === "share") update_share_url();
    });
  });

  // Presets
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => load_preset(btn.dataset.preset));
  });

  // Reset
  document.getElementById("reset-btn")?.addEventListener("click", () => {
    load_preset(current_preset);
  });

  bind_slider(
    "layers",
    (v) => {
      if (live_config) live_config.total_layers = v;
    },
    0,
  );
  bind_slider(
    "pet-min",
    (v) => {
      if (live_config) live_config.petals_per_layer.min = v;
    },
    0,
  );
  bind_slider(
    "pet-max",
    (v) => {
      if (live_config) live_config.petals_per_layer.max = v;
    },
    0,
  );
  bind_slider(
    "tilt-in",
    (v) => {
      if (live_config) live_config.tilt.inner = v;
    },
    2,
  );
  bind_slider(
    "tilt-out",
    (v) => {
      if (live_config) live_config.tilt.outer = v;
    },
    2,
  );
  bind_slider(
    "ruffle",
    (v) => {
      if (live_config) live_config.ruffle_amt = v;
    },
    1,
  );
  bind_slider(
    "stagger",
    (v) => {
      if (live_config) live_config.layer_stagger = v;
    },
    2,
  );
  bind_slider(
    "len-min",
    (v) => {
      if (live_config) live_config.len.min = v;
    },
    0,
  );
  bind_slider(
    "len-max",
    (v) => {
      if (live_config) live_config.len.max = v;
    },
    0,
  );
  bind_slider(
    "wid-min",
    (v) => {
      if (live_config) live_config.wid.min = v;
    },
    0,
  );
  bind_slider(
    "wid-max",
    (v) => {
      if (live_config) live_config.wid.max = v;
    },
    0,
  );
  bind_slider(
    "bloom-speed",
    (v) => {
      if (live_config) live_config.bloom_speed = v;
    },
    4,
  );
  bind_slider(
    "bloom-delay",
    (v) => {
      if (live_config) live_config.bloom_delay = v;
    },
    2,
  );

  bind_color("petal-inner", (rgb) => {
    if (live_config) live_config.petal_color.inner = rgb;
  });
  bind_color("petal-outer", (rgb) => {
    if (live_config) live_config.petal_color.outer = rgb;
  });
  bind_color("center-inner", (rgb) => {
    if (live_config) live_config.center_color.inner = rgb;
  });
  bind_color("center-outer", (rgb) => {
    if (live_config) live_config.center_color.outer = rgb;
  });
  bind_color("center-dot", (rgb) => {
    if (live_config) live_config.center_dot_color = rgb;
  });
  bind_color("stem", (rgb) => {
    if (live_config) live_config.stem_color = rgb;
  });

  // Background — triggers full theme recalculation
  bind_color("bg", (rgb) => {
    canvas_bg_color = rgb;
    apply_theme_from_bg(rgb);
    // update bg CSS var too
    document.documentElement.style.setProperty("--bg", rgb2hex(rgb));
  });

  document.querySelectorAll(".render-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      render_mode = parseInt(btn.dataset.mode);
      update_render_buttons(render_mode);
    });
  });

  bind_slider(
    "grid",
    (v) => {
      current_grid_size = v;
      window._peonia_grid = v;
    },
    0,
  );
  bind_slider(
    "rot",
    (v) => {
      window._portfolio_rot = v;
    },
    3,
  );

  bind_toggle("fx-scanlines", (v) => {
    POST_FX.scanlines.on = v;
  });
  bind_toggle("fx-aberration", (v) => {
    POST_FX.aberration.on = v;
  });
  bind_toggle("fx-glitch", (v) => {
    POST_FX.glitch.on = v;
  });
  bind_toggle("fx-grain", (v) => {
    POST_FX.grain.on = v;
  });
  bind_toggle("fx-bloom", (v) => {
    POST_FX.bloom.on = v;
  });

  bind_slider(
    "sl-alpha",
    (v) => {
      POST_FX.scanlines.alpha = v;
    },
    0,
  );
  bind_slider(
    "sl-spacing",
    (v) => {
      POST_FX.scanlines.spacing = v;
    },
    0,
  );
  bind_slider(
    "ab-offset",
    (v) => {
      POST_FX.aberration.offset = v;
    },
    0,
  );
  bind_slider(
    "gr-amount",
    (v) => {
      POST_FX.grain.amount = v;
    },
    0,
  );
  bind_slider(
    "bl-strength",
    (v) => {
      POST_FX.bloom.strength = v;
    },
    2,
  );
  bind_slider(
    "bl-radius",
    (v) => {
      POST_FX.bloom.radius = v;
    },
    0,
  );

  document.querySelectorAll(".code-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = CODE_PRESETS[btn.dataset.codePreset];
      const editor = document.getElementById("code-editor");
      if (code && editor) editor.value = code;
    });
  });

  document
    .getElementById("code-apply")
    ?.addEventListener("click", apply_custom_code);
  document.getElementById("code-reset")?.addEventListener("click", () => {
    if (live_config) live_config.petal_shape = null;
    custom_code = null;
    const editor = document.getElementById("code-editor");
    if (editor) editor.value = "  return sin(tt * PI) * width;";
    hide_code_feedback();
  });

    document.getElementById("share-copy")?.addEventListener("click", () => {
        const url = get_share_url();

        // update display first
        const box = document.getElementById("share-url-display");
        if (box) box.textContent = url;

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(url).then(() => {
                const btn = document.getElementById("share-copy");
                if (btn) {
                    btn.textContent = "Copied!";
                    setTimeout(() => (btn.textContent = "Copy link"), 2000);
                }
            });
        } else {
            // HTTP fallback — select the text in the box
            if (box) {
                const range = document.createRange();
                range.selectNode(box);
                window.getSelection().removeAllRanges();
                window.getSelection().addRange(range);
            }
            const btn = document.getElementById("share-copy");
            if (btn) {
                btn.textContent = "Select + copy manually";
                setTimeout(() => (btn.textContent = "Copy link"), 3000);
            }
        }
    });

  // Init all slider fills
  refresh_all_slider_fills();
});


function bind_slider(id, callback, decimals) {
  const el = document.getElementById("s-" + id);
  const vel = document.getElementById("v-" + id);
  if (!el) return;
  el.addEventListener("input", () => {
    const v = parseFloat(el.value);
    if (vel) vel.textContent = v.toFixed(decimals);
    update_slider_fill(el);
    callback(v);
  });
}

function bind_color(id, callback) {
  const picker = document.getElementById("c-" + id);
  const hex_el = document.getElementById("hex-" + id);
  if (!picker) return;
  picker.addEventListener("input", () => {
    if (hex_el) hex_el.textContent = picker.value;
    callback(hex2rgb(picker.value));
  });
}

function bind_toggle(id, callback) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("change", () => callback(el.checked));
}


function apply_custom_code() {
  const editor = document.getElementById("code-editor");
  const err_el = document.getElementById("code-error");
  const ok_el = document.getElementById("code-ok");
  if (!editor) return;

  const body = editor.value;
  try {
    const fn = new Function(
      "tt",
      "length",
      "width",
      "const PI = Math.PI, TWO_PI = Math.PI * 2;" +
        "const sin = Math.sin, cos = Math.cos, tan = Math.tan;" +
        "const pow = Math.pow, abs = Math.abs, sqrt = Math.sqrt;" +
        "const floor = Math.floor, ceil = Math.ceil, round = Math.round;" +
        "const min = Math.min, max = Math.max;" +
        body,
    );
    const test = fn(0.5, 100, 30);
    if (typeof test !== "number" || isNaN(test))
      throw new Error("Function must return a number");

    if (live_config) {
      live_config.petal_shape = (tt, len, wid) => fn(tt, len, wid);
    }
    custom_code = body;

    if (err_el) {
      err_el.textContent = "";
      err_el.style.display = "none";
    }
    if (ok_el) {
      ok_el.textContent = "✓ Applied";
      ok_el.style.display = "block";
    }
    setTimeout(() => {
      if (ok_el) ok_el.style.display = "none";
    }, 2000);
  } catch (e) {
    if (err_el) {
      err_el.textContent = "✗ " + e.message.split("\n")[0];
      err_el.style.display = "block";
    }
    if (ok_el) ok_el.style.display = "none";
  }
}

function hide_code_feedback() {
  const err = document.getElementById("code-error");
  const ok = document.getElementById("code-ok");
  if (err) {
    err.textContent = "";
    err.style.display = "none";
  }
  if (ok) {
    ok.style.display = "none";
  }
}

function get_share_url() {
  if (!live_config) return window.location.href;
  try {
    const snap = {
      v: 2,
      preset: current_preset,
      colors: {
        pi: live_config.petal_color.inner,
        po: live_config.petal_color.outer,
        ci: live_config.center_color?.inner,
        co: live_config.center_color?.outer,
        cd: live_config.center_dot_color,
        st: live_config.stem_color,
        bg: Array.from(canvas_bg_color),
      },
      shape: {
        l: live_config.total_layers,
        pn: live_config.petals_per_layer.min,
        px: live_config.petals_per_layer.max,
        ti: live_config.tilt.inner,
        to: live_config.tilt.outer,
        r: live_config.ruffle_amt,
        s: live_config.layer_stagger,
        ln: live_config.len.min,
        lx: live_config.len.max,
        wn: live_config.wid.min,
        wx: live_config.wid.max,
        bs: live_config.bloom_speed,
        bd: live_config.bloom_delay,
      },
      render: {
        mode: render_mode,
        grid: current_grid_size,
        rot: window._portfolio_rot || 0.008,
      },
      fx: {
        sl: POST_FX.scanlines.on,
        sla: POST_FX.scanlines.alpha,
        sls: POST_FX.scanlines.spacing,
        ab: POST_FX.aberration.on,
        abo: POST_FX.aberration.offset,
        gl: POST_FX.glitch.on,
        gr: POST_FX.grain.on,
        gra: POST_FX.grain.amount,
        bl: POST_FX.bloom.on,
        bls: POST_FX.bloom.strength,
        blr: POST_FX.bloom.radius,
      },
      code: custom_code || null,
    };
    const encoded = encodeURIComponent(JSON.stringify(snap));
    return window.location.origin + window.location.pathname + "#" + encoded;
  } catch (e) {
    return window.location.href;
  }
}

function update_share_url() {
  const el = document.getElementById("share-url-display");
  if (el) el.textContent = get_share_url();
}

function try_restore_from_hash() {
  const hash = window.location.hash.slice(1);
  if (!hash) return false;
  try {
    const snap = JSON.parse(decodeURIComponent(hash));
    if (!snap || (snap.v !== 1 && snap.v !== 2)) return false;

    if (BASE_CONFIGS[snap.preset]) {
      current_preset = snap.preset;
      live_config = BASE_CONFIGS[snap.preset]();
      window.live_config = live_config;
    } else return false;

    if (snap.colors) {
      const c = snap.colors;
      if (c.pi) live_config.petal_color.inner = c.pi;
      if (c.po) live_config.petal_color.outer = c.po;
      if (c.ci && live_config.center_color)
        live_config.center_color.inner = c.ci;
      if (c.co && live_config.center_color)
        live_config.center_color.outer = c.co;
      if (c.cd) live_config.center_dot_color = c.cd;
      if (c.st) live_config.stem_color = c.st;
      if (c.bg) {
        canvas_bg_color = c.bg;
        apply_bg_color(rgb2hex(c.bg));
      }
    }
    if (snap.shape) {
      const s = snap.shape;
      if (s.l != null) live_config.total_layers = s.l;
      if (s.pn != null) live_config.petals_per_layer.min = s.pn;
      if (s.px != null) live_config.petals_per_layer.max = s.px;
      if (s.ti != null) live_config.tilt.inner = s.ti;
      if (s.to != null) live_config.tilt.outer = s.to;
      if (s.r != null) live_config.ruffle_amt = s.r;
      if (s.s != null) live_config.layer_stagger = s.s;
      if (s.ln != null) live_config.len.min = s.ln;
      if (s.lx != null) live_config.len.max = s.lx;
      if (s.wn != null) live_config.wid.min = s.wn;
      if (s.wx != null) live_config.wid.max = s.wx;
      if (s.bs != null) live_config.bloom_speed = s.bs;
      if (s.bd != null) live_config.bloom_delay = s.bd;
    }
    if (snap.render) {
      if (snap.render.mode != null) render_mode = snap.render.mode;
      if (snap.render.grid != null) {
        current_grid_size = snap.render.grid;
        window._peonia_grid = snap.render.grid;
      }
      if (snap.render.rot != null) window._portfolio_rot = snap.render.rot;
    }
    if (snap.fx) {
      const f = snap.fx;
      Object.assign(POST_FX.scanlines, {
        on: !!f.sl,
        alpha: f.sla ?? 40,
        spacing: f.sls ?? 4,
      });
      Object.assign(POST_FX.aberration, { on: !!f.ab, offset: f.abo ?? 6 });
      POST_FX.glitch.on = !!f.gl;
      Object.assign(POST_FX.grain, { on: !!f.gr, amount: f.gra ?? 2 });
      Object.assign(POST_FX.bloom, {
        on: !!f.bl,
        strength: f.bls ?? 0.5,
        radius: f.blr ?? 8,
      });
    }
    if (snap.code) {
      custom_code = snap.code;
      const editor = document.getElementById("code-editor");
      if (editor) {
        editor.value = snap.code;
        setTimeout(apply_custom_code, 200);
      }
    }

    setTimeout(() => {
      update_ui_from_config();
      update_preset_buttons(current_preset);
      update_render_buttons(render_mode);
    }, 150);

    return true;
  } catch (e) {
    console.warn("Could not restore from hash:", e);
    return false;
  }
}

// Export grid size for rendering.js
window._peonia_grid = 12;
