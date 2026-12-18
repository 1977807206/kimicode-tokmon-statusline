// Tokmon 状态栏 · 设置子页（KimiCode+ 插件 settings 入口）
// 各项内容都可以单独开关，改动立即保存并同步到正在显示的状态栏。

const SETTINGS_KEY = "tokmon.settings.v1";
const SETTINGS_EVENT = "tokmon-statusline:settings";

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
  ["tps", "实时生成速度", "最近几次完成请求的加权平均生成速度（tok/s）；空闲时保留最后值。"],
  ["cost", "费用（按模型）", "优先按本地 Magpie 记录的各模型逐次实际费用汇总；非 Magpie 模型按 K3 单价估算，未计价调用显示 + 号。"],
  ["model", "模型与思考强度", "当前会话使用的模型与思考强度。"],
  ["context", "上下文用量", "已用 / 窗口上限与百分比（含缓存读取，即下一轮的基础上下文）。"],
  ["permission", "权限模式", "当前会话的权限模式：YOLO / AUTO / MANUAL。"],
  ["modes", "计划 / Swarm / Tower 标记", "会话进入计划模式、Swarm 模式或 Tower 模式时显示对应标记。"],
  ["location", "项目目录", "当前会话工作目录的末两级名称。"],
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
@media (max-width:480px){.tkm-row{flex-wrap:wrap;gap:8px 16px}}
`;

function normalizeSettings(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const out = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) {
    if (typeof source[key] === "boolean") out[key] = source[key];
  }
  return out;
}

export async function renderSettings(ctx, element) {
  const doc = element.ownerDocument || document;
  const style = doc.createElement("style");
  style.textContent = STYLE;
  element.appendChild(style);

  const root = doc.createElement("section");
  root.className = "tkm-settings";
  const intro = doc.createElement("p");
  intro.className = "tkm-intro";
  intro.textContent = "在对话输入框下方显示官方额度、本会话 token / TPS、模型与权限状态。数据来自 KimiCode+ 核心（quota.balances、cache.turns 等）与 Kimi Code 官方界面状态；费用优先读取本地 Magpie 的各模型逐次记录汇总，其余模型按 K3 单价估算，仅供参考。移植自 kimi-quota-statusline（MIT）。";

  const group = doc.createElement("div");
  group.className = "tkm-group";
  const status = doc.createElement("p");
  status.className = "tkm-status";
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
    const row = doc.createElement("div");
    row.className = "tkm-row";
    const text = doc.createElement("div");
    text.className = "tkm-row-text";
    const strong = doc.createElement("strong");
    strong.textContent = title;
    const note = doc.createElement("span");
    note.textContent = description;
    text.append(strong, note);

    const button = doc.createElement("button");
    button.type = "button";
    button.className = "tkm-switch";
    button.setAttribute("role", "switch");
    button.setAttribute("aria-label", title);
    button.addEventListener("click", () => {
      void persist((next) => { next[key] = !next[key]; });
    });
    switches.set(key, button);
    row.append(text, button);
    group.appendChild(row);
  }

  root.append(intro, group, status);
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

  return () => {
    disposed = true;
    globalThis.removeEventListener?.(SETTINGS_EVENT, onSettings);
    style.remove();
    root.remove();
  };
}
