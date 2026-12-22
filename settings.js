// Tokmon 状态栏 · 设置子页（KimiCode+ 插件 settings 入口）
// 各项内容都可以单独开关，改动立即保存并同步到正在显示的状态栏。

const SETTINGS_KEY = "tokmon.settings.v1";
const SETTINGS_EVENT = "tokmon-statusline:settings";
const PRICES_KEY = "npnvcy.afgfitmg.prices";
const PRICES_EVENT = "tokmon-statusline:prices";

const FX_DEFAULT = 7.2;
const PEAK_FACTOR = 2;
const PEAK_TYPES = new Set(["", "deepseek", "weekdays", "ollama"]);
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

const ROWS = [
  ["visible", "显示状态栏", "在对话输入框下方显示 Tokmon 状态条；关闭后隐藏整个状态条。"],
  ["quota", "官方额度条", "5 小时 / 每周 / 月度官方额度：6 格已用进度、百分比与重置倒计时（与 /usage 同源）。"],
  ["sessionTokens", "本会话 Token", "当前会话累计 token（输入 + 缓存读 + 缓存写 + 输出，仅主代理）。"],
  ["tps", "实时生成速度", "按 Magpie 口径取本会话已测速请求各自速度的中位数（tok/s）；空闲时保留最后值。"],
  ["cost", "费用（按模型）", "有本地 Magpie 且匹配到实际请求时优先用 Magpie 实际费用；其余按下方模型单价表估算（峰时按峰谷规则 ×2）并换算人民币；没有单价的调用显示“未计价”。"],
  ["model", "模型与思考强度", "当前会话使用的模型与思考强度。"],
  ["context", "上下文用量", "已用 / 窗口上限与百分比（含缓存读取，即下一轮的基础上下文）。"],
  ["permission", "权限模式", "当前会话的权限模式：YOLO / AUTO / MANUAL。"],
  ["modes", "计划 / Swarm / Tower 标记", "会话进入计划模式、Swarm 模式或 Tower 模式时显示对应标记。"],
  ["location", "项目目录", "当前会话工作目录的末两级名称与会话名。"],
  ["branch", "Git 分支", "当前工作目录所在仓库的 Git 分支（需要工作区读取能力）。"],
  ["background", "后台任务数", "有运行中的后台任务 / 子代理时显示 ⚙ 数量。"],
];

const STYLE = `
.tkm-settings{display:flex;flex-direction:column;gap:12px;color:var(--color-text,inherit);font:13px/1.55 var(--font-ui,system-ui,"Microsoft YaHei",sans-serif)}
.tkm-intro{margin:0;font-size:12px;line-height:1.6;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-group{display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--color-line,rgba(128,128,128,.22));border-radius:12px;background:var(--color-surface,light-dark(#f8f9fb,rgba(255,255,255,.04)))}
.tkm-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:11px 14px;border-top:1px solid var(--color-line,rgba(128,128,128,.18))}
.tkm-row:first-child{border-top:0}
.tkm-row-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.tkm-row-text strong{font-size:13px;font-weight:500;color:var(--color-text,inherit)}
.tkm-row-text span{font-size:12px;line-height:1.45;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-switch{flex:none;width:36px;height:20px;padding:0;border:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.3)) 85%,transparent);border-radius:999px;background:color-mix(in srgb,var(--color-text-muted,#888) 26%,transparent);cursor:pointer;position:relative;transition:background 140ms ease,border-color 140ms ease}
.tkm-switch::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform 140ms ease}
.tkm-switch[aria-pressed="true"]{border-color:transparent;background:var(--color-accent,var(--blue,#2563eb))}
.tkm-switch[aria-pressed="true"]::after{transform:translateX(16px)}
.tkm-switch:focus-visible{outline:none;box-shadow:0 0 0 2px var(--color-accent,#2563eb)}
.tkm-status{margin:0;font-size:12px;line-height:1.5;min-height:18px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-status.is-error{color:var(--color-danger,#c64b52)}
.tkm-price-section{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:1px solid var(--color-line,rgba(128,128,128,.22));border-radius:12px;background:var(--color-surface,light-dark(#f8f9fb,rgba(255,255,255,.04)))}
.tkm-section-head{display:flex;flex-direction:column;gap:3px}
.tkm-section-head strong{font-size:13px;font-weight:600;color:var(--color-text,inherit)}
.tkm-section-head span{font-size:12px;line-height:1.5;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-price-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.tkm-fx-label{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-input{height:26px;padding:0 6px;border:1px solid var(--color-line,rgba(128,128,128,.28));border-radius:6px;background:var(--color-bg,transparent);color:var(--color-text,inherit);font:12px/1 var(--font-ui,system-ui,sans-serif);min-width:0;box-sizing:border-box}
.tkm-input[type="number"]{width:62px;font-variant-numeric:tabular-nums}
.tkm-input:focus-visible{outline:none;border-color:var(--color-accent,#2563eb);box-shadow:0 0 0 2px color-mix(in srgb,var(--color-accent,#2563eb) 25%,transparent)}
.tkm-btn{height:26px;padding:0 10px;border:1px solid var(--color-line,rgba(128,128,128,.28));border-radius:6px;background:color-mix(in srgb,var(--color-text-muted,#888) 8%,transparent);color:var(--color-text,inherit);font:12px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer;white-space:nowrap}
.tkm-btn:hover{background:color-mix(in srgb,var(--color-text-muted,#888) 16%,transparent)}
.tkm-btn:disabled{opacity:.55;cursor:default}
.tkm-btn-icon{width:26px;padding:0;color:var(--color-danger,#c64b52)}
.tkm-price-table{overflow-x:auto}
.tkm-price-grid{display:grid;grid-template-columns:minmax(110px,1.5fr) repeat(4,minmax(56px,1fr)) minmax(92px,0.9fr) 26px;gap:6px;align-items:center;min-width:520px}
.tkm-select{height:26px;padding:0 4px;border:1px solid var(--color-line,rgba(128,128,128,.28));border-radius:6px;background:var(--color-bg,transparent);color:var(--color-text,inherit);font:12px/1 var(--font-ui,system-ui,sans-serif);min-width:0;box-sizing:border-box}
.tkm-price-grid-head{padding:0 2px 2px;font-size:11px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-price-grid-head span{white-space:nowrap}
@media (max-width:480px){.tkm-row{flex-wrap:wrap;gap:8px 16px}}
`;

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

function normalizeSettings(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const out = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (typeof source[key] === "boolean") out[key] = source[key];
  }
  return out;
}

function solveLinearSystem(matrix, vector) {
  const n = vector.length;
  const m = matrix.map((row, index) => row.concat([vector[index]]));
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < n; row += 1) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    if (Math.abs(m[pivot][col]) < 1e-12) return null;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    const div = m[col][col];
    for (let c = col; c <= n; c += 1) m[col][c] /= div;
    for (let row = 0; row < n; row += 1) {
      if (row === col) continue;
      const factor = m[row][col];
      if (!factor) continue;
      for (let c = col; c <= n; c += 1) m[row][c] -= factor * m[col][c];
    }
  }
  return m.map((row) => row[n]);
}

// 拟合单个模型在一套峰谷规则下的基准（非峰时）单价；无法拟合返回 null。
function fitModelPrice(list, peak) {
  const scaled = list.map((item) => {
    const factor = isPeakAt(peak, item.t) ? PEAK_FACTOR : 1;
    return { x: item.x.map((value) => value * factor), y: item.y };
  });
  if (scaled.length < 3) return null;
  const cols = [0, 1, 2, 3].filter((index) => scaled.some((item) => item.x[index] > 0));
  if (cols.length < 2 || scaled.length < cols.length + 1) return null;
  const scale = cols.map((index) => Math.sqrt(scaled.reduce((sum, item) => sum + item.x[index] * item.x[index], 0)));
  if (scale.some((value) => !(value > 0))) return null;
  const n = cols.length;
  const matrix = Array.from({ length: n }, () => Array(n).fill(0));
  const vector = Array(n).fill(0);
  for (const item of scaled) {
    const z = cols.map((index, idx) => item.x[index] / scale[idx]);
    for (let i = 0; i < n; i += 1) {
      vector[i] += z[i] * item.y;
      for (let j = 0; j < n; j += 1) matrix[i][j] += z[i] * z[j];
    }
  }
  const beta = solveLinearSystem(matrix, vector);
  if (!beta) return null;
  const prices = [0, 0, 0, 0];
  cols.forEach((index, idx) => { prices[index] = beta[idx] / scale[idx]; });
  if (prices.some((value) => !Number.isFinite(value) || value < 0)) return null;
  let maxRel = 0;
  for (const item of scaled) {
    const predicted = item.x.reduce((sum, value, index) => sum + value * prices[index], 0);
    const diff = Math.abs(predicted - item.y);
    if (diff > Math.max(1e-7, item.y * 0.02)) return null;
    maxRel = Math.max(maxRel, diff / Math.max(item.y, 1e-9));
  }
  return { prices, err: maxRel };
}

// 从 Magpie 已计价请求行反推每个模型的 USD / 百万 token 基准单价与峰谷规则。
function deriveModelPrices(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!row || row.priced === false) continue;
    const cost = Number(row.cost);
    if (!Number.isFinite(cost) || cost <= 0) continue;
    const key = String(row.model || row.served || row.req || "").trim().toLowerCase();
    if (!key) continue;
    const input = num0(row.in);
    const cacheRead = num0(row.cache_read);
    const cacheWrite = num0(row.cache_write);
    const output = num0(row.out);
    if (input + cacheRead + cacheWrite + output <= 0) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({
      x: [input / 1e6, cacheRead / 1e6, cacheWrite / 1e6, output / 1e6],
      y: cost,
      t: Date.parse(row.t || ""),
    });
  }
  const result = {};
  for (const [key, list] of groups) {
    if (list.length < 3) continue;
    let best = null;
    for (const peak of ["", "deepseek", "weekdays", "ollama"]) {
      const fit = fitModelPrice(list, peak);
      if (fit && (!best || fit.err < best.err - 1e-9)) best = { ...fit, peak };
    }
    if (!best) continue;
    const clean = (value) => Number(value.toFixed(6));
    const price = {
      input: clean(best.prices[0]),
      cacheRead: clean(best.prices[1]),
      cacheWrite: clean(best.prices[2]),
      output: clean(best.prices[3]),
      peak: best.peak,
    };
    if (price.input <= 0 && price.cacheRead <= 0 && price.cacheWrite <= 0 && price.output <= 0) continue;
    result[key] = price;
  }
  return result;
}

function formatPriceInput(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "0";
  return String(Number(n.toFixed(6)));
}

async function fetchMagpieRows(ctx) {
  let base = "http://127.0.0.1:3425";
  try {
    if (ctx.core && typeof ctx.core.request === "function") {
      const data = await ctx.core.request("quota.balances", { refresh: false });
      const found = data && data.magpie && typeof data.magpie.baseUrl === "string" ? data.magpie.baseUrl.trim() : "";
      if (found) base = found.replace(/\/+$/, "");
    }
  } catch { /* use default base */ }
  if (!ctx.net || typeof ctx.net.fetch !== "function") throw new Error("插件缺少网络访问能力");

  const rows = [];
  let total = Infinity;
  for (let offset = 0; offset < 2000 && offset < total; offset += 500) {
    const url = `${base}/v1/magpie/usage/requests?period=30d&limit=500&offset=${offset}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await ctx.net.fetch(url, { method: "GET" }, { signal: controller.signal });
      if (!res || res.status !== 200) throw new Error(`Magpie 返回 HTTP ${res && res.status}`);
      let data = null;
      try { data = JSON.parse(res.body || ""); } catch { throw new Error("Magpie 返回不是有效 JSON"); }
      const page = Array.isArray(data && data.rows) ? data.rows : [];
      rows.push(...page);
      if (typeof data.total === "number") total = data.total;
      if (page.length < 500) break;
    } catch (error) {
      if (error && error.name === "AbortError") throw new Error("请求 Magpie 超时");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  return rows;
}

export async function renderSettings(ctx, element) {
  const doc = element.ownerDocument || document;
  const style = doc.createElement("style");
  style.textContent = STYLE;
  element.appendChild(style);

  function make(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const root = make("section", "tkm-settings");
  const intro = make("p", "tkm-intro",
    "在对话输入框下方显示官方额度、本会话 token / TPS、模型与权限状态。数据来自 KimiCode+ 核心（quota.balances、cache.turns 等）与 Kimi Code 官方界面状态；费用按下方模型单价表估算，不依赖本地 Magpie 即可使用，初始单价取自 Magpie 目录并可从本地 Magpie 用量记录更新。移植自 kimi-quota-statusline（MIT）。");

  const group = make("div", "tkm-group");
  const priceSection = make("div", "tkm-price-section");
  const status = make("p", "tkm-status");
  status.setAttribute("role", "status");
  status.textContent = "正在读取已保存的设置…";

  let current = normalizeSettings(null);
  let disposed = false;
  let queue = Promise.resolve();
  const switches = new Map();

  function setStatus(text, isError) {
    if (disposed) return;
    status.textContent = text;
    status.classList.toggle("is-error", Boolean(isError));
  }

  function syncUi() {
    for (const [key, button] of switches) {
      const on = current[key] === true;
      button.setAttribute("aria-pressed", String(on));
      button.setAttribute("aria-checked", String(on));
    }
  }

  function persist(mutator) {
    queue = queue.then(async () => {
      if (disposed) return;
      const next = normalizeSettings(current);
      mutator(next);
      try {
        await ctx.storage.set(SETTINGS_KEY, next);
        if (disposed) return;
        current = next;
        syncUi();
        try {
          globalThis.dispatchEvent?.(new CustomEvent(SETTINGS_EVENT, { detail: next }));
        } catch { /* ignore */ }
        setStatus("已保存", false);
      } catch (error) {
        if (disposed) return;
        setStatus(`保存失败，仍在使用上次保存的设置：${(error && error.message) || error}`, true);
      }
    });
    return queue;
  }

  for (const [key, title, description] of ROWS) {
    const row = make("div", "tkm-row");
    const text = make("div", "tkm-row-text");
    text.append(make("strong", "", title), make("span", "", description));

    const button = make("button", "tkm-switch");
    button.type = "button";
    button.setAttribute("role", "switch");
    button.setAttribute("aria-label", title);
    button.addEventListener("click", () => {
      void persist((next) => { next[key] = !next[key]; });
    });
    switches.set(key, button);
    row.append(text, button);
    group.appendChild(row);
  }

  /* ── 模型单价表 ───────────────────────────────────────── */
  let priceFx = FX_DEFAULT;
  let priceRows = [];
  let priceQueue = Promise.resolve();
  let priceBusy = false;

  const priceStatus = make("p", "tkm-status");
  priceStatus.setAttribute("role", "status");

  function setPriceStatus(text, isError) {
    if (disposed) return;
    priceStatus.textContent = text;
    priceStatus.classList.toggle("is-error", Boolean(isError));
  }

  function buildConfigFromRows() {
    const models = {};
    for (const row of priceRows) {
      const name = String(row.model || "").trim().toLowerCase();
      if (!name) continue;
      const price = {
        input: num0(row.input),
        cacheRead: num0(row.cacheRead),
        cacheWrite: num0(row.cacheWrite),
        output: num0(row.output),
        peak: String(row.peak || ""),
      };
      if (price.input <= 0 && price.cacheRead <= 0 && price.cacheWrite <= 0 && price.output <= 0) continue;
      models[name] = price;
    }
    return normalizePriceConfig({ fx: priceFx, models });
  }

  function persistPrices() {
    priceQueue = priceQueue.then(async () => {
      if (disposed) return;
      const config = buildConfigFromRows();
      try {
        await ctx.storage.set(PRICES_KEY, config);
        if (disposed) return;
        try {
          globalThis.dispatchEvent?.(new CustomEvent(PRICES_EVENT, { detail: config }));
        } catch { /* ignore */ }
        setPriceStatus("单价已保存并同步到状态栏", false);
      } catch (error) {
        if (disposed) return;
        setPriceStatus(`保存单价失败：${(error && error.message) || error}`, true);
      }
    });
    return priceQueue;
  }

  const priceTable = make("div", "tkm-price-table");
  const gridHead = make("div", "tkm-price-grid tkm-price-grid-head");
  for (const [label, title] of [["模型", "模型名或末段名，如 k3.1-pro"], ["输入", "输入（未命中缓存）非峰时单价"], ["缓存读", "缓存读取非峰时单价"], ["缓存写", "缓存写入非峰时单价"], ["输出", "输出非峰时单价"], ["峰谷", "基准价为非峰时价，峰时 ×2：DeepSeek = 北京时间周一至周五 09–12、14–18（中国法定节假日除外）；工作日峰谷不排除节假日；Ollama = UTC 周一至周五 12–18"], ["", "删除"]]) {
    const cell = make("span", "", label);
    if (title) cell.title = title;
    gridHead.appendChild(cell);
  }

  function rebuildPriceTable() {
    priceTable.textContent = "";
    priceTable.appendChild(gridHead);
    priceRows.forEach((row, index) => {
      const line = make("div", "tkm-price-grid");
      const modelInput = make("input", "tkm-input");
      modelInput.type = "text";
      modelInput.placeholder = "模型名";
      modelInput.value = row.model;
      modelInput.addEventListener("input", () => { row.model = modelInput.value; });
      modelInput.addEventListener("change", () => { void persistPrices(); });
      line.appendChild(modelInput);
      for (const field of ["input", "cacheRead", "cacheWrite", "output"]) {
        const input = make("input", "tkm-input");
        input.type = "number";
        input.min = "0";
        input.step = "any";
        input.value = row[field];
        input.addEventListener("input", () => { row[field] = input.value; });
        input.addEventListener("change", () => { void persistPrices(); });
        line.appendChild(input);
      }
      const peakSelect = make("select", "tkm-select");
      const peakOptions = [["", "无"], ["deepseek", "DeepSeek"], ["weekdays", "工作日"], ["ollama", "Ollama"]];
      for (const [value, label] of peakOptions) {
        const option = make("option", "", label);
        option.value = value;
        peakSelect.appendChild(option);
      }
      peakSelect.value = row.peak || "";
      peakSelect.setAttribute("aria-label", "峰谷价规则");
      peakSelect.addEventListener("change", () => {
        row.peak = peakSelect.value;
        void persistPrices();
      });
      line.appendChild(peakSelect);
      const remove = make("button", "tkm-btn tkm-btn-icon", "×");
      remove.type = "button";
      remove.title = "删除该模型单价";
      remove.setAttribute("aria-label", "删除该模型单价");
      remove.addEventListener("click", () => {
        priceRows.splice(index, 1);
        rebuildPriceTable();
        void persistPrices();
      });
      line.appendChild(remove);
      priceTable.appendChild(line);
    });
  }

  const priceHead = make("div", "tkm-section-head");
  priceHead.append(
    make("strong", "", "模型单价表"),
    make("span", "", "单位 USD / 百万 token（基准价 = 非峰时价）；有本地 Magpie 且匹配到实际请求时优先采用 Magpie 实际费用，其余步骤按本表单价估算并乘以汇率显示为 ¥。峰谷列可选 DeepSeek（北京时间工作日 09–12、14–18，法定节假日除外，峰时 ×2）、工作日（不排除节假日）或 Ollama（UTC 工作日 12–18，峰时 ×2）；没有单价的模型记为“未计价”，可按需添加或修改。"),
  );

  const tools = make("div", "tkm-price-tools");
  const fxLabel = make("label", "tkm-fx-label");
  fxLabel.appendChild(make("span", "", "汇率 USD→CNY"));
  const fxInput = make("input", "tkm-input");
  fxInput.type = "number";
  fxInput.min = "0";
  fxInput.step = "0.01";
  fxInput.setAttribute("aria-label", "美元兑人民币汇率");
  fxInput.addEventListener("input", () => {
    const value = Number(fxInput.value);
    if (Number.isFinite(value) && value > 0) priceFx = value;
  });
  fxInput.addEventListener("change", () => { void persistPrices(); });
  fxLabel.appendChild(fxInput);

  const addBtn = make("button", "tkm-btn", "+ 添加模型");
  addBtn.type = "button";
  addBtn.addEventListener("click", () => {
    priceRows.push({ model: "", input: "", cacheRead: "", cacheWrite: "", output: "", peak: "" });
    rebuildPriceTable();
    const inputs = priceTable.querySelectorAll('input[type="text"]');
    if (inputs.length) inputs[inputs.length - 1].focus();
  });

  const syncBtn = make("button", "tkm-btn", "从 Magpie 更新");
  syncBtn.type = "button";
  syncBtn.title = "读取本地 Magpie 最近 30 天已计价请求记录，反推各模型的 USD/百万 token 单价";
  syncBtn.addEventListener("click", async () => {
    if (priceBusy) return;
    priceBusy = true;
    syncBtn.disabled = true;
    setPriceStatus("正在读取本地 Magpie 用量记录并推算单价…", false);
    try {
      const rows = await fetchMagpieRows(ctx);
      if (!rows.length) throw new Error("Magpie 没有返回用量记录");
      const derived = deriveModelPrices(rows);
      const keys = Object.keys(derived);
      if (!keys.length) throw new Error("未能从 Magpie 记录推算出可用的模型单价（可能没有已计价请求）");
      for (const key of keys) {
        let row = priceRows.find((item) => String(item.model || "").trim().toLowerCase() === key);
        if (!row) {
          row = { model: key, input: "", cacheRead: "", cacheWrite: "", output: "", peak: "" };
          priceRows.push(row);
        }
        const price = derived[key];
        row.input = formatPriceInput(price.input);
        row.cacheRead = formatPriceInput(price.cacheRead);
        if (price.cacheWrite > 0) row.cacheWrite = formatPriceInput(price.cacheWrite);
        else if (!(num0(row.cacheWrite) > 0)) row.cacheWrite = "0";
        row.output = formatPriceInput(price.output);
        row.peak = price.peak || "";
      }
      rebuildPriceTable();
      await persistPrices();
      setPriceStatus(`已从 Magpie 更新 ${keys.length} 个模型单价（扫描 ${rows.length} 条记录）`, false);
    } catch (error) {
      setPriceStatus(`从 Magpie 更新失败：${(error && error.message) || error}`, true);
    } finally {
      priceBusy = false;
      if (!disposed) syncBtn.disabled = false;
    }
  });

  const resetBtn = make("button", "tkm-btn", "恢复默认");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => {
    const defaults = normalizePriceConfig(null);
    priceFx = defaults.fx;
    priceRows = Object.entries(defaults.models).map(([model, price]) => ({
      model,
      input: formatPriceInput(price.input),
      cacheRead: formatPriceInput(price.cacheRead),
      cacheWrite: formatPriceInput(price.cacheWrite),
      output: formatPriceInput(price.output),
      peak: price.peak || "",
    }));
    fxInput.value = String(priceFx);
    rebuildPriceTable();
    void persistPrices();
  });

  tools.append(fxLabel, addBtn, syncBtn, resetBtn);
  priceSection.append(priceHead, tools, priceTable, priceStatus);

  root.append(intro, group, priceSection, status);
  element.appendChild(root);

  const onSettings = (event) => {
    current = normalizeSettings(event && event.detail);
    syncUi();
  };
  globalThis.addEventListener?.(SETTINGS_EVENT, onSettings);

  try {
    const stored = await ctx.storage.get(SETTINGS_KEY);
    if (!disposed) {
      current = normalizeSettings(stored);
      syncUi();
      setStatus("", false);
    }
  } catch (error) {
    if (!disposed) {
      syncUi();
      setStatus(`读取设置失败，可在修改时重试：${(error && error.message) || error}`, true);
    }
  }

  try {
    const storedPrices = await ctx.storage.get(PRICES_KEY);
    if (!disposed) {
      const config = normalizePriceConfig(storedPrices);
      priceFx = config.fx;
      priceRows = Object.entries(config.models).map(([model, price]) => ({
        model,
        input: formatPriceInput(price.input),
        cacheRead: formatPriceInput(price.cacheRead),
        cacheWrite: formatPriceInput(price.cacheWrite),
        output: formatPriceInput(price.output),
        peak: price.peak || "",
      }));
      fxInput.value = String(priceFx);
      rebuildPriceTable();
      setPriceStatus("", false);
    }
  } catch (error) {
    if (!disposed) {
      const defaults = normalizePriceConfig(null);
      priceFx = defaults.fx;
      priceRows = Object.entries(defaults.models).map(([model, price]) => ({
        model,
        input: formatPriceInput(price.input),
        cacheRead: formatPriceInput(price.cacheRead),
        cacheWrite: formatPriceInput(price.cacheWrite),
        output: formatPriceInput(price.output),
        peak: price.peak || "",
      }));
      fxInput.value = String(priceFx);
      rebuildPriceTable();
      setPriceStatus(`读取单价失败，可修改后重试：${(error && error.message) || error}`, true);
    }
  }

  return () => {
    disposed = true;
    globalThis.removeEventListener?.(SETTINGS_EVENT, onSettings);
    style.remove();
    root.remove();
  };
}
