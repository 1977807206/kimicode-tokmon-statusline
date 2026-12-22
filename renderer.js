// Tokmon 状态栏 · KimiCode+ 桌面版
// 移植自 kimi-quota-statusline (OrderG-X/kimi-quota-statusline, MIT)
// 挂载在 Kimi Code Desktop 对话输入框下方，数据来自 KimiCode+ 核心与官方前端状态。

const SETTINGS_KEY = "tokmon.settings.v1";
const SETTINGS_EVENT = "tokmon-statusline:settings";
const PRICES_KEY = "npnvcy.afgfitmg.prices";
const PRICES_EVENT = "tokmon-statusline:prices";
const BAR_HEIGHT = 18;
const QUOTA_REFRESH_MS = 60_000;
const MAGPIE_REFRESH_MS = 20_000;
const TURNS_REFRESH_MS = 2_000;
const BRANCH_REFRESH_MS = 60_000;
const QUOTA_STALE_MS = 10 * 60_000;
const REQUEST_TIMEOUT_MS = 12_000;
const QUOTA_TIMEOUT_MS = 32_000;

// 内置模型单价（USD / 百万 token），初始值取自本地 Magpie 内置 models.dev 目录与实际用量记录；
// 可在插件设置页编辑，或从本地 Magpie 调用记录重新推算。没有单价的调用记为未计价。
const FX_DEFAULT = 7.2;
const PEAK_FACTOR = 2;
const PEAK_TYPES = new Set(["", "deepseek", "weekdays", "ollama"]);
// 中国法定节假日（与 Magpie 内置的 2026 年列表一致）；缺省年份不排除节假日。
const CN_HOLIDAYS_2026 = new Set([
  "01-01", "01-02", "01-03",
  "02-15", "02-16", "02-17", "02-18", "02-19", "02-20", "02-21", "02-22", "02-23",
  "04-04", "04-05", "04-06",
  "05-01", "05-02", "05-03", "05-04", "05-05",
  "06-19", "06-20", "06-21",
  "09-25", "09-26", "09-27",
  "10-01", "10-02", "10-03", "10-04", "10-05", "10-06", "10-07",
]);
const DEFAULT_PRICE_MODELS = {
  "k3.2-flash": { input: 0.2778, cacheRead: 0.0056, cacheWrite: 0.2778, output: 1.1111 },
  "kimi-k3.2-flash": { input: 0.2778, cacheRead: 0.0056, cacheWrite: 0.2778, output: 1.1111 },
  "k3.1-pro": { input: 2, cacheRead: 0.2, cacheWrite: 2, output: 10 },
  "kimi-k3.1-pro": { input: 2, cacheRead: 0.2, cacheWrite: 2, output: 10 },
  "k3": { input: 3, cacheRead: 0.3, cacheWrite: 3, output: 15 },
  "kimi-k3": { input: 3, cacheRead: 0.3, cacheWrite: 3, output: 15 },
  "deepseek-v4.1-flash": { input: 0.15, cacheRead: 0.003, cacheWrite: 0, output: 0.6, peak: "deepseek" },
  "kimi-k2.6": { input: 0.95, cacheRead: 0.16, cacheWrite: 0, output: 4 },
  "kimi-k2.5": { input: 0.6, cacheRead: 0.1, cacheWrite: 0, output: 3 },
  "kimi-for-coding": { input: 1.8056, cacheRead: 0.1806, cacheWrite: 0, output: 3.1481 },
  "kimi-k2.8-preview": { input: 1.8056, cacheRead: 0.1806, cacheWrite: 0, output: 3.1481 },
};

function isPeakAt(peak, timeMs) {
  if (!peak || !PEAK_TYPES.has(peak) || peak === "" || !Number.isFinite(timeMs)) return false;
  const d = new Date(timeMs);
  const weekday = d.getUTCDay();
  if (weekday === 0 || weekday === 6) return false;
  const hour = d.getUTCHours();
  if (peak === "ollama") return hour >= 12 && hour < 18;
  if (!((hour >= 1 && hour < 4) || (hour >= 6 && hour < 10))) return false;
  if (peak === "deepseek" && d.getUTCFullYear() === 2026 && CN_HOLIDAYS_2026.has(d.toISOString().slice(5, 10))) return false;
  return true;
}

function num0(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function normalizePriceConfig(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const fxValue = Number(source.fx);
  const fx = Number.isFinite(fxValue) && fxValue > 0 ? fxValue : FX_DEFAULT;
  const srcModels = source.models && typeof source.models === "object" && !Array.isArray(source.models)
    ? source.models
    : DEFAULT_PRICE_MODELS;
  const models = {};
  for (const [key, value] of Object.entries(srcModels)) {
    const name = String(key || "").trim().toLowerCase();
    if (!name || !value || typeof value !== "object") continue;
    const peak = typeof value.peak === "string" && PEAK_TYPES.has(value.peak) ? value.peak : "";
    const price = {
      input: num0(value.input),
      cacheRead: num0(value.cacheRead),
      cacheWrite: num0(value.cacheWrite),
      output: num0(value.output),
      peak,
    };
    if (price.input <= 0 && price.cacheRead <= 0 && price.cacheWrite <= 0 && price.output <= 0) continue;
    models[name] = price;
  }
  for (const [key, value] of Object.entries(DEFAULT_PRICE_MODELS)) {
    const name = String(key || "").trim().toLowerCase();
    if (!name || models[name] || !value || typeof value !== "object") continue;
    const peak = typeof value.peak === "string" && PEAK_TYPES.has(value.peak) ? value.peak : "";
    const price = {
      input: num0(value.input),
      cacheRead: num0(value.cacheRead),
      cacheWrite: num0(value.cacheWrite),
      output: num0(value.output),
      peak,
    };
    if (price.input <= 0 && price.cacheRead <= 0 && price.cacheWrite <= 0 && price.output <= 0) continue;
    models[name] = price;
  }
  return { fx, models };
}

function modelCandidates(rawModel) {
  const list = [];
  const add = (value) => {
    const key = String(value || "").trim().toLowerCase();
    if (key && !list.includes(key)) list.push(key);
  };
  let model = String(rawModel || "").trim().toLowerCase();
  add(model);
  if (model.startsWith("magpie/")) {
    model = model.slice(7);
    add(model);
  }
  const parts = model.split("/").filter(Boolean);
  if (parts.length) {
    add(parts[parts.length - 1]);
    if (parts.length > 1) add(parts.slice(1).join("/"));
  }
  return list;
}

function lookupPrice(models, rawModel) {
  if (!models) return null;
  for (const candidate of modelCandidates(rawModel)) {
    const price = models[candidate];
    if (price) return price;
  }
  return null;
}

const SINGLETON = Symbol.for("local.tokmon-statusline.singleton");

const DEFAULTS = {
  visible: true,
  quota: true,
  sessionTokens: true,
  tps: true,
  cost: true,
  model: true,
  context: true,
  permission: true,
  modes: true,
  location: true,
  branch: true,
  background: true,
};

const CSS = `
.tkm-bar[hidden]{display:none!important}
html.tkm-raised .composer{padding-bottom:calc(12px + var(--tkm-bar-h,${BAR_HEIGHT}px))!important}
.tkm-bar{position:fixed;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:0;row-gap:3px;width:max-content;max-width:calc(100vw - 24px);min-height:${BAR_HEIGHT}px;height:auto;padding:2px 10px;font:500 11px/1 var(--font-ui,"Segoe UI","Microsoft YaHei",system-ui,sans-serif);color:var(--color-text-secondary,#5c6370);background:color-mix(in srgb,var(--color-surface,#ffffff) 90%,transparent);border:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.28)) 72%,transparent);border-radius:9px;box-shadow:0 1px 6px rgba(0,0,0,.10);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);white-space:nowrap;overflow:hidden;user-select:none;pointer-events:auto;z-index:1}
.tkm-bar *{box-sizing:border-box}
.tkm-unit{display:inline-flex;align-items:center;flex:0 0 auto;max-width:100%;min-width:0;line-height:1}
.tkm-item{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;line-height:1;min-width:0}
.tkm-sep{flex:0 0 auto;width:1px;height:10px;background:color-mix(in srgb,var(--color-text-muted,#888) 55%,transparent);opacity:.9;margin:0 7px}
.tkm-muted{color:var(--color-text-muted,var(--color-text-secondary,#7a8190))}
.tkm-ok{color:var(--color-success,#2f9e6a)}
.tkm-warn{color:var(--color-warning,#b7791f)}
.tkm-danger{color:var(--color-danger,#c64b52)}
.tkm-stale{opacity:.55}
.tkm-perm{font-weight:700;letter-spacing:.03em;font-size:10.5px}
.tkm-perm.tkm-danger{color:light-dark(#c64b52,#ff8a8f)}
.tkm-perm.tkm-warn{color:light-dark(#b7791f,#f0b84f)}
.tkm-perm.tkm-muted{color:var(--color-text-secondary,#64748b)}
.tkm-perm.tkm-blue{color:#4FA8FF}
.tkm-model{max-width:220px;overflow:hidden;text-overflow:ellipsis;font-weight:600;color:light-dark(#6d4bd8,#b9a6ff)}
.tkm-context{font-weight:600}
.tkm-context.tkm-ctx-green{color:light-dark(#1f8a5b,#5fd39a)}
.tkm-context.tkm-ctx-blue{color:#4FA8FF}
.tkm-context.tkm-ctx-warn{color:light-dark(#b7791f,#f0b84f)}
.tkm-context.tkm-ctx-red{color:light-dark(#c64b52,#ff8a8f)}
.tkm-tokens{font-weight:600;color:light-dark(#1f78d1,#7cc0ff)}
.tkm-cost{font-weight:600;color:light-dark(#b7791f,#f0b84f)}
.tkm-tps{font-weight:600;color:light-dark(#1f8a5b,#6fd99f)}
.tkm-bg{font-weight:600;color:light-dark(#c05a1a,#ffa45e)}
.tkm-loc{color:light-dark(#64748b,#a9b7c8);gap:0}
.tkm-loc-sep{white-space:pre}
.tkm-loc-session{display:inline-block;max-width:220px;overflow:hidden;text-overflow:ellipsis;font-weight:600;color:#4FA8FF}
.tkm-branch{font-weight:600;color:light-dark(#b0428f,#f08fd0)}
.tkm-quota{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto}
.tkm-quota-label{font-weight:600;color:var(--color-text-secondary,#5c6370);font-size:10.5px}
.tkm-cells{display:inline-flex;align-items:center;gap:1px;height:7px;flex:0 0 auto}
.tkm-cell{width:3px;height:7px;border-radius:1px;background:color-mix(in srgb,var(--color-text-muted,#888) 24%,transparent)}
.tkm-cell.tkm-ok{background:var(--color-success,#2f9e6a)}
.tkm-cell.tkm-warn{background:var(--color-warning,#c58a1f)}
.tkm-cell.tkm-danger{background:var(--color-danger,#d04b52)}
.tkm-quota-pct{font-variant-numeric:tabular-nums;font-weight:600;font-size:10.5px}
.tkm-quota-reset{font-variant-numeric:tabular-nums;font-size:10px;color:var(--color-text-muted,var(--color-text-secondary,#7a8190))}
.tkm-num{font-variant-numeric:tabular-nums}
.tkm-badge{flex:0 0 auto;padding:1px 4px;border-radius:4px;font-size:9.5px;font-weight:700;letter-spacing:.03em;line-height:11px}
.tkm-badge-plan{color:var(--color-text,#333);background:color-mix(in srgb,var(--color-text-muted,#888) 20%,transparent)}
.tkm-badge-swarm{color:#fff;background:#4FA8FF}
.tkm-badge-tower{color:#fff;background:#8b5cf6}
.tkm-busy .tkm-tps-val{animation:tkm-pulse 1s ease-in-out infinite}
@keyframes tkm-pulse{0%,100%{opacity:1}50%{opacity:.45}}
`;

function normalizeSettings(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const out = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (typeof source[key] === "boolean") out[key] = source[key];
  }
  return out;
}

function getStore(name) {
  try {
    const app = document.querySelector("#app");
    const pinia = app && app.__vue_app__ && app.__vue_app__.config
      ? app.__vue_app__.config.globalProperties.$pinia
      : null;
    if (!pinia || !pinia._s) return null;
    return pinia._s.get(name) || null;
  } catch {
    return null;
  }
}

function num(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function compact(value) {
  if (!Number.isFinite(value)) return "—";
  const n = Math.max(0, value);
  if (n >= 1e6) {
    const text = (n / 1e6).toFixed(2);
    return text.replace(/\.?0+$/, "") + "M";
  }
  if (n >= 1e3) {
    const text = (n / 1e3).toFixed(1);
    return text.replace(/\.0$/, "") + "k";
  }
  return String(Math.round(n));
}

function compactLimit(value) {
  if (!Number.isFinite(value)) return "—";
  if (value >= 1048576) {
    const mib = value / 1048576;
    if (Math.abs(mib - Math.round(mib)) < 0.02) return `${Math.round(mib)}M`;
  }
  return compact(value);
}

function formatCountdown(resetAt) {
  const at = Date.parse(resetAt || "");
  if (!Number.isFinite(at)) return "";
  const left = at - Date.now();
  if (left <= 0) return "即将重置";
  const totalMinutes = Math.max(1, Math.floor(left / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d${hours}h`;
  if (hours > 0) return `${hours}h${minutes}m`;
  return `${minutes}m`;
}

function formatLocalTime(iso) {
  const at = Date.parse(iso || "");
  if (!Number.isFinite(at)) return "";
  const d = new Date(at);
  const pad = (v) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function levelOf(ratio) {
  if (ratio >= 0.8) return "tkm-danger";
  if (ratio >= 0.5) return "tkm-warn";
  return "tkm-ok";
}

function shortWorkdir(cwd) {
  const raw = typeof cwd === "string" ? cwd.trim() : "";
  if (!raw) return "";
  const normalized = raw.replace(/\\/g, "/").replace(/\/+$/, "");
  if (!normalized) return raw;
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length <= 2) return normalized;
  return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
}

function normalizePath(path) {
  return String(path || "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
}

function windowSlotFromKey(key) {
  const lower = String(key || "").toLowerCase();
  if (lower.includes("5h") || lower.includes("five")) return ["five", false];
  if (lower.includes("week") || lower.includes("7d")) return ["week", false];
  if (lower.includes("month")) return ["month", lower.includes("code")];
  return [null, false];
}

// quota.balances -> {five, week, month, observedAt}
function parseBalanceQuota(data) {
  const out = { five: null, week: null, month: null, observedAt: 0 };
  const code = data && data.kimiCode;
  if (!code || !Array.isArray(code.windows)) return out;
  let monthTotal = null;
  let monthCode = null;
  for (const win of code.windows) {
    const ratio = num(win && win.usedRatio);
    if (ratio === null || ratio < 0) continue;
    const [slot, isCode] = windowSlotFromKey(win.key);
    if (!slot) continue;
    const entry = { ratio: clamp01(ratio), resetAt: win.resetAt || "" };
    if (slot === "month") {
      if (isCode) monthCode = entry; else monthTotal = entry;
    } else {
      out[slot] = entry;
    }
  }
  out.month = monthTotal || monthCode;
  const observed = Date.parse((code && code.observedAt) || "");
  if (Number.isFinite(observed)) out.observedAt = observed;
  return out;
}

// cache.summary.quota.value.quota.usages -> {five, week, month}
function parseSummaryQuota(summary) {
  const out = { five: null, week: null, month: null };
  const state = summary && summary.quota && summary.quota.state;
  if (state !== "AVAILABLE" && state !== "EXHAUSTED") return out;
  const usages = summary && summary.quota && summary.quota.value && summary.quota.value.quota && summary.quota.value.quota.usages;
  if (!usages || typeof usages !== "object") return out;
  let monthTotal = null;
  let monthCode = null;
  for (const [key, win] of Object.entries(usages)) {
    const ratio = num(win && win.usedRatio);
    if (ratio === null || ratio < 0) continue;
    const [slot, isCode] = windowSlotFromKey(key);
    if (!slot) continue;
    const entry = { ratio: clamp01(ratio), resetAt: win.resetAt || "" };
    if (slot === "month") {
      if (isCode) monthCode = entry; else monthTotal = entry;
    } else {
      out[slot] = entry;
    }
  }
  out.month = monthTotal || monthCode;
  return out;
}

function modelMatches(stepModel, row) {
  const raw = String(stepModel || "").toLowerCase();
  if (!raw.startsWith("magpie/")) return false;
  const tail = raw.split("/").filter(Boolean).pop() || raw;
  const candidates = [row && row.served, row && row.model, row && row.req]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());
  return candidates.some((value) => value === tail || value.endsWith("/" + tail));
}

function preferredModelName(stepModel, row) {
  if (row && row.model_name) return String(row.model_name);
  if (row && row.model) return String(row.model);
  const raw = String(stepModel || "");
  return raw.split("/").filter(Boolean).pop() || raw || "未知模型";
}

function modelNameOf(stepModel) {
  const raw = String(stepModel || "");
  return raw.split("/").filter(Boolean).pop() || raw || "未知模型";
}

function hasAnyQuota(quota) {
  return Boolean(quota && (quota.five || quota.week || quota.month));
}

function createBar(ctx, container, getSettings) {
  const doc = container.ownerDocument || document;
  try {
    const previous = globalThis[SINGLETON];
    if (typeof previous === "function" && previous !== cleanupRef.value) previous();
    // 清理重装/更新后可能遗留的旧状态条节点
    for (const stale of Array.from(doc.querySelectorAll(".tkm-bar"))) {
      const holder = stale.closest && stale.closest(".ekdp-slot-floating");
      if (holder && holder.parentElement !== container) holder.remove();
      else if (stale.parentElement !== container) stale.remove();
    }
  } catch { /* ignore */ }
  const style = doc.createElement("style");
  style.textContent = CSS;
  container.appendChild(style);

  const bar = doc.createElement("div");
  bar.className = "tkm-bar";
  bar.setAttribute("role", "status");
  bar.setAttribute("aria-label", "Tokmon 状态栏");
  container.appendChild(bar);

  function el(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setText(node, text) {
    if (!node) return;
    if (node.textContent !== text) node.textContent = text;
  }

  function setTitle(node, text) {
    if (!node) return;
    if (node.title !== text) node.title = text;
  }

  function setDisplay(node, show) {
    if (!node) return;
    const next = show ? "" : "none";
    if (node.style.display !== next) node.style.display = next;
  }

  function setClass(node, name) {
    if (!node || node.__tkmClass === name) return;
    node.__tkmClass = name;
    node.className = name;
  }

  /* ── 节点 ─────────────────────────────────────────────── */
  const permEl = el("span", "tkm-item tkm-perm");
  const modelEl = el("span", "tkm-item tkm-model");
  const ctxEl = el("span", "tkm-item tkm-num tkm-context");
  const modesEl = el("span", "tkm-item");
  const modeBadges = {
    plan: el("span", "tkm-badge tkm-badge-plan", "PLAN"),
    swarm: el("span", "tkm-badge tkm-badge-swarm", "SWARM"),
    tower: el("span", "tkm-badge tkm-badge-tower", "TOWER"),
  };
  modesEl.append(modeBadges.plan, modeBadges.swarm, modeBadges.tower);

  function buildQuotaSlot(label) {
    const wrap = el("span", "tkm-quota");
    const labelEl = el("span", "tkm-quota-label", label);
    const cellsEl = el("span", "tkm-cells");
    const cells = [];
    for (let i = 0; i < 6; i += 1) {
      const cell = el("span", "tkm-cell");
      cells.push(cell);
      cellsEl.appendChild(cell);
    }
    const pctEl = el("span", "tkm-quota-pct");
    const resetEl = el("span", "tkm-quota-reset");
    wrap.append(labelEl, cellsEl, pctEl, resetEl);
    return { wrap, cells, pctEl, resetEl };
  }
  const quotaSlots = {
    five: buildQuotaSlot("5h"),
    week: buildQuotaSlot("7d"),
    month: buildQuotaSlot("月"),
  };

  const tokensEl = el("span", "tkm-item tkm-num tkm-tokens");
  const costEl = el("span", "tkm-item tkm-num tkm-cost");
  const tpsEl = el("span", "tkm-item tkm-num tkm-tps");
  const tpsValEl = el("span", "tkm-tps-val");
  tpsEl.appendChild(tpsValEl);

  const bgEl = el("span", "tkm-item tkm-num tkm-bg");
  const locEl = el("span", "tkm-item tkm-loc");
  const locPathEl = el("span", "tkm-loc-path");
  const locSepEl = el("span", "tkm-loc-sep", "  ");
  const locSessionEl = el("span", "tkm-loc-session");
  locEl.append(locPathEl, locSepEl, locSessionEl);
  const branchEl = el("span", "tkm-item tkm-num tkm-branch");

  const units = [];
  function addUnit(node) {
    const sep = el("span", "tkm-sep");
    const wrap = el("span", "tkm-unit");
    wrap.append(sep, node);
    bar.append(wrap);
    units.push({ node, sep, wrap });
    return node;
  }
  addUnit(permEl);
  addUnit(modelEl);
  addUnit(ctxEl);
  addUnit(modesEl);
  addUnit(quotaSlots.five.wrap);
  addUnit(quotaSlots.week.wrap);
  addUnit(quotaSlots.month.wrap);
  addUnit(tokensEl);
  addUnit(costEl);
  addUnit(tpsEl);
  addUnit(bgEl);
  addUnit(locEl);
  addUnit(branchEl);

  function applyUnits(flags) {
    let anyVisible = false;
    for (let i = 0; i < units.length; i += 1) {
      const show = Boolean(flags[i]);
      const unit = units[i];
      setDisplay(unit.wrap, show);
      setDisplay(unit.sep, show && anyVisible);
      if (show) anyVisible = true;
    }
    return anyVisible;
  }

  /* ── 主题 ─────────────────────────────────────────────── */
  function applyTheme() {
    try {
      const theme = ctx.ui && typeof ctx.ui.theme === "function" ? ctx.ui.theme() : null;
      if (theme && theme.tokens) {
        for (const [key, value] of Object.entries(theme.tokens)) {
          if (typeof value === "string" && value.startsWith("--")) {
            bar.style.setProperty(key, value);
          }
        }
      }
    } catch { /* ignore theme errors */ }
  }
  applyTheme();
  let themeSub = null;
  try {
    if (ctx.ui && typeof ctx.ui.onThemeChange === "function") {
      themeSub = ctx.ui.onThemeChange(() => applyTheme());
    }
  } catch { /* ignore */ }

  /* ── 状态 ─────────────────────────────────────────────── */
  const cleanupRef = { value: null };
  let alive = true;
  let settings = normalizeSettings(getSettings());
  let priceConfig = normalizePriceConfig(null);
  let geometryVisible = false;
  let hasContent = false;
  let branchSupported = true;
  let branchBusy = false;
  let turnsBusy = false;
  let quotaBusy = false;
  let magpieBusy = false;
  let summarySeeded = false;
  let logs = new Map();
  const aborters = new Set();

  const state = {
    sid: "",
    turns: null,
    turnsSid: "",
    turnsComplete: false,
    turnsTruncated: false,
    turnsFetchedAt: 0,
    balanceQuota: { five: null, week: null, month: null, observedAt: 0 },
    summaryQuota: { five: null, week: null, month: null },
    branch: null,
    branchCwd: "",
    branchAt: 0,
    branchDisabled: false,
    magpieBaseUrl: "http://127.0.0.1:3425",
    magpieRows: [],
    magpieLoadedAt: 0,
    magpieFailed: false,
    errors: {},
  };

  function noteError(tag, error) {
    const text = String((error && error.message) || error || "");
    state.errors[tag] = text;
    if (logs.get(tag) !== text) {
      logs.set(tag, text);
      try { ctx.log("warn", `Tokmon 状态栏：${tag} 读取失败：${text}`); } catch { /* ignore */ }
    }
  }

  function clearError(tag) {
    if (tag in state.errors) delete state.errors[tag];
    if (logs.has(tag)) logs.delete(tag);
  }

  function request(action, params, timeoutMs) {
    const controller = new AbortController();
    aborters.add(controller);
    const timer = setTimeout(() => controller.abort(), timeoutMs || REQUEST_TIMEOUT_MS);
    const promise = ctx.core.request(action, params, { signal: controller.signal });
    return Promise.resolve(promise).finally(() => {
      clearTimeout(timer);
      aborters.delete(controller);
    });
  }

  function netFetch(url, init, timeoutMs) {
    if (!ctx.net || typeof ctx.net.fetch !== "function") {
      return Promise.reject(new Error("插件缺少网络访问能力"));
    }
    const controller = new AbortController();
    aborters.add(controller);
    const timer = setTimeout(() => controller.abort(), timeoutMs || REQUEST_TIMEOUT_MS);
    return Promise.resolve(ctx.net.fetch(url, init || { method: "GET" }, { signal: controller.signal })).finally(() => {
      clearTimeout(timer);
      aborters.delete(controller);
    });
  }

  const MAGPIE_PAGE_LIMIT = 500;
  const MAGPIE_MAX_PAGES = 24;
  function refreshMagpie() {
    if (!alive || magpieBusy) return;
    magpieBusy = true;
    const base = String(state.magpieBaseUrl || "http://127.0.0.1:3425").replace(/\/+$/, "");
    const collected = [];
    const fetchPage = (offset) =>
      netFetch(`${base}/v1/magpie/usage/requests?period=7d&limit=${MAGPIE_PAGE_LIMIT}&offset=${offset}`, { method: "GET" }, 15000)
        .then((res) => {
          if (!alive) return collected;
          if (!res || res.status !== 200) throw new Error(`HTTP ${res && res.status}`);
          let data = null;
          try { data = JSON.parse(res.body || ""); } catch { throw new Error("Magpie 返回不是有效 JSON"); }
          const rows = Array.isArray(data && data.rows) ? data.rows : [];
          collected.push(...rows);
          const pages = offset / MAGPIE_PAGE_LIMIT + 1;
          if (rows.length < MAGPIE_PAGE_LIMIT || pages >= MAGPIE_MAX_PAGES) return collected;
          return fetchPage(offset + MAGPIE_PAGE_LIMIT);
        });
    fetchPage(0)
      .then((rows) => {
        if (!alive) return;
        const seen = new Set();
        const deduped = [];
        for (const row of rows) {
          if (!row || typeof row !== "object") continue;
          const key = row.route_id;
          if (key !== undefined && key !== null) {
            if (seen.has(key)) continue;
            seen.add(key);
          }
          deduped.push(row);
        }
        state.magpieRows = deduped;
        state.magpieLoadedAt = Date.now();
        state.magpieFailed = false;
        clearError("magpie.requests");
        render();
      })
      .catch((error) => {
        if (!alive) return;
        state.magpieFailed = true;
        noteError("magpie.requests", error);
      })
      .finally(() => { magpieBusy = false; });
  }

  function activeSessionId() {
    try {
      if (typeof ctx.activeSessionId === "function") {
        const id = ctx.activeSessionId();
        if (id) return id;
      }
    } catch { /* ignore */ }
    const sessions = getStore("kimi.sessions");
    return (sessions && sessions.activeSessionId) || "";
  }

  /* ── 取数 ─────────────────────────────────────────────── */
  const TURNS_PAGE_LIMIT = 100;
  const TURNS_MAX_PAGES = 60;
  function fetchTurnsPage(sid, before) {
    const params = before ? { id: sid, limit: TURNS_PAGE_LIMIT, before } : { id: sid, limit: TURNS_PAGE_LIMIT };
    return request("cache.turns", params, 8000);
  }

  // 首次加载某会话时从最新页不断向前翻页，取完整段会话（返回升序 steps）
  function fetchAllTurns(sid) {
    const collected = [];
    let pages = 0;
    const fetchOlder = (before) => fetchTurnsPage(sid, before).then((page) => {
      if (!Array.isArray(page) || !page.length) return { steps: collected, truncated: false };
      collected.unshift(...page);
      pages += 1;
      if (page.length < TURNS_PAGE_LIMIT) return { steps: collected, truncated: false };
      const oldest = page[0] && page[0].at;
      if (!oldest || oldest === before) return { steps: collected, truncated: false };
      if (pages >= TURNS_MAX_PAGES) return { steps: collected, truncated: true };
      return fetchOlder(oldest);
    });
    return fetchOlder("");
  }

  function mergeTurnsPage(existing, page) {
    const seen = new Set();
    for (const step of existing) {
      if (step && step.stepId) seen.add(step.stepId);
    }
    const merged = existing.slice();
    let added = 0;
    for (const step of page) {
      if (!step || !step.stepId || seen.has(step.stepId)) continue;
      seen.add(step.stepId);
      merged.push(step);
      added += 1;
    }
    if (added) merged.sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
    return { merged, added };
  }

  function fullLoadTurns(sid) {
    return fetchAllTurns(sid).then(({ steps, truncated }) => {
      if (!alive || state.sid !== sid) return;
      state.turns = steps;
      state.turnsSid = sid;
      state.turnsComplete = true;
      state.turnsTruncated = truncated;
      state.turnsFetchedAt = Date.now();
      clearError("cache.turns");
      render();
    });
  }

  function incrementalTurns(sid) {
    return fetchTurnsPage(sid).then((page) => {
      if (!alive || state.sid !== sid) return;
      if (!Array.isArray(page) || !page.length) {
        state.turnsFetchedAt = Date.now();
        render();
        return;
      }
      const existing = Array.isArray(state.turns) ? state.turns : [];
      const { merged, added } = mergeTurnsPage(existing, page);
      const oldestPageAt = page[0] && page[0].at;
      const newestExistingAt = existing.length ? existing[existing.length - 1].at : "";
      const gapped = added >= page.length && page.length >= TURNS_PAGE_LIMIT
        && oldestPageAt && newestExistingAt && String(oldestPageAt) > String(newestExistingAt);
      if (gapped) return fullLoadTurns(sid);
      state.turns = merged;
      state.turnsFetchedAt = Date.now();
      clearError("cache.turns");
      render();
    });
  }

  function refreshTurns(sid, force) {
    if (!alive || !sid) return;
    if (turnsBusy) return;
    if (!force && state.turnsSid === sid && Date.now() - state.turnsFetchedAt < TURNS_REFRESH_MS - 50) return;
    turnsBusy = true;
    const sameSession = state.turnsSid === sid && Array.isArray(state.turns) && state.turnsComplete;
    (sameSession ? incrementalTurns(sid) : fullLoadTurns(sid))
      .catch((error) => noteError("cache.turns", error))
      .finally(() => { turnsBusy = false; });
  }

  function seedSummaryQuota() {
    if (summarySeeded || !alive) return;
    summarySeeded = true;
    request("cache.summary", undefined, 8000)
      .then((summary) => {
        if (!alive || !summary) return;
        const parsed = parseSummaryQuota(summary);
        if (hasAnyQuota(parsed)) {
          state.summaryQuota = parsed;
          render();
        }
      })
      .catch(() => {});
  }

  function refreshQuota() {
    if (!alive || quotaBusy) return;
    quotaBusy = true;
    request("quota.balances", { refresh: true }, QUOTA_TIMEOUT_MS)
      .then((data) => {
        if (!alive || !data) return;
        const parsed = parseBalanceQuota(data);
        const base = data && data.magpie && typeof data.magpie.baseUrl === "string" ? data.magpie.baseUrl.trim() : "";
        if (base && base !== state.magpieBaseUrl) state.magpieBaseUrl = base;
        if (hasAnyQuota(parsed)) {
          state.balanceQuota = parsed;
          clearError("quota.balances");
          render();
        }
        if (!state.magpieLoadedAt && !magpieBusy) refreshMagpie();
      })
      .catch((error) => noteError("quota.balances", error))
      .finally(() => { quotaBusy = false; });
  }

  function refreshBranch(cwd) {
    if (!alive || !settings.branch || branchSupported === false) return;
    if (!cwd) {
      state.branch = null;
      return;
    }
    const norm = normalizePath(cwd);
    if (branchBusy) return;
    if (state.branchCwd === norm && Date.now() - state.branchAt < BRANCH_REFRESH_MS) return;
    branchBusy = true;
    request("workspace.worktrees", { path: cwd, includeStatus: false }, 8000)
      .then((data) => {
        if (!alive) return;
        state.branchCwd = norm;
        state.branchAt = Date.now();
        const list = Array.isArray(data && data.worktrees) ? data.worktrees : [];
        if (!list.length) {
          state.branch = { text: "", title: data && data.isGitRepo ? "未找到 Git 工作树" : "当前目录不在 Git 仓库中" };
          clearError("workspace.worktrees");
          render();
          return;
        }
        const repoRoot = normalizePath(data && data.repoRoot);
        const match = list.find((item) => normalizePath(item && item.path) === norm)
          || list.find((item) => normalizePath(item && item.path) === repoRoot)
          || list[0];
        let text = "";
        if (match && match.branch) text = match.branch;
        else if (match && match.detached && match.head) text = String(match.head).slice(0, 7);
        state.branch = {
          text,
          title: match ? `Git 分支：${text || "（分离头指针）"} · ${match.path || ""}` : "Git 分支",
        };
        clearError("workspace.worktrees");
        render();
      })
      .catch((error) => {
        state.branchCwd = norm;
        state.branchAt = Date.now();
        const text = String((error && error.message) || error || "");
        if ((error && error.status === 403) || /CAPABILITY_DENIED|PLUGIN_PRIVILEGE_DENIED|not supported|unsupported/i.test(text)) {
          branchSupported = false;
          state.branchDisabled = true;
        }
        noteError("workspace.worktrees", error);
      })
      .finally(() => { branchBusy = false; });
  }

  function resolveMagpieSteps(steps) {
    const rows = Array.isArray(state.magpieRows) ? state.magpieRows.filter((row) => row && typeof row === "object") : [];
    const ready = state.magpieLoadedAt > 0;
    const used = new Set();
    const out = [];
    for (const step of steps) {
      if (!step || typeof step !== "object") { out.push({ step, row: null }); continue; }
      const rawModel = String(step.model || "");
      if (!ready || !rawModel.startsWith("magpie/")) { out.push({ step, row: null }); continue; }
      const stepIn = (num(step.inputOther) || 0) + (num(step.inputCacheRead) || 0) + (num(step.inputCacheCreation) || 0);
      const stepOut = num(step.output) || 0;
      const stepTime = Date.parse(step.at || "");
      let best = null;
      for (const row of rows) {
        if (used.has(row)) continue;
        const rowIn = (num(row.in) || 0) + (num(row.cache_read) || 0) + (num(row.cache_write) || 0);
        if (rowIn !== stepIn) continue;
        if ((num(row.out) || 0) !== stepOut) continue;
        if (!modelMatches(rawModel, row)) continue;
        const rowStart = Date.parse(row.t || "");
        if (!Number.isFinite(rowStart) || !Number.isFinite(stepTime)) continue;
        const ms = num(row.ms) || 0;
        const dt = Math.min(Math.abs(stepTime - (rowStart + ms)), Math.abs(stepTime - rowStart));
        if (dt > 180000) continue;
        if (!best || dt < best.dt) best = { row, dt };
      }
      if (best) { used.add(best.row); out.push({ step, row: best.row }); }
      else out.push({ step, row: null });
    }
    return out;
  }

  // 已匹配到 Magpie 的行时，用其真实 in/cache_read/cache_write/out（Kimi Code 对部分路由不上报缓存）
  function stepMetrics(step, row) {
    if (row) {
      return {
        inputOther: num(row.in) || 0,
        cacheRead: num(row.cache_read) || 0,
        cacheCreation: num(row.cache_write) || 0,
        output: num(row.out) || 0,
      };
    }
    return {
      inputOther: num(step.inputOther) || 0,
      cacheRead: num(step.inputCacheRead) || 0,
      cacheCreation: num(step.inputCacheCreation) || 0,
      output: num(step.output) || 0,
    };
  }

  function computeCost(resolvedList, subCount) {
    if (!Array.isArray(resolvedList) || !resolvedList.length) return null;
    const config = normalizePriceConfig(priceConfig);
    const fx = config.fx;
    const estimateUsd = (price, step, inputOther, cacheRead, cacheCreation, stepOut) => {
      const stepMs = Date.parse(step.at || "");
      const factor = price.peak && isPeakAt(price.peak, stepMs) ? PEAK_FACTOR : 1;
      return (inputOther * price.input + cacheRead * price.cacheRead + cacheCreation * price.cacheWrite + stepOut * price.output) * factor / 1e6;
    };
    const modelMap = new Map();
    let magpieUsd = 0;
    let magpieSteps = 0;
    let tableUsd = 0;
    let tableSteps = 0;
    let unpricedSteps = 0;
    const addModel = (name, usd, tokens, unpriced) => {
      const key = name || "未知模型";
      let entry = modelMap.get(key);
      if (!entry) {
        entry = { name: key, usd: 0, tokens: 0, calls: 0, unpriced: 0 };
        modelMap.set(key, entry);
      }
      entry.usd += usd || 0;
      entry.tokens += tokens || 0;
      entry.calls += 1;
      if (unpriced) entry.unpriced += 1;
    };
    for (const item of resolvedList) {
      const step = item.step;
      const row = item.row;
      const m = stepMetrics(step, row);
      const tokens = m.inputOther + m.cacheRead + m.cacheCreation + m.output;
      const rawModel = String(step.model || "");
      const price = lookupPrice(config.models, rawModel);
      if (row) {
        const costValue = num(row.cost);
        const name = preferredModelName(rawModel, row);
        if (row.priced !== false && costValue !== null) {
          magpieUsd += costValue;
          magpieSteps += 1;
          addModel(name, costValue, tokens, false);
          continue;
        }
        if (price) {
          const usd = estimateUsd(price, step, m.inputOther, m.cacheRead, m.cacheCreation, m.output);
          tableUsd += usd;
          tableSteps += 1;
          addModel(name, usd, tokens, false);
        } else {
          unpricedSteps += 1;
          addModel(name, 0, tokens, true);
        }
        continue;
      }
      const name = modelNameOf(rawModel);
      if (price) {
        const usd = estimateUsd(price, step, m.inputOther, m.cacheRead, m.cacheCreation, m.output);
        tableUsd += usd;
        tableSteps += 1;
        addModel(name, usd, tokens, false);
      } else {
        unpricedSteps += 1;
        addModel(name, 0, tokens, true);
      }
    }
    const pricedSteps = magpieSteps + tableSteps;
    if (pricedSteps === 0 && unpricedSteps === 0) return null;
    const totalCny = (magpieUsd + tableUsd) * fx;
    const fmt = (value) => (value >= 100 ? value.toFixed(1) : value >= 1 ? value.toFixed(2) : value >= 0.01 ? value.toFixed(3) : value.toFixed(4));
    let text = "未计价";
    if (pricedSteps > 0) text = `≈¥${fmt(totalCny)}${unpricedSteps > 0 ? "+" : ""}`;
    const models = Array.from(modelMap.values()).sort((a, b) => (b.usd - a.usd) || (b.tokens - a.tokens));
    const lines = [];
    if (magpieSteps > 0) lines.push(`本地 Magpie 实际费用 ≈¥${fmt(magpieUsd * fx)}（${magpieSteps} 次已计价；USD→CNY 汇率 ${fx}）`);
    if (tableSteps > 0) lines.push(`按模型单价表估算 ≈¥${fmt(tableUsd * fx)}（${tableSteps} 次已计价；USD→CNY 汇率 ${fx}）`);
    for (const item of models.slice(0, 8)) {
      if (item.unpriced === item.calls) {
        lines.push(`${item.name}：未计价（${item.calls} 次）`);
      } else if (item.unpriced > 0) {
        lines.push(`${item.name}：≈¥${fmt(item.usd * fx)}（${item.calls - item.unpriced} 次已计价，${item.unpriced} 次未计价）`);
      } else {
        lines.push(`${item.name}：≈¥${fmt(item.usd * fx)}（${item.calls} 次）`);
      }
    }
    if (unpricedSteps > 0) lines.push(`其中 ${unpricedSteps} 次调用没有已知价格，未计价`);
    if (subCount > 0) lines.push(`已计入子代理调用（${subCount} 次）`);
    lines.push("单价可在 设置 → 插件 → KimiCode+ → Tokmon 状态栏 → 设置 中编辑；有本地 Magpie 时已匹配调用优先采用实际费用，其余按单价表估算（USD / 百万 token，峰时按峰谷规则 ×2）");
    return { text, title: lines.join("\n") };
  }

  /* ── 视图模型 ─────────────────────────────────────────── */
  function buildQuotaView(slotKey) {
    const fromBalance = state.balanceQuota && state.balanceQuota[slotKey];
    const fromSummary = state.summaryQuota && state.summaryQuota[slotKey];
    const entry = fromBalance || fromSummary;
    if (!entry) return null;
    const stale = Boolean(fromBalance && state.balanceQuota.observedAt && Date.now() - state.balanceQuota.observedAt > QUOTA_STALE_MS);
    const ratio = clamp01(entry.ratio);
    const percent = (ratio * 100).toFixed(1) + "%" + (stale ? "~" : "");
    const resetText = entry.resetAt ? `↺ ${formatCountdown(entry.resetAt)}` : "";
    const resetTitle = entry.resetAt ? `重置时间：${formatLocalTime(entry.resetAt)}` : "";
    const title = `${slotKey === "five" ? "5 小时" : slotKey === "week" ? "每周" : "月度"}额度：已用 ${(ratio * 100).toFixed(1)}%` +
      (resetTitle ? `，${resetTitle}` : "") +
      (stale ? "（数据超过 10 分钟未更新）" : "");
    return { ratio, level: levelOf(ratio), percent, resetText, resetTitle, title };
  }

  function computeModel() {
    const sid = activeSessionId();
    const sessionsStore = getStore("kimi.sessions");
    const list = sessionsStore && sessionsStore.sessions;
    const session = Array.isArray(list)
      ? list.find((item) => item && item.id === sid) || null
      : null;

    const model = { text: "", title: "" };
    let modelRaw = (session && session.model) || "";
    let effort = "";
    let displayName = "";
    try {
      const modelsStore = getStore("kimi.models");
      const models = (modelsStore && modelsStore.models) || [];
      if (Array.isArray(models) && modelRaw) {
        const found = models.find((item) => item && (item.id === modelRaw || item.model === modelRaw));
        if (found) {
          displayName = found.displayName || "";
          if (!modelRaw) modelRaw = found.id || "";
        }
      }
      const modeStore = getStore("kimi.mode");
      if (modeStore) {
        const bySession = modeStore.thinkingBySession;
        effort = (bySession && sid && bySession[sid]) || modeStore.thinking || "";
      }
    } catch { /* ignore */ }
    if (modelRaw) {
      const short = displayName || String(modelRaw).split("/").filter(Boolean).pop() || modelRaw;
      model.text = effort ? `${short}·${effort}` : short;
      model.title = `模型：${modelRaw}${displayName ? `（${displayName}）` : ""}${effort ? ` · 思考强度：${effort}` : ""}`;
    }

    const context = { text: "", level: "", title: "" };
    try {
      const usage = session && session.usage;
      let used = num(usage && usage.contextTokens);
      let limit = num(usage && usage.contextLimit);
      if (!limit) {
        const modelsStore = getStore("kimi.models");
        const models = (modelsStore && modelsStore.models) || [];
        const found = Array.isArray(models) ? models.find((item) => item && item.id === modelRaw) : null;
        if (found) limit = num(found.maxContextSize);
      }
      if (used !== null && used > 0 && limit !== null && limit > 0) {
        const ratio = clamp01(used / limit);
        const level = ratio >= 0.9 ? "tkm-ctx-red"
          : ratio >= 0.6 ? "tkm-ctx-warn"
          : ratio >= 0.3 ? "tkm-ctx-blue"
          : "tkm-ctx-green";
        context.text = `ctx ${compact(used)}/${compactLimit(limit)} ${(ratio * 100).toFixed(1)}%`;
        context.level = level;
        context.title = `上下文：已用 ${Math.round(used).toLocaleString("zh-CN")} / ${Math.round(limit).toLocaleString("zh-CN")} token（${(ratio * 100).toFixed(1)}%）`;
      } else if (used !== null && used > 0) {
        context.text = `ctx ${compact(used)}`;
        context.title = `上下文：已用 ${Math.round(used).toLocaleString("zh-CN")} token`;
      }
    } catch { /* ignore */ }

    const permission = { text: "", level: "", title: "" };
    try {
      const permsStore = getStore("kimi.permissions");
      let mode = "";
      if (permsStore) {
        if (typeof permsStore.forSession === "function" && sid) mode = permsStore.forSession(sid) || "";
        if (!mode && typeof permsStore.forActive === "function") mode = permsStore.forActive() || "";
      }
      if (mode) {
        const key = String(mode).toLowerCase();
        const meta = {
          manual: {
            label: "MANUAL",
            level: "tkm-muted",
            title: "当前会话权限：MANUAL（始终询问）—— 仅自动读取，其余操作逐一向你确认",
          },
          yolo: {
            label: "YOLO",
            level: "tkm-blue",
            title: "当前会话权限：YOLO（必要时询问）—— 自动完成常规修改和命令；高危操作、提问和计划仍会问你",
          },
          auto: {
            label: "AUTO",
            level: "tkm-danger",
            title: "当前会话权限：AUTO（完全自动）—— 所有操作和判断自动完成；只有计划模式下的计划仍会等你审阅",
          },
        }[key];
        permission.text = meta ? meta.label : String(mode).toUpperCase();
        permission.level = meta ? meta.level : "tkm-muted";
        permission.title = meta ? meta.title : `当前会话权限模式：${String(mode).toUpperCase()}`;
      }
    } catch { /* ignore */ }

    const modes = [];
    try {
      const modeStore = getStore("kimi.mode");
      if (modeStore) {
        const plan = (modeStore.planModeBySession && sid && modeStore.planModeBySession[sid]) ?? modeStore.planMode;
        const swarm = (modeStore.swarmModeBySession && sid && modeStore.swarmModeBySession[sid]) ?? modeStore.swarmMode;
        const tower = (modeStore.towerModeBySession && sid && modeStore.towerModeBySession[sid]) ?? modeStore.towerMode;
        if (plan) modes.push({ id: "plan", text: "PLAN", title: "计划模式已开启" });
        if (swarm) modes.push({ id: "swarm", text: "SWARM", title: "Swarm 模式已开启" });
        if (tower) modes.push({ id: "tower", text: "TOWER", title: "Tower 模式已开启" });
      }
    } catch { /* ignore */ }

    const background = { text: "", title: "" };
    try {
      const tasksStore = getStore("kimi.tasks");
      if (tasksStore && sid) {
        let tasks = null;
        if (typeof tasksStore.tasksOf === "function") tasks = tasksStore.tasksOf(sid, "main");
        if (!Array.isArray(tasks) && tasksStore.tasksBySession) {
          const bySession = tasksStore.tasksBySession[sid];
          tasks = bySession && Array.isArray(bySession.main) ? bySession.main : [];
        }
        if (Array.isArray(tasks)) {
          const running = tasks.filter((task) => task && task.state === "running").length;
          if (running > 0) {
            background.text = `⚙ ${running}`;
            background.title = `${running} 个后台任务 / 子代理运行中`;
          }
        }
      }
    } catch { /* ignore */ }

    const cwd = (session && session.cwd) || "";
    const sessionTitle = session && typeof session.title === "string" ? session.title.trim() : "";
    const location = { text: "", path: "", session: "", title: "" };
    if (cwd) {
      const pathText = shortWorkdir(cwd);
      location.path = pathText;
      location.session = sessionTitle;
      location.text = sessionTitle ? `${pathText}  ${sessionTitle}` : pathText;
      location.title = `工作目录：${cwd}${sessionTitle ? `\n会话：${sessionTitle}` : ""}`;
    }

    let branch = null;
    if (state.branch && state.branch.text) {
      branch = { text: `⎇ ${state.branch.text}`, title: state.branch.title || "Git 分支" };
    }

    const turns = state.turns;
    let sessionTokens = null;
    let sessionHit = null;
    let cost = null;
    let tps = null;
    if (Array.isArray(turns)) {
      const all = turns.filter((step) => step && typeof step === "object");
      const main = all.filter((step) => !step.agent || step.agent === "main");
      const subCount = all.length - main.length;
      const resolved = resolveMagpieSteps(all);
      let inputOther = 0;
      let cacheRead = 0;
      let cacheCreation = 0;
      let output = 0;
      for (const item of resolved) {
        const m = stepMetrics(item.step, item.row);
        inputOther += m.inputOther;
        cacheRead += m.cacheRead;
        cacheCreation += m.cacheCreation;
        output += m.output;
      }
      const total = inputOther + cacheRead + cacheCreation + output;
      const inputTotal = inputOther + cacheRead + cacheCreation;
      const hitPct = inputTotal > 0 ? (cacheRead / inputTotal) * 100 : null;
      const hitRateText = hitPct !== null ? ` · 缓存命中率 ${hitPct.toFixed(1)}%` : "";
      if (hitPct !== null) {
        sessionHit = {
          text: `${hitPct.toFixed(1)}%`,
          title: `本会话缓存命中率 ${hitPct.toFixed(1)}%（缓存读 ${Math.round(cacheRead).toLocaleString("zh-CN")} ÷ 输入总量 ${Math.round(inputTotal).toLocaleString("zh-CN")}${subCount > 0 ? "，含子代理" : ""}）`,
        };
      }
      sessionTokens = {
        text: `${compact(total)}`,
        title: `本会话累计（共 ${all.length} 步${subCount > 0 ? `，含子代理 ${subCount} 步` : ""}${state.turnsTruncated ? "，已达翻页上限，更早步骤未计入" : ""}）：输入 ${Math.round(inputOther).toLocaleString("zh-CN")} · 缓存读 ${Math.round(cacheRead).toLocaleString("zh-CN")} · 缓存写 ${Math.round(cacheCreation).toLocaleString("zh-CN")} · 输出 ${Math.round(output).toLocaleString("zh-CN")}${hitRateText}`,
      };
      cost = computeCost(resolved, subCount);
      const hasSpeed = (step) => {
        const s = num(step.speed);
        return s !== null && s > 0;
      };
      const medianSpeed = (list) => {
        const rates = list.map((step) => num(step.speed)).filter((s) => s !== null && s > 0).sort((a, b) => a - b);
        if (!rates.length) return null;
        const mid = Math.floor(rates.length / 2);
        return rates.length % 2 ? rates[mid] : (rates[mid - 1] + rates[mid]) / 2;
      };
      const isMainStep = (step) => !step.agent || step.agent === "main";
      const TPS_WINDOW = 10;
      const validMainAll = main.filter(hasSpeed);
      const validSubAll = all.filter((step) => !isMainStep(step) && hasSpeed(step));
      const validMain = validMainAll.slice(-TPS_WINDOW);
      const validSub = validSubAll.slice(-TPS_WINDOW);
      let rate = medianSpeed(validMain);
      if (rate === null && state.lastTps) rate = state.lastTps;
      if (rate !== null && Number.isFinite(rate) && rate > 0) {
        state.lastTps = rate;
        const fmtRate = (v) => (v >= 100 ? v.toFixed(0) : v.toFixed(1));
        const rateText = fmtRate(rate);
        const subRate = medianSpeed(validSub);
        const subText = validSub.length > 0 && subRate !== null
          ? `；子代理最近 ${validSub.length} 次已测速请求中位数 ${fmtRate(subRate)} tok/s`
          : "";
        tps = {
          text: `${rateText} tok/s`,
          title: `实时生成速度：按 Magpie 口径取最近 ${Math.max(1, validMain.length)} 次已测速请求各自速度的中位数（${rateText} tok/s）${subText}${session && session.busy ? " · 正在生成" : " · 空闲保留最后值"}`,
          busy: Boolean(session && session.busy),
        };
      }
    }

    return {
      sid,
      alive,
      perm: permission,
      model,
      context,
      modes,
      quota: {
        five: buildQuotaView("five"),
        week: buildQuotaView("week"),
        month: buildQuotaView("month"),
      },
      tokens: sessionTokens,
      hit: sessionHit,
      cost,
      tps,
      background,
      location,
      branch,
      busy: Boolean(session && session.busy),
    };
  }

  /* ── 渲染 ─────────────────────────────────────────────── */
  function render() {
    if (!alive) return;
    const current = normalizeSettings(getSettings());
    settings = current;
    const view = computeModel();

    const showPerm = settings.permission && Boolean(view.perm.text);
    const showModel = settings.model && Boolean(view.model.text);
    const showContext = settings.context && Boolean(view.context.text);
    const showModes = settings.modes && view.modes.length > 0;
    const showQuotaFive = settings.quota && Boolean(view.quota.five);
    const showQuotaWeek = settings.quota && Boolean(view.quota.week);
    const showQuotaMonth = settings.quota && Boolean(view.quota.month);
    const showTokens = settings.sessionTokens && Boolean(view.tokens);
    const showCost = settings.cost && Boolean(view.cost);
    const showTps = settings.tps && Boolean(view.tps);
    const showBg = settings.background && Boolean(view.background.text);
    const showLoc = settings.location && Boolean(view.location.text);
    const showBranch = settings.branch && Boolean(view.branch);

    if (showPerm) {
      setText(permEl, view.perm.text);
      setClass(permEl, `tkm-item tkm-perm ${view.perm.level}`);
      setTitle(permEl, view.perm.title);
    }
    if (showModel) {
      setText(modelEl, view.model.text);
      setTitle(modelEl, view.model.title);
    }
    if (showContext) {
      setText(ctxEl, view.context.text);
      setClass(ctxEl, `tkm-item tkm-num tkm-context ${view.context.level || "tkm-ctx-green"}`);
      setTitle(ctxEl, view.context.title);
    }
    if (settings.modes) {
      for (const badge of Object.values(modeBadges)) setDisplay(badge, false);
      for (const mode of view.modes) {
        const node = modeBadges[mode.id];
        if (node) {
          setDisplay(node, true);
          setTitle(node, mode.title);
        }
      }
    }

    for (const key of ["five", "week", "month"]) {
      const slot = quotaSlots[key];
      const data = view.quota[key];
      const show = settings.quota && Boolean(data);
      if (!show) continue;
      const level = data.level;
      setClass(slot.pctEl, `tkm-quota-pct ${level}`);
      setText(slot.pctEl, data.percent);
      setText(slot.resetEl, data.resetText);
      setTitle(slot.resetEl, data.resetTitle);
      setTitle(slot.wrap, data.title);
      const filled = Math.round(data.ratio * 6);
      for (let i = 0; i < slot.cells.length; i += 1) {
        setClass(slot.cells[i], `tkm-cell${i < filled ? ` ${level}` : ""}`);
      }
      slot.wrap.className = `tkm-quota${data.percent.endsWith("~") ? " tkm-stale" : ""}`;
    }

    if (showTokens) {
      setText(tokensEl, view.hit ? `${view.tokens.text}\u2003${view.hit.text}` : view.tokens.text);
      setTitle(tokensEl, view.tokens.title);
    }
    if (showCost) {
      setText(costEl, view.cost.text);
      setTitle(costEl, view.cost.title);
    }
    if (showTps) {
      setText(tpsValEl, view.tps.text);
      setTitle(tpsEl, view.tps.title);
    }
    if (showBg) {
      setText(bgEl, view.background.text);
      setTitle(bgEl, view.background.title);
    }
    if (showLoc) {
      setText(locPathEl, view.location.path || view.location.text);
      setText(locSessionEl, view.location.session || "");
      setDisplay(locSepEl, Boolean(view.location.session));
      setDisplay(locSessionEl, Boolean(view.location.session));
      setTitle(locEl, view.location.title);
    }
    if (showBranch) {
      setText(branchEl, view.branch.text);
      setTitle(branchEl, view.branch.title);
    }

    hasContent = applyUnits([
      showPerm, showModel, showContext, showModes,
      showQuotaFive, showQuotaWeek, showQuotaMonth,
      showTokens, showCost, showTps,
      showBg, showLoc, showBranch,
    ]);

    const busyNow = Boolean(view.busy && view.tps && settings.tps);
    if (bar.classList.contains("tkm-busy") !== busyNow) bar.classList.toggle("tkm-busy", busyNow);

    positionBar();
  }

  function applyVisibility() {
    const settingsNow = normalizeSettings(getSettings());
    const show = settingsNow.visible && geometryVisible && hasContent;
    const next = show ? "flex" : "none";
    if (bar.style.display !== next) bar.style.display = next;
    const root = doc.documentElement;
    if (root && root.__tkmRaised !== show) {
      root.__tkmRaised = show;
      root.classList.toggle("tkm-raised", show);
    }
  }

  function markRowStarts() {
    if (!bar || bar.style.display === "none") return;
    let prevTop = null;
    for (const unit of units) {
      if (!unit.wrap || unit.wrap.style.display === "none") continue;
      const rect = unit.wrap.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const rowStart = prevTop !== null && rect.top > prevTop + 2;
      if (rowStart) {
        if (unit.sep.style.visibility !== "hidden") unit.sep.style.visibility = "hidden";
        if (unit.sep.style.width !== "0px") unit.sep.style.width = "0px";
        if (unit.sep.style.marginLeft !== "0px") {
          unit.sep.style.marginLeft = "0px";
          unit.sep.style.marginRight = "0px";
        }
      } else {
        if (unit.sep.style.visibility === "hidden") unit.sep.style.visibility = "";
        if (unit.sep.style.width === "0px") unit.sep.style.width = "";
        if (unit.sep.style.marginLeft === "0px") {
          unit.sep.style.marginLeft = "";
          unit.sep.style.marginRight = "";
        }
      }
      prevTop = rect.top;
    }
  }

  function positionBar() {
    if (!alive) return;
    const composer = doc.querySelector(".composer");
    const card = composer ? composer.querySelector(".composer-card") || composer : null;
    let visible = false;
    let maxWidth = Math.max(160, window.innerWidth - 24);
    let paneRect = null;
    if (composer && card) {
      const cr = composer.getBoundingClientRect();
      const car = card.getBoundingClientRect();
      if (cr.width >= 160 && cr.height >= 20 && car.width >= 140 && cr.bottom > 10 && cr.top < window.innerHeight) {
        visible = true;
        const dock = composer.closest ? composer.closest(".chat-dock") : null;
        const pane = (composer.closest ? composer.closest(".con") : null) || (dock && dock.parentElement) || composer.parentElement;
        const pr = pane ? pane.getBoundingClientRect() : null;
        if (pr && pr.width > 120) paneRect = pr;
        const paneMax = paneRect ? paneRect.width - 24 : window.innerWidth - 24;
        maxWidth = Math.max(160, Math.min(window.innerWidth - 24, paneMax));
      }
    }
    geometryVisible = visible;
    const maxWidthText = `${maxWidth}px`;
    if (visible && bar.style.maxWidth !== maxWidthText) bar.style.maxWidth = maxWidthText;
    applyVisibility();
    if (!visible || bar.style.display === "none") return;

    const barRect = bar.getBoundingClientRect();
    const cr = composer.getBoundingClientRect();
    const car = card.getBoundingClientRect();
    const barW = Math.max(120, barRect.width || Math.min(maxWidth, car.width));
    const barH = Math.max(BAR_HEIGHT, Math.ceil(barRect.height || BAR_HEIGHT));
    const root = doc.documentElement;
    if (root) {
      const hText = `${barH}px`;
      if (root.style.getPropertyValue("--tkm-bar-h") !== hText) root.style.setProperty("--tkm-bar-h", hText);
    }
    const leftBound = paneRect && paneRect.width > 120 ? paneRect.left + 12 : 12;
    const rightBound = paneRect && paneRect.width > 120 ? paneRect.right - 12 : window.innerWidth - 12;
    const center = car.left + car.width / 2;
    const left = Math.round(Math.max(Math.max(12, leftBound), Math.min(center - barW / 2, rightBound - barW)));
    const bottom = Math.min(window.innerHeight - 1, cr.bottom);
    const top = Math.max(0, Math.round(bottom - barH));
    if (bar.style.left !== `${left}px`) bar.style.left = `${left}px`;
    if (bar.style.top !== `${top}px`) bar.style.top = `${top}px`;
    markRowStarts();
  }

  /* ── 轮询 ─────────────────────────────────────────────── */
  function tick() {
    if (!alive) return;
    positionBar();
    if (document.hidden) return;
    const sid = activeSessionId();
    if (sid !== state.sid) {
      state.sid = sid;
      if (sid) {
        state.turns = null;
        state.turnsSid = "";
        state.branchAt = 0;
        refreshTurns(sid, true);
        refreshBranch(currentCwd());
      }
    }
    if (sid && !turnsBusy && (state.turnsSid !== sid || Date.now() - state.turnsFetchedAt >= TURNS_REFRESH_MS)) {
      refreshTurns(sid, state.turnsSid !== sid);
    }
    const cwd = currentCwd();
    if (cwd && settings.branch) refreshBranch(cwd);
    render();
  }

  function currentCwd() {
    try {
      const sessionsStore = getStore("kimi.sessions");
      const sid = state.sid || activeSessionId();
      const list = sessionsStore && sessionsStore.sessions;
      if (Array.isArray(list)) {
        const session = list.find((item) => item && item.id === sid);
        if (session && session.cwd) return session.cwd;
      }
    } catch { /* ignore */ }
    return "";
  }

  let tickTimer = null;
  let quotaTimer = null;
  let magpieTimer = null;
  let resizeTimer = null;

  function onResize() {
    if (resizeTimer) return;
    resizeTimer = setTimeout(() => { resizeTimer = null; positionBar(); }, 60);
  }
  window.addEventListener("resize", onResize, { passive: true });

  let resizeObserver = null;
  try {
    resizeObserver = new ResizeObserver(() => positionBar());
    resizeObserver.observe(doc.documentElement);
  } catch { /* ignore */ }

  function onVisibility() {
    if (!document.hidden) {
      render();
      refreshQuota();
      refreshMagpie();
    }
  }
  document.addEventListener("visibilitychange", onVisibility);

  function onPrices(event) {
    priceConfig = normalizePriceConfig(event && event.detail);
    render();
  }
  globalThis.addEventListener?.(PRICES_EVENT, onPrices);

  /* ── 启动 ─────────────────────────────────────────────── */
  function applySettings(next) {
    settings = normalizeSettings(next);
    render();
    positionBar();
  }

  function cleanup() {
    if (!alive) return;
    alive = false;
    clearInterval(tickTimer);
    clearInterval(quotaTimer);
    clearInterval(magpieTimer);
    clearTimeout(resizeTimer);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    globalThis.removeEventListener?.(PRICES_EVENT, onPrices);
    try { resizeObserver?.disconnect(); } catch { /* ignore */ }
    for (const controller of aborters) {
      try { controller.abort(); } catch { /* ignore */ }
    }
    aborters.clear();
    try { themeSub?.dispose?.(); } catch { /* ignore */ }
    try { bar.remove(); } catch { /* ignore */ }
    try {
      const root = doc.documentElement;
      if (root && !doc.querySelector(".tkm-bar")) {
        root.__tkmRaised = false;
        root.classList.remove("tkm-raised");
      }
    } catch { /* ignore */ }
    try { style.remove(); } catch { /* ignore */ }
    if (globalThis[SINGLETON] === cleanup) {
      try { delete globalThis[SINGLETON]; } catch { /* ignore */ }
    }
  }

  state.sid = activeSessionId();
  cleanupRef.value = cleanup;
  globalThis[SINGLETON] = cleanup;
  positionBar();
  render();
  seedSummaryQuota();
  refreshQuota();
  refreshMagpie();
  refreshTurns(state.sid, true);
  refreshBranch(currentCwd());
  ctx.storage.get(PRICES_KEY)
    .then((stored) => {
      if (!alive) return;
      priceConfig = normalizePriceConfig(stored);
      render();
    })
    .catch(() => {});
  tickTimer = setInterval(tick, 1000);
  quotaTimer = setInterval(refreshQuota, QUOTA_REFRESH_MS);
  magpieTimer = setInterval(refreshMagpie, MAGPIE_REFRESH_MS);




  return { applySettings, cleanup };
}

export async function activate(ctx) {
  let settings = normalizeSettings(null);
  try {
    const stored = await ctx.storage.get(SETTINGS_KEY);
    settings = normalizeSettings(stored);
  } catch { /* use defaults */ }

  let applySettings = () => {};
  let mountHandle = null;

  try {
    mountHandle = ctx.ui.mount("floating", (container) => {
      const api = createBar(ctx, container, () => settings);
      applySettings = api.applySettings;
      return () => {
        if (applySettings === api.applySettings) applySettings = () => {};
        api.cleanup();
      };
    });
  } catch (error) {
    ctx.log("warn", `Tokmon 状态栏挂载失败：${(error && error.message) || error}`);
  }

  const onSettings = (event) => {
    settings = normalizeSettings(event && event.detail);
    try { applySettings(settings); } catch { /* ignore */ }
  };
  globalThis.addEventListener?.(SETTINGS_EVENT, onSettings);

  if (typeof ctx.onDispose === "function") {
    ctx.onDispose(() => {
      globalThis.removeEventListener?.(SETTINGS_EVENT, onSettings);
      try { mountHandle?.dispose?.(); } catch { /* ignore */ }
    });
  }

  // 首次激活时额外把已保存设置同步给挂载后的渲染器
  try { applySettings(settings); } catch { /* ignore */ }
  return { status: "active" };
}
