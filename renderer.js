// Tokmon 状态栏 · KimiCode+ 桌面版
// 移植自 kimi-quota-statusline (OrderG-X/kimi-quota-statusline, MIT)
// 挂载在 Kimi Code Desktop 对话输入框下方，数据来自 KimiCode+ 核心与官方前端状态。

const SETTINGS_KEY = "tokmon.settings.v1";
const SETTINGS_EVENT = "tokmon-statusline:settings";
const PRICES_KEY = "tokmon.prices.v2";
const PRICES_EVENT = "tokmon-statusline:prices";
const BAR_HEIGHT = 18;
const QUOTA_REFRESH_MS = 60_000;
const MAGPIE_REFRESH_MS = 20_000;
const TURNS_REFRESH_MS = 2_000;
const BRANCH_REFRESH_MS = 60_000;
const QUOTA_STALE_MS = 10 * 60_000;
const REQUEST_TIMEOUT_MS = 12_000;
const QUOTA_TIMEOUT_MS = 32_000;

/* PRICE_CORE_START */
const TokmonPriceCore = (() => {
const BUILTIN_PRICES = {"version":1,"updatedAt":"2026-12-22T07:53:10.952Z","cutoffDate":"2026-06-22","models":{"gpt-6-luna":{"id":"gpt-6-luna","name":"GPT-6 Luna","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6},"*":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6}},"priceNote":""},"gpt-6.2-astra":{"id":"gpt-6.2-astra","name":"GPT-6.2 Astra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288},"*":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288}},"priceNote":""},"gpt-daybreak-blue-latest":{"id":"gpt-daybreak-blue-latest","name":"Daybreak Blue","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216}},"priceNote":""},"gpt-6.2-sol":{"id":"gpt-6.2-sol","name":"GPT-6.2 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"gpt-6.1-sol":{"id":"gpt-6.1-sol","name":"GPT-6.1 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"gpt-5.6":{"id":"gpt-5.6","name":"GPT-5.6","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216}},"priceNote":""},"gpt-daybreak-red-latest":{"id":"gpt-daybreak-red-latest","name":"Daybreak Red","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":90,"cacheRead":9,"cacheWrite":112.5,"output":540},"*":{"input":90,"cacheRead":9,"cacheWrite":112.5,"output":540}},"priceNote":""},"gpt-6-astra":{"id":"gpt-6-astra","name":"GPT-6 Astra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":72,"cacheRead":7.2,"cacheWrite":90,"output":360},"*":{"input":72,"cacheRead":7.2,"cacheWrite":90,"output":360}},"priceNote":""},"gpt-5.6-terra":{"id":"gpt-5.6-terra","name":"GPT-5.6 Terra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":86.4},"*":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":86.4}},"priceNote":""},"gpt-5.6-sol":{"id":"gpt-5.6-sol","name":"GPT-5.6 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216}},"priceNote":""},"gpt-6.3-astra":{"id":"gpt-6.3-astra","name":"GPT-6.3 Astra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288},"*":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288}},"priceNote":""},"gpt-5.6-luna":{"id":"gpt-5.6-luna","name":"GPT-5.6 Luna","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":1.44,"cacheRead":0.14,"cacheWrite":1.8,"output":8.64},"*":{"input":1.44,"cacheRead":0.14,"cacheWrite":1.8,"output":8.64}},"priceNote":""},"gpt-6-sol":{"id":"gpt-6-sol","name":"GPT-6 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72}},"priceNote":""},"gpt-6.1-terra":{"id":"gpt-6.1-terra","name":"GPT-6.1 Terra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":7.2,"cacheRead":0.36,"cacheWrite":9,"output":36},"*":{"input":7.2,"cacheRead":0.36,"cacheWrite":9,"output":36}},"priceNote":""},"claude-fable-5-2":{"id":"claude-fable-5-2","name":"Claude Fable 5.2","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":57.6,"cacheRead":1.44,"cacheWrite":72,"output":288},"*":{"input":57.6,"cacheRead":1.44,"cacheWrite":72,"output":288}},"priceNote":""},"claude-fable-5-1":{"id":"claude-fable-5-1","name":"Claude Fable 5.1","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":72,"cacheRead":1.8,"cacheWrite":90,"output":360},"*":{"input":72,"cacheRead":1.8,"cacheWrite":90,"output":360}},"priceNote":""},"claude-sonnet-5":{"id":"claude-sonnet-5","name":"Claude Sonnet 5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72}},"priceNote":""},"claude-sonnet-5-6":{"id":"claude-sonnet-5-6","name":"Claude Sonnet 5.6","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"claude-opus-5-5":{"id":"claude-opus-5-5","name":"Claude Opus 5.5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144}},"priceNote":""},"claude-sonnet-5-5":{"id":"claude-sonnet-5-5","name":"Claude Sonnet 5.5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"claude-opus-5":{"id":"claude-opus-5","name":"Claude Opus 5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":180},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":180}},"priceNote":""},"claude-opus-5-6":{"id":"claude-opus-5-6","name":"Claude Opus 5.6","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144}},"priceNote":""},"claude-haiku-5-5":{"id":"claude-haiku-5-5","name":"Claude Haiku 5.5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6},"*":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6}},"priceNote":""},"gemini-4-hydrogen":{"id":"gemini-4-hydrogen","name":"Gemini 4 Hydrogen","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-flash-lite-latest":{"id":"gemini-flash-lite-latest","name":"Gemini Flash-Lite Latest","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18},"*":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18}},"priceNote":""},"gemini-4-carbon":{"id":"gemini-4-carbon","name":"Gemini 4 Carbon","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144}},"priceNote":""},"gemini-3.7-flash":{"id":"gemini-3.7-flash","name":"Gemini 3.7 Flash","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-helium":{"id":"gemini-helium","name":"Gemini Helium","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-3.5-flash-lite":{"id":"gemini-3.5-flash-lite","name":"Gemini 3.5 Flash Lite","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18},"*":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18}},"priceNote":""},"gemini-flash-latest":{"id":"gemini-flash-latest","name":"Gemini Flash Latest","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-4-neon":{"id":"gemini-4-neon","name":"Gemini 4 Neon","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":21.6,"cacheRead":1.08,"cacheWrite":0,"output":108},"*":{"input":21.6,"cacheRead":1.08,"cacheWrite":0,"output":108}},"priceNote":""},"gemini-3.8-flash":{"id":"gemini-3.8-flash","name":"Gemini 3.8 Flash","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-4-argon":{"id":"gemini-4-argon","name":"Gemini 4 Argon","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144}},"priceNote":""},"gemini-3.6-flash":{"id":"gemini-3.6-flash","name":"Gemini 3.6 Flash","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"grok-4.6":{"id":"grok-4.6","name":"Grok 4.6","vendor":"xAI","aliases":[],"patterns":[],"defaultProvider":"xai","prices":{"xai":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2},"*":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2}},"priceNote":""},"grok-4.7":{"id":"grok-4.7","name":"Grok 4.7","vendor":"xAI","aliases":[],"patterns":[],"defaultProvider":"xai","prices":{"xai":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2},"*":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2}},"priceNote":""},"grok-4.5":{"id":"grok-4.5","name":"Grok 4.5","vendor":"xAI","aliases":[],"patterns":[],"defaultProvider":"xai","prices":{"xai":{"input":14.4,"cacheRead":2.16,"cacheWrite":0,"output":43.2},"*":{"input":14.4,"cacheRead":2.16,"cacheWrite":0,"output":43.2}},"priceNote":""},"glm-5.4":{"id":"glm-5.4","name":"GLM-5.4","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"*":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"tencent":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68}},"priceNote":""},"glm-5.3-flashx-legal":{"id":"glm-5.3-flashx-legal","name":"GLM-5.3-FlashX-Legal","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9},"*":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9}},"priceNote":""},"glm-5.3":{"id":"glm-5.3","name":"GLM-5.3","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"*":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"tencent":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68}},"priceNote":""},"glm-5.3-flash":{"id":"glm-5.3-flash","name":"GLM-5.3-Flash","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":1.08,"cacheRead":0.22,"cacheWrite":0,"output":3.6},"*":{"input":1.08,"cacheRead":0.22,"cacheWrite":0,"output":3.6},"tencent":{"input":1.08,"cacheRead":0.22,"cacheWrite":0,"output":3.6}},"priceNote":""},"glm-5.3-flashx":{"id":"glm-5.3-flashx","name":"GLM-5.3-FlashX","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9},"*":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9},"tencent":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9}},"priceNote":""},"k3.1-pro-highspeed":{"id":"k3.1-pro-highspeed","name":"Kimi K3.1 Pro Highspeed","vendor":"Kimi","aliases":["kimi-k3.1-pro-highspeed"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":26,"cacheRead":1.3,"cacheWrite":26,"output":136},"*":{"input":26,"cacheRead":1.3,"cacheWrite":26,"output":136},"tencent":{"input":28.8,"cacheRead":1.44,"cacheWrite":28.8,"output":144}},"priceNote":""},"k3":{"id":"k3","name":"Kimi K3","vendor":"Kimi","aliases":["kimi-k3"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":20,"cacheRead":2,"cacheWrite":20,"output":100},"*":{"input":20,"cacheRead":2,"cacheWrite":20,"output":100},"tencent":{"input":21.6,"cacheRead":2.16,"cacheWrite":21.6,"output":108}},"priceNote":""},"k3.1-pro":{"id":"k3.1-pro","name":"Kimi K3.1 Pro","vendor":"Kimi","aliases":["kimi-k3.1-pro"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":13,"cacheRead":1.3,"cacheWrite":13,"output":68},"*":{"input":13,"cacheRead":1.3,"cacheWrite":13,"output":68},"tencent":{"input":14.4,"cacheRead":1.44,"cacheWrite":14.4,"output":72}},"priceNote":""},"minimax-m4":{"id":"minimax-m4","name":"MiniMax-M4","vendor":"MiniMax","aliases":[],"patterns":[],"defaultProvider":"minimax","prices":{"minimax":{"input":5,"cacheRead":0.3,"cacheWrite":0,"output":20},"*":{"input":5,"cacheRead":0.3,"cacheWrite":0,"output":20},"tencent":{"input":5.76,"cacheRead":0.36,"cacheWrite":0,"output":22.32}},"priceNote":""},"deepseek-flash":{"id":"deepseek-flash","name":"DeepSeek V4.1 Flash","vendor":"DeepSeek","aliases":["deepseek-v4.1-flash","deepseek-v4-flash","deepseek-v4-flash-vision-exp"],"patterns":["^deepseek-v4[.-]1-flash(?:-(?:\\d{4,8}|sg|us|eu))?$","^deepseek-v4-flash(?:-\\d{4,8})?$","^deepseek-flash(?:-\\d{4,8})?$"],"defaultProvider":"deepseek","prices":{"deepseek":{"input":2,"cacheRead":0.04,"cacheWrite":0,"output":8,"peakRule":"deepseek","offPeak":{"input":1,"cacheRead":0.02,"cacheWrite":0,"output":4}},"*":{"input":2,"cacheRead":0.04,"cacheWrite":0,"output":8,"peakRule":"deepseek","offPeak":{"input":1,"cacheRead":0.02,"cacheWrite":0,"output":4}},"tencent":{"input":1.08,"cacheRead":0.02,"cacheWrite":0,"output":4.32}},"priceNote":""},"minimax-m3.1-flash":{"id":"minimax-m3.1-flash","name":"MiniMax-M3.1-Flash","vendor":"MiniMax","aliases":[],"patterns":[],"defaultProvider":"minimax","prices":{"minimax":{"input":1,"cacheRead":0.1,"cacheWrite":0,"output":4},"*":{"input":1,"cacheRead":0.1,"cacheWrite":0,"output":4},"tencent":{"input":1.08,"cacheRead":0.11,"cacheWrite":0,"output":4.32}},"priceNote":""},"minimax-m4-highspeed":{"id":"minimax-m4-highspeed","name":"MiniMax-M4-Highspeed","vendor":"MiniMax","aliases":[],"patterns":[],"defaultProvider":"minimax","prices":{"minimax":{"input":10,"cacheRead":0.6,"cacheWrite":0,"output":40},"*":{"input":10,"cacheRead":0.6,"cacheWrite":0,"output":40},"tencent":{"input":11.52,"cacheRead":0.72,"cacheWrite":0,"output":44.64}},"priceNote":""},"qwen3.7-flash":{"id":"qwen3.7-flash","name":"Qwen3.7 Flash","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.21,"cacheRead":0.04,"cacheWrite":0.27,"output":0.85},"*":{"input":0.21,"cacheRead":0.04,"cacheWrite":0.27,"output":0.85}},"priceNote":""},"qwen4-max":{"id":"qwen4-max","name":"Qwen4 Max","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":10.78,"cacheRead":0.54,"cacheWrite":13.47,"output":32.34},"*":{"input":10.78,"cacheRead":0.54,"cacheWrite":13.47,"output":32.34}},"priceNote":""},"qwen4-35b-a3b":{"id":"qwen4-35b-a3b","name":"Qwen4 35B-A3B","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.43,"cacheRead":0.02,"cacheWrite":0.54,"output":2.59},"*":{"input":0.43,"cacheRead":0.02,"cacheWrite":0.54,"output":2.59}},"priceNote":""},"qwen3.8-max":{"id":"qwen3.8-max","name":"Qwen3.8 Max","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":12.8,"cacheRead":1.6,"cacheWrite":16,"output":38.39},"*":{"input":12.8,"cacheRead":1.6,"cacheWrite":16,"output":38.39}},"priceNote":""},"qwen3.8-flash":{"id":"qwen3.8-flash","name":"Qwen3.8 Flash","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.86,"cacheRead":0.11,"cacheWrite":1.34,"output":2.89},"*":{"input":0.86,"cacheRead":0.11,"cacheWrite":1.34,"output":2.89}},"priceNote":""},"qwen3.8-omni-flash":{"id":"qwen3.8-omni-flash","name":"Qwen3.8 Omni Flash","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.81,"cacheRead":0.1,"cacheWrite":0,"output":2.75},"*":{"input":0.81,"cacheRead":0.1,"cacheWrite":0,"output":2.75}},"priceNote":""},"deepseek-v4-pro":{"id":"deepseek-v4-pro","name":"DeepSeek V4 Pro","vendor":"DeepSeek","aliases":["deepseek-v4-pro-0813"],"patterns":["^deepseek-v4-pro(?:-\\d{4,8})?$"],"defaultProvider":"deepseek","prices":{"deepseek":{"input":9,"cacheRead":0.3,"cacheWrite":0,"output":27,"peakRule":"deepseek","offPeak":{"input":4.5,"cacheRead":0.15,"cacheWrite":0,"output":13.5}},"*":{"input":9,"cacheRead":0.3,"cacheWrite":0,"output":27,"peakRule":"deepseek","offPeak":{"input":4.5,"cacheRead":0.15,"cacheWrite":0,"output":13.5}},"tencent":{"input":4.75,"cacheRead":0.16,"cacheWrite":0,"output":14.26}},"priceNote":""},"k3.2-flash":{"id":"k3.2-flash","name":"Kimi K3.2 Flash","vendor":"Kimi","aliases":["kimi-k3.2-flash"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":2,"cacheRead":0.04,"cacheWrite":2,"output":8},"*":{"input":2,"cacheRead":0.04,"cacheWrite":2,"output":8}},"priceNote":""},"hy4-flash":{"id":"hy4-flash","name":"混元 HY4 Flash","vendor":"腾讯混元","aliases":["hy4flash"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":0.5,"cacheRead":0.02,"cacheWrite":0,"output":2.02},"*":{"input":0.5,"cacheRead":0.02,"cacheWrite":0,"output":2.02}},"priceNote":""},"hy3":{"id":"hy3","name":"混元 HY3","vendor":"腾讯混元","aliases":[],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":0.95,"cacheRead":0.24,"cacheWrite":0,"output":3.8},"*":{"input":0.95,"cacheRead":0.24,"cacheWrite":0,"output":3.8}},"priceNote":""},"deepseek-flash-economy":{"id":"deepseek-flash-economy","name":"DeepSeek V4.1 Flash Economy","vendor":"DeepSeek","aliases":["deepseek-v4.1-flash-economy"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":0.86,"cacheRead":0.02,"cacheWrite":0,"output":3.45},"*":{"input":0.86,"cacheRead":0.02,"cacheWrite":0,"output":3.45}},"priceNote":""},"k2.8-preview":{"id":"k2.8-preview","name":"Kimi K2.8 Preview","vendor":"Kimi","aliases":["kimi-k2.8-preview","kimi-for-coding"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":7.2,"cacheRead":1.8,"cacheWrite":0,"output":28.8},"*":{"input":7.2,"cacheRead":1.8,"cacheWrite":0,"output":28.8}},"priceNote":""},"hy4":{"id":"hy4","name":"混元 HY4","vendor":"腾讯混元","aliases":["hy4std"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":6,"cacheRead":0.3,"cacheWrite":0,"output":18.01},"*":{"input":6,"cacheRead":0.3,"cacheWrite":0,"output":18.01}},"priceNote":""},"hy4-flash-free":{"id":"hy4-flash-free","name":"混元 HY4 Flash (Free)","vendor":"腾讯混元","aliases":["hy4flash-free"],"patterns":[],"defaultProvider":"free","prices":{"free":{"input":0,"cacheRead":0,"cacheWrite":0,"output":0},"*":{"input":0,"cacheRead":0,"cacheWrite":0,"output":0}},"priceNote":""},"gpt-ada":{"id":"gpt-ada","name":"GPT-Ada","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{},"priceNote":"官方未公开定价（邀请制）"}}};
const FX_DEFAULT = 7.2;
const LEGACY_PRICES_KEY = "npnvcy.afgfitmg.prices";
const UNMATCHED_KEY = "tokmon.unmatched.v1";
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

function normalizePriceConfig(raw, legacyRaw) {
  const isV2 = Boolean(raw && typeof raw === "object" && !Array.isArray(raw)
    && (raw.version === 2 || Array.isArray(raw.manualRules)));
  const source = isV2 ? raw : {};
  const fxCandidate = isV2 ? Number(source.fx) : Number(legacyRaw && legacyRaw.fx);
  const fx = Number.isFinite(fxCandidate) && fxCandidate > 0 ? fxCandidate : FX_DEFAULT;
  const manualRules = [];
  const rawRules = isV2 && Array.isArray(source.manualRules) ? source.manualRules : [];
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

return {
  BUILTIN_PRICES,
  FX_DEFAULT,
  LEGACY_PRICES_KEY,
  UNMATCHED_KEY,
  PROVIDER_OPTIONS,
  DEFAULT_PROVIDER_MAP,
  isPeakAt,
  cleanModelToken,
  modelCandidates,
  isNonLlmCall,
  normalizeQuad,
  normalizeCatalog,
  matchCanonicalModel,
  normalizeManualRule,
  normalizePriceConfig,
  resolveChannel,
  resolveStepPrice,
  quadAtTime,
  computeQuadCostCny,
};
})();
/* PRICE_CORE_END */


const SINGLETON = Symbol.for("local.tokmon-statusline.singleton");

const DEFAULTS = {
  visible: true,
  quota: true,
  quotaPace: true,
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
html.tkm-raised .composer{padding-bottom:calc(12px + var(--tkm-slot-h,18px))!important;transition:padding-bottom .2s ease-out}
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

[data-tkm-key]{cursor:pointer;border-radius:5px;padding:1px 3px;margin:-1px -3px}
[data-tkm-key]:hover{background:color-mix(in srgb,var(--color-text-muted,#888) 14%,transparent)}
[data-tkm-key][data-tkm-open="1"]{background:color-mix(in srgb,var(--color-text-muted,#888) 22%,transparent)}
.tkm-pop{position:fixed;box-sizing:border-box;width:296px;max-width:calc(100vw - 24px);padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--color-surface,#ffffff) 95%,transparent);border:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.28)) 80%,transparent);box-shadow:0 10px 32px rgba(0,0,0,.16),0 2px 8px rgba(0,0,0,.08);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:500 12px/1.45 var(--font-ui,"Segoe UI","Microsoft YaHei",system-ui,sans-serif);color:var(--color-text,#222);z-index:99999;user-select:none}
.tkm-pop *{box-sizing:border-box}
.tkm-pop-wide{width:352px}
.tkm-pop-arrow{position:absolute;width:10px;height:10px;background:color-mix(in srgb,var(--color-surface,#ffffff) 95%,transparent);border-right:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.28)) 80%,transparent);border-bottom:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.28)) 80%,transparent);transform:rotate(45deg)}
.tkm-pop-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.tkm-pop-title{font-size:12.5px;font-weight:700;color:var(--color-text,#222)}
.tkm-pop-head-tags{display:flex;align-items:center;gap:6px}
.tkm-pop-plan{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;color:light-dark(#6d4bd8,#b9a6ff);background:color-mix(in srgb,#6d4bd8 13%,transparent);letter-spacing:.02em;white-space:nowrap}
.tkm-rc-box{margin-top:10px;padding:8px 10px;border-radius:9px;background:color-mix(in srgb,var(--color-text-muted,#888) 7%,transparent);border:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.2)) 55%,transparent)}
.tkm-rc-empty{padding:6px 10px}
.tkm-rc-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tkm-rc-title{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--color-text,#222)}
.tkm-rc-title svg{width:15px;height:15px;color:var(--color-warning,#c58a1f);flex-shrink:0}
.tkm-rc-muted{font-size:11px;color:var(--color-text-muted,#888)}
.tkm-rc-count{font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:999px;color:var(--color-warning,#b7791f);background:color-mix(in srgb,var(--color-warning,#d99a2b) 15%,transparent);white-space:nowrap}
.tkm-rc-list{margin-top:7px;display:flex;flex-direction:column;gap:5px}
.tkm-rc-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:7px;background:color-mix(in srgb,var(--color-surface,#ffffff) 75%,transparent);border:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.18)) 60%,transparent)}
.tkm-rc-name{font-size:11.5px;font-weight:600;color:var(--color-text,#222);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tkm-rc-meta{display:flex;align-items:center;gap:5px;flex-shrink:0}
.tkm-rc-scope{font-size:9.5px;font-weight:700;padding:1px 5px;border-radius:4px;background:color-mix(in srgb,#4FA8FF 13%,transparent);color:#2f7fe0}
.tkm-rc-scope-m{color:var(--color-warning,#b7791f);background:color-mix(in srgb,#d99a2b 14%,transparent)}
.tkm-rc-exp{font-size:10.5px;color:var(--color-text-muted,#888);font-variant-numeric:tabular-nums;white-space:nowrap}
.tkm-rc-hist{margin-top:6px;font-size:10px;color:var(--color-text-muted,#888);text-align:right}
.tkm-pop-tag{font-size:10.5px;font-weight:600;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--color-text-muted,#888) 15%,transparent);color:var(--color-text-secondary,#5c6370);white-space:nowrap}
.tkm-pop-tag.tkm-ok{color:var(--color-success,#2f9e6a);background:color-mix(in srgb,var(--color-success,#2f9e6a) 14%,transparent)}
.tkm-pop-tag.tkm-warn{color:var(--color-warning,#b7791f);background:color-mix(in srgb,var(--color-warning,#b7791f) 14%,transparent)}
.tkm-pop-tag.tkm-danger{color:var(--color-danger,#c64b52);background:color-mix(in srgb,var(--color-danger,#c64b52) 14%,transparent)}
.tkm-pop-hero{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:6px}
.tkm-pop-big{font-size:22px;font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;color:var(--color-text,#222)}
.tkm-pop-side{font-size:11.5px;color:var(--color-text-secondary,#5c6370);font-variant-numeric:tabular-nums}
.tkm-pop-track{height:5px;border-radius:999px;background:color-mix(in srgb,var(--color-text-muted,#888) 18%,transparent);overflow:hidden;margin:4px 0 8px}
.tkm-pop-fill{height:100%;border-radius:999px;background:var(--color-success,#2f9e6a)}
.tkm-pop-rows{display:flex;flex-direction:column;gap:4px}
.tkm-pop-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.tkm-pop-label{color:var(--color-text-muted,var(--color-text-secondary,#7a8190));font-size:11.5px;flex-shrink:0}
.tkm-pop-val{color:var(--color-text,#222);font-weight:600;font-variant-numeric:tabular-nums;text-align:right;word-break:break-word}
.tkm-pop-divider{height:1px;background:color-mix(in srgb,var(--color-line,rgba(128,128,128,.25)) 70%,transparent);margin:9px 0}
.tkm-pop-sec{margin-bottom:6px;font-size:11px;font-weight:700;color:var(--color-text-secondary,#5c6370)}
.tkm-pop-mrow{margin-bottom:7px}
.tkm-pop-mtop{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:3px}
.tkm-pop-mname{font-weight:600;color:var(--color-text,#222);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:11.5px}
.tkm-pop-mmeta{font-size:10.5px;color:var(--color-text-muted,#888);margin-left:5px;font-weight:500;flex-shrink:0}
.tkm-pop-mcost{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;flex-shrink:0;font-size:11.5px}
.tkm-pop-mbar{height:3px;border-radius:999px;background:color-mix(in srgb,var(--color-text-muted,#888) 14%,transparent);overflow:hidden}
.tkm-pop-mfill{height:100%;border-radius:999px;background:var(--color-warning,#d99a2b)}
.tkm-pop-foot{margin-top:8px;font-size:10.5px;line-height:1.5;color:var(--color-text-muted,var(--color-text-secondary,#7a8190))}
.tkm-pop-text{user-select:text;font-size:11.5px;color:var(--color-text,#222);word-break:break-all;line-height:1.5}
.tkm-pop-sub{font-size:11px;color:var(--color-text-secondary,#5c6370);margin-bottom:2px}

.tkm-pop-dual{width:560px}
.tkm-dual-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:2px 0 12px;padding:8px 10px;border-radius:9px;background:color-mix(in srgb,var(--color-text-muted,#888) 9%,transparent)}
.tkm-dual-sum-label{font-size:10.5px;color:var(--color-text-muted,#888);margin-bottom:2px}
.tkm-dual-sum-val{font-size:15px;font-weight:700;color:var(--color-text,#222);font-variant-numeric:tabular-nums}
.tkm-dual-sum-sub{font-size:10px;color:var(--color-text-secondary,#5c6370);margin-top:2px;font-variant-numeric:tabular-nums}
.tkm-dual-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}
.tkm-dual-col{border:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.28)) 65%,transparent);border-radius:10px;padding:10px 12px;background:color-mix(in srgb,var(--color-text-muted,#888) 5%,transparent)}
.tkm-dual-col-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px}
.tkm-dual-col-title{font-size:12.5px;font-weight:700;color:var(--color-text,#222)}
.tkm-dual-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;vertical-align:1px}
.tkm-dual-tps{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:1px}
.tkm-dual-tps-val{font-size:18px;font-weight:700;color:var(--color-success,#2f9e6a);font-variant-numeric:tabular-nums}
.tkm-dual-mini{font-size:10.5px;color:var(--color-text-muted,#888);margin-bottom:2px}
.tkm-dual-subhead{margin-top:8px;padding-top:8px;border-top:1px solid color-mix(in srgb,var(--color-line,rgba(128,128,128,.22)) 70%,transparent);display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:5px}
.tkm-dual-subtitle{font-size:11px;font-weight:700;color:var(--color-text-secondary,#5c6370)}
.tkm-dual-sidecost{font-size:12px;font-weight:700;color:var(--color-warning,#d99a2b);font-variant-numeric:tabular-nums}
.tkm-dual-tokbig{font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--color-text,#222)}
.tkm-dual-empty{font-size:11px;color:var(--color-text-muted,#888);padding:8px 0;text-align:center}

.tkm-pop-quota{width:612px}
.tkm-quota-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.tkm-quota-cols .tkm-pop-val{white-space:nowrap;font-size:11px}
.tkm-quota-cols .tkm-pop-label{font-size:11px}
.tkm-quota-pace-box{margin-top:4px}
.tkm-quota-pace-hero{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px}
.tkm-quota-pace-val{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}
.tkm-quota-pace-note{font-size:10.5px;color:var(--color-text-muted,#888);line-height:1.4}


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

function readPlanName() {
  try {
    const app = document.querySelector("#app");
    const pinia = app && app.__vue_app__ && app.__vue_app__.config
      ? app.__vue_app__.config.globalProperties.$pinia
      : null;
    if (!pinia || !pinia._s || typeof pinia._s.forEach !== "function") return "";
    let found = "";
    pinia._s.forEach((store) => {
      if (found || !store || typeof store !== "object" || !store.managedUserInfo) return;
      const info = store.managedUserInfo;
      const name = info && typeof info.userLevelName === "string" ? info.userLevelName.trim() : "";
      if (name) found = name;
    });
    return found;
  } catch {
    return "";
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

function computeQuotaPace(ratio, resetAt, windowMs, now = Date.now()) {
  if (!windowMs || ratio === null || ratio === undefined) return null;
  const at = Date.parse(resetAt || "");
  if (!Number.isFinite(at)) return null;
  const remainingMs = at - now;
  if (remainingMs <= 0 || remainingMs >= windowMs) return null;
  const elapsedFraction = (windowMs - remainingMs) / windowMs;
  if (elapsedFraction <= 0) return null;
  if (elapsedFraction < 0.1 || ratio < 0.03) return { kind: "collecting", projected: null, elapsedFraction };
  const projected = ratio / elapsedFraction;
  if (projected > 1) return { kind: "critical", projected, elapsedFraction };
  if (projected >= 0.9) return { kind: "warning", projected, elapsedFraction };
  return { kind: "normal", projected, elapsedFraction };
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
  const out = { five: null, week: null, month: null, monthCode: null, observedAt: 0 };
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
  out.monthCode = monthCode;
  const observed = Date.parse((code && code.observedAt) || "");
  if (Number.isFinite(observed)) out.observedAt = observed;
  return out;
}

// cache.summary.quota.value.quota.usages -> {five, week, month}
function parseSummaryQuota(summary) {
  const out = { five: null, week: null, month: null, monthCode: null };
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
  out.monthCode = monthCode;
  return out;
}

function modelMatches(stepModel, row) {
  const raw = String(stepModel || "").toLowerCase();
  if (!raw.startsWith("magpie/")) return false;
  const tail = raw.split("/").filter(Boolean).pop() || raw;
  if (tail === "group" || tail === "auto" || tail === "router") return true;
  const candidates = [row && row.served, row && row.model, row && row.req]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());
  return candidates.some((value) => value === tail || value.endsWith("/" + tail) || value.startsWith(tail + "-"));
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
    for (const stale of Array.from(doc.querySelectorAll(".tkm-bar"))) {
      if (stale.parentElement === container) continue;
      const holder = stale.closest && stale.closest(".ekdp-slot-floating");
      if (holder && holder !== container && holder.parentElement !== container) holder.remove();
      else stale.remove();
    }
    const previous = globalThis[SINGLETON];
    if (typeof previous === "function") previous();
  } catch { /* ignore */ }
  const style = doc.createElement("style");
  style.textContent = CSS;
  container.appendChild(style);

  const bar = doc.createElement("div");
  bar.className = "tkm-bar";
  bar.setAttribute("role", "status");
  bar.setAttribute("aria-label", "Tokmon 状态栏");
  container.appendChild(bar);

  const panel = doc.createElement("div");
  panel.className = "tkm-pop";
  panel.style.display = "none";
  panel.style.left = "0px";
  panel.style.top = "0px";
  const panelBody = doc.createElement("div");
  const panelArrow = doc.createElement("div");
  panelArrow.className = "tkm-pop-arrow";
  panel.append(panelBody, panelArrow);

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

  const detailTargets = {
    perm: permEl,
    model: modelEl,
    context: ctxEl,
    modes: modesEl,
    "quota-five": quotaSlots.five.wrap,
    "quota-week": quotaSlots.week.wrap,
    "quota-month": quotaSlots.month.wrap,
    tokens: tokensEl,
    cost: costEl,
    tps: tpsEl,
    background: bgEl,
    location: locEl,
    branch: branchEl,
  };
  for (const [key, node] of Object.entries(detailTargets)) {
    node.setAttribute("data-tkm-key", key);
    node.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleDetail(key);
    });
  }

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
            panel.style.setProperty(key, value);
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
  let alive = true;
  let settings = normalizeSettings(getSettings());
  let priceConfig = TokmonPriceCore.normalizePriceConfig(null, null);
  let legacyPriceStoredCache = null;
  let unmatchedWriteAt = 0;
  let geometryVisible = false;
  let hasContent = false;
  let branchSupported = true;
  let branchBusy = false;
  let turnsBusy = false;
  let quotaBusy = false;
  let quotaFailures = 0;
  let quotaNextAllowedAt = 0;
  let magpieBusy = false;
  let magpieHistoryBusy = false;
  let magpieHotRows = [];
  let magpieHistoryRows = [];
  let magpieIndexCache = { rows: null, map: new Map() };
  let magpieHistoryTimer = null;
  let summaryBusy = false;
  let logs = new Map();
  let activeDetail = null;
  let lastView = null;
  let committedSlotH = BAR_HEIGHT;
  let slotShrinkTimer = null;
  const aborters = new Set();

  const state = {
    sid: "",
    turns: null,
    turnsSid: "",
    turnsComplete: false,
    turnsTruncated: false,
    turnsFetchedAt: 0,
    resetCards: null,
    balanceQuota: { five: null, week: null, month: null, monthCode: null, observedAt: 0 },
    summaryQuota: { five: null, week: null, month: null, monthCode: null },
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
  const MAGPIE_HISTORY_MAX_PAGES = 32;
  function rebuildMagpieRows() {
    const seen = new Set();
    const deduped = [];
    for (const row of [...magpieHotRows, ...magpieHistoryRows]) {
      if (!row || typeof row !== "object") continue;
      const key = row.route_id;
      if (key !== undefined && key !== null) {
        if (seen.has(key)) continue;
        seen.add(key);
      }
      deduped.push(row);
    }
    state.magpieRows = deduped;
  }

  function fetchMagpiePeriod(period, maxPages) {
    const base = String(state.magpieBaseUrl || "http://127.0.0.1:3425").replace(/\/+$/, "");
    const collected = [];
    const fetchPage = (offset) =>
      netFetch(`${base}/v1/magpie/usage/requests?period=${period}&limit=${MAGPIE_PAGE_LIMIT}&offset=${offset}`, { method: "GET" }, 20000)
        .then((res) => {
          if (!alive) return collected;
          if (!res || res.status !== 200) throw new Error(`HTTP ${res && res.status}`);
          let data = null;
          try { data = JSON.parse(res.body || ""); } catch { throw new Error("Magpie 返回不是有效 JSON"); }
          const rows = Array.isArray(data && data.rows) ? data.rows : [];
          collected.push(...rows);
          const pages = offset / MAGPIE_PAGE_LIMIT + 1;
          if (rows.length < MAGPIE_PAGE_LIMIT || pages >= maxPages) return collected;
          return fetchPage(offset + MAGPIE_PAGE_LIMIT);
        });
    return fetchPage(0);
  }

  function refreshMagpie() {
    if (!alive || magpieBusy) return;
    magpieBusy = true;
    fetchMagpiePeriod("7d", MAGPIE_MAX_PAGES)
      .then((rows) => {
        if (!alive) return;
        magpieHotRows = rows;
        rebuildMagpieRows();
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

  function refreshMagpieHistory() {
    if (!alive || magpieHistoryBusy) return;
    magpieHistoryBusy = true;
    fetchMagpiePeriod("30d", MAGPIE_HISTORY_MAX_PAGES)
      .then((rows) => {
        if (!alive) return;
        magpieHistoryRows = rows;
        rebuildMagpieRows();
        render();
      })
      .catch(() => {})
      .finally(() => { magpieHistoryBusy = false; });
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

  function refreshSummaryQuota() {
    if (!alive || summaryBusy) return;
    summaryBusy = true;
    request("cache.summary", undefined, 8000)
      .then((summary) => {
        if (!alive || !summary) return;
        const parsed = parseSummaryQuota(summary);
        if (hasAnyQuota(parsed)) {
          state.summaryQuota = parsed;
          render();
        }
      })
      .catch(() => {})
      .finally(() => { summaryBusy = false; });
  }

  function refreshQuota(force) {
    if (!alive) return;
    refreshSummaryQuota();
    if (quotaBusy) return;
    if (!force && quotaNextAllowedAt && Date.now() < quotaNextAllowedAt) return;
    quotaBusy = true;
    request("quota.balances", { refresh: true }, QUOTA_TIMEOUT_MS)
      .then((data) => {
        if (!alive || !data) {
          if (alive) {
            quotaFailures += 1;
            quotaNextAllowedAt = Date.now() + Math.min(300_000, 15_000 * 2 ** Math.min(quotaFailures - 1, 5));
          }
          return;
        }
        const parsed = parseBalanceQuota(data);
        if (!parsed.observedAt) parsed.observedAt = Date.now();
        const prevObserved = state.balanceQuota && state.balanceQuota.observedAt || 0;
        const newer = !prevObserved || parsed.observedAt >= prevObserved;
        const base = data && data.magpie && typeof data.magpie.baseUrl === "string" ? data.magpie.baseUrl.trim() : "";
        if (base && base !== state.magpieBaseUrl) state.magpieBaseUrl = base;
        if (hasAnyQuota(parsed) && newer) {
          quotaFailures = 0;
          quotaNextAllowedAt = 0;
          state.balanceQuota = parsed;
          clearError("quota.balances");
          render();
        } else if (hasAnyQuota(parsed)) {
          clearError("quota.balances");
          render();
        } else {
          quotaFailures += 1;
          quotaNextAllowedAt = Date.now() + Math.min(300_000, 15_000 * 2 ** Math.min(quotaFailures - 1, 5));
        }
        if (!state.magpieLoadedAt && !magpieBusy) refreshMagpie();
      })
      .catch((error) => {
        quotaFailures += 1;
        quotaNextAllowedAt = Date.now() + Math.min(300_000, 15_000 * 2 ** Math.min(quotaFailures - 1, 5));
        noteError("quota.balances", error);
      })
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
    if (magpieIndexCache.rows !== rows) {
      const map = new Map();
      for (const row of rows) {
        if (!row.model && !row.served) continue;
        const rowIn = Math.max(0, num(row.in) || 0) + Math.max(0, num(row.cache_read) || 0) + Math.max(0, num(row.cache_write) || 0);
        const rowOut = Math.max(0, num(row.out) || 0);
        if (rowIn <= 0 && rowOut <= 0) continue;
        const key = rowIn + ":" + rowOut;
        const bucket = map.get(key);
        if (bucket) bucket.push(row); else map.set(key, [row]);
      }
      magpieIndexCache = { rows, map };
    }
    const used = new Set();
    const out = [];
    for (const step of steps) {
      if (!step || typeof step !== "object") { out.push({ step, row: null }); continue; }
      const rawModel = String(step.model || "");
      if (!ready || !rawModel.startsWith("magpie/")) { out.push({ step, row: null }); continue; }
      const stepIn = Math.max(0, num(step.inputOther) || 0) + Math.max(0, num(step.inputCacheRead) || 0) + Math.max(0, num(step.inputCacheCreation) || 0);
      const stepOut = Math.max(0, num(step.output) || 0);
      const stepTime = Date.parse(step.at || "");
      let best = null;
      const candidates = magpieIndexCache.map.get(stepIn + ":" + stepOut) || [];
      for (const row of candidates) {
        if (used.has(row)) continue;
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

  // 已匹配到 Magpie 的行时，用其真实 in/cache_read/cache_write/out（Kimi Code 对部分路由不上报缓存或写出负数 inputOther）
  function stepMetrics(step, row) {
    const nonNeg = (v) => Math.max(0, num(v) || 0);
    if (row) {
      return {
        inputOther: nonNeg(row.in),
        cacheRead: nonNeg(row.cache_read),
        cacheCreation: nonNeg(row.cache_write),
        output: nonNeg(row.out),
      };
    }
    return {
      inputOther: nonNeg(step.inputOther),
      cacheRead: nonNeg(step.inputCacheRead),
      cacheCreation: nonNeg(step.inputCacheCreation),
      output: nonNeg(step.output),
    };
  }

  function computeCost(resolvedList, subCount) {
    if (!Array.isArray(resolvedList) || !resolvedList.length) return null;
    const PC = TokmonPriceCore;
    const config = priceConfig;
    const fx = config.fx;
    const catalog = TokmonPriceCore.BUILTIN_PRICES;
    const modelMap = new Map();
    const unmatchedSession = new Map();
    const makeSide = () => ({ cny: 0, calls: 0, unpriced: 0, modelMap: new Map() });
    const mainSide = makeSide();
    const subSide = makeSide();
    let totalCny = 0;
    let pricedSteps = 0;
    let zeroSteps = 0;
    let unpricedSteps = 0;
    let manualSteps = 0;
    let providerSteps = 0;

    const addModel = (key, label) => {
      let entry = modelMap.get(key);
      if (!entry) {
        entry = { label, cny: 0, calls: 0, unpriced: 0, zero: 0, note: "", tokens: 0 };
        modelMap.set(key, entry);
      }
      return entry;
    };

    for (const item of resolvedList) {
      const step = item.step;
      const row = item.row;
      if (PC.isNonLlmCall(step, row)) continue;
      const side = !step.agent || step.agent === "main" ? mainSide : subSide;
      side.calls += 1;
      const m = stepMetrics(step, row);
      const tokens = m.inputOther + m.cacheRead + m.cacheCreation + m.output;
      const res = PC.resolveStepPrice(catalog, config, step, row);
      const groupKey = res.entry ? "model:" + res.entry.id : "raw:" + res.label;
      const group = addModel(groupKey, res.label);
      group.calls += 1;
      group.tokens += tokens;
      let sGroup = side.modelMap.get(groupKey);
      if (!sGroup) {
        sGroup = { label: res.label, cny: 0, calls: 0, unpriced: 0, note: "", tokens: 0 };
        side.modelMap.set(groupKey, sGroup);
      }
      sGroup.calls += 1;
      sGroup.tokens += tokens;
      if (res.source === "unpriced") {
        side.unpriced += 1;
        sGroup.unpriced += 1;
        if (!sGroup.note) sGroup.note = res.note;
        unpricedSteps += 1;
        group.unpriced += 1;
        if (!group.note) group.note = res.note;
        if (!res.entry) {
          const cleanKey = PC.modelCandidates(step.model, row)[0] || PC.cleanModelToken(res.label) || res.label;
          const um = unmatchedSession.get(cleanKey) || { raw: res.label, count: 0 };
          um.count += 1;
          unmatchedSession.set(cleanKey, um);
        }
        continue;
      }
      const stepMs = Date.parse((row && row.t) || (step && step.at) || "");
      const quad = PC.quadAtTime(res.price, res.offPeak, res.peakRule, stepMs);
      const costCny = res.source === "zero" ? 0 : PC.computeQuadCostCny(quad, m);
      side.cny += costCny;
      sGroup.cny += costCny;
      totalCny += costCny;
      pricedSteps += 1;
      group.cny += costCny;
      if (res.source === "zero") { zeroSteps += 1; group.zero += 1; }
      if (res.source === "manual") manualSteps += 1;
      if (res.source === "provider") providerSteps += 1;
    }

    const finishSide = (s) => ({
      cny: s.cny,
      calls: s.calls,
      unpriced: s.unpriced,
      models: Array.from(s.modelMap.values()).sort((a, b) => (b.cny - a.cny) || (b.tokens - a.tokens)),
    });
    persistUnmatchedModels(unmatchedSession);

    const fmtNum = (value) => (value >= 100 ? value.toFixed(1) : value >= 1 ? value.toFixed(2) : value >= 0.01 ? value.toFixed(3) : value.toFixed(4));
    const fmtMoney = (cny) => config.displayCurrency === "USD"
      ? "≈$" + fmtNum(cny / fx)
      : "≈¥" + fmtNum(cny);
    const totalUsd = totalCny / fx;
    if (pricedSteps === 0 && unpricedSteps === 0) return null;

    let text = "未计价";
    if (pricedSteps > 0) text = fmtMoney(totalCny) + (unpricedSteps > 0 ? "+" : "");

    const updatedLabel = catalog.updatedAt ? String(catalog.updatedAt).slice(0, 16).replace("T", " ") + " UTC" : "未知时间";
    const lines = [
      "按模型单价估算合计 " + fmtMoney(totalCny) + "（人民币 ¥" + fmtNum(totalCny) + " ≈ 美元 $" + fmtNum(totalUsd) + "，1 USD = " + fx + " CNY；" + pricedSteps + " 次已计价）",
      "内置价格库（更新于 " + updatedLabel + "）",
    ];
    const models = Array.from(modelMap.values()).sort((a, b) => (b.cny - a.cny) || (b.tokens - a.tokens));
    for (const item of models.slice(0, 8)) {
      if (item.unpriced === item.calls) {
        lines.push(item.label + "：" + (item.note || "未计价") + "（" + item.calls + " 次）");
      } else if (item.unpriced > 0) {
        lines.push(item.label + "：" + fmtMoney(item.cny) + "（" + (item.calls - item.unpriced) + " 次计价，" + item.unpriced + " 次未计价）");
      } else if (item.zero > 0) {
        lines.push(item.label + "：" + fmtMoney(item.cny) + "（" + item.calls + " 次，含 " + item.zero + " 次按 ¥0 计）");
      } else {
        lines.push(item.label + "：" + fmtMoney(item.cny) + "（" + item.calls + " 次）");
      }
    }
    if (models.length > 8) lines.push("其余 " + (models.length - 8) + " 个模型合计 " + fmtMoney(models.slice(8).reduce((sum, m) => sum + m.cny, 0)));
    if (unpricedSteps > 0) lines.push("其中 " + unpricedSteps + " 次调用未计价（含未公开定价或未匹配模型，可在设置页手动定价/映射）");
    if (manualSteps > 0 || providerSteps > 0) lines.push("已应用手动规则 " + manualSteps + " 次、供应商专属价 " + providerSteps + " 次");
    if (subCount > 0) lines.push("已计入子代理调用（本会话子代理步数 " + subCount + "）");
    lines.push("内部统一按人民币（CNY / 百万 token）计算，不使用 Magpie 金额；可在 设置 → 插件 → KimiCode+ → Tokmon 状态栏 → 设置 中调整单价与汇率");
    return {
      text,
      title: lines.join("\n"),
      totalCny,
      totalUsd,
      fx,
      displayCurrency: config.displayCurrency,
      pricedSteps,
      unpricedSteps,
      manualSteps,
      providerSteps,
      subCount,
      updatedLabel,
      models,
      restCount: Math.max(0, models.length - 8),
      restCny: models.slice(8).reduce((sum, m) => sum + m.cny, 0),
      fmtNum,
      fmtMoney,
      main: finishSide(mainSide),
      sub: finishSide(subSide),
    };
  }

  /* ── 视图模型 ─────────────────────────────────────────── */
  function buildQuotaView(slotKey) {
    const fromBalance = state.balanceQuota && state.balanceQuota[slotKey];
    const fromSummary = state.summaryQuota && state.summaryQuota[slotKey];
    const balanceStale = Boolean(fromBalance && state.balanceQuota.observedAt && Date.now() - state.balanceQuota.observedAt > QUOTA_STALE_MS);
    const preferSummary = !fromBalance || (balanceStale && Boolean(fromSummary));
    const entry = (preferSummary ? fromSummary : fromBalance) || fromBalance || fromSummary;
    if (!entry) return null;
    const stale = Boolean(!preferSummary && fromBalance && balanceStale);
    const ratio = clamp01(entry.ratio);
    const windowMs = slotKey === "five" ? 5 * 60 * 60_000 : slotKey === "week" ? 7 * 24 * 60 * 60_000 : 0;
    const pace = settings.quotaPace ? computeQuotaPace(entry.ratio, entry.resetAt, windowMs) : null;
    const staticLevel = levelOf(ratio);
    const level = pace && pace.kind === "critical"
      ? "tkm-danger"
      : (pace && pace.kind === "warning" && staticLevel !== "tkm-danger") ? "tkm-warn" : staticLevel;
    const paceAlert = Boolean(pace && (pace.kind === "warning" || pace.kind === "critical"));
    const full = entry.ratio >= 1;
    const percent = (full ? "⚠ " : "") + (ratio * 100).toFixed(1) + "%" + (paceAlert ? " ▲" : "");
    const resetText = entry.resetAt ? `↺ ${formatCountdown(entry.resetAt)}` : "";
    const resetTitle = entry.resetAt ? `重置时间：${formatLocalTime(entry.resetAt)}` : "";
    const paceTitle = pace
      ? (pace.kind === "collecting"
        ? "；窗口初期数据积累中，暂不做节奏预测"
        : `；按当前速度预计重置时用到 ${Math.round(pace.projected * 100)}%（${pace.kind === "critical" ? "将提前耗尽" : pace.kind === "warning" ? "消耗偏快" : "节奏正常"}）`)
      : "";
    const title = `${slotKey === "five" ? "5 小时" : slotKey === "week" ? "每周" : "月度"}额度：已用 ${(ratio * 100).toFixed(1)}%` +
      (full ? "（额度已用满）" : "") +
      (resetTitle ? `，${resetTitle}` : "") + paceTitle +
      (stale ? "（数据超过 10 分钟未更新）" : "");
    const codeMonth = slotKey === "month" ? (preferSummary ? (state.summaryQuota && state.summaryQuota.monthCode) : (state.balanceQuota && state.balanceQuota.monthCode)) : null;
    const codeRatio = codeMonth ? codeMonth.ratio : null;
    return { ratio, level, percent, resetText, resetTitle, title, stale, pace, full, resetAt: entry.resetAt || "", codeRatio };
  }

  function computeModel() {
    const sid = activeSessionId();
    const sessionsStore = getStore("kimi.sessions");
    const list = sessionsStore && sessionsStore.sessions;
    const session = Array.isArray(list)
      ? list.find((item) => item && item.id === sid) || null
      : null;

    const model = { text: "", title: "", raw: "", effort: "" };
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
      model.raw = modelRaw;
      model.effort = effort;
    }

    const context = { text: "", level: "", title: "", used: null, limit: null };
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
        context.used = used;
        context.limit = limit;
        context.title = `上下文：已用 ${Math.round(used).toLocaleString("zh-CN")} / ${Math.round(limit).toLocaleString("zh-CN")} token（${(ratio * 100).toFixed(1)}%）`;
      } else if (used !== null && used > 0) {
        context.used = used;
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
    const location = { text: "", path: "", session: "", title: "", cwd: "" };
    if (cwd) {
      location.cwd = cwd;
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
    let agentSplit = null;
    if (Array.isArray(turns)) {
      const all = turns.filter((step) => step && typeof step === "object");
      const main = all.filter((step) => !step.agent || step.agent === "main");
      const subCount = all.length - main.length;
      const resolved = resolveMagpieSteps(all);
      const mainTok = { inputOther: 0, cacheRead: 0, cacheCreation: 0, output: 0 };
      const subTok = { inputOther: 0, cacheRead: 0, cacheCreation: 0, output: 0 };
      for (const item of resolved) {
        const m = stepMetrics(item.step, item.row);
        const bucket = !item.step.agent || item.step.agent === "main" ? mainTok : subTok;
        bucket.inputOther += m.inputOther;
        bucket.cacheRead += m.cacheRead;
        bucket.cacheCreation += m.cacheCreation;
        bucket.output += m.output;
      }
      const inputOther = mainTok.inputOther + subTok.inputOther;
      const cacheRead = mainTok.cacheRead + subTok.cacheRead;
      const cacheCreation = mainTok.cacheCreation + subTok.cacheCreation;
      const output = mainTok.output + subTok.output;
      const summarizeTok = (t) => {
        const total = t.inputOther + t.cacheRead + t.cacheCreation + t.output;
        const inTotal = t.inputOther + t.cacheRead + t.cacheCreation;
        return { ...t, total, hitPct: inTotal > 0 ? (t.cacheRead / inTotal) * 100 : null };
      };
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
        detail: { inputOther, cacheRead, cacheCreation, output, total, hitPct, steps: all.length, subCount, truncated: Boolean(state.turnsTruncated) },
      };
      cost = computeCost(resolved, subCount);
      const hasSpeed = (step) => {
        const s = num(step.speed);
        return s !== null && s > 0 && s <= 1000;
      };
      const medianSpeed = (list) => {
        const rates = list.map((step) => num(step.speed)).filter((s) => s !== null && s > 0 && s <= 1000).sort((a, b) => a - b);
        if (!rates.length) return null;
        const mid = Math.floor(rates.length / 2);
        return rates.length % 2 ? rates[mid] : (rates[mid - 1] + rates[mid]) / 2;
      };
      const isMainStep = (step) => !step.agent || step.agent === "main";
      const nowMs = Date.now();
      const isRecent = (step) => {
        const t = Date.parse(step.at || "");
        return Number.isFinite(t) && nowMs - t >= -60_000 && nowMs - t < 180_000;
      };
      const TPS_WINDOW = 5;
      const validMainAll = main.filter((step) => hasSpeed(step) && isRecent(step));
      const validSubAll = all.filter((step) => !isMainStep(step) && hasSpeed(step) && isRecent(step));
      const validMain = validMainAll.slice(-TPS_WINDOW);
      const validSub = validSubAll.slice(-TPS_WINDOW);
      let rate = medianSpeed(validMain);
      const fresh = rate !== null;
      if (!fresh && state.lastTps) rate = state.lastTps;
      const fmtRate = (v) => (v >= 100 ? v.toFixed(0) : v.toFixed(1));
      const subRate = medianSpeed(validSub);
      if (rate !== null && Number.isFinite(rate) && rate > 0) {
        if (fresh) state.lastTps = rate;
        const rateText = fmtRate(rate);
        const subText = validSub.length > 0 && subRate !== null
          ? `；子代理最近 ${validSub.length} 次已测速请求中位数 ${fmtRate(subRate)} tok/s`
          : "";
        tps = {
          text: `${rateText} tok/s`,
          title: fresh
            ? `实时生成速度：按 Magpie 口径取最近 3 分钟内最近 ${validMain.length} 次已测速请求各自速度的中位数（${rateText} tok/s）${subText}${session && session.busy ? " · 正在生成" : " · 空闲"}`
            : `最近一次生成速度 ${rateText} tok/s（最近 3 分钟无新测速样本，灰色显示；生成后自动刷新）`,
          busy: Boolean(session && session.busy) && fresh,
          stale: !fresh,
          rateText,
          subRateText: subRate !== null ? fmtRate(subRate) : "",
          samples: validMain.length,
          subSamples: validSub.length,
        };
      }
      agentSplit = {
        mainSteps: main.length,
        subSteps: subCount,
        mainTokens: summarizeTok(mainTok),
        subTokens: summarizeTok(subTok),
        mainTps: {
          rateText: rate !== null && rate > 0 ? fmtRate(rate) : "",
          samples: validMain.length,
          stale: !fresh,
          has: rate !== null && rate > 0,
        },
        subTps: {
          rateText: subRate !== null ? fmtRate(subRate) : "",
          samples: validSub.length,
          stale: false,
          has: subRate !== null,
        },
      };
    }

    return {
      sid,
      alive,
      planName: readPlanName(),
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
      agentSplit,
      background,
      location,
      branch,
      busy: Boolean(session && session.busy),
    };
  }

  /* ── 点击详情面板 ─────────────────────────────────────── */
  function esc(value) {
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pctText(ratio) {
    return (clamp01(num(ratio) || 0) * 100).toFixed(1) + "%";
  }

  function barColor(levelOrClass) {
    if (levelOrClass === "tkm-danger" || levelOrClass === "tkm-ctx-red") return "var(--color-danger,#d04b52)";
    if (levelOrClass === "tkm-warn" || levelOrClass === "tkm-ctx-warn") return "var(--color-warning,#d99a2b)";
    if (levelOrClass === "tkm-ctx-blue") return "#4FA8FF";
    return "var(--color-success,#2f9e6a)";
  }

  function levelTextClass(level) {
    return level === "tkm-danger" ? "tkm-danger" : level === "tkm-warn" ? "tkm-warn" : level === "tkm-ok" ? "tkm-ok" : "";
  }

  function rowHtml(label, valueHtml) {
    return `<div class="tkm-pop-row"><span class="tkm-pop-label">${esc(label)}</span><span class="tkm-pop-val">${valueHtml}</span></div>`;
  }

  function headHtml(title, tagText, tagClass) {
    const tag = tagText ? `<span class="tkm-pop-tag ${tagClass || ""}">${esc(tagText)}</span>` : "";
    return `<div class="tkm-pop-head"><span class="tkm-pop-title">${esc(title)}</span>${tag}</div>`;
  }

  function trackHtml(ratio, color) {
    const width = Math.min(100, Math.max(0, (num(ratio) || 0) * 100));
    return `<div class="tkm-pop-track"><div class="tkm-pop-fill" style="width:${width.toFixed(1)}%;background:${color}"></div></div>`;
  }

  const RC_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>';

  function localServerOrigin() {
    try {
      const raw = sessionStorage.getItem("kimi-desktop-server-origin") || "";
      if (!raw) return "";
      const u = new URL(raw);
      u.pathname = u.pathname.replace(/\/v1\/?$/, "").replace(/\/+$/, "");
      u.search = "";
      u.hash = "";
      return u.toString().replace(/\/+$/, "");
    } catch {
      return "";
    }
  }

  function cardTimeMs(value) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) return value < 1e12 ? value * 1000 : value;
    if (typeof value === "string" && value.trim()) {
      const n = Number(value);
      if (Number.isFinite(n) && n > 1e9) return n < 1e12 ? n * 1000 : n;
      const t = Date.parse(value);
      if (Number.isFinite(t)) return t;
    }
    return 0;
  }

  function resetCardScopeBadge(raw, name) {
    const code = String((raw && (raw.reset_code || raw.resetCode)) || "").toLowerCase();
    const label = (code || String(name || "")).toLowerCase();
    if (code.includes("5h") || code.includes("five") || label.includes("5 小时") || label.includes("5h")) {
      return `<span class="tkm-rc-scope">5h</span>`;
    }
    if (code.includes("7d") || code.includes("week") || label.includes("7d") || label.includes("周")) {
      return `<span class="tkm-rc-scope tkm-rc-scope-m">周</span>`;
    }
    if (code.includes("month") || label.includes("月度")) {
      return `<span class="tkm-rc-scope tkm-rc-scope-m">月度</span>`;
    }
    return "";
  }

  function resetCardExpireText(expiredAt) {
    const ms = cardTimeMs(expiredAt);
    if (!ms) return "长期有效";
    const left = ms - Date.now();
    if (left <= 0) return "已过期";
    const dayMs = 86_400_000;
    if (left >= dayMs) return `剩 ${Math.ceil(left / dayMs)} 天`;
    const hourMs = 3_600_000;
    if (left >= hourMs) return `剩 ${Math.ceil(left / hourMs)} 小时`;
    return `剩 ${Math.max(1, Math.ceil(left / 60_000))} 分钟`;
  }

  function normalizeResetCard(c) {
    return {
      raw: c || {},
      name: String((c && (c.card_name || c.cardName)) || "额度重置卡"),
      status: String((c && c.status) || ""),
      expiredAt: (c && (c.expired_at || c.expiredAt)) || "",
    };
  }

  async function fetchResetCards() {
    if (!alive || resetCardsBusy) return;
    const origin = localServerOrigin();
    if (!origin) return;
    resetCardsBusy = true;
    const controller = new AbortController();
    aborters.add(controller);
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(origin + "/api/v1/oauth/quota-reset-cards?page_size=50&language=zh-CN", {
        method: "GET",
        signal: controller.signal,
        headers: {
          "X-Kimi-Client-Id": "web_tokmon_plugin",
          "X-Kimi-Client-Name": "kimi-code-desktop",
          "X-Kimi-Client-Version": "1.8.0",
          "X-Kimi-Client-Ui-Mode": "desktop",
        },
      });
      if (!alive || !res || !res.ok) return;
      const json = await res.json();
      const d = (json && (json.data || json)) || {};
      if (!d || (!Array.isArray(d.available_cards) && !Array.isArray(d.availableCards))) return;
      const availRaw = Array.isArray(d.available_cards) ? d.available_cards : d.availableCards;
      const histRaw = Array.isArray(d.history_cards) ? d.history_cards : (Array.isArray(d.historyCards) ? d.historyCards : []);
      const hasMore = Boolean(d.next_page_token || d.nextPageToken);
      state.resetCards = {
        available: availRaw.map(normalizeResetCard),
        historyCount: histRaw.length,
        historyHasMore: hasMore,
        fetchedAt: Date.now(),
      };
      if (activeDetail && activeDetail.startsWith("quota-")) refreshDetailPanel(lastView);
    } catch {
      // keep last good snapshot on transient failure
    } finally {
      clearTimeout(timer);
      aborters.delete(controller);
      resetCardsBusy = false;
    }
  }

  function resetCardsSectionHtml() {
    const rc = state.resetCards;
    const titleHtml = `<span class="tkm-rc-title">${RC_ICON_SVG}额度重置卡</span>`;
    if (!rc) {
      return `<div class="tkm-rc-box tkm-rc-empty"><div class="tkm-rc-head">${titleHtml}<span class="tkm-rc-muted">加载中…</span></div></div>`;
    }
    if (!rc.available.length) {
      const right = rc.historyCount > 0
        ? `暂无可用 · 历史已用 ${rc.historyCount}${rc.historyHasMore ? "+" : ""} 张`
        : "暂无可用";
      return `<div class="tkm-rc-box tkm-rc-empty"><div class="tkm-rc-head">${titleHtml}<span class="tkm-rc-muted">${esc(right)}</span></div></div>`;
    }
    const items = rc.available.map((item) => {
      const scope = resetCardScopeBadge(item.raw, item.name);
      const exp = resetCardExpireText(item.expiredAt);
      return `<div class="tkm-rc-item"><span class="tkm-rc-name">${esc(item.name)}</span><span class="tkm-rc-meta">${scope}<span class="tkm-rc-exp">${esc(exp)}</span></span></div>`;
    }).join("");
    const histHtml = rc.historyCount > 0 ? `<div class="tkm-rc-hist">历史已使用 ${rc.historyCount}${rc.historyHasMore ? "+" : ""} 张</div>` : "";
    return `<div class="tkm-rc-box"><div class="tkm-rc-head">${titleHtml}<span class="tkm-rc-count">${rc.available.length} 张可用</span></div><div class="tkm-rc-list">${items}</div>${histHtml}</div>`;
  }

  function quotaOverviewPanelHtml(view) {
    const slots = [
      { key: "five", title: "5 小时额度" },
      { key: "week", title: "每周额度" },
      { key: "month", title: "月度额度" },
    ].filter((s) => Boolean(view.quota[s.key]));
    const anyCritical = slots.some((s) => view.quota[s.key] && view.quota[s.key].pace && view.quota[s.key].pace.kind === "critical");
    const anyWarn = slots.some((s) => view.quota[s.key] && view.quota[s.key].pace && view.quota[s.key].pace.kind === "warning");
    const topTag = anyCritical
      ? `<span class="tkm-pop-tag tkm-danger">有窗口将提前耗尽</span>`
      : anyWarn
        ? `<span class="tkm-pop-tag tkm-warn">有窗口消耗偏快</span>`
        : `<span class="tkm-pop-tag tkm-ok">实时</span>`;

    const colHtml = (slotKey, title) => {
      const q = view.quota[slotKey];
      if (!q) {
        return `<div class="tkm-dual-col"><div class="tkm-dual-col-head"><span class="tkm-dual-col-title">${esc(title)}</span></div><div class="tkm-dual-empty">暂无额度数据</div></div>`;
      }
      const tagText = q.stale ? "缓存" : q.full ? "已用满" : "实时";
      const tagCls = q.stale ? "" : q.full ? "tkm-danger" : "tkm-ok";
      const colorClass = levelTextClass(q.level);
      const countdown = q.resetAt ? formatCountdown(q.resetAt) : "";
      const resetLocal = q.resetAt ? formatLocalTime(q.resetAt) : "";
      let html = `<div class="tkm-dual-col"><div class="tkm-dual-col-head"><span class="tkm-dual-col-title">${esc(title)}</span><span class="tkm-pop-tag ${tagCls}">${tagText}</span></div>`;
      html += `<div class="tkm-pop-hero"><span class="tkm-pop-big ${colorClass}">${esc(pctText(q.ratio))}</span><span class="tkm-pop-side">${countdown ? "↺ " + esc(countdown) : ""}</span></div>`;
      html += trackHtml(q.ratio, barColor(q.level));
      html += `<div class="tkm-pop-rows">`
        + rowHtml("剩余可用", esc(pctText(1 - q.ratio)))
        + (slotKey === "month" && q.codeRatio !== null ? rowHtml("其中 Code 部分", esc(pctText(q.codeRatio))) : "")
        + (countdown ? rowHtml("距重置", esc(countdown)) : "")
        + (resetLocal ? rowHtml("重置时间", esc(resetLocal)) : "")
        + `</div>`;

      html += `<div class="tkm-dual-subhead"><span class="tkm-dual-subtitle">节奏预测</span></div>`;
      if (slotKey === "month") {
        html += `<div class="tkm-quota-pace-note">按月固定周期结算，不做线性外推</div>`;
      } else if (!q.pace) {
        html += `<div class="tkm-quota-pace-note">未开启节奏预测，可在设置中开启</div>`;
      } else if (q.pace.kind === "collecting") {
        html += `<div class="tkm-quota-pace-note" style="color:var(--color-text-secondary,#5c6370);font-weight:600">窗口初期，数据积累中</div>`;
        html += `<div class="tkm-quota-pace-note" style="margin-top:2px">${q.pace.elapsedFraction < 0.1 ? "窗口时间进度满 10% 后开启预测" : "当前用量低于 3%，样本少暂不外推"}</div>`;
      } else {
        const isCrit = q.pace.kind === "critical";
        const isWarn = q.pace.kind === "warning";
        const label = isCrit ? "将提前耗尽" : isWarn ? "消耗偏快" : "节奏正常";
        const tagClass = isCrit ? "tkm-danger" : isWarn ? "tkm-warn" : "tkm-ok";
        const numCls = isCrit ? "tkm-danger" : isWarn ? "tkm-warn" : "";
        const projPct = Math.round(q.pace.projected * 100) + "%";
        html += `<div class="tkm-quota-pace-hero"><span class="tkm-quota-pace-val ${numCls}">预计用到 ${esc(projPct)}</span><span class="tkm-pop-tag ${tagClass}">${label}</span></div>`;
        html += `<div class="tkm-quota-pace-note">已过时间 ${(q.pace.elapsedFraction * 100).toFixed(1)}%，已用 ${pctText(q.ratio)}</div>`;
      }
      return html + `</div>`;
    };

    const planBadge = view.planName ? `<span class="tkm-pop-plan">${esc(view.planName)}</span>` : "";
    let html = `<div class="tkm-pop-head"><span class="tkm-pop-title">官方额度</span><span class="tkm-pop-head-tags">${planBadge}${topTag}</span></div>`;
    html += `<div class="tkm-quota-cols">`
      + slots.map((s) => colHtml(s.key, s.title)).join("")
      + `</div>`;
    html += resetCardsSectionHtml();
    html += `<div class="tkm-pop-foot">「预计用到」指按当前平均速度（已用比例 ÷ 窗口已过时间比例）线性外推至重置时的用量估算，仅作节奏参考，非实际扣费或硬上限；窗口前 10% 或用量低于 3% 时不外推。</div>`;
    const widthPx = slots.length <= 1 ? 290 : slots.length === 2 ? 424 : 612;
    return { html, widthPx };
  }

  function dualUsagePanelHtml(view) {
    if (!view.agentSplit) {
      return headHtml("用量 · 费用 · 速度", "加载中") + `<div class="tkm-dual-empty">正在加载本会话调用明细…</div>`;
    }
    const split = view.agentSplit;
    const cost = view.cost;
    const fmtMoney = cost ? cost.fmtMoney : ((cny) => "≈¥" + (cny >= 1 ? cny.toFixed(2) : cny.toFixed(4)));
    const fmtInt = (v) => esc(Math.round(v || 0).toLocaleString("zh-CN"));
    const modelRow = (item, sideTotalCny) => {
      const share = sideTotalCny > 0 && item.cny > 0 ? Math.max(2, (item.cny / sideTotalCny) * 100) : 0;
      const metaParts = [`${item.calls} 次`];
      if (item.unpriced > 0 && item.unpriced < item.calls) metaParts.push(`${item.unpriced} 未计价`);
      const costHtml = item.unpriced === item.calls
        ? `<span class="tkm-pop-label">${esc(item.note ? "未公开定价" : "未计价")}</span>`
        : `<span class="tkm-pop-mcost">${esc(fmtMoney(item.cny))}</span>`;
      return `<div class="tkm-pop-mrow"><div class="tkm-pop-mtop"><span style="display:flex;align-items:baseline;gap:5px;min-width:0"><span class="tkm-pop-mname">${esc(item.label)}</span><span class="tkm-pop-mmeta" style="margin-left:0">${esc(metaParts.join(" · "))}</span></span>${costHtml}</div>`
        + (share > 0 ? `<div class="tkm-pop-mbar"><div class="tkm-pop-mfill" style="width:${share.toFixed(1)}%"></div></div>` : "")
        + `</div>`;
    };

    const columnHtml = (title, dotColor, stepsCount, tok, tpsInfo, sideCost) => {
      const tpsVal = tpsInfo.has
        ? `<span class="tkm-dual-tps-val" ${tpsInfo.stale ? 'style="opacity:.65"' : ""}>${esc(tpsInfo.rateText)} <span style="font-size:11px;font-weight:600">tok/s</span></span>`
        : `<span class="tkm-dual-tps-val" style="color:var(--color-text-muted,#888)">—</span>`;
      const tpsSub = tpsInfo.has
        ? (tpsInfo.stale ? "近 3 分钟无新样本 · 显示上次测速值" : `近 3 分钟 ${tpsInfo.samples} 次测速中位数`)
        : "近 3 分钟暂无测速样本";
      let html = `<div class="tkm-dual-col"><div class="tkm-dual-col-head"><span class="tkm-dual-col-title"><span class="tkm-dual-dot" style="background:${dotColor}"></span>${esc(title)}</span><span class="tkm-pop-mmeta">${esc(stepsCount)} 步</span></div>`;
      html += `<div class="tkm-dual-tps"><span class="tkm-pop-label">生成速度</span>${tpsVal}</div><div class="tkm-dual-mini">${esc(tpsSub)}</div>`;
      html += `<div class="tkm-dual-subhead"><span class="tkm-dual-subtitle">Token 用量</span><span class="tkm-dual-mini" style="margin:0">${tok.hitPct !== null ? "命中率 " + tok.hitPct.toFixed(1) + "%" : "命中率 —"}</span></div>`;
      html += `<div style="margin-bottom:4px"><span class="tkm-dual-tokbig">${esc(compact(tok.total))}</span></div>`;
      if (tok.hitPct !== null) html += trackHtml(tok.hitPct / 100, barColor("tkm-ok"));
      html += `<div class="tkm-pop-rows">`
        + rowHtml("输入", fmtInt(tok.inputOther))
        + rowHtml("缓存读", fmtInt(tok.cacheRead))
        + rowHtml("缓存写", fmtInt(tok.cacheCreation))
        + rowHtml("输出", fmtInt(tok.output))
        + `</div>`;
      html += `<div class="tkm-dual-subhead"><span class="tkm-dual-subtitle">模型费用</span><span class="tkm-dual-sidecost">${sideCost && sideCost.calls > 0 ? esc(fmtMoney(sideCost.cny)) : "—"}</span></div>`;
      if (sideCost && sideCost.models.length > 0) {
        html += sideCost.models.map((m) => modelRow(m, sideCost.cny)).join("");
        if (sideCost.unpriced > 0) html += `<div class="tkm-dual-mini" style="margin-top:-2px">${sideCost.unpriced} 次未计价未计入上方金额</div>`;
      } else {
        html += `<div class="tkm-dual-empty">${sideCost && sideCost.calls === 0 ? "暂无调用" : "暂无模型费用数据"}</div>`;
      }
      return html + `</div>`;
    };

    const mainTokTotal = split.mainTokens.total;
    const subTokTotal = split.subTokens.total;
    const totalTok = mainTokTotal + subTokTotal;
    const totalCny = cost ? cost.totalCny : 0;
    let html = headHtml("用量 · 费用 · 速度", view.busy ? "生成中" : "空闲", view.busy ? "tkm-ok" : "");
    html += `<div class="tkm-dual-summary">`
      + `<div><div class="tkm-dual-sum-label">合计费用</div><div class="tkm-dual-sum-val">${cost ? esc(fmtMoney(totalCny)) : "—"}</div><div class="tkm-dual-sum-sub">主 ${cost ? esc(fmtMoney(cost.main.cny)) : "—"} · 子 ${cost ? esc(fmtMoney(cost.sub.cny)) : "—"}</div></div>`
      + `<div><div class="tkm-dual-sum-label">合计 Token</div><div class="tkm-dual-sum-val">${esc(compact(totalTok))}</div><div class="tkm-dual-sum-sub">主 ${esc(compact(mainTokTotal))} · 子 ${esc(compact(subTokTotal))}</div></div>`
      + `<div><div class="tkm-dual-sum-label">调用步数</div><div class="tkm-dual-sum-val">${esc(split.mainSteps + split.subSteps)}</div><div class="tkm-dual-sum-sub">主 ${split.mainSteps} · 子 ${split.subSteps}</div></div>`
      + `</div>`;
    html += `<div class="tkm-dual-cols">`
      + columnHtml("主代理", "#4FA8FF", split.mainSteps, split.mainTokens, split.mainTps, cost && cost.main)
      + columnHtml("子代理", "#8b5cf6", split.subSteps, split.subTokens, split.subTps, cost && cost.sub)
      + `</div>`;

    const foots = [];
    if (cost) {
      if (cost.manualSteps > 0 || cost.providerSteps > 0) foots.push(`手动规则 ${cost.manualSteps} 次 · 供应商专属价 ${cost.providerSteps} 次`);
      foots.push(`按人民币单价估算，不使用 Magpie 金额 · 1 USD = ${cost.fx} CNY · 价格库更新于 ${cost.updatedLabel}`);
    }
    if (view.tokens && view.tokens.detail && view.tokens.detail.truncated) foots.push("已达翻页上限，仅统计已加载步骤");
    if (foots.length) html += `<div class="tkm-pop-foot">${foots.map((line) => esc(line)).join("<br>")}</div>`;
    return html;
  }

  function detailPanelContent(key, view) {
    if (!view) return null;
    if (key === "perm") {
      const label = view.perm.text;
      if (!label) return null;
      const descs = {
        MANUAL: "仅自动读取，其余操作逐一向你确认（始终询问）。",
        YOLO: "自动完成常规修改和命令；高危操作、提问和计划仍会询问你（必要时询问）。",
        AUTO: "所有操作和判断自动完成；只有计划模式下的计划仍会等你审阅（完全自动）。",
      };
      return {
        html: headHtml("权限模式", label, view.perm.level === "tkm-blue" ? "tkm-ok" : view.perm.level)
          + `<div class="tkm-pop-text">${esc(descs[label] || "当前会话权限模式说明。")}</div>`,
      };
    }
    if (key === "model") {
      if (!view.model.text) return null;
      const name = view.model.effort ? view.model.text.slice(0, view.model.text.length - view.model.effort.length - 1) : view.model.text;
      let html = headHtml("当前模型");
      html += `<div class="tkm-pop-rows">`
        + rowHtml("模型", esc(name))
        + (view.model.effort ? rowHtml("思考强度", esc(view.model.effort)) : "")
        + `</div><div class="tkm-pop-divider"></div><div class="tkm-pop-sub">模型标识</div><div class="tkm-pop-text">${esc(view.model.raw || view.model.text)}</div>`;
      return { html };
    }
    if (key === "modes") {
      if (!view.modes.length) return null;
      const names = { plan: "计划模式（PLAN）", swarm: "Swarm 模式", tower: "Tower 模式" };
      let html = headHtml("运行模式", `${view.modes.length} 项开启`);
      html += `<div class="tkm-pop-rows">` + view.modes.map((m) => rowHtml(names[m.id] || m.text, "已开启")).join("") + `</div>`;
      return { html };
    }
    if (key === "context") {
      const c = view.context;
      if (!c.text) return null;
      const color = barColor(c.level);
      const used = c.used !== null ? Math.round(c.used) : null;
      const limit = c.limit !== null ? Math.round(c.limit) : null;
      const ratio = used !== null && limit ? used / limit : null;
      const colorClass = c.level === "tkm-ctx-red" ? "tkm-danger" : c.level === "tkm-ctx-warn" ? "tkm-warn" : "";
      let html = headHtml("上下文占用", ratio !== null ? pctText(ratio) : "", colorClass);
      html += `<div class="tkm-pop-hero"><span class="tkm-pop-big ${colorClass}">${ratio !== null ? pctText(ratio) : esc(compact(used || 0))}</span><span class="tkm-pop-side">${limit ? compact(used) + " / " + compact(limit) : "已用 token"}</span></div>`;
      if (ratio !== null) html += trackHtml(ratio, color);
      html += `<div class="tkm-pop-rows">`
        + rowHtml("已用 token", used !== null ? esc(used.toLocaleString("zh-CN")) : "—")
        + (limit !== null ? rowHtml("上下文上限", esc(limit.toLocaleString("zh-CN"))) + rowHtml("剩余可用", esc(Math.max(0, limit - used).toLocaleString("zh-CN"))) : "")
        + `</div>`;
      return { html };
    }
    if (key === "quota-five" || key === "quota-week" || key === "quota-month") {
      const built = quotaOverviewPanelHtml(view);
      return { html: built.html, quotaWide: true, quotaWidth: built.widthPx };
    }
    if (key === "tokens" || key === "cost" || key === "tps") {
      const built = dualUsagePanelHtml(view);
      return { html: built, dual: true };
    }
    if (key === "background") {
      if (!view.background.text) return null;
      return {
        html: headHtml("后台任务", "运行中", "tkm-warn")
          + `<div class="tkm-pop-text">当前会话有 <strong>${esc(view.background.text.replace("⚙", "").trim())}</strong> 个后台任务 / 子代理正在运行。</div>`,
      };
    }
    if (key === "location") {
      if (!view.location.cwd) return null;
      let html = headHtml("工作区与会话");
      html += `<div class="tkm-pop-sub">工作目录</div><div class="tkm-pop-text">${esc(view.location.cwd)}</div>`;
      if (view.location.session) html += `<div class="tkm-pop-divider"></div><div class="tkm-pop-sub">会话名称</div><div class="tkm-pop-text">${esc(view.location.session)}</div>`;
      return { html };
    }
    if (key === "branch") {
      if (!view.branch || !view.branch.text) return null;
      const rawBranch = state.branch && state.branch.text ? state.branch.text : view.branch.text;
      let html = headHtml("Git 分支");
      html += `<div class="tkm-pop-text">${esc(rawBranch)}</div>`;
      if (state.branch && state.branch.branchPath) html += `<div class="tkm-pop-foot">${esc(state.branch.branchPath)}</div>`;
      return { html };
    }
    return null;
  }

  function positionPanel() {
    if (!activeDetail || !panel.parentElement) return;
    const target = detailTargets[activeDetail];
    if (!target || !alive || !bar.parentElement || bar.style.display === "none") {
      closeDetail();
      return;
    }
    const pr = target.getBoundingClientRect();
    const barRect = bar.getBoundingClientRect();
    if (!pr.width || !barRect.width) {
      closeDetail();
      return;
    }
    const vw = window.innerWidth || 1200;
    const pw = panel.offsetWidth || (activeDetail === "cost" ? 352 : 296);
    const ph = panel.offsetHeight || 220;
    const left = Math.round(Math.max(12, Math.min(pr.left + pr.width / 2 - pw / 2, vw - pw - 12)));
    let top = Math.round(barRect.top - ph - 8);
    let below = false;
    if (top < 8) {
      below = true;
      top = Math.round(Math.min(window.innerHeight - ph - 8, barRect.bottom + 8));
    }
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    const arrowCenter = Math.round(Math.max(16, Math.min(pr.left + pr.width / 2 - left, pw - 16)));
    panelArrow.style.left = `${arrowCenter - 5}px`;
    if (below) {
      panelArrow.style.top = "-5px";
      panelArrow.style.bottom = "auto";
      panelArrow.style.transform = "rotate(225deg)";
    } else {
      panelArrow.style.top = "auto";
      panelArrow.style.bottom = "-5px";
      panelArrow.style.transform = "rotate(45deg)";
    }
  }

  function closeDetail() {
    if (!activeDetail) return;
    activeDetail = null;
    panel.remove();
    panel.style.display = "none";
    panelBody.__lastHtml = "";
    for (const node of Object.values(detailTargets)) node.removeAttribute("data-tkm-open");
  }

  function refreshDetailPanel(view) {
    if (!activeDetail) return;
    const target = detailTargets[activeDetail];
    const wrap = target && target.closest && target.closest(".tkm-unit");
    if (!target || (wrap && wrap.style.display === "none") || bar.style.display === "none") {
      closeDetail();
      return;
    }
    const built = detailPanelContent(activeDetail, view);
    if (!built) {
      closeDetail();
      return;
    }
    panel.classList.toggle("tkm-pop-wide", Boolean(built.wide));
    panel.classList.toggle("tkm-pop-dual", Boolean(built.dual));
    panel.classList.toggle("tkm-pop-quota", Boolean(built.quotaWide));
    panel.style.width = built.quotaWidth ? `${built.quotaWidth}px` : "";
    if (panelBody.__lastHtml !== built.html) {
      panelBody.innerHTML = built.html;
      panelBody.__lastHtml = built.html;
    }
    positionPanel();
  }

  function toggleDetail(key) {
    if (activeDetail === key) {
      closeDetail();
      return;
    }
    closeDetail();
    activeDetail = key;
    if (key.startsWith("quota-") && (!state.resetCards || Date.now() - state.resetCards.fetchedAt > 30_000)) fetchResetCards();
    const target = detailTargets[key];
    if (target) target.setAttribute("data-tkm-open", "1");
    if (!panel.parentElement) (doc.body || doc.documentElement).appendChild(panel);
    panel.style.display = "block";
    refreshDetailPanel(lastView);
  }

  function onDocPointerDown(event) {
    if (!activeDetail) return;
    const targetNode = event && event.target;
    if (!targetNode) return;
    if (panel.contains(targetNode) || bar.contains(targetNode)) return;
    closeDetail();
  }

  function onDocKeyDown(event) {
    if (event && event.key === "Escape" && activeDetail) closeDetail();
  }
  document.addEventListener("pointerdown", onDocPointerDown, true);
  document.addEventListener("keydown", onDocKeyDown);
  panel.addEventListener("click", (event) => event.stopPropagation());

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
    }
    if (showModel) {
      setText(modelEl, view.model.text);
    }
    if (showContext) {
      setText(ctxEl, view.context.text);
      setClass(ctxEl, `tkm-item tkm-num tkm-context ${view.context.level || "tkm-ctx-green"}`);
    }
    if (settings.modes) {
      for (const badge of Object.values(modeBadges)) setDisplay(badge, false);
      for (const mode of view.modes) {
        const node = modeBadges[mode.id];
        if (node) {
          setDisplay(node, true);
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
      const filled = Math.round(data.ratio * 6);
      for (let i = 0; i < slot.cells.length; i += 1) {
        setClass(slot.cells[i], `tkm-cell${i < filled ? ` ${level}` : ""}`);
      }
      slot.wrap.className = `tkm-quota${data.stale ? " tkm-stale" : ""}`;
    }

    if (showTokens) {
      setText(tokensEl, view.hit ? `${view.tokens.text}\u2003${view.hit.text}` : view.tokens.text);
    }
    if (showCost) {
      setText(costEl, view.cost.text);
    }
    if (showTps) {
      setClass(tpsEl, view.tps.stale ? "tkm-item tkm-num tkm-tps tkm-stale" : "tkm-item tkm-num tkm-tps");
      setText(tpsValEl, view.tps.text);
    }
    if (showBg) {
      setText(bgEl, view.background.text);
    }
    if (showLoc) {
      setText(locPathEl, view.location.path || view.location.text);
      setText(locSessionEl, view.location.session || "");
      setDisplay(locSepEl, Boolean(view.location.session));
      setDisplay(locSessionEl, Boolean(view.location.session));
    }
    if (showBranch) {
      setText(branchEl, view.branch.text);
    }

    hasContent = applyUnits([
      showPerm, showModel, showContext, showModes,
      showQuotaFive, showQuotaWeek, showQuotaMonth,
      showTokens, showCost, showTps,
      showBg, showLoc, showBranch,
    ]);

    const busyNow = Boolean(view.tps && view.tps.busy && settings.tps);
    if (bar.classList.contains("tkm-busy") !== busyNow) bar.classList.toggle("tkm-busy", busyNow);

    positionBar();
    lastView = view;
    refreshDetailPanel(view);
  }

  function applyVisibility() {
    const settingsNow = normalizeSettings(getSettings());
    const show = settingsNow.visible && geometryVisible && hasContent;
    if (!show && activeDetail) closeDetail();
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
      const nextOpacity = rowStart ? "0" : "";
      if (unit.sep.style.opacity !== nextOpacity) unit.sep.style.opacity = nextOpacity;
      prevTop = rect.top;
    }
  }

  function syncSlotHeight(measuredH) {
    const root = doc.documentElement;
    if (!root) return;
    const next = Math.max(BAR_HEIGHT, Math.ceil(measuredH || BAR_HEIGHT));
    if (slotShrinkTimer && next >= committedSlotH) {
      clearTimeout(slotShrinkTimer);
      slotShrinkTimer = null;
    }
    if (next >= committedSlotH) {
      if (next === committedSlotH) return;
      committedSlotH = next;
      root.style.setProperty("--tkm-slot-h", `${committedSlotH}px`);
      return;
    }
    if (slotShrinkTimer) return;
    slotShrinkTimer = setTimeout(() => {
      slotShrinkTimer = null;
      if (!alive) return;
      const currentH = Math.max(BAR_HEIGHT, Math.ceil(bar.getBoundingClientRect().height || BAR_HEIGHT));
      if (currentH >= committedSlotH) return;
      committedSlotH = currentH;
      root.style.setProperty("--tkm-slot-h", `${committedSlotH}px`);
    }, 1200);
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

    const leftBound = paneRect && paneRect.width > 120 ? paneRect.left + 12 : 12;
    const rightBound = paneRect && paneRect.width > 120 ? paneRect.right - 12 : window.innerWidth - 12;
    const center = car.left + car.width / 2;
    const left = Math.round(Math.max(Math.max(12, leftBound), Math.min(center - barW / 2, rightBound - barW)));
    syncSlotHeight(barH);
    const bottom = Math.min(window.innerHeight - 2, cr.bottom);
    const top = Math.max(0, Math.round(bottom - barH));
    if (bar.style.left !== `${left}px`) bar.style.left = `${left}px`;
    if (bar.style.top !== `${top}px`) bar.style.top = `${top}px`;
    markRowStarts();
    if (activeDetail) positionPanel();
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
  let resetCardsTimer = null;
  let resetCardsBusy = false;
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

  function persistUnmatchedModels(unmatchedMap) {
    const now = Date.now();
    if (now - unmatchedWriteAt < 300_000) return;
    unmatchedWriteAt = now;
    const items = Array.from(unmatchedMap.entries())
      .map(([key, value]) => ({ key, raw: value.raw, count: value.count }))
      .slice(0, 50);
    try { ctx.storage.set(TokmonPriceCore.UNMATCHED_KEY, { updatedAt: now, items }).catch(() => {}); } catch { /* ignore */ }
  }

  function onPrices(event) {
    const detail = event && event.detail;
    if (detail && typeof detail === "object") {
      priceConfig = TokmonPriceCore.normalizePriceConfig(detail, legacyPriceStoredCache);
      render();
      return;
    }
    ctx.storage.get(PRICES_KEY).then((stored) => {
      if (!alive) return;
      priceConfig = TokmonPriceCore.normalizePriceConfig(stored, legacyPriceStoredCache);
      render();
    }).catch(() => {});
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
    clearInterval(magpieHistoryTimer);
    clearInterval(resetCardsTimer);
    clearTimeout(resizeTimer);
    if (slotShrinkTimer) clearTimeout(slotShrinkTimer);
    try { doc.documentElement && doc.documentElement.style.removeProperty("--tkm-slot-h"); } catch { /* ignore */ }
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("pointerdown", onDocPointerDown, true);
    document.removeEventListener("keydown", onDocKeyDown);
    try { panel.remove(); } catch { /* ignore */ }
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
  globalThis[SINGLETON] = cleanup;
  positionBar();
  render();
  refreshSummaryQuota();
  refreshQuota();
  refreshMagpie();
  refreshMagpieHistory();
  refreshTurns(state.sid, true);
  refreshBranch(currentCwd());
  Promise.all([
    ctx.storage.get(PRICES_KEY).catch(() => null),
    ctx.storage.get(TokmonPriceCore.LEGACY_PRICES_KEY).catch(() => null),
  ]).then(([stored, legacyStored]) => {
    if (!alive) return;
    legacyPriceStoredCache = legacyStored || null;
    priceConfig = TokmonPriceCore.normalizePriceConfig(stored, legacyPriceStoredCache);
    render();
  }).catch(() => {});
  tickTimer = setInterval(tick, 1000);
  quotaTimer = setInterval(refreshQuota, QUOTA_REFRESH_MS);
  magpieTimer = setInterval(refreshMagpie, MAGPIE_REFRESH_MS);
  magpieHistoryTimer = setInterval(refreshMagpieHistory, 600_000);
  resetCardsTimer = setInterval(fetchResetCards, 300_000);
  setTimeout(fetchResetCards, 2500);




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
