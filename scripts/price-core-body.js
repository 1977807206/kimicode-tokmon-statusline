const FX_DEFAULT = 7.2;
const LEGACY_PRICES_KEY = "npnvcy.afgfitmg.prices";
const ONLINE_PRICES_KEY = "tokmon.onlinePrices.v1";
const UNMATCHED_KEY = "tokmon.unmatched.v1";
const ONLINE_FETCH_INTERVAL_MS = 24 * 60 * 60 * 1000;
const ONLINE_PRICE_URLS = [
  "https://raw.githubusercontent.com/1977807206/kimicode-tokmon-statusline/main/prices.json",
  "https://cdn.jsdelivr.net/gh/1977807206/kimicode-tokmon-statusline@main/prices.json",
];
const CN_HOLIDAYS_2026 = new Set([
  "01-01", "01-02", "01-03",
  "02-15", "02-16", "02-17", "02-18", "02-19", "02-20", "02-21", "02-22", "02-23",
  "04-04", "04-05", "04-06",
  "05-01", "05-02", "05-03", "05-04", "05-05",
  "06-19", "06-20", "06-21",
  "09-25", "09-26", "09-27",
  "10-01", "10-02", "10-03", "10-04", "10-05", "10-06", "10-07",
]);
const PROVIDER_OPTIONS = [
  ["deepseek", "DeepSeek 官方"],
  ["kimi-cn", "Kimi 中国站"],
  ["openai", "OpenAI 官方"],
  ["anthropic", "Anthropic 官方"],
  ["google", "Google 官方"],
  ["xai", "xAI 官方"],
  ["zai", "智谱 GLM"],
  ["aliyun", "阿里云百炼"],
  ["minimax", "MiniMax 中国站"],
  ["tencent", "腾讯云 TokenHub"],
];
const DEFAULT_PROVIDER_MAP = {
  "kimi": { target: "kimi-cn", zero: false },
  "api.kimi.com": { target: "kimi-cn", zero: false },
  "ds": { target: "deepseek", zero: false },
  "deepseek": { target: "deepseek", zero: false },
  "api.deepseek.com": { target: "deepseek", zero: false },
};
const NON_LLM_NAMES = new Set(["web_fetch", "memory_search", "web_search", "magpie-web-search", "magpie-memory"]);
const ZERO_QUAD = Object.freeze({ input: 0, cacheRead: 0, cacheWrite: 0, output: 0 });
const CATALOG_INDEX = new WeakMap();

function pcNum(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function pcCleanLower(value) {
  return String(value || "").trim().toLowerCase();
}

function isPeakAt(peak, timeMs) {
  if (peak !== "deepseek" || !Number.isFinite(timeMs)) return false;
  const d = new Date(timeMs);
  const weekday = d.getUTCDay();
  if (weekday === 0 || weekday === 6) return false;
  const hour = d.getUTCHours();
  if (!((hour >= 1 && hour < 4) || (hour >= 6 && hour < 10))) return false;
  if (d.getUTCFullYear() === 2026 && CN_HOLIDAYS_2026.has(d.toISOString().slice(5, 10))) return false;
  return true;
}

function cleanModelToken(raw) {
  let text = pcCleanLower(raw);
  if (!text) return "";
  const parts = text.split("/").filter(Boolean);
  if (parts.length) text = parts[parts.length - 1];
  text = text.replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return text;
}

function stripSnapshotSuffix(token) {
  let next = token.replace(/-(?:19|20)\d{6}$/, "");
  next = next.replace(/-(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/, "");
  return next !== token && next.length >= 3 ? next : "";
}

function modelCandidates(stepModel, row) {
  const out = [];
  const pushWithVariants = (token) => {
    if (!token) return;
    if (!out.includes(token)) out.push(token);
    const dashed = token.replace(/([a-z]{2,})(\d)/g, "$1-$2");
    if (dashed !== token && !out.includes(dashed)) out.push(dashed);
  };
  const push = (value) => {
    const token = cleanModelToken(value);
    if (!token) return;
    pushWithVariants(token);
    const stripped = stripSnapshotSuffix(token);
    if (stripped) pushWithVariants(stripped);
    if (token.startsWith("llm-")) {
      const bare = token.slice(4);
      pushWithVariants(bare);
      const bareStripped = stripSnapshotSuffix(bare);
      if (bareStripped) pushWithVariants(bareStripped);
    }
    if (token.startsWith("claude-")) {
      const dotVersion = token.replace(/(\d)\.(\d)/g, "$1-$2");
      pushWithVariants(dotVersion);
      if (stripped) pushWithVariants(stripped.replace(/(\d)\.(\d)/g, "$1-$2"));
    }
  };
  if (row && typeof row === "object") {
    push(row.served);
    push(row.model);
  }
  push(stepModel);
  if (row && typeof row === "object") push(row.model_name);
  return out;
}

function isNonLlmCall(step, row) {
  if (row && typeof row === "object") {
    const reqName = pcCleanLower(row.req);
    if (NON_LLM_NAMES.has(reqName)) return true;
    if (!row.model && !row.served) return true;
  }
  const sm = pcCleanLower(step && step.model);
  if (NON_LLM_NAMES.has(sm)) return true;
  const tail = cleanModelToken(sm);
  return NON_LLM_NAMES.has(tail);
}

function normalizeQuad(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  return {
    input: pcNum(source.input),
    cacheRead: pcNum(source.cacheRead),
    cacheWrite: pcNum(source.cacheWrite),
    output: pcNum(source.output),
  };
}

function normalizePriceEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  const quad = normalizeQuad(raw);
  const entry = { ...quad };
  const peakRule = typeof raw.peakRule === "string" && raw.peakRule === "deepseek" ? "deepseek" : "";
  if (peakRule) entry.peakRule = peakRule;
  if (raw.offPeak && typeof raw.offPeak === "object") entry.offPeak = normalizeQuad(raw.offPeak);
  return entry;
}

function normalizeCatalogEntry(id, raw) {
  if (!id || !raw || typeof raw !== "object") return null;
  const pricesRaw = raw.prices && typeof raw.prices === "object" ? raw.prices : {};
  const prices = {};
  for (const [key, value] of Object.entries(pricesRaw)) {
    const p = normalizePriceEntry(value);
    if (p) prices[pcCleanLower(key)] = p;
  }
  const aliases = [];
  const pushAlias = (value) => {
    const cleaned = cleanModelToken(value);
    if (cleaned && !aliases.includes(cleaned) && cleaned !== id) aliases.push(cleaned);
  };
  pushAlias(id);
  if (Array.isArray(raw.aliases)) for (const item of raw.aliases) pushAlias(item);
  const patterns = Array.isArray(raw.patterns)
    ? raw.patterns.map((p) => String(p || "").trim()).filter(Boolean)
    : [];
  return {
    id: cleanModelToken(id) || id,
    name: String(raw.name || id).trim(),
    vendor: String(raw.vendor || "").trim(),
    aliases,
    patterns,
    defaultProvider: pcCleanLower(raw.defaultProvider || "*"),
    prices,
    priceNote: String(raw.priceNote || "").trim(),
  };
}

function normalizeCatalog(raw) {
  if (!raw || typeof raw !== "object" || !raw.models || typeof raw.models !== "object") return null;
  const models = {};
  for (const [key, value] of Object.entries(raw.models)) {
    const entry = normalizeCatalogEntry(key, value);
    if (entry) models[entry.id] = entry;
  }
  if (!Object.keys(models).length) return null;
  return {
    version: 1,
    updatedAt: String(raw.updatedAt || ""),
    models,
  };
}

function effectiveCatalog(onlineCatalogRaw) {
  const online = normalizeCatalog(onlineCatalogRaw && onlineCatalogRaw.catalog ? onlineCatalogRaw.catalog : onlineCatalogRaw);
  if (online && online.updatedAt && online.updatedAt > String(BUILTIN_PRICES.updatedAt || "")) {
    return { catalog: online, source: "online" };
  }
  return { catalog: BUILTIN_PRICES, source: "builtin" };
}

function getCatalogIndex(catalog) {
  let index = CATALOG_INDEX.get(catalog);
  if (index) return index;
  const exact = new Map();
  const patterns = [];
  const list = Object.values(catalog.models || {});
  for (const entry of list) {
    const keys = [entry.id, ...(entry.aliases || [])];
    for (const key of keys) {
      const cleaned = cleanModelToken(key);
      if (cleaned && !exact.has(cleaned)) exact.set(cleaned, entry);
    }
    for (const pattern of entry.patterns || []) {
      try { patterns.push([new RegExp(pattern, "i"), entry, pattern.length]); } catch { /* skip invalid regex */ }
    }
  }
  patterns.sort((a, b) => b[2] - a[2]);
  index = { exact, patterns: patterns.map((item) => [item[0], item[1]]), list };
  CATALOG_INDEX.set(catalog, index);
  return index;
}

function matchCanonicalModel(catalog, config, stepModel, row) {
  if (!catalog || !catalog.models) return null;
  const index = getCatalogIndex(catalog);
  const keys = modelCandidates(stepModel, row);
  const manualAliases = (config && config.aliases) || {};
  for (const key of keys) {
    const mapped = manualAliases[key];
    if (mapped && catalog.models[mapped]) return catalog.models[mapped];
  }
  for (const key of keys) {
    const hit = index.exact.get(key);
    if (hit) return hit;
  }
  for (const [regex, entry] of index.patterns) {
    for (const key of keys) {
      regex.lastIndex = 0;
      if (regex.test(key)) return entry;
    }
  }
  let best = null;
  let bestLen = 0;
  for (const key of keys) {
    for (const [alias, entry] of index.exact.entries()) {
      if (alias.length <= bestLen) continue;
      if (key.length <= alias.length + 1 || !key.startsWith(alias + "-")) continue;
      const suffix = key.slice(alias.length + 1);
      if (/^(?:\d{4,8}|\d{2}-\d{2}|sg|us|eu)$/.test(suffix)) {
        best = entry;
        bestLen = alias.length;
      }
    }
  }
  return best;
}

function fallbackModelLabel(stepModel, row) {
  const raw = (row && (row.model || row.served)) || stepModel || "未知模型";
  const parts = String(raw).split("/").filter(Boolean);
  return parts[parts.length - 1] || "未知模型";
}

function halfQuad(quad) {
  return {
    input: quad.input / 2,
    cacheRead: quad.cacheRead / 2,
    cacheWrite: quad.cacheWrite / 2,
    output: quad.output / 2,
  };
}

function normalizeManualRule(raw) {
  if (!raw || typeof raw !== "object") return null;
  const target = String(raw.target || "").trim();
  if (!target) return null;
  const targetType = raw.targetType === "keyword" ? "keyword" : "canonical";
  const price = normalizeQuad(raw.price);
  const peakRule = raw.peakRule === "deepseek" ? "deepseek" : "";
  const offPeak = raw.offPeak ? normalizeQuad(raw.offPeak) : (peakRule ? halfQuad(price) : null);
  return {
    id: String(raw.id || ""),
    targetType,
    target: targetType === "keyword" ? cleanModelToken(target) || target.toLowerCase() : target,
    provider: pcCleanLower(raw.provider || "*") || "*",
    price,
    peakRule,
    offPeak,
  };
}

function normalizeProviderMap(raw) {
  const out = {};
  for (const [key, value] of Object.entries(DEFAULT_PROVIDER_MAP)) out[key] = { ...value };
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [key, value] of Object.entries(raw)) {
      const name = pcCleanLower(key);
      if (!name || !value || typeof value !== "object") continue;
      out[name] = { target: pcCleanLower(value.target || ""), zero: Boolean(value.zero) };
    }
  }
  return out;
}

function migrateLegacyPrices(legacy, catalog) {
  const source = legacy && typeof legacy === "object" ? legacy : {};
  const fxValue = Number(source.fx);
  const fx = Number.isFinite(fxValue) && fxValue > 0 ? fxValue : FX_DEFAULT;
  const manualRules = [];
  const legacyModels = source.models && typeof source.models === "object" ? source.models : {};
  for (const [key, value] of Object.entries(legacyModels)) {
    if (!value || typeof value !== "object") continue;
    const hit = catalog ? matchCanonicalModel(catalog, { aliases: {} }, key, null) : null;
    manualRules.push(normalizeManualRule({
      id: `legacy-${key}`,
      targetType: hit ? "canonical" : "keyword",
      target: hit ? hit.id : key,
      provider: "*",
      price: {
        input: Math.round(pcNum(value.input) * fx * 1e6) / 1e6,
        cacheRead: Math.round(pcNum(value.cacheRead) * fx * 1e6) / 1e6,
        cacheWrite: Math.round(pcNum(value.cacheWrite) * fx * 1e6) / 1e6,
        output: Math.round(pcNum(value.output) * fx * 1e6) / 1e6,
      },
      peakRule: value.peak === "deepseek" ? "deepseek" : "",
    }));
  }
  return { fx, manualRules };
}

function normalizePriceConfig(raw, legacyRaw, catalogInput) {
  const catalog = catalogInput || BUILTIN_PRICES;
  const isV2 = Boolean(raw && typeof raw === "object" && !Array.isArray(raw)
    && (raw.version === 2 || Array.isArray(raw.manualRules)));
  const source = isV2 ? raw : {};
  const legacy = !isV2 ? migrateLegacyPrices(legacyRaw, catalog) : null;
  const fxCandidate = isV2 ? Number(source.fx) : legacy && legacy.fx;
  const fx = Number.isFinite(fxCandidate) && fxCandidate > 0 ? fxCandidate : FX_DEFAULT;
  const manualRules = [];
  const rawRules = isV2 ? (Array.isArray(source.manualRules) ? source.manualRules : []) : (legacy ? legacy.manualRules : []);
  for (const item of rawRules) {
    const rule = normalizeManualRule(item);
    if (rule) manualRules.push(rule);
  }
  const aliases = {};
  if (isV2 && source.aliases && typeof source.aliases === "object" && !Array.isArray(source.aliases)) {
    for (const [key, value] of Object.entries(source.aliases)) {
      const cleaned = cleanModelToken(key);
      const targetId = String(value || "").trim();
      if (cleaned && targetId) aliases[cleaned] = targetId;
    }
  }
  return {
    version: 2,
    fx,
    displayCurrency: source.displayCurrency === "USD" ? "USD" : "CNY",
    manualRules,
    providerMap: normalizeProviderMap(isV2 ? source.providerMap : null),
    aliases,
  };
}

function resolveChannel(step, row) {
  const host = row && row.host ? String(row.host).trim().toLowerCase() : "";
  if (row && row.provider) return { channel: pcCleanLower(row.provider), host };
  const raw = String(step && step.model || "").trim().toLowerCase();
  const parts = raw.split("/").filter(Boolean);
  if (parts[0] === "magpie") {
    if (parts.length >= 3 && parts[1] !== "auto" && parts[1] !== "group") return { channel: parts[1], host };
    return { channel: "", host };
  }
  if (parts.length >= 2) return { channel: parts[0], host };
  return { channel: "", host };
}

function resolveProviderTarget(config, entry, step, row) {
  const { channel, host } = resolveChannel(step, row);
  const map = config.providerMap || {};
  const mapped = (host && map[host]) || (channel && map[channel]) || null;
  if (mapped) {
    if (mapped.zero) return { providerKey: mapped.target || "*", zero: true, channel };
    if (mapped.target) return { providerKey: mapped.target, zero: false, channel };
  }
  if (entry && channel && entry.prices[channel]) return { providerKey: channel, zero: false, channel };
  if (entry && entry.defaultProvider && entry.prices[entry.defaultProvider]) {
    return { providerKey: entry.defaultProvider, zero: false, channel };
  }
  return { providerKey: "*", zero: false, channel };
}

function resolveStepPrice(catalog, config, step, row) {
  const stepModel = (step && step.model) || "";
  const entry = matchCanonicalModel(catalog, config, stepModel, row);
  const { providerKey, zero, channel } = resolveProviderTarget(config, entry, step, row);
  const candidates = modelCandidates(stepModel, row);
  for (const rule of config.manualRules || []) {
    const targetOk = rule.targetType === "canonical"
      ? Boolean(entry && rule.target === entry.id)
      : candidates.some((key) => key.includes(rule.target));
    const providerOk = rule.provider === "*" || rule.provider === providerKey || rule.provider === channel;
    if (targetOk && providerOk) {
      return {
        entry,
        label: entry ? entry.name : fallbackModelLabel(step && step.model, row),
        providerKey,
        channel,
        price: rule.price,
        offPeak: rule.offPeak,
        peakRule: rule.peakRule,
        source: "manual",
        note: "",
      };
    }
  }
  if (zero) {
    return {
      entry,
      label: entry ? entry.name : fallbackModelLabel(step && step.model, row),
      providerKey,
      channel,
      price: ZERO_QUAD,
      offPeak: null,
      peakRule: "",
      source: "zero",
      note: "",
    };
  }
  if (!entry) {
    return {
      entry: null,
      label: fallbackModelLabel(step && step.model, row),
      providerKey,
      channel,
      price: ZERO_QUAD,
      offPeak: null,
      peakRule: "",
      source: "unpriced",
      note: "未匹配到已知模型",
    };
  }
  const providerPrice = providerKey !== "*" ? entry.prices[providerKey] : null;
  const chosen = providerPrice || entry.prices["*"] || null;
  if (chosen) {
    return {
      entry,
      label: entry.name,
      providerKey,
      channel,
      price: { input: chosen.input, cacheRead: chosen.cacheRead, cacheWrite: chosen.cacheWrite, output: chosen.output },
      offPeak: chosen.offPeak || null,
      peakRule: chosen.peakRule || "",
      source: providerPrice ? "provider" : "default",
      note: "",
    };
  }
  return {
    entry,
    label: entry.name,
    providerKey,
    channel,
    price: ZERO_QUAD,
    offPeak: null,
    peakRule: "",
    source: "unpriced",
    note: entry.priceNote || "未收录该模型价格",
  };
}

function quadAtTime(quad, offPeak, peakRule, timeMs) {
  if (offPeak && peakRule === "deepseek" && !isPeakAt("deepseek", timeMs)) return offPeak;
  return quad;
}

function computeQuadCostCny(quad, metrics) {
  return (pcNum(metrics.inputOther) * quad.input
    + pcNum(metrics.cacheRead) * quad.cacheRead
    + pcNum(metrics.cacheCreation) * quad.cacheWrite
    + pcNum(metrics.output) * quad.output) / 1e6;
}

async function fetchOnlineCatalog(fetchImpl, timeoutMs) {
  const timeout = timeoutMs || 8000;
  let lastError = null;
  for (const url of ONLINE_PRICE_URLS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetchImpl(url, { method: "GET" }, controller.signal);
      if (!res || res.status !== 200) throw new Error(`HTTP ${res && res.status}`);
      const data = typeof res.body === "string" ? JSON.parse(res.body) : JSON.parse(await res.text());
      const catalog = normalizeCatalog(data);
      if (!catalog || !catalog.updatedAt) throw new Error("价格文件格式无效");
      return { catalog, fetchedAt: Date.now() };
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("在线价格拉取失败");
}

return {
  BUILTIN_PRICES,
  FX_DEFAULT,
  LEGACY_PRICES_KEY,
  ONLINE_PRICES_KEY,
  UNMATCHED_KEY,
  ONLINE_FETCH_INTERVAL_MS,
  PROVIDER_OPTIONS,
  DEFAULT_PROVIDER_MAP,
  isPeakAt,
  cleanModelToken,
  modelCandidates,
  isNonLlmCall,
  normalizeQuad,
  normalizeCatalog,
  effectiveCatalog,
  matchCanonicalModel,
  normalizeManualRule,
  normalizePriceConfig,
  resolveChannel,
  resolveStepPrice,
  quadAtTime,
  computeQuadCostCny,
  fetchOnlineCatalog,
};
