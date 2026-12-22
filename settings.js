// Tokmon 状态栏 · 设置子页（KimiCode+ 插件 settings 入口）
// 各项内容都可以单独开关，改动立即保存并同步到正在显示的状态栏。

const SETTINGS_KEY = "tokmon.settings.v1";
const SETTINGS_EVENT = "tokmon-statusline:settings";
const PRICES_KEY = "tokmon.prices.v2";
const PRICES_EVENT = "tokmon-statusline:prices";

/* PRICE_CORE_START */
const TokmonPriceCore = (() => {
const BUILTIN_PRICES = {"version":1,"updatedAt":"2026-12-22T07:37:01.456Z","cutoffDate":"2026-06-22","models":{"gpt-6-luna":{"id":"gpt-6-luna","name":"GPT-6 Luna","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6},"*":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6}},"priceNote":""},"gpt-6.2-astra":{"id":"gpt-6.2-astra","name":"GPT-6.2 Astra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288},"*":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288}},"priceNote":""},"gpt-daybreak-blue-latest":{"id":"gpt-daybreak-blue-latest","name":"Daybreak Blue","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216}},"priceNote":""},"gpt-6.2-sol":{"id":"gpt-6.2-sol","name":"GPT-6.2 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"gpt-6.1-sol":{"id":"gpt-6.1-sol","name":"GPT-6.1 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"gpt-5.6":{"id":"gpt-5.6","name":"GPT-5.6","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216}},"priceNote":""},"gpt-daybreak-red-latest":{"id":"gpt-daybreak-red-latest","name":"Daybreak Red","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":90,"cacheRead":9,"cacheWrite":112.5,"output":540},"*":{"input":90,"cacheRead":9,"cacheWrite":112.5,"output":540}},"priceNote":""},"gpt-6-astra":{"id":"gpt-6-astra","name":"GPT-6 Astra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":72,"cacheRead":7.2,"cacheWrite":90,"output":360},"*":{"input":72,"cacheRead":7.2,"cacheWrite":90,"output":360}},"priceNote":""},"gpt-5.6-terra":{"id":"gpt-5.6-terra","name":"GPT-5.6 Terra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":86.4},"*":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":86.4}},"priceNote":""},"gpt-5.6-sol":{"id":"gpt-5.6-sol","name":"GPT-5.6 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":216}},"priceNote":""},"gpt-6.3-astra":{"id":"gpt-6.3-astra","name":"GPT-6.3 Astra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288},"*":{"input":57.6,"cacheRead":2.88,"cacheWrite":72,"output":288}},"priceNote":""},"gpt-5.6-luna":{"id":"gpt-5.6-luna","name":"GPT-5.6 Luna","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":1.44,"cacheRead":0.14,"cacheWrite":1.8,"output":8.64},"*":{"input":1.44,"cacheRead":0.14,"cacheWrite":1.8,"output":8.64}},"priceNote":""},"gpt-6-sol":{"id":"gpt-6-sol","name":"GPT-6 Sol","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72}},"priceNote":""},"gpt-6.1-terra":{"id":"gpt-6.1-terra","name":"GPT-6.1 Terra","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{"openai":{"input":7.2,"cacheRead":0.36,"cacheWrite":9,"output":36},"*":{"input":7.2,"cacheRead":0.36,"cacheWrite":9,"output":36}},"priceNote":""},"claude-fable-5-2":{"id":"claude-fable-5-2","name":"Claude Fable 5.2","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":57.6,"cacheRead":1.44,"cacheWrite":72,"output":288},"*":{"input":57.6,"cacheRead":1.44,"cacheWrite":72,"output":288}},"priceNote":""},"claude-fable-5-1":{"id":"claude-fable-5-1","name":"Claude Fable 5.1","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":72,"cacheRead":1.8,"cacheWrite":90,"output":360},"*":{"input":72,"cacheRead":1.8,"cacheWrite":90,"output":360}},"priceNote":""},"claude-sonnet-5":{"id":"claude-sonnet-5","name":"Claude Sonnet 5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":1.44,"cacheWrite":18,"output":72}},"priceNote":""},"claude-sonnet-5-6":{"id":"claude-sonnet-5-6","name":"Claude Sonnet 5.6","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"claude-opus-5-5":{"id":"claude-opus-5-5","name":"Claude Opus 5.5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144}},"priceNote":""},"claude-sonnet-5-5":{"id":"claude-sonnet-5-5","name":"Claude Sonnet 5.5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72},"*":{"input":14.4,"cacheRead":0.72,"cacheWrite":18,"output":72}},"priceNote":""},"claude-opus-5":{"id":"claude-opus-5","name":"Claude Opus 5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":180},"*":{"input":36,"cacheRead":3.6,"cacheWrite":45,"output":180}},"priceNote":""},"claude-opus-5-6":{"id":"claude-opus-5-6","name":"Claude Opus 5.6","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":36,"output":144}},"priceNote":""},"claude-haiku-5-5":{"id":"claude-haiku-5-5","name":"Claude Haiku 5.5","vendor":"Anthropic","aliases":[],"patterns":[],"defaultProvider":"anthropic","prices":{"anthropic":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6},"*":{"input":0.72,"cacheRead":0.07,"cacheWrite":0.9,"output":3.6}},"priceNote":""},"gemini-4-hydrogen":{"id":"gemini-4-hydrogen","name":"Gemini 4 Hydrogen","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-flash-lite-latest":{"id":"gemini-flash-lite-latest","name":"Gemini Flash-Lite Latest","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18},"*":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18}},"priceNote":""},"gemini-4-carbon":{"id":"gemini-4-carbon","name":"Gemini 4 Carbon","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144}},"priceNote":""},"gemini-3.7-flash":{"id":"gemini-3.7-flash","name":"Gemini 3.7 Flash","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-helium":{"id":"gemini-helium","name":"Gemini Helium","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":0.54,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-3.5-flash-lite":{"id":"gemini-3.5-flash-lite","name":"Gemini 3.5 Flash Lite","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18},"*":{"input":2.16,"cacheRead":0.22,"cacheWrite":0,"output":18}},"priceNote":""},"gemini-flash-latest":{"id":"gemini-flash-latest","name":"Gemini Flash Latest","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-4-neon":{"id":"gemini-4-neon","name":"Gemini 4 Neon","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":21.6,"cacheRead":1.08,"cacheWrite":0,"output":108},"*":{"input":21.6,"cacheRead":1.08,"cacheWrite":0,"output":108}},"priceNote":""},"gemini-3.8-flash":{"id":"gemini-3.8-flash","name":"Gemini 3.8 Flash","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"gemini-4-argon":{"id":"gemini-4-argon","name":"Gemini 4 Argon","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144},"*":{"input":28.8,"cacheRead":1.44,"cacheWrite":0,"output":144}},"priceNote":""},"gemini-3.6-flash":{"id":"gemini-3.6-flash","name":"Gemini 3.6 Flash","vendor":"Google","aliases":[],"patterns":[],"defaultProvider":"google","prices":{"google":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54},"*":{"input":10.8,"cacheRead":1.08,"cacheWrite":0,"output":54}},"priceNote":""},"grok-4.6":{"id":"grok-4.6","name":"Grok 4.6","vendor":"xAI","aliases":[],"patterns":[],"defaultProvider":"xai","prices":{"xai":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2},"*":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2}},"priceNote":""},"grok-4.7":{"id":"grok-4.7","name":"Grok 4.7","vendor":"xAI","aliases":[],"patterns":[],"defaultProvider":"xai","prices":{"xai":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2},"*":{"input":14.4,"cacheRead":3.6,"cacheWrite":0,"output":43.2}},"priceNote":""},"grok-4.5":{"id":"grok-4.5","name":"Grok 4.5","vendor":"xAI","aliases":[],"patterns":[],"defaultProvider":"xai","prices":{"xai":{"input":14.4,"cacheRead":2.16,"cacheWrite":0,"output":43.2},"*":{"input":14.4,"cacheRead":2.16,"cacheWrite":0,"output":43.2}},"priceNote":""},"glm-5.4":{"id":"glm-5.4","name":"GLM-5.4","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"*":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"tencent":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68}},"priceNote":""},"glm-5.3-flashx-legal":{"id":"glm-5.3-flashx-legal","name":"GLM-5.3-FlashX-Legal","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9},"*":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9}},"priceNote":""},"glm-5.3":{"id":"glm-5.3","name":"GLM-5.3","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"*":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68},"tencent":{"input":10.08,"cacheRead":1.87,"cacheWrite":0,"output":31.68}},"priceNote":""},"glm-5.3-flash":{"id":"glm-5.3-flash","name":"GLM-5.3-Flash","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":1.08,"cacheRead":0.22,"cacheWrite":0,"output":3.6},"*":{"input":1.08,"cacheRead":0.22,"cacheWrite":0,"output":3.6},"tencent":{"input":1.08,"cacheRead":0.22,"cacheWrite":0,"output":3.6}},"priceNote":""},"glm-5.3-flashx":{"id":"glm-5.3-flashx","name":"GLM-5.3-FlashX","vendor":"智谱","aliases":[],"patterns":[],"defaultProvider":"zai","prices":{"zai":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9},"*":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9},"tencent":{"input":2.66,"cacheRead":0.54,"cacheWrite":0,"output":9}},"priceNote":""},"k3.1-pro-highspeed":{"id":"k3.1-pro-highspeed","name":"Kimi K3.1 Pro Highspeed","vendor":"Kimi","aliases":["kimi-k3.1-pro-highspeed"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":26,"cacheRead":1.3,"cacheWrite":26,"output":136},"*":{"input":26,"cacheRead":1.3,"cacheWrite":26,"output":136},"tencent":{"input":28.8,"cacheRead":1.44,"cacheWrite":28.8,"output":144}},"priceNote":""},"k3":{"id":"k3","name":"Kimi K3","vendor":"Kimi","aliases":["kimi-k3"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":20,"cacheRead":2,"cacheWrite":20,"output":100},"*":{"input":20,"cacheRead":2,"cacheWrite":20,"output":100},"tencent":{"input":21.6,"cacheRead":2.16,"cacheWrite":21.6,"output":108}},"priceNote":""},"k3.1-pro":{"id":"k3.1-pro","name":"Kimi K3.1 Pro","vendor":"Kimi","aliases":["kimi-k3.1-pro"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":13,"cacheRead":1.3,"cacheWrite":13,"output":68},"*":{"input":13,"cacheRead":1.3,"cacheWrite":13,"output":68},"tencent":{"input":14.4,"cacheRead":1.44,"cacheWrite":14.4,"output":72}},"priceNote":""},"minimax-m4":{"id":"minimax-m4","name":"MiniMax-M4","vendor":"MiniMax","aliases":[],"patterns":[],"defaultProvider":"minimax","prices":{"minimax":{"input":5,"cacheRead":0.3,"cacheWrite":null,"output":20},"*":{"input":5,"cacheRead":0.3,"cacheWrite":null,"output":20},"tencent":{"input":5.76,"cacheRead":0.36,"cacheWrite":0,"output":22.32}},"priceNote":""},"deepseek-flash":{"id":"deepseek-flash","name":"DeepSeek V4.1 Flash","vendor":"DeepSeek","aliases":["deepseek-v4.1-flash","deepseek-v4-flash","deepseek-v4-flash-vision-exp"],"patterns":["^deepseek-v4[.-]1-flash(?:-(?:\\d{4,8}|sg|us|eu))?$","^deepseek-v4-flash(?:-\\d{4,8})?$","^deepseek-flash(?:-\\d{4,8})?$"],"defaultProvider":"deepseek","prices":{"deepseek":{"input":2,"cacheRead":0.04,"cacheWrite":0,"output":8,"peakRule":"deepseek","offPeak":{"input":1,"cacheRead":0.02,"cacheWrite":0,"output":4}},"*":{"input":2,"cacheRead":0.04,"cacheWrite":0,"output":8,"peakRule":"deepseek","offPeak":{"input":1,"cacheRead":0.02,"cacheWrite":0,"output":4}},"tencent":{"input":1.08,"cacheRead":0.02,"cacheWrite":0,"output":4.32}},"priceNote":""},"minimax-m3.1-flash":{"id":"minimax-m3.1-flash","name":"MiniMax-M3.1-Flash","vendor":"MiniMax","aliases":[],"patterns":[],"defaultProvider":"minimax","prices":{"minimax":{"input":1,"cacheRead":0.1,"cacheWrite":null,"output":4},"*":{"input":1,"cacheRead":0.1,"cacheWrite":null,"output":4},"tencent":{"input":1.08,"cacheRead":0.11,"cacheWrite":0,"output":4.32}},"priceNote":""},"minimax-m4-highspeed":{"id":"minimax-m4-highspeed","name":"MiniMax-M4-Highspeed","vendor":"MiniMax","aliases":[],"patterns":[],"defaultProvider":"minimax","prices":{"minimax":{"input":10,"cacheRead":0.6,"cacheWrite":null,"output":40},"*":{"input":10,"cacheRead":0.6,"cacheWrite":null,"output":40},"tencent":{"input":11.52,"cacheRead":0.72,"cacheWrite":0,"output":44.64}},"priceNote":""},"qwen3.7-flash":{"id":"qwen3.7-flash","name":"Qwen3.7 Flash","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.21,"cacheRead":0.04,"cacheWrite":0.27,"output":0.85},"*":{"input":0.21,"cacheRead":0.04,"cacheWrite":0.27,"output":0.85}},"priceNote":""},"qwen4-max":{"id":"qwen4-max","name":"Qwen4 Max","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":10.78,"cacheRead":0.54,"cacheWrite":13.47,"output":32.34},"*":{"input":10.78,"cacheRead":0.54,"cacheWrite":13.47,"output":32.34}},"priceNote":""},"qwen4-35b-a3b":{"id":"qwen4-35b-a3b","name":"Qwen4 35B-A3B","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.43,"cacheRead":0.02,"cacheWrite":0.54,"output":2.59},"*":{"input":0.43,"cacheRead":0.02,"cacheWrite":0.54,"output":2.59}},"priceNote":""},"qwen3.8-max":{"id":"qwen3.8-max","name":"Qwen3.8 Max","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":12.8,"cacheRead":1.6,"cacheWrite":16,"output":38.39},"*":{"input":12.8,"cacheRead":1.6,"cacheWrite":16,"output":38.39}},"priceNote":""},"qwen3.8-flash":{"id":"qwen3.8-flash","name":"Qwen3.8 Flash","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.86,"cacheRead":0.11,"cacheWrite":1.34,"output":2.89},"*":{"input":0.86,"cacheRead":0.11,"cacheWrite":1.34,"output":2.89}},"priceNote":""},"qwen3.8-omni-flash":{"id":"qwen3.8-omni-flash","name":"Qwen3.8 Omni Flash","vendor":"阿里通义","aliases":[],"patterns":[],"defaultProvider":"aliyun","prices":{"aliyun":{"input":0.81,"cacheRead":0.1,"cacheWrite":0,"output":2.75},"*":{"input":0.81,"cacheRead":0.1,"cacheWrite":0,"output":2.75}},"priceNote":""},"deepseek-v4-pro":{"id":"deepseek-v4-pro","name":"DeepSeek V4 Pro","vendor":"DeepSeek","aliases":["deepseek-v4-pro-0813"],"patterns":["^deepseek-v4-pro(?:-\\d{4,8})?$"],"defaultProvider":"deepseek","prices":{"deepseek":{"input":9,"cacheRead":0.3,"cacheWrite":0,"output":27,"peakRule":"deepseek","offPeak":{"input":4.5,"cacheRead":0.15,"cacheWrite":0,"output":13.5}},"*":{"input":9,"cacheRead":0.3,"cacheWrite":0,"output":27,"peakRule":"deepseek","offPeak":{"input":4.5,"cacheRead":0.15,"cacheWrite":0,"output":13.5}},"tencent":{"input":4.75,"cacheRead":0.16,"cacheWrite":0,"output":14.26}},"priceNote":""},"k3.2-flash":{"id":"k3.2-flash","name":"Kimi K3.2 Flash","vendor":"Kimi","aliases":["kimi-k3.2-flash"],"patterns":[],"defaultProvider":"kimi-cn","prices":{"kimi-cn":{"input":2,"cacheRead":0.04,"cacheWrite":2,"output":8},"*":{"input":2,"cacheRead":0.04,"cacheWrite":2,"output":8}},"priceNote":""},"hy4-flash":{"id":"hy4-flash","name":"混元 HY4 Flash","vendor":"腾讯混元","aliases":["hy4flash"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":0.5,"cacheRead":0.02,"cacheWrite":0,"output":2.02},"*":{"input":0.5,"cacheRead":0.02,"cacheWrite":0,"output":2.02}},"priceNote":""},"hy3":{"id":"hy3","name":"混元 HY3","vendor":"腾讯混元","aliases":[],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":0.95,"cacheRead":0.24,"cacheWrite":0,"output":3.8},"*":{"input":0.95,"cacheRead":0.24,"cacheWrite":0,"output":3.8}},"priceNote":""},"deepseek-flash-economy":{"id":"deepseek-flash-economy","name":"DeepSeek V4.1 Flash Economy","vendor":"DeepSeek","aliases":["deepseek-v4.1-flash-economy"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":0.86,"cacheRead":0.02,"cacheWrite":0,"output":3.45},"*":{"input":0.86,"cacheRead":0.02,"cacheWrite":0,"output":3.45}},"priceNote":""},"k2.8-preview":{"id":"k2.8-preview","name":"Kimi K2.8 Preview","vendor":"Kimi","aliases":["kimi-k2.8-preview","kimi-for-coding"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":7.2,"cacheRead":1.8,"cacheWrite":0,"output":28.8},"*":{"input":7.2,"cacheRead":1.8,"cacheWrite":0,"output":28.8}},"priceNote":""},"hy4":{"id":"hy4","name":"混元 HY4","vendor":"腾讯混元","aliases":["hy4std"],"patterns":[],"defaultProvider":"tencent","prices":{"tencent":{"input":6,"cacheRead":0.3,"cacheWrite":0,"output":18.01},"*":{"input":6,"cacheRead":0.3,"cacheWrite":0,"output":18.01}},"priceNote":""},"hy4-flash-free":{"id":"hy4-flash-free","name":"混元 HY4 Flash (Free)","vendor":"腾讯混元","aliases":["hy4flash-free"],"patterns":[],"defaultProvider":"free","prices":{"free":{"input":0,"cacheRead":0,"cacheWrite":0,"output":0},"*":{"input":0,"cacheRead":0,"cacheWrite":0,"output":0}},"priceNote":""},"gpt-ada":{"id":"gpt-ada","name":"GPT-Ada","vendor":"OpenAI","aliases":[],"patterns":[],"defaultProvider":"openai","prices":{},"priceNote":"官方未公开定价（邀请制）"}}};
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
})();
/* PRICE_CORE_END */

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
  ["sessionTokens", "本会话 Token", "当前会话累计 token（输入 + 缓存读 + 缓存写 + 输出，含子代理）。"],
  ["tps", "实时生成速度", "按 Magpie 口径取本会话已测速请求各自速度的中位数（tok/s）；空闲时保留最后值。"],
  ["cost", "费用（按模型）", "按统一人民币单价表估算（自动匹配同模型别名/快照并区分供应商价，不使用 Magpie 金额）；悬停查看人民币/美元金额与各模型明细。"],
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
.tkm-subhead{display:flex;flex-direction:column;gap:2px;padding-top:6px;border-top:1px solid var(--color-line,rgba(128,128,128,.14))}
.tkm-subhead strong{font-size:12px;font-weight:600}
.tkm-subhead span{font-size:11px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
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
.tkm-price-grid{display:grid;grid-template-columns:minmax(130px,1.5fr) minmax(90px,1fr) repeat(4,62px) 78px 26px;gap:6px;align-items:center;min-width:680px}
.tkm-price-grid-head{padding:0 2px 2px;font-size:11px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190))}
.tkm-price-grid-head span{white-space:nowrap}
.tkm-prov-grid{display:grid;grid-template-columns:minmax(110px,1.2fr) minmax(100px,1fr) 110px 26px;gap:6px;align-items:center;min-width:380px}
.tkm-alias-grid{display:grid;grid-template-columns:minmax(120px,1fr) minmax(140px,1.4fr) 26px;gap:6px;align-items:center;min-width:360px}
.tkm-unmatch-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:4px 0;font-size:12px}
.tkm-unmatch-name{flex:1;min-width:140px;color:var(--color-text,inherit)}
.tkm-select{height:26px;padding:0 4px;border:1px solid var(--color-line,rgba(128,128,128,.28));border-radius:6px;background:var(--color-bg,transparent);color:var(--color-text,inherit);font:12px/1 var(--font-ui,system-ui,sans-serif);min-width:0;box-sizing:border-box}
.tkm-price-grid-head span{white-space:nowrap}
.tkm-check{display:inline-flex;align-items:center;gap:4px;font-size:12px;white-space:nowrap}
.tkm-details summary{cursor:pointer;font-size:12px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190));padding:4px 0}
.tkm-lib-list{display:flex;flex-direction:column;gap:4px;max-height:320px;overflow-y:auto;padding-top:4px}
.tkm-lib-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 6px;border-radius:6px;background:color-mix(in srgb,var(--color-text-muted,#888) 5%,transparent);font-size:12px}
.tkm-lib-info{display:flex;flex-direction:column;min-width:0}
.tkm-lib-info span{font-size:11px;color:var(--color-text-secondary,var(--color-text-muted,#7a8190));word-break:break-all}
.tkm-rule-target{display:flex;flex-direction:column;gap:4px}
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

function formatPriceInput(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return "0";
  return String(Number(n.toFixed(6)));
}

export async function renderSettings(ctx, element) {
  const PC = TokmonPriceCore;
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
    "在对话输入框下方显示官方额度、本会话 token / TPS、模型与权限状态。费用按内置/在线人民币单价表估算，不使用 Magpie 金额；同模型别名与日期快照自动归并，支持按供应商定价和手动覆盖。移植自 kimi-quota-statusline（MIT）。");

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
        try { globalThis.dispatchEvent?.(new CustomEvent(SETTINGS_EVENT, { detail: next })); } catch { /* ignore */ }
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
    button.addEventListener("click", () => { void persist((next) => { next[key] = !next[key]; }); });
    switches.set(key, button);
    row.append(text, button);
    group.appendChild(row);
  }

  /* ── 模型单价与计费规则 ────────────────────────────────── */
  let catalogChoice = { catalog: PC.BUILTIN_PRICES, source: "builtin" };
  let priceConfig = PC.normalizePriceConfig(null, null, catalogChoice.catalog);
  let priceQueue = Promise.resolve();
  let priceBusy = false;
  let manualRows = [];
  let providerRows = [];
  let aliasRows = [];

  const priceStatus = make("p", "tkm-status");
  priceStatus.setAttribute("role", "status");
  const libSummary = make("div", "tkm-section-head");

  function setPriceStatus(text, isError) {
    if (disposed) return;
    priceStatus.textContent = text;
    priceStatus.classList.toggle("is-error", Boolean(isError));
  }

  function modelList() {
    return Object.values(catalogChoice.catalog.models || {}).sort((a, b) => {
      const va = a.vendor || a.id, vb = b.vendor || b.id;
      return va === vb ? a.name.localeCompare(b.name) : va.localeCompare(vb);
    });
  }

  function fmtCnyQuad(quad) {
    if (!quad) return "无";
    const fmt = (v) => Number(v || 0).toFixed(v >= 1 ? 2 : 3).replace(/\.?0+$/, "");
    return `入¥${fmt(quad.input)} 命¥${fmt(quad.cacheRead)} 写¥${fmt(quad.cacheWrite)} 出¥${fmt(quad.output)}`;
  }

  function buildConfigFromDrafts() {
    const rules = [];
    for (const row of manualRows) {
      if (!String(row.target || "").trim()) continue;
      rules.push({
        id: row.id,
        targetType: row.targetType,
        target: row.target,
        provider: row.provider || "*",
        price: row.price,
        peakRule: row.peakRule || "",
        offPeak: null,
      });
    }
    const providerMap = {};
    for (const row of providerRows) {
      const key = String(row.key || "").trim().toLowerCase();
      if (!key) continue;
      providerMap[key] = { target: String(row.target || "").trim().toLowerCase(), zero: Boolean(row.zero) };
    }
    const aliases = {};
    for (const row of aliasRows) {
      const key = PC.cleanModelToken(row.key);
      if (key && row.id) aliases[key] = row.id;
    }
    return PC.normalizePriceConfig({
      version: 2,
      fx: priceConfig.fx,
      displayCurrency: priceConfig.displayCurrency,
      manualRules: rules,
      providerMap,
      aliases,
    }, null, catalogChoice.catalog);
  }

  function syncDraftsFromConfig() {
    manualRows = priceConfig.manualRules.map((r) => ({
      id: r.id || "r" + Math.random().toString(36).slice(2, 8),
      targetType: r.targetType,
      target: r.target,
      provider: r.provider,
      price: { ...r.price },
      peakRule: r.peakRule || "",
      offPeak: r.offPeak ? { ...r.offPeak } : null,
    }));
    const mergedMap = { ...PC.DEFAULT_PROVIDER_MAP, ...priceConfig.providerMap };
    providerRows = Object.entries(mergedMap).map(([key, value]) => ({
      key,
      target: value.target || "",
      zero: Boolean(value.zero),
      fixed: Object.prototype.hasOwnProperty.call(PC.DEFAULT_PROVIDER_MAP, key),
    }));
    aliasRows = Object.entries(priceConfig.aliases).map(([key, id]) => ({ key, id }));
  }

  function persistPrices(message) {
    priceQueue = priceQueue.then(async () => {
      if (disposed) return;
      const next = buildConfigFromDrafts();
      try {
        await ctx.storage.set(PRICES_KEY, next);
        if (disposed) return;
        priceConfig = next;
        try { globalThis.dispatchEvent?.(new CustomEvent(PRICES_EVENT, { detail: next })); } catch { /* ignore */ }
        setPriceStatus(message || "已保存并同步到状态栏", false);
      } catch (error) {
        if (disposed) return;
        setPriceStatus(`保存失败：${(error && error.message) || error}`, true);
      }
    });
    return priceQueue;
  }

  /* 顶部工具栏 */
  const priceHead = make("div", "tkm-section-head");
  priceHead.append(
    make("strong", "", "计费与模型价格"),
    make("span", "", "内部统一以人民币（¥ / 百万 token）计价；美元价格按下方汇率折算。优先级：手动定价规则 > 手动名称映射 > 在线价格库 > 内置价格库（均不使用 Magpie 金额）。"),
  );

  const tools = make("div", "tkm-price-tools");
  const fxLabel = make("label", "tkm-fx-label");
  fxLabel.appendChild(make("span", "", "汇率 1 USD ="));
  const fxInput = make("input", "tkm-input");
  fxInput.type = "number";
  fxInput.min = "0";
  fxInput.step = "0.01";
  fxInput.setAttribute("aria-label", "美元兑人民币汇率");
  fxLabel.appendChild(fxInput);
  fxLabel.appendChild(make("span", "", "CNY"));

  const currencySelect = make("select", "tkm-select");
  for (const [value, label] of [["CNY", "显示 ¥"], ["USD", "显示 $"]]) {
    currencySelect.appendChild(make("option", "", label)).value = value;
  }
  currencySelect.title = "状态栏主数字显示人民币还是美元（悬停明细始终同时显示两者）";

  const onlineBtn = make("button", "tkm-btn", "检查在线价格");
  const resetManualBtn = make("button", "tkm-btn", "清空手动规则");
  tools.append(fxLabel, currencySelect, onlineBtn, resetManualBtn);

  fxInput.addEventListener("change", () => {
    const value = Number(fxInput.value);
    if (Number.isFinite(value) && value > 0) priceConfig.fx = value;
    fxInput.value = String(priceConfig.fx);
    rebuildLibList();
    void persistPrices();
  });
  currencySelect.addEventListener("change", () => {
    priceConfig.displayCurrency = currencySelect.value === "USD" ? "USD" : "CNY";
    void persistPrices();
  });

  /* 手动定价规则 */
  const manualSubhead = make("div", "tkm-subhead");
  manualSubhead.append(
    make("strong", "", "手动定价规则（最高优先级）"),
    make("span", "", "命中规则的调用按这里填的人民币价计算；供应商填 * 表示不限渠道（也可填渠道名如 workbuddy、ds）。开启 DeepSeek 峰谷后：高峰按表中价，空闲按半价（北京时间工作日 9–12、14–18，节假日除外）。"),
  );
  const manualTable = make("div", "tkm-price-table");
  const manualHead = make("div", "tkm-price-grid tkm-price-grid-head");
  for (const label of ["规范模型 / 关键词", "供应商", "输入 ¥", "缓存命中 ¥", "缓存写 ¥", "输出 ¥", "峰谷", ""]) {
    manualHead.appendChild(make("span", "", label));
  }
  manualTable.appendChild(manualHead);
  const manualBody = make("div", "");
  manualTable.appendChild(manualBody);

  const providerDatalist = make("datalist");
  providerDatalist.id = "tkm-provider-list";
  providerDatalist.appendChild(make("option", "", "* 全部")).value = "*";
  for (const [key, label] of PC.PROVIDER_OPTIONS) providerDatalist.appendChild(make("option", "", label)).value = key;

  function rebuildManualTable() {
    manualBody.textContent = "";
    manualRows.forEach((row, index) => {
      const line = make("div", "tkm-price-grid");
      const targetWrap = make("div", "tkm-rule-target");
      const modelSelect = make("select", "tkm-select");
      modelSelect.appendChild(make("option", "", "选择规范模型…")).value = "";
      for (const m of modelList()) {
        const opt = make("option", "", m.name + (m.vendor ? `（${m.vendor}）` : ""));
        opt.value = m.id;
        modelSelect.appendChild(opt);
      }
      const kwOpt = make("option", "", "自定义名称关键词…");
      kwOpt.value = "__keyword__";
      modelSelect.appendChild(kwOpt);
      modelSelect.value = row.targetType === "keyword" ? "__keyword__" : (row.target || "");
      modelSelect.addEventListener("change", () => {
        if (modelSelect.value === "__keyword__") {
          row.targetType = "keyword";
          row.target = row.targetType === "keyword" && row.target === "" ? "" : (row.prevKeyword || "");
        } else {
          if (row.targetType === "keyword") row.prevKeyword = row.target;
          row.targetType = "canonical";
          row.target = modelSelect.value;
        }
        rebuildManualTable();
        void persistPrices();
      });
      targetWrap.appendChild(modelSelect);
      if (row.targetType === "keyword") {
        const kwInput = make("input", "tkm-input");
        kwInput.type = "text";
        kwInput.placeholder = "名称关键词，如 my-model";
        kwInput.style.width = "100%";
        kwInput.value = row.target;
        kwInput.addEventListener("input", () => { row.target = kwInput.value; });
        kwInput.addEventListener("change", () => { void persistPrices(); });
        targetWrap.appendChild(kwInput);
      }
      line.appendChild(targetWrap);

      const provInput = make("input", "tkm-input");
      provInput.setAttribute("list", "tkm-provider-list");
      provInput.placeholder = "*";
      provInput.style.width = "100%";
      provInput.value = row.provider;
      provInput.addEventListener("input", () => { row.provider = provInput.value; });
      provInput.addEventListener("change", () => { void persistPrices(); });
      line.appendChild(provInput);

      for (const field of ["input", "cacheRead", "cacheWrite", "output"]) {
        const input = make("input", "tkm-input");
        input.type = "number";
        input.min = "0";
        input.step = "any";
        input.value = formatPriceInput(row.price[field]);
        input.style.width = "100%";
        input.addEventListener("input", () => { row.price[field] = Number(input.value) || 0; });
        input.addEventListener("change", () => { void persistPrices(); });
        line.appendChild(input);
      }

      const peakSelect = make("select", "tkm-select");
      peakSelect.appendChild(make("option", "", "无峰谷")).value = "";
      peakSelect.appendChild(make("option", "", "DeepSeek")).value = "deepseek";
      peakSelect.value = row.peakRule || "";
      peakSelect.addEventListener("change", () => { row.peakRule = peakSelect.value; void persistPrices(); });
      line.appendChild(peakSelect);

      const remove = make("button", "tkm-btn tkm-btn-icon", "×");
      remove.type = "button";
      remove.title = "删除该手动规则";
      remove.addEventListener("click", () => {
        manualRows.splice(index, 1);
        rebuildManualTable();
        void persistPrices();
      });
      line.appendChild(remove);
      manualBody.appendChild(line);
    });
  }

  const manualTools = make("div", "tkm-price-tools");
  const addRuleBtn = make("button", "tkm-btn", "+ 添加手动定价");
  addRuleBtn.type = "button";
  addRuleBtn.addEventListener("click", () => {
    manualRows.unshift({
      id: "r" + Date.now(),
      targetType: "canonical",
      target: "",
      provider: "*",
      price: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 },
      peakRule: "",
      offPeak: null,
    });
    rebuildManualTable();
  });
  manualTools.appendChild(addRuleBtn);

  /* 供应商 / 渠道映射 */
  const provSubhead = make("div", "tkm-subhead");
  provSubhead.append(
    make("strong", "", "供应商 / 渠道映射"),
    make("span", "", "左侧填 Magpie 的渠道标识（provider）或域名（如 kimi、ds、workbuddy、api.deepseek.com），右侧选计价用的供应商价格表；勾选「套餐内 ¥0」后该渠道费用记为 0。未配置渠道默认用模型的官方刊例价。"),
  );
  const provTable = make("div", "tkm-price-table");
  const provHead = make("div", "tkm-prov-grid tkm-price-grid-head");
  for (const label of ["渠道 / 域名", "计价供应商", "套餐内计 ¥0", ""]) provHead.appendChild(make("span", "", label));
  provTable.appendChild(provHead);
  const provBody = make("div", "");
  provTable.appendChild(provBody);

  const provTargetDatalist = make("datalist");
  provTargetDatalist.id = "tkm-provider-target-list";
  for (const [key, label] of PC.PROVIDER_OPTIONS) provTargetDatalist.appendChild(make("option", "", label)).value = key;

  function rebuildProviderTable() {
    provBody.textContent = "";
    providerRows.forEach((row, index) => {
      const line = make("div", "tkm-prov-grid");
      const keyInput = make("input", "tkm-input");
      keyInput.type = "text";
      keyInput.placeholder = "如 workbuddy";
      keyInput.value = row.key;
      keyInput.readOnly = Boolean(row.fixed);
      keyInput.addEventListener("input", () => { row.key = keyInput.value; });
      keyInput.addEventListener("change", () => { void persistPrices(); });
      line.appendChild(keyInput);

      const targetInput = make("input", "tkm-input");
      targetInput.setAttribute("list", "tkm-provider-target-list");
      targetInput.placeholder = "默认官方价";
      targetInput.value = row.target;
      targetInput.addEventListener("input", () => { row.target = targetInput.value; });
      targetInput.addEventListener("change", () => { void persistPrices(); });
      line.appendChild(targetInput);

      const label = make("label", "tkm-check");
      const cb = make("input");
      cb.type = "checkbox";
      cb.checked = Boolean(row.zero);
      cb.addEventListener("change", () => { row.zero = cb.checked; void persistPrices(); });
      label.append(cb, make("span", "", "记为 0"));
      line.appendChild(label);

      if (row.fixed) {
        line.appendChild(make("span", "", ""));
      } else {
        const remove = make("button", "tkm-btn tkm-btn-icon", "×");
        remove.type = "button";
        remove.title = "删除该渠道映射";
        remove.addEventListener("click", () => { providerRows.splice(index, 1); rebuildProviderTable(); void persistPrices(); });
        line.appendChild(remove);
      }
      provBody.appendChild(line);
    });
  }

  const provTools = make("div", "tkm-price-tools");
  const addProvBtn = make("button", "tkm-btn", "+ 添加渠道映射");
  addProvBtn.type = "button";
  addProvBtn.addEventListener("click", () => {
    providerRows.push({ key: "", target: "", zero: false, fixed: false });
    rebuildProviderTable();
  });
  provTools.appendChild(addProvBtn);

  /* 名称映射与未识别模型 */
  const aliasSubhead = make("div", "tkm-subhead");
  aliasSubhead.append(
    make("strong", "", "模型名称手动映射"),
    make("span", "", "当某个模型名没被自动归并识别时，在这里把它的名称（小写、不含斜杠前缀）指向一个规范模型。"),
  );
  const aliasTable = make("div", "tkm-price-table");
  const aliasHead = make("div", "tkm-alias-grid tkm-price-grid-head");
  for (const label of ["原始模型名", "归属规范模型", ""]) aliasHead.appendChild(make("span", "", label));
  aliasTable.appendChild(aliasHead);
  const aliasBody = make("div", "");
  aliasTable.appendChild(aliasBody);

  function makeModelSelect(selectedId, onPick) {
    const sel = make("select", "tkm-select");
    sel.appendChild(make("option", "", "选择规范模型…")).value = "";
    for (const m of modelList()) {
      const opt = make("option", "", m.name + (m.vendor ? `（${m.vendor}）` : ""));
      opt.value = m.id;
      sel.appendChild(opt);
    }
    sel.value = selectedId || "";
    sel.addEventListener("change", () => onPick(sel.value));
    return sel;
  }

  function rebuildAliasTable() {
    aliasBody.textContent = "";
    aliasRows.forEach((row, index) => {
      const line = make("div", "tkm-alias-grid");
      const keyInput = make("input", "tkm-input");
      keyInput.type = "text";
      keyInput.placeholder = "原始模型名";
      keyInput.value = row.key;
      keyInput.addEventListener("input", () => { row.key = keyInput.value; });
      keyInput.addEventListener("change", () => { void persistPrices(); });
      line.appendChild(keyInput);
      line.appendChild(makeModelSelect(row.id, (id) => { row.id = id; void persistPrices(); }));
      const remove = make("button", "tkm-btn tkm-btn-icon", "×");
      remove.type = "button";
      remove.addEventListener("click", () => { aliasRows.splice(index, 1); rebuildAliasTable(); void persistPrices(); });
      line.appendChild(remove);
      aliasBody.appendChild(line);
    });
  }

  const aliasTools = make("div", "tkm-price-tools");
  const addAliasBtn = make("button", "tkm-btn", "+ 添加名称映射");
  addAliasBtn.type = "button";
  addAliasBtn.addEventListener("click", () => { aliasRows.push({ key: "", id: "" }); rebuildAliasTable(); });
  aliasTools.appendChild(addAliasBtn);

  const unmatchedBox = make("div", "");
  async function refreshUnmatchedBox() {
    try {
      const data = await ctx.storage.get(PC.UNMATCHED_KEY);
      if (disposed) return;
      unmatchedBox.textContent = "";
      const items = data && Array.isArray(data.items) ? data.items : [];
      if (!items.length) return;
      unmatchedBox.appendChild(make("div", "tkm-subhead", `最近会话中未识别的模型（共 ${items.length} 个）`));
      for (const item of items.slice(0, 15)) {
        const line = make("div", "tkm-unmatch-row");
        line.appendChild(make("span", "tkm-unmatch-name", `${item.raw}（${item.count} 次）`));
        line.appendChild(makeModelSelect("", async (id) => {
          if (!id) return;
          const cleanedKey = PC.cleanModelToken(item.key || item.raw);
          aliasRows.push({ key: cleanedKey, id });
          rebuildAliasTable();
          await persistPrices(`已将 ${item.raw} 映射到规范模型`);
          refreshUnmatchedBox();
        }));
        unmatchedBox.appendChild(line);
      }
    } catch { /* ignore */ }
  }

  /* 内置 / 在线价格库预览 */
  const libDetails = make("details", "tkm-details");
  const libSummaryTag = make("summary", "", "查看价格库收录的模型（点击展开）");
  const libList = make("div", "tkm-lib-list");
  libDetails.append(libSummaryTag, libList);

  function rebuildLibList() {
    libList.textContent = "";
    const models = modelList();
    libSummaryTag.textContent = `查看价格库收录的模型（共 ${models.length} 个，点击展开）`;
    for (const m of models) {
      const row = make("div", "tkm-lib-row");
      const info = make("div", "tkm-lib-info");
      const provKeys = Object.keys(m.prices || {}).filter((k) => k !== "*");
      info.append(
        make("strong", "", m.name),
        make("span", "", `默认价（${m.defaultProvider}）：${fmtCnyQuad(m.prices["*"]) || m.priceNote || "未公开定价"}${provKeys.length ? ` · 专属供应商：${provKeys.join(", ")}` : ""}${m.priceNote ? ` · ${m.priceNote}` : ""}`),
      );
      const btn = make("button", "tkm-btn", "手动改价");
      btn.type = "button";
      btn.title = "添加一条针对该模型的手动定价规则";
      btn.addEventListener("click", () => {
        const p = m.prices["*"] || { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
        manualRows.unshift({
          id: "r" + Date.now(),
          targetType: "canonical",
          target: m.id,
          provider: "*",
          price: { input: p.input, cacheRead: p.cacheRead, cacheWrite: p.cacheWrite, output: p.output },
          peakRule: p.peakRule || "",
          offPeak: p.offPeak ? { ...p.offPeak } : null,
        });
        rebuildManualTable();
        manualSubhead.scrollIntoView?.({ behavior: "smooth", block: "start" });
      });
      row.append(info, btn);
      libList.appendChild(row);
    }
  }

  function rebuildLibSummary() {
    libSummary.textContent = "";
    const c = catalogChoice.catalog;
    const timeText = c.updatedAt ? String(c.updatedAt).slice(0, 16).replace("T", " ") + " UTC" : "未知时间";
    libSummary.append(
      make("strong", "", "价格库状态"),
      make("span", "", `当前生效：${catalogChoice.source === "online" ? "在线价格库" : "插件内置价格库"}（更新于 ${timeText}，仅收录近半年主力模型及补充模型；缓存写入按 5 分钟 TTL 档计）`),
    );
  }

  onlineBtn.addEventListener("click", async () => {
    if (priceBusy) return;
    priceBusy = true;
    onlineBtn.disabled = true;
    setPriceStatus("正在拉取在线价格库…", false);
    try {
      const result = await PC.fetchOnlineCatalog(async (url, init, signal) => {
        if (!ctx.net || typeof ctx.net.fetch !== "function") throw new Error("插件缺少网络访问能力");
        return ctx.net.fetch(url, init || { method: "GET" }, { signal });
      }, 10000);
      await ctx.storage.set(PC.ONLINE_PRICES_KEY, { catalog: result.catalog, fetchedAt: result.fetchedAt });
      if (disposed) return;
      catalogChoice = PC.effectiveCatalog(result.catalog);
      priceConfig = PC.normalizePriceConfig(priceConfig, null, catalogChoice.catalog);
      rebuildManualTable();
      rebuildAliasTable();
      rebuildLibList();
      rebuildLibSummary();
      try { globalThis.dispatchEvent?.(new CustomEvent(PRICES_EVENT, { detail: priceConfig })); } catch { /* ignore */ }
      setPriceStatus(`在线价格库已更新（${Object.keys(result.catalog.models).length} 个模型，更新于 ${String(result.catalog.updatedAt).slice(0, 16).replace("T", " ")} UTC）`, false);
    } catch (error) {
      setPriceStatus(`在线价格拉取失败，继续使用当前价格库：${(error && error.message) || error}`, true);
    } finally {
      priceBusy = false;
      if (!disposed) onlineBtn.disabled = false;
    }
  });

  resetManualBtn.addEventListener("click", () => {
    manualRows = [];
    aliasRows = [];
    syncDraftsFromConfig();
    manualRows = [];
    aliasRows = [];
    rebuildManualTable();
    rebuildAliasTable();
    void persistPrices("已清空手动定价与名称映射");
  });

  priceSection.append(
    priceHead,
    tools,
    libSummary,
    manualSubhead,
    manualTable,
    manualTools,
    provSubhead,
    provTable,
    provTools,
    aliasSubhead,
    aliasTable,
    aliasTools,
    unmatchedBox,
    libDetails,
    priceStatus,
  );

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
    if (!disposed) setStatus(`读取设置失败，可在修改时重试：${(error && error.message) || error}`, true);
  }

  try {
    const [storedPrices, legacyPrices, storedOnline] = await Promise.all([
      ctx.storage.get(PRICES_KEY).catch(() => null),
      ctx.storage.get(PC.LEGACY_PRICES_KEY).catch(() => null),
      ctx.storage.get(PC.ONLINE_PRICES_KEY).catch(() => null),
    ]);
    if (!disposed) {
      if (storedOnline && storedOnline.catalog) catalogChoice = PC.effectiveCatalog(storedOnline.catalog);
      else catalogChoice = PC.effectiveCatalog(null);
      priceConfig = PC.normalizePriceConfig(storedPrices, legacyPrices, catalogChoice.catalog);
      fxInput.value = String(priceConfig.fx);
      currencySelect.value = priceConfig.displayCurrency;
      syncDraftsFromConfig();
      rebuildManualTable();
      rebuildProviderTable();
      rebuildAliasTable();
      rebuildLibList();
      rebuildLibSummary();
      setPriceStatus("", false);
      void refreshUnmatchedBox();
    }
  } catch (error) {
    if (!disposed) setPriceStatus(`读取单价配置失败：${(error && error.message) || error}`, true);
  }

  return () => {
    disposed = true;
    globalThis.removeEventListener?.(SETTINGS_EVENT, onSettings);
    style.remove();
    root.remove();
  };
}
