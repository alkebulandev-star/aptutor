/* ═══════════════════════════════════════════
   AptTutor — chatbot.js
   AI Tutor chatbot widget logic
   ═══════════════════════════════════════════ */

let _chatContext = { questionId: null, userAnswer: null };

// ── Toggle Panel ──
const fab = document.getElementById('chatbotFab');
const panel = document.getElementById('chatbotPanel');
const closeBtn = document.getElementById('chatbotClose');

if (fab) {
  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      document.getElementById('chatbotInput').focus();
    }
  });
}

if (closeBtn) {
  closeBtn.addEventListener('click', () => panel.classList.remove('open'));
}

// ── Send Message ──
const sendBtn = document.getElementById('chatbotSend');
const input = document.getElementById('chatbotInput');

if (sendBtn) {
  sendBtn.addEventListener('click', sendMessage);
}

if (input) {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMessage();
  });
}

async function sendMessage() {
  const msg = input.value.trim();
  if (!msg) return;

  appendMessage(msg, 'user');
  input.value = '';

  showTyping();

  try {
    const res = await fetch('/api/chatbot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: msg,
        question_id: _chatContext.questionId,
        user_answer: _chatContext.userAnswer
      })
    });
    const data = await res.json();
    removeTyping();
    appendMessage(data.response, 'bot');
  } catch (e) {
    removeTyping();
    appendMessage('Connection error. Please try again.', 'bot');
  }
}

function sendQuickMessage(msg) {
  if (!panel.classList.contains('open')) panel.classList.add('open');
  if (input) input.value = msg;
  sendMessage();
}

function appendMessage(text, sender) {
  const msgs = document.getElementById('chatbotMessages');
  if (!msgs) return;

  const div = document.createElement('div');
  div.className = sender === 'bot' ? 'bot-message' : 'user-message';

  // Convert **bold** and line breaks
  const formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  div.innerHTML = formatted;

  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs = document.getElementById('chatbotMessages');
  if (!msgs) return;

  const div = document.createElement('div');
  div.className = 'typing-indicator';
  div.id = 'typingIndicator';
  div.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById('typingIndicator');
  if (t) t.remove();
}

// ── Set Context from Test Engine ──
function setChatbotContext(questionId, userAnswer) {
  _chatContext = { questionId, userAnswer };

  const ctx = document.getElementById('chatbotContext');
  if (ctx) {
    ctx.textContent = questionId
      ? `Context: ${questionId} · Answer: ${userAnswer || 'none'}`
      : 'No question selected';
  }
}
