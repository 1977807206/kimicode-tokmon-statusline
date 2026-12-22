#!/usr/bin/env node
// 抓取主力模型官方定价与 models.dev 数据，生成 prices.json，并同步内置价格核心到 renderer.js / settings.js。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODELS_DEV_URL = "https://models.dev/api.json";
const DEEPSEEK_PRICING_URL = "https://api-docs.deepseek.com/zh-cn/quick_start/pricing";
const MODELSDEV_CN_TO_CNY = 6.688; // models.dev 将部分中国站 CNY 刊例价按约 6.69 汇率折算为 USD，这里还原为人民币

const cutoffDate = new Date(Date.now() - 183 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const updatedAt = new Date().toISOString();

const EXCLUDE_ID = /healthcare|image|video|imagine|tts|embedding|whisper|transcribe|realtime|audio|moderation/i;

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function cleanToken(raw) {
  const parts = String(raw || "").trim().toLowerCase().split("/").filter(Boolean);
  return (parts[parts.length - 1] || "").replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html) {
  return decodeEntities(String(html || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

// 还原 models.dev 中国站折算价：>=5 元四舍五入到 0.5 元，<5 元精确到 0.05 元。
function recoverCny(usdValue) {
  const cny = usdValue * MODELSDEV_CN_TO_CNY;
  if (cny === 0) return 0;
  const rounded = cny >= 5 ? Math.round(cny * 2) / 2 : Math.round(cny * 20) / 20;
  return round2(rounded);
}

function usdToCny(usdValue, fx) {
  return round2(num(usdValue) * fx);
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "user-agent": "tokmon-statusline-price-updater" }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  return res.text();
}

function parseTableGrid(tableHtml) {
  const trs = [...tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => m[1]);
  const grid = [];
  const spans = new Map();
  trs.forEach((tr, r) => {
    const cells = [...tr.matchAll(/<t[dh]([^>]*)>([\s\S]*?)<\/t[dh]>/gi)].map((m) => ({ attrs: m[1], text: stripTags(m[2]) }));
    grid[r] = grid[r] || [];
    let c = 0;
    for (const cell of cells) {
      while (spans.has(`${r}:${c}`)) { grid[r][c] = spans.get(`${r}:${c}`); c += 1; }
      const rs = Number((cell.attrs.match(/rowspan="(\d+)"/) || [])[1] || 1);
      const cs = Number((cell.attrs.match(/colspan="(\d+)"/) || [])[1] || 1);
      for (let dr = 0; dr < rs; dr += 1) {
        for (let dc = 0; dc < cs; dc += 1) {
          if (dr === 0) {
            grid[r] = grid[r] || [];
            grid[r][c + dc] = cell.text;
          } else {
            spans.set(`${r + dr}:${c + dc}`, cell.text);
          }
        }
      }
      c += cs;
    }
    for (const [key, value] of spans) {
      const [sr, sc] = key.split(":").map(Number);
      if (sr > r) {
        grid[sr] = grid[sr] || [];
        grid[sr][sc] = value;
      }
    }
  });
  return grid;
}

function parseDeepSeekOfficial(html) {
  const tables = [...html.matchAll(/<table[^>]*>[\s\S]*?<\/table>/gi)].map((m) => m[0]);
  const priceTable = tables.find((t) => t.includes("缓存命中") && t.includes("deepseek-flash"));
  if (!priceTable) throw new Error("DeepSeek 定价页未找到价格表");
  const grid = parseTableGrid(priceTable);
  const header = grid[0] || [];
  const modelCols = [];
  for (let c = 3; c < header.length; c += 1) {
    const id = cleanToken(String(header[c] || "").replace(/\(\d+\)$/, "")).replace(/\(\d+\)$/, "");
    if (id) modelCols.push({ col: c, id });
  }
  const result = {};
  for (const mc of modelCols) {
    const peak = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
    const offPeak = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
    for (const row of grid) {
      const label = `${row[1] || ""}${row[2] || ""}`;
      const cellText = row[mc.col] || "";
      const value = Number((cellText.match(/([\d.]+)\s*元/) || [])[1]);
      if (!Number.isFinite(value)) continue;
      const isOff = label.includes("空闲时段");
      const isPeak = label.includes("高峰时段");
      if (!isOff && !isPeak) continue;
      const target = isOff ? offPeak : peak;
      if (label.includes("缓存命中")) target.cacheRead = value;
      else if (label.includes("缓存未命中")) target.input = value;
      else if (label.includes("输出")) target.output = value;
    }
    result[mc.id] = { peak, offPeak };
  }
  for (const key of ["deepseek-flash", "deepseek-v4-pro"]) {
    const item = result[key];
    if (!item || item.peak.input <= 0 || item.peak.output <= 0) throw new Error(`DeepSeek 官方价格解析不完整：${key}`);
  }
  return result;
}

function convertQuad(cost, currency, fx) {
  if (!cost || typeof cost !== "object") return null;
  const quad = {
    input: currency === "CNY" ? recoverCny(cost.input) : usdToCny(cost.input, fx),
    cacheRead: currency === "CNY" ? recoverCny(cost.cache_read) : usdToCny(cost.cache_read, fx),
    cacheWrite: currency === "CNY" ? recoverCny(cost.cache_write) : usdToCny(cost.cache_write, fx),
    output: currency === "CNY" ? recoverCny(cost.output) : usdToCny(cost.output, fx),
  };
  if (quad.input <= 0 && quad.cacheRead <= 0 && quad.cacheWrite <= 0 && quad.output <= 0) return null;
  return quad;
}

function makeEntry({ id, name, vendor, aliases = [], patterns = [], defaultProvider, prices, priceNote = "" }) {
  return {
    id,
    name: name || id,
    vendor: vendor || "",
    aliases: [...new Set(aliases.map(cleanToken).filter((a) => a && a !== id))],
    patterns,
    defaultProvider,
    prices,
    priceNote,
  };
}

async function main() {
  const modelsDev = await fetchJson(MODELS_DEV_URL);
  let dsOfficial = null;
  try {
    dsOfficial = parseDeepSeekOfficial(await fetchText(DEEPSEEK_PRICING_URL));
    console.log("DeepSeek 官方 CNY 价格抓取成功");
  } catch (error) {
    console.warn("DeepSeek 官方价格抓取失败，本次跳过 DeepSeek 官方价更新：", error.message);
  }

  const models = {};
  const defaultFx = 7.2;
  const sources = [
    { provider: "openai", priceKey: "openai", vendor: "OpenAI", cny: false },
    { provider: "anthropic", priceKey: "anthropic", vendor: "Anthropic", cny: false },
    { provider: "google", priceKey: "google", vendor: "Google", cny: false },
    { provider: "xai", priceKey: "xai", vendor: "xAI", cny: false },
    { provider: "zai", priceKey: "zai", vendor: "智谱", cny: false },
    { provider: "moonshotai-cn", priceKey: "kimi-cn", vendor: "Kimi", cny: true, stripPrefix: "kimi-" },
    { provider: "minimax-cn", priceKey: "minimax", vendor: "MiniMax", cny: true },
    { provider: "alibaba-cn", priceKey: "aliyun", vendor: "阿里通义", cny: false, filter: (id) => id.startsWith("qwen") && !id.includes("/") },
  ];

  for (const src of sources) {
    const ms = (modelsDev[src.provider] && modelsDev[src.provider].models) || {};
    for (const [rawKey, m] of Object.entries(ms)) {
      const idRaw = cleanToken(rawKey);
      if (src.filter && !src.filter(idRaw)) continue;
      if ((m.release_date || "") < cutoffDate) continue;
      if (EXCLUDE_ID.test(idRaw)) continue;
      if (m.modalities && Array.isArray(m.modalities.output) && !m.modalities.output.includes("text")) continue;
      const quad = convertQuad(m.cost, src.cny ? "CNY" : "USD", defaultFx);
      if (!quad) continue;
      let id = idRaw;
      if (src.stripPrefix && id.startsWith(src.stripPrefix)) id = id.slice(src.stripPrefix.length);
      const displayName = String(m.name || rawKey).replace(/^Kimi\s+/i, "Kimi ");
      const aliases = [idRaw, id];
      models[id] = makeEntry({
        id,
        name: displayName,
        vendor: src.vendor,
        aliases,
        defaultProvider: src.priceKey,
        prices: { [src.priceKey]: quad, "*": quad },
      });
    }
  }

  // DeepSeek 官方 CNY 刊例价（含峰谷），替代 models.dev 的旧 USD 近似值。
  if (dsOfficial) {
    const flashOfficial = {
      ...dsOfficial["deepseek-flash"].peak,
      peakRule: "deepseek",
      offPeak: dsOfficial["deepseek-flash"].offPeak,
    };
    models["deepseek-flash"] = makeEntry({
      id: "deepseek-flash",
      name: "DeepSeek V4.1 Flash",
      vendor: "DeepSeek",
      aliases: ["deepseek-flash", "deepseek-v4.1-flash", "deepseek-v4-flash", "deepseek-v4-flash-vision-exp"],
      patterns: [
        "^deepseek-v4[.-]1-flash(?:-(?:\\d{4,8}|sg|us|eu))?$",
        "^deepseek-v4-flash(?:-\\d{4,8})?$",
        "^deepseek-flash(?:-\\d{4,8})?$",
      ],
      defaultProvider: "deepseek",
      prices: { deepseek: flashOfficial, "*": flashOfficial },
    });
    const proOfficial = {
      ...dsOfficial["deepseek-v4-pro"].peak,
      peakRule: "deepseek",
      offPeak: dsOfficial["deepseek-v4-pro"].offPeak,
    };
    models["deepseek-v4-pro"] = makeEntry({
      id: "deepseek-v4-pro",
      name: "DeepSeek V4 Pro",
      vendor: "DeepSeek",
      aliases: ["deepseek-v4-pro", "deepseek-v4-pro-0813"],
      patterns: ["^deepseek-v4-pro(?:-\\d{4,8})?$"],
      defaultProvider: "deepseek",
      prices: { deepseek: proOfficial, "*": proOfficial },
    });
  }

  // 固定补充条目：Kimi Code 特供 k3.2-flash（截图刊例价）与邀请制未公开价的 GPT-Ada。
  const k32Price = { input: 2, cacheRead: 0.04, cacheWrite: 2, output: 8 };
  models["k3.2-flash"] = makeEntry({
    id: "k3.2-flash",
    name: "Kimi K3.2 Flash",
    vendor: "Kimi",
    aliases: ["k3.2-flash", "kimi-k3.2-flash"],
    defaultProvider: "kimi-cn",
    prices: { "kimi-cn": k32Price, "*": k32Price },
  });

  // 挂载第三方渠道（腾讯云 TokenHub）的独立价格，并补充腾讯混元、K2.8 Preview 与 Economy 档位条目。
  const tokenHub = (modelsDev["tencent-tokenhub"] && modelsDev["tencent-tokenhub"].models) || {};
  const tencentFirstParty = new Set(["hy4", "hy4-flash", "hy3"]);
  for (const [rawKey, m] of Object.entries(tokenHub)) {
    if (rawKey.includes("/")) continue;
    if (EXCLUDE_ID.test(rawKey)) continue;
    if (m.modalities && Array.isArray(m.modalities.output) && !m.modalities.output.includes("text")) continue;
    const quad = convertQuad(m.cost, "USD", defaultFx);
    if (!quad) continue;
    const c = cleanToken(rawKey);
    if (tencentFirstParty.has(c)) {
      if ((m.release_date || "") < cutoffDate && models[c]) continue;
      const vendorName = c.startsWith("hy") ? "腾讯混元" : "腾讯云 TokenHub";
      models[c] = makeEntry({
        id: c,
        name: c === "hy4" ? "混元 HY4" : c === "hy4-flash" ? "混元 HY4 Flash" : c === "hy3" ? "混元 HY3" : m.name,
        vendor: vendorName,
        aliases: [c, ...(c === "hy4" ? ["hy4std"] : []), ...(c === "hy4-flash" ? ["hy4flash"] : [])],
        defaultProvider: "tencent",
        prices: { tencent: quad, "*": quad },
      });
      continue;
    }
    if (c === "kimi-k2.8-preview" || c === "deepseek-v4.1-flash-economy") {
      const isKimi = c.startsWith("kimi-");
      const id = isKimi ? c.slice(5) : c === "deepseek-v4.1-flash-economy" ? "deepseek-flash-economy" : c;
      models[id] = makeEntry({
        id,
        name: isKimi ? "Kimi K2.8 Preview" : "DeepSeek V4.1 Flash Economy",
        vendor: isKimi ? "Kimi" : "DeepSeek",
        aliases: isKimi ? [c, id, "kimi-for-coding"] : [c, id],
        defaultProvider: "tencent",
        prices: { tencent: quad, "*": quad },
      });
    }
  }

  // 给已有规范模型挂上腾讯云 TokenHub 的专属价（仅作该供应商路由命中时使用，不覆盖模型默认官方价）。
  const draftIndex = Object.values(models);
  const findByExactOrAlias = (key) => {
    const cleaned = cleanToken(key);
    for (const e of draftIndex) {
      if (e.id === cleaned || e.aliases.includes(cleaned)) return e;
    }
    return null;
  };
  for (const [rawKey, m] of Object.entries(tokenHub)) {
    if (rawKey.includes("/") || EXCLUDE_ID.test(rawKey)) continue;
    const quad = convertQuad(m.cost, "USD", defaultFx);
    if (!quad) continue;
    let hit = findByExactOrAlias(rawKey);
    if (!hit) {
      // 兼容带日期尾缀的 tencent 模型 ID（如 deepseek-v4.1-flash-1214），仅在尾缀为纯日期/数字时归并
      const stripped = cleanToken(rawKey).replace(/-(?:\d{8}|\d{4})$/, "");
      hit = findByExactOrAlias(stripped);
      if (hit && hit.id.includes("economy")) hit = null;
    }
    if (hit) {
      hit.prices.tencent = quad;
      if (!hit.prices["*"]) hit.prices["*"] = quad;
    }
  }

  models["hy4-flash-free"] = makeEntry({
    id: "hy4-flash-free",
    name: "混元 HY4 Flash (Free)",
    vendor: "腾讯混元",
    aliases: ["hy4flash-free", "hy4-flash-free"],
    defaultProvider: "free",
    prices: { free: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 }, "*": { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } },
  });

  if (!models["gpt-ada"]) {
    models["gpt-ada"] = makeEntry({
      id: "gpt-ada",
      name: "GPT-Ada",
      vendor: "OpenAI",
      aliases: ["gpt-ada"],
      defaultProvider: "openai",
      prices: {},
      priceNote: "官方未公开定价（邀请制）",
    });
  } else if (!models["gpt-ada"].aliases.includes("gpt-ada")) {
    models["gpt-ada"].aliases.push("gpt-ada");
  }

  const keys = Object.keys(models);
  if (keys.length < 20) throw new Error(`模型数量异常（${keys.length} 个），放弃写入`);
  for (const required of ["deepseek-flash", "deepseek-v4-pro", "k3.1-pro", "k3.2-flash", "gpt-ada"]) {
    if (!models[required]) throw new Error(`关键模型缺失：${required}`);
  }
  for (const entry of Object.values(models)) {
    const p = entry.prices["*"];
    if (p && (p.input > 0 || p.output > 0)) continue;
    if (entry.id === "gpt-ada" || entry.id === "hy4-flash-free") continue;
    throw new Error(`模型缺少有效默认价格：${entry.id}`);
  }

  const catalog = { version: 1, updatedAt, cutoffDate, models };
  let effectiveUpdatedAt = updatedAt;
  const pricesPath = path.join(ROOT, "prices.json");
  if (fs.existsSync(pricesPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(pricesPath, "utf8"));
      const a = JSON.stringify({ ...prev, updatedAt: "" });
      const b = JSON.stringify({ ...catalog, updatedAt: "" });
      if (a === b && prev.updatedAt) effectiveUpdatedAt = prev.updatedAt;
    } catch { /* regenerate */ }
  }
  catalog.updatedAt = effectiveUpdatedAt;
  const catalogJson = JSON.stringify(catalog, null, 2) + "\n";
  const pricesFile = pricesPath;
  if (!fs.existsSync(pricesFile) || fs.readFileSync(pricesFile, "utf8") !== catalogJson) {
    fs.writeFileSync(pricesFile, catalogJson, "utf8");
  }

  const body = fs.readFileSync(path.join(ROOT, "scripts", "price-core-body.js"), "utf8");
  const block = [
    "/* PRICE_CORE_START */",
    "const TokmonPriceCore = (() => {",
    `const BUILTIN_PRICES = ${JSON.stringify(catalog)};`,
    body.trimEnd(),
    "})();",
    "/* PRICE_CORE_END */",
  ].join("\n");

  for (const file of ["renderer.js", "settings.js"]) {
    const full = path.join(ROOT, file);
    const content = fs.readFileSync(full, "utf8");
    const re = /\/\* PRICE_CORE_START \*\/[\s\S]*?\/\* PRICE_CORE_END \*\//;
    if (!re.test(content)) throw new Error(`${file} 缺少 PRICE_CORE 标记区块`);
    const nextContent = content.replace(re, () => block);
    if (nextContent !== content) fs.writeFileSync(full, nextContent, "utf8");
  }

  const freeEntry = models["hy4-flash-free"].prices["*"];
  console.log(`catalog updated: ${keys.length} models, cutoff ${cutoffDate}, free price ${freeEntry.input}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
