function renderHeader(active) {
  const nav = [
    ['home', 'index.html', 'nav.home'],
    ['hospitals', 'hospitals.html', 'nav.hospitals'],
    ['doctors', 'doctors.html', 'nav.doctors'],
    ['rankings', 'rankings.html', 'nav.rankings'],
    ['specialty-rankings', 'specialty-rankings.html', 'nav.specialtyRankings'],
    ['prices', 'prices.html', 'nav.prices'],
    ['process', 'process.html', 'nav.process'],
    ['guide', 'guide.html', 'nav.guide'],
    ['news', 'news.html', 'nav.news'],
    ['about', 'about.html', 'nav.about']
  ];
  const links = nav.map(([key, href, i18n, external]) =>
    `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ''} class="${active === key ? 'active' : ''}" data-i18n="${i18n}">${t(i18n)}</a>`
  ).join('');
  return `
  <header class="site-header">
    <div class="header-inner">
      <a href="./" class="brand"><img src="assets/logo.svg" alt="hospitalchina.org"></a>
      <nav class="main-nav" id="mainNav">${links}</nav>
      <div class="header-actions">
        <div class="lang-switch">
          <select id="langSelect" aria-label="Language">
            ${LANGS.map(l => `<option value="${l.code}" ${currentLang === l.code ? 'selected' : ''}>${l.label}</option>`).join('')}
          </select>
        </div>
        <a href="guide#consult" class="btn btn-primary btn-sm" data-i18n="nav.consult">${t('nav.consult')}</a>
        <button class="menu-toggle" onclick="document.getElementById('mainNav').classList.toggle('open')">☰</button>
      </div>
    </div>
  </header>`;
}

function renderFooter() {
  return `
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-grid">
        <div class="footer-brand">
          <h3>hospitalchina.org</h3>
          <p data-i18n="footer.desc">${t('footer.desc')}</p>
        </div>
        <div class="footer-col">
          <h4 data-i18n="footer.platform">${t('footer.platform')}</h4>
          <a href="hospitals" data-i18n="nav.hospitals">${t('nav.hospitals')}</a>
          <a href="departments" data-i18n="nav.departments">${t('nav.departments')}</a>
          <a href="doctors" data-i18n="nav.doctors">${t('nav.doctors')}</a>
          <a href="rankings" data-i18n="nav.rankings">${t('nav.rankings')}</a>
          <a href="specialty-rankings" data-i18n="nav.specialtyRankings">${t('nav.specialtyRankings')}</a>
        </div>
        <div class="footer-col">
          <h4 data-i18n="footer.resources">${t('footer.resources')}</h4>
          <a href="news" data-i18n="nav.news">${t('nav.news')}</a>
          <a href="prices" data-i18n="nav.prices">${t('nav.prices')}</a>
          <a href="search" data-i18n="nav.search">${t('nav.search')}</a>
          <a href="process" data-i18n="nav.process">${t('nav.process')}</a>
          <a href="guide" data-i18n="nav.guide">${t('nav.guide')}</a>
          <a href="guide#consult">${currentLang === 'zh' ? '咨询申请' : 'Consultation Request'}</a>
          <a href="qa">${currentLang === 'zh' ? '常见问题解答' : 'Patient FAQ'}</a>
          <a href="topic">${currentLang === 'zh' ? '可核验数据与专题' : 'Verifiable Data & Briefs'}</a>
          <a href="ai-chat" data-i18n="hero.ai">${t('hero.ai')}</a>
        </div>
        <div class="footer-col">
          <h4 data-i18n="footer.legal">${t('footer.legal')}</h4>
          <a href="about#disclaimer" data-i18n="footer.disclaimerTitle">${t('footer.disclaimerTitle')}</a>
          <a href="about#privacy" data-i18n="footer.privacy">${t('footer.privacy')}</a>
          <a href="about#terms" data-i18n="footer.terms">${t('footer.terms')}</a>
          <a href="about#usage">${currentLang === 'zh' ? '内容引用与 AI 使用' : 'Citation & AI Use'}</a>
        </div>
        <div class="footer-col">
          <h4 data-i18n="footer.contact">${t('footer.contact')}</h4>
          <a href="mailto:timirry@foxmail.com" title="timirry@foxmail.com">✉ <span data-i18n="contact.email">${t('contact.email')}</span></a>
          <a href="https://wa.me/timirry" target="_blank" rel="noopener" title="timirry">💬 <span data-i18n="contact.whatsapp">${t('contact.whatsapp')}</span></a>
          <small class="contact-hint" data-i18n="contact.free">${t('contact.free')}</small>
        </div>
      </div>
      <div class="disclaimer">
        <strong data-i18n="footer.disclaimerTitle">${t('footer.disclaimerTitle')}:</strong>
        <span data-i18n="footer.disclaimer">${t('footer.disclaimer')}</span>
      </div>
      <div class="footer-bottom" data-i18n="footer.rights">${t('footer.rights')}</div>
    </div>
  </footer>`;
}

function renderChatWidget() {
  return `
  <div class="chat-widget">
    <div class="chat-window" id="chatWindow">
      <div class="chat-head">
        <div class="bot-avatar">🤖</div>
        <div><h3 data-i18n="chat.title">${t('chat.title')}</h3><p><span class="model-badge">AI</span> · <span data-i18n="chat.online">${t('chat.online')}</span></p></div>
        <button class="close" onclick="toggleChat()">×</button>
      </div>
      <div class="chat-messages" id="chatMessages">
        <div class="msg bot"><div class="mini-avatar">🤖</div><div class="bubble" data-i18n="chat.hello">${t('chat.hello')}</div></div>
      </div>
      <div class="quick-questions" id="quickQuestions">
        <button onclick="quickAsk('chat.quick1')" data-i18n="chat.quick1">${t('chat.quick1')}</button>
        <button onclick="quickAsk('chat.quick2')" data-i18n="chat.quick2">${t('chat.quick2')}</button>
        <button onclick="quickAsk('chat.quick3')" data-i18n="chat.quick3">${t('chat.quick3')}</button>
        <button onclick="quickAsk('chat.quick4')" data-i18n="chat.quick4">${t('chat.quick4')}</button>
      </div>
      <div class="chat-input">
        <input type="text" id="chatInput" data-i18n-ph="chat.placeholder" placeholder="${t('chat.placeholder')}" onkeydown="if(event.key==='Enter')sendChat()">
        <button onclick="sendChat()">➤</button>
      </div>
      <div class="chat-disclaimer" data-i18n="chat.disclaimer">${t('chat.disclaimer')}</div>
    </div>
    <button class="chat-fab" onclick="toggleChat()" title="AI Assistant">💬</button>
  </div>`;
}

function toggleChat() {
  const w = document.getElementById('chatWindow');
  if (!w) return;
  w.classList.toggle('open');
  if (w.classList.contains('open')) {
    document.getElementById('chatInput')?.focus();
  }
}

const chatHistory = [];

function appendMessage(role, text, isLoading) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  if (isLoading) div.id = 'chatLoading';
  const avatar = role === 'bot' ? '<div class="mini-avatar">🤖</div>' : '';
  const bubbleText = isLoading ? (currentLang === 'zh' ? '正在思考...' : 'Thinking...') : escapeHtml(text).replace(/\n/g, '<br>');
  div.innerHTML = avatar + `<div class="bubble">${bubbleText}</div>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
}

async function askAI(question) {
  appendMessage('user', question);
  chatHistory.push({ role: 'user', content: question });
  const loading = appendMessage('bot', '', true);
  try {
    const res = await fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, lang: currentLang, history: chatHistory.slice(-7, -1) })
    });
    const data = await res.json();
    if (loading && loading.parentNode) loading.parentNode.removeChild(loading);
    const answer = data.answer || 'Sorry, something went wrong.';
    appendMessage('bot', answer);
    chatHistory.push({ role: 'assistant', content: answer });
    updateModelBadge(data.model);
  } catch (e) {
    if (loading && loading.parentNode) loading.parentNode.removeChild(loading);
    appendMessage('bot', currentLang === 'zh' ? '连接失败，请稍后重试。' : 'Connection failed. Please try again.');
  }
}

function updateModelBadge(model) {
  if (!model) return;
  const label = (model && model.indexOf('deepseek') >= 0) ? 'DeepSeek AI' : (currentLang === 'zh' ? '智能知识库' : 'Smart KB');
  document.querySelectorAll('.model-badge').forEach(el => { el.textContent = label; });
}

function sendChat() {
  const input = document.getElementById('chatInput');
  if (!input || !input.value.trim()) return;
  const q = input.value.trim();
  input.value = '';
  askAI(q);
}

function quickAsk(key) { askAI(t(key)); }

async function loadAIStatus() {
  try {
    const data = await api('/api/ai/status');
    const label = data.provider === 'DeepSeek' ? 'DeepSeek AI' : (currentLang === 'zh' ? '智能知识库' : 'Smart KB');
    document.querySelectorAll('.model-badge').forEach(el => { el.textContent = label; });
  } catch (e) { }
}

function mountLayout(active) {
  document.getElementById('headerMount').innerHTML = renderHeader(active);
  document.getElementById('footerMount').innerHTML = renderFooter();
  document.getElementById('chatMount').innerHTML = renderChatWidget();
  setLang(currentLang);
  loadAIStatus();
}

async function api(path, options = {}) {
  const res = await fetch(path, options);
  return res.json();
}

function stars(rating) {
  const r = Math.round(rating || 0);
  return '★'.repeat(r) + '☆'.repeat(5 - r);
}

function typeLabel(type) {
  const map = {
    public: { en: 'Public Tertiary', zh: '公立三甲' },
    international: { en: 'International Hospital', zh: '国际医院' },
    private: { en: 'Private Hospital', zh: '私立医院' }
  };
  const item = map[type] || map.public;
  return item[currentLang];
}
