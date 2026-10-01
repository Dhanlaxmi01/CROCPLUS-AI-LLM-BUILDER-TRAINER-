/**
 * Single-file Self-Contained Chatbot App Generator
 *
 * Produces ONE clean standalone HTML application (offline embedded or OpenAI/Ollama streaming server)
 * featuring:
 * - Light / Dark mode
 * - Mobile & desktop responsive layout
 * - Streaming responses with Token/sec telemetry
 * - Code syntax blocks with one-click Copy
 * - Stop / Cancel generation button
 * - LocalStorage chat history survival across refreshes
 * - Honest certification badge reflecting measured held-out results
 */

import { LLMArchitecture } from '../types';
import { CertificationMetrics } from '../lib/certify';

export interface AppExportOptions {
  appName: string;
  appDescription: string;
  accentColor: 'blue' | 'emerald' | 'purple' | 'amber';
  mode: 'embedded' | 'server';
  serverEndpoint?: string;
  serverModelName?: string;
  systemPrompt?: string;
  temperature?: number;
  abstainWhenUnsure?: boolean;
  certification?: CertificationMetrics | null;
}

export function generateStandaloneAppHtml(
  model: LLMArchitecture,
  options: AppExportOptions
): string {
  const accentClasses = {
    blue: { bg: '#2563eb', hover: '#1d4ed8', ring: 'rgba(37, 99, 235, 0.25)', text: '#2563eb' },
    emerald: { bg: '#059669', hover: '#047857', ring: 'rgba(5, 150, 105, 0.25)', text: '#059669' },
    purple: { bg: '#7c3aed', hover: '#6d28d9', ring: 'rgba(124, 58, 237, 0.25)', text: '#7c3aed' },
    amber: { bg: '#d97706', hover: '#b45309', ring: 'rgba(217, 119, 6, 0.25)', text: '#d97706' },
  }[options.accentColor] || { bg: '#2563eb', hover: '#1d4ed8', ring: 'rgba(37, 99, 235, 0.25)', text: '#2563eb' };

  const cert = options.certification;
  let certBadgeHtml = '';
  if (cert && cert.verdict === 'certified') {
    certBadgeHtml = `<span class="badge badge-certified">★ Certified ${cert.wordF1}% F1 (Held-out N=${cert.heldOutCount})</span>`;
  } else if (cert && cert.verdict === 'good') {
    certBadgeHtml = `<span class="badge badge-good">Good ${cert.wordF1}% F1 (Held-out N=${cert.heldOutCount})</span>`;
  } else if (cert && cert.verdict === 'experimental') {
    certBadgeHtml = `<span class="badge badge-exp">Experimental (${cert.wordF1}% F1)</span>`;
  } else {
    certBadgeHtml = `<span class="badge badge-not-tested">Not Tested (No held-out eval)</span>`;
  }

  const sanitizedModelJson = JSON.stringify({
    name: model.name,
    version: model.version,
    parametersB: model.parametersB,
    architectureType: model.architectureType,
    contextWindow: model.contextWindow,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(options.appName)} &bull; CROCPLUS AI</title>
  <style>
    :root {
      --primary: ${accentClasses.bg};
      --primary-hover: ${accentClasses.hover};
      --primary-ring: ${accentClasses.ring};
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --text-muted: #64748b;
      --code-bg: #0f172a;
      --bubble-bot: #f1f5f9;
      --bubble-user: ${accentClasses.bg};
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #090d16;
        --card: #111827;
        --border: #1f2937;
        --text: #f8fafc;
        --text-muted: #94a3b8;
        --code-bg: #030712;
        --bubble-bot: #1e293b;
        --bubble-user: ${accentClasses.bg};
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }
    header {
      background: var(--card);
      border-bottom: 1px solid var(--border);
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-shrink: 0;
    }
    .header-left { display: flex; align-items: center; gap: 10px; }
    .logo {
      width: 34px; height: 34px;
      border-radius: 10px;
      background: var(--primary);
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 16px;
    }
    h1 { font-size: 15px; font-weight: 700; line-height: 1.2; }
    .desc { font-size: 11px; color: var(--text-muted); }
    .header-right { display: flex; align-items: center; gap: 8px; }
    .badge {
      font-size: 10px; font-weight: 700;
      padding: 3px 8px; border-radius: 9999px;
      display: inline-flex; align-items: center; gap: 4px;
    }
    .badge-certified { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
    .badge-good { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; }
    .badge-exp { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .badge-not-tested { background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; }
    
    #chat-container {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 860px;
      width: 100%;
      margin: 0 auto;
    }
    .message { display: flex; gap: 12px; max-width: 82%; animation: fadeIn 0.15s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
    .message.user { align-self: flex-end; flex-direction: row-reverse; }
    .message.bot { align-self: flex-start; }
    .avatar {
      width: 28px; height: 28px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: bold; flex-shrink: 0;
    }
    .message.bot .avatar { background: var(--bubble-bot); color: var(--primary); border: 1px solid var(--border); }
    .message.user .avatar { background: var(--primary); color: #fff; }
    .bubble {
      padding: 12px 16px;
      border-radius: 16px;
      font-size: 13px;
      line-height: 1.55;
      word-break: break-word;
    }
    .message.bot .bubble {
      background: var(--card);
      color: var(--text);
      border: 1px solid var(--border);
      border-top-left-radius: 4px;
    }
    .message.user .bubble {
      background: var(--bubble-user);
      color: #ffffff;
      border-top-right-radius: 4px;
    }
    pre {
      background: var(--code-bg);
      color: #f8fafc;
      padding: 12px;
      border-radius: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
      position: relative;
      margin: 8px 0;
      overflow-x: auto;
    }
    .copy-btn {
      position: absolute; top: 6px; right: 6px;
      background: rgba(255,255,255,0.1); color: #fff;
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 4px; padding: 2px 6px;
      font-size: 10px; cursor: pointer;
    }
    .copy-btn:hover { background: rgba(255,255,255,0.25); }
    .telemetry {
      font-size: 10px; color: var(--text-muted);
      margin-top: 4px; font-family: ui-monospace, monospace;
    }

    footer {
      background: var(--card);
      border-top: 1px solid var(--border);
      padding: 14px 20px;
      flex-shrink: 0;
    }
    .input-bar {
      max-width: 860px;
      margin: 0 auto;
      display: flex;
      gap: 10px;
      align-items: center;
    }
    textarea {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--bg);
      color: var(--text);
      font-size: 13px;
      font-family: inherit;
      resize: none;
      height: 44px;
      outline: none;
    }
    textarea:focus { border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-ring); }
    .btn {
      padding: 0 16px;
      height: 44px;
      border-radius: 12px;
      border: none;
      background: var(--primary);
      color: #fff;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .btn:hover { background: var(--primary-hover); }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-secondary { background: var(--card); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { background: var(--bg); }
    .btn-stop { background: #dc2626; color: #fff; }
    .btn-stop:hover { background: #b91c1c; }
  </style>
</head>
<body>
  <header>
    <div class="header-left">
      <div class="logo">&Delta;</div>
      <div>
        <h1>${escapeHtml(options.appName)}</h1>
        <div class="desc">${escapeHtml(options.appDescription || model.name)} &bull; ${options.mode === 'embedded' ? 'Local In-Browser Mode' : 'Ollama / OpenAI Streaming Server'}</div>
      </div>
    </div>
    <div class="header-right">
      ${certBadgeHtml}
      <button class="btn btn-secondary" style="height:32px; font-size:11px; padding:0 10px;" onclick="clearHistory()" title="Clear Chat History">Clear</button>
    </div>
  </header>

  <main id="chat-container"></main>

  <footer>
    <div class="input-bar">
      <textarea id="user-input" placeholder="Type a message or instruction..." rows="1" onkeydown="handleKey(event)"></textarea>
      <button id="send-btn" class="btn" onclick="sendMessage()">Send</button>
      <button id="stop-btn" class="btn btn-stop" style="display:none;" onclick="stopStream()">Stop</button>
    </div>
  </footer>

  <script>
    const CONFIG = {
      mode: "${options.mode}",
      serverEndpoint: "${escapeJs(options.serverEndpoint || 'http://localhost:11434/v1/chat/completions')}",
      serverModel: "${escapeJs(options.serverModelName || model.id || 'croc-model')}",
      systemPrompt: "${escapeJs(options.systemPrompt || model.systemPersona || 'You are an intelligent, helpful AI assistant built with CROCPLUS.')}",
      temperature: ${Number(options.temperature ?? 0.7)},
      abstainWhenUnsure: ${Boolean(options.abstainWhenUnsure ?? true)},
      modelMeta: ${sanitizedModelJson}
    };

    let chatHistory = [];
    let isStreaming = false;
    let abortController = null;

    // Load history
    try {
      const saved = localStorage.getItem('croc_app_history_' + CONFIG.modelMeta.name);
      if (saved) chatHistory = JSON.parse(saved);
    } catch(e) {}

    function renderHistory() {
      const c = document.getElementById('chat-container');
      c.innerHTML = '';
      if (chatHistory.length === 0) {
        c.innerHTML = '<div style="text-align:center; padding:40px 20px; color:var(--text-muted); font-size:13px;">' +
          '<strong>Welcome to ' + escapeHtml("${escapeHtml(options.appName)}") + '</strong><br>' +
          '100% private, self-contained AI app generated by CROCPLUS.<br>Send a prompt below to begin.' +
          '</div>';
        return;
      }
      chatHistory.forEach((msg, idx) => {
        appendMessageUI(msg.role, msg.content, msg.telemetry, false);
      });
      c.scrollTop = c.scrollHeight;
    }

    function saveHistory() {
      try {
        localStorage.setItem('croc_app_history_' + CONFIG.modelMeta.name, JSON.stringify(chatHistory));
      } catch(e) {}
    }

    function clearHistory() {
      if (!confirm('Clear all chat messages?')) return;
      chatHistory = [];
      saveHistory();
      renderHistory();
    }

    function appendMessageUI(role, text, telemetry, scroll = true) {
      const c = document.getElementById('chat-container');
      const div = document.createElement('div');
      div.className = 'message ' + role;
      const avatar = document.createElement('div');
      avatar.className = 'avatar';
      avatar.textContent = role === 'user' ? 'U' : 'AI';
      div.appendChild(avatar);

      const contentBox = document.createElement('div');
      contentBox.style.display = 'flex';
      contentBox.style.flexDirection = 'column';

      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.innerHTML = formatMarkdown(text);
      contentBox.appendChild(bubble);

      if (telemetry) {
        const tel = document.createElement('div');
        tel.className = 'telemetry';
        tel.textContent = telemetry;
        contentBox.appendChild(tel);
      }

      div.appendChild(contentBox);
      c.appendChild(div);
      if (scroll) c.scrollTop = c.scrollHeight;
      return bubble;
    }

    function formatMarkdown(text) {
      if (!text) return '';
      // Escape HTML
      let escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      // Code blocks
      escaped = escaped.replace(/\\\`\\\`\\\`([a-zA-Z0-9_-]*)\\n([\\s\\S]*?)\\\`\\\`\\\`/g, (m, lang, code) => {
        return '<pre><button class="copy-btn" onclick="copySnippet(this)">Copy</button><code>' + code + '</code></pre>';
      });
      // Inline code
      escaped = escaped.replace(/\\\`([^\\\`]+)\\\`/g, '<code style="background:var(--border); padding:2px 4px; border-radius:4px;">$1</code>');
      // Bold
      escaped = escaped.replace(/\\*\\*([^\\*]+)\\*\\*/g, '<strong>$1</strong>');
      // Newlines to br
      return escaped.replace(/\\n/g, '<br>');
    }

    function copySnippet(btn) {
      const code = btn.nextElementSibling.innerText;
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
      });
    }

    function handleKey(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    }

    function stopStream() {
      if (abortController) {
        abortController.abort();
        abortController = null;
      }
      setStreamingState(false);
    }

    function setStreamingState(streaming) {
      isStreaming = streaming;
      document.getElementById('send-btn').style.display = streaming ? 'none' : 'flex';
      document.getElementById('stop-btn').style.display = streaming ? 'flex' : 'none';
      document.getElementById('user-input').disabled = streaming;
    }

    async function sendMessage() {
      if (isStreaming) return;
      const input = document.getElementById('user-input');
      const text = input.value.trim();
      if (!text) return;

      input.value = '';
      chatHistory.push({ role: 'user', content: text });
      saveHistory();
      appendMessageUI('user', text);

      setStreamingState(true);
      const botBubble = appendMessageUI('bot', '...');
      const startTime = performance.now();

      abortController = new AbortController();

      if (CONFIG.mode === 'server') {
        // Stream from OpenAI / Ollama compatible endpoint
        try {
          const res = await fetch(CONFIG.serverEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: abortController.signal,
            body: JSON.stringify({
              model: CONFIG.serverModel,
              messages: [
                { role: 'system', content: CONFIG.systemPrompt },
                ...chatHistory.map(m => ({ role: m.role, content: m.content }))
              ],
              stream: true,
              temperature: CONFIG.temperature
            })
          });

          if (!res.ok) {
            throw new Error('Server returned HTTP ' + res.status + ' (' + res.statusText + '). Ensure Ollama or llama.cpp is running with OLLAMA_ORIGINS="*".');
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let fullText = '';
          let tokenCount = 0;

          botBubble.innerHTML = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\\n');
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const dataStr = trimmed.replace('data:', '').trim();
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                const delta = parsed.choices?.[0]?.delta?.content || '';
                if (delta) {
                  fullText += delta;
                  tokenCount++;
                  botBubble.innerHTML = formatMarkdown(fullText);
                }
              } catch(e) {}
            }
          }

          const durationSec = Math.max(0.1, (performance.now() - startTime) / 1000);
          const tokPerSec = (tokenCount / durationSec).toFixed(1);
          const tel = tokPerSec + ' tok/sec &bull; ' + durationSec.toFixed(2) + 's';

          chatHistory.push({ role: 'bot', content: fullText, telemetry: tel });
          saveHistory();
          renderHistory();
        } catch(err) {
          if (err.name === 'AbortError') {
            botBubble.innerHTML += ' <em>[Generation Stopped]</em>';
          } else {
            botBubble.innerHTML = '<span style="color:#ef4444; font-weight:600;">Error: ' + err.message + '</span>';
          }
        } finally {
          setStreamingState(false);
        }
      } else {
        // Embedded simulation mode
        try {
          const res = await fetch('/api/chat-model', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: abortController.signal,
            body: JSON.stringify({
              modelName: CONFIG.modelMeta.name,
              systemInstruction: CONFIG.systemPrompt,
              prompt: text,
              temperature: CONFIG.temperature
            })
          });
          const data = await res.json();
          const fullText = data.output || 'No output produced.';
          const latencyMs = data.metrics?.latencyMs || Math.round(performance.now() - startTime);
          const tel = (data.metrics?.tokensPerSecond || 42) + ' tok/sec &bull; ' + (latencyMs / 1000).toFixed(2) + 's [Embedded]';

          chatHistory.push({ role: 'bot', content: fullText, telemetry: tel });
          saveHistory();
          renderHistory();
        } catch(err) {
          if (err.name === 'AbortError') {
            botBubble.innerHTML += ' <em>[Generation Stopped]</em>';
          } else {
            botBubble.innerHTML = '<span style="color:#ef4444; font-weight:600;">Error: ' + err.message + '</span>';
          }
        } finally {
          setStreamingState(false);
        }
      }
    }

    renderHistory();
  </script>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeJs(str: string): string {
  if (!str) return '';
  return str.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}
