// ===================== Bahaane Bot Chat Widget =====================
// Yeh frontend backend ke "/api/chat" endpoint ko call karta hai.
// IMPORTANT: Yahan kahin bhi API key nahi hai — key sirf backend (server.js) mein hai.

const CHAT_API_URL = '/api/chat'; // Nginx isko backend port pe proxy karega

const chatFab = document.getElementById('chatFab');
const chatWindow = document.getElementById('chatWindow');
const chatClose = document.getElementById('chatClose');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

let conversationHistory = []; // { role, content } pairs, sent back each time for context
let isWaiting = false;

function openChat() {
  chatWindow.classList.add('open');
  chatWindow.setAttribute('aria-hidden', 'false');
  chatInput.focus();
}
function closeChat() {
  chatWindow.classList.remove('open');
  chatWindow.setAttribute('aria-hidden', 'true');
}

chatFab.addEventListener('click', () => {
  chatWindow.classList.contains('open') ? closeChat() : openChat();
});
chatClose.addEventListener('click', closeChat);

function addMessage(text, role) {
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text || isWaiting) return;

  addMessage(text, 'user');
  chatInput.value = '';
  isWaiting = true;

  const typingEl = addMessage('Bahaane Bot soch raha hai...', 'typing');

  try {
    const res = await fetch(CHAT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: conversationHistory })
    });

    const data = await res.json();
    typingEl.remove();

    if (!res.ok) {
      addMessage(data.error || 'Kuch gadbad ho gayi, baad mein try karo.', 'error');
    } else {
      addMessage(data.reply, 'bot');
      conversationHistory.push({ role: 'user', content: text });
      conversationHistory.push({ role: 'assistant', content: data.reply });
      conversationHistory = conversationHistory.slice(-10); // keep last 10 turns only
    }
  } catch (err) {
    typingEl.remove();
    addMessage('Server se connect nahi ho paya. Backend chal raha hai kya, check karo.', 'error');
  } finally {
    isWaiting = false;
  }
});
