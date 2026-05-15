/* ===== SCRIPT AI CHAT — app.js ===== */

// ─── Theme ───────────────────────────────────────────────────────────────────
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('lightBtn').classList.toggle('active', theme === 'light');
  document.getElementById('darkBtn').classList.toggle('active', theme === 'dark');
  localStorage.setItem('script-theme', theme);
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('collapsed');
}

// ─── Section switching ────────────────────────────────────────────────────────
function switchSection(event, section) {
  event.preventDefault();
  // Update nav active state
  document.querySelectorAll('#sidebarNav .nav-item').forEach(el => el.classList.remove('active'));
  event.currentTarget.classList.add('active');
  // Show correct section panel
  document.querySelectorAll('.section-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('section-' + section);
  if (panel) panel.classList.add('active');
  // Update right panel context
  updateRightPanelForSection(section);
}

// ─── Right panel context ──────────────────────────────────────────────────────
function updateRightPanelForSection(section) {
  // Right panel always shows projects; just re-render
  renderProjects();
}

// ─── Right panel tabs ─────────────────────────────────────────────────────────
function switchRightTab(tab, btn) {
  document.querySelectorAll('.rp-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('rpBodyProjects').classList.toggle('hidden', tab !== 'projects');
  document.getElementById('rpBodyActivity').classList.toggle('hidden', tab !== 'activity');
}

function toggleRightPanelSort() {
  showCtxMenu([
    { label: '↑ Name A–Z', icon: '🔤', action: () => { projects.sort((a,b)=>a.title.localeCompare(b.title)); renderProjects(); showToast('Sorted A–Z'); } },
    { label: '↓ Name Z–A', icon: '🔤', action: () => { projects.sort((a,b)=>b.title.localeCompare(a.title)); renderProjects(); showToast('Sorted Z–A'); } },
    { label: '🕐 Recent first', icon: '', action: () => { renderProjects(); showToast('Sorted by recent'); } },
    { divider: true },
    { label: '🗂 All categories', icon: '', action: () => { renderProjects(); } },
  ], document.querySelector('.rp-header-actions'));
}

function filterRightProjects(q) {
  const query = q.toLowerCase();
  document.querySelectorAll('.project-item').forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(query) ? '' : 'none';
  });
}

// ─── Input handling ───────────────────────────────────────────────────────────
function handleInput(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  const len = el.value.length;
  document.getElementById('charCount').textContent = len.toLocaleString() + ' / 3,000';
  document.getElementById('sendBtn').classList.toggle('ready', len > 0);
}

function handleKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

// ─── Messaging ────────────────────────────────────────────────────────────────
let msgCounter = 10;

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  // Append user bubble
  appendUserMessage(text);

  // Clear input
  input.value = '';
  input.style.height = 'auto';
  document.getElementById('charCount').textContent = '0 / 3,000';
  document.getElementById('sendBtn').classList.remove('ready');

  // Show typing indicator then respond
  showTyping();
  setTimeout(() => {
    hideTyping();
    appendAIResponse(text);
  }, 1400 + Math.random() * 600);
}

function appendUserMessage(text) {
  const area = document.getElementById('messagesArea');
  const id = ++msgCounter;
  const div = document.createElement('div');
  div.className = 'message-row user-row-msg';
  div.id = 'msg-' + id;
  div.innerHTML = `
    <div class="msg-avatar">EC</div>
    <div class="msg-bubble user-bubble">${escapeHtml(text)}</div>
  `;
  area.appendChild(div);
  scrollToBottom();
}

function appendAIResponse(userText) {
  const area = document.getElementById('messagesArea');
  const id = ++msgCounter;
  const headlines = generateHeadlines(userText);
  const listItems = headlines.map((h, i) => `
    <li>
      <span class="num">${i + 1}</span>
      <span class="headline-text">${escapeHtml(h)}</span>
      <button class="copy-item-btn" onclick="copyHeadline(this)" title="Copy">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="4" y="4" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M1 8V1h7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </li>`).join('');

  const div = document.createElement('div');
  div.className = 'message-row ai-row-msg';
  div.id = 'msg-' + id;
  div.innerHTML = `
    <div class="ai-response">
      <p class="response-intro">Here are <strong>5 attention-grabbing headlines</strong> for your topic:</p>
      <ol class="headline-list">${listItems}</ol>
      <div class="response-actions">
        <div class="reaction-btns">
          <div class="avatar-xs">EC</div>
          <button class="react-btn" onclick="react('like', this)" title="Like">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M5 14H3a2 2 0 01-2-2V9a2 2 0 012-2h2m0 7V7m0 7h6.5a2 2 0 001.96-1.6l1-5A2 2 0 0012.5 5H10V3a2 2 0 00-2-2L5 7" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
          </button>
          <button class="react-btn" onclick="react('dislike', this)" title="Dislike">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M11 2h2a2 2 0 012 2v3a2 2 0 01-2 2h-2m0-7V9m0-7H4.5a2 2 0 00-1.96 1.6l-1 5A2 2 0 003.5 11H6v2a2 2 0 002 2l3-6" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <div class="action-btns">
          <button class="action-btn" onclick="copyAll(this)" title="Copy all">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><rect x="4" y="4" width="8" height="8" rx="1.2" stroke="currentColor" stroke-width="1.3"/><path d="M1 9V1h8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
            Copy
          </button>
          <button class="action-btn" onclick="shareResponse()" title="Share">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="10" cy="2.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="10" cy="10.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="3" cy="6.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M4.4 7.3l4.2 2.4M8.6 3.3L4.4 5.7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
            Share
          </button>
        </div>
      </div>
    </div>
  `;
  area.appendChild(div);
  scrollToBottom();
}

// ─── Typing indicator ─────────────────────────────────────────────────────────
function showTyping() {
  const indicator = document.getElementById('typingIndicator');
  indicator.style.display = 'flex';
  scrollToBottom();
}

function hideTyping() {
  document.getElementById('typingIndicator').style.display = 'none';
}

// ─── Regenerate ───────────────────────────────────────────────────────────────
function regenerate() {
  const area = document.getElementById('messagesArea');
  // Remove last AI response
  const aiRows = area.querySelectorAll('.ai-row-msg:not(#typingIndicator)');
  if (aiRows.length > 0) {
    aiRows[aiRows.length - 1].remove();
  }
  showTyping();
  setTimeout(() => {
    hideTyping();
    appendAIResponse('AI Chat Copywriter');
  }, 1200 + Math.random() * 800);
}

// ─── Reactions ────────────────────────────────────────────────────────────────
function react(type, btn) {
  // Legacy call from static HTML (no btn arg)
  if (!btn) {
    btn = type === 'like'
      ? document.getElementById('likeBtn')
      : document.getElementById('dislikeBtn');
  }
  const isLike = type === 'like';
  const siblingClass = isLike ? 'disliked' : 'liked';
  const ownClass = isLike ? 'liked' : 'disliked';
  const parent = btn.closest('.reaction-btns');
  const sibling = parent.querySelector('.' + siblingClass);
  if (sibling) sibling.classList.remove(siblingClass);
  btn.classList.toggle(ownClass);
  showToast(btn.classList.contains(ownClass)
    ? (isLike ? '👍 Liked!' : '👎 Disliked')
    : 'Reaction removed');
}

// ─── Copy / Share ─────────────────────────────────────────────────────────────
function copyAll(btn) {
  // Find the headline list in the same response block
  let list;
  if (btn) {
    list = btn.closest('.ai-response').querySelectorAll('.headline-text');
  } else {
    list = document.querySelectorAll('#headlineList .headline-text');
  }
  const text = Array.from(list).map((el, i) => `${i + 1}. ${el.textContent}`).join('\n');
  navigator.clipboard.writeText(text).then(() => showToast('✅ All headlines copied!')).catch(() => showToast('Copy failed'));
}

function copyHeadline(btn) {
  const text = btn.closest('li').querySelector('.headline-text').textContent;
  navigator.clipboard.writeText(text).then(() => showToast('✅ Headline copied!')).catch(() => showToast('Copy failed'));
}

function shareResponse() {
  navigator.clipboard.writeText(window.location.href).then(() => showToast('🔗 Link copied!')).catch(() => showToast('Share failed'));
}

// ─── Prompts modal ────────────────────────────────────────────────────────────
function browsePrompts() { openModal('promptsModal'); }

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function filterPrompts(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('.prompt-card').forEach(card => {
    const text = card.textContent.toLowerCase();
    card.style.display = text.includes(q) ? '' : 'none';
  });
}

// ─── Toolbar actions ──────────────────────────────────────────────────────────
function attachFile() {
  showToast('📎 File attachment — coming soon');
}

function voiceMessage() {
  showToast('🎙️ Voice message — coming soon');
}

// ─── New items ────────────────────────────────────────────────────────────────
function newChat() {
  const area = document.getElementById('messagesArea');
  Array.from(area.children).forEach(child => {
    if (child.id !== 'typingIndicator') child.remove();
  });
  // Switch to chat section
  document.querySelectorAll('.section-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('section-chat').classList.add('active');
  document.querySelectorAll('#sidebarNav .nav-item').forEach(el => el.classList.remove('active'));
  document.querySelector('[data-section="chat"]').classList.add('active');
  showToast('✨ New chat started');
  setTimeout(() => {
    const div = document.createElement('div');
    div.className = 'message-row ai-row-msg';
    div.innerHTML = `<div class="ai-response"><p class="response-intro">👋 Hello! I'm <strong>Script AI</strong>. How can I help you today?</p></div>`;
    area.insertBefore(div, document.getElementById('typingIndicator'));
    // Add to history
    addToHistory('New Chat', 'Just started');
  }, 100);
}

function newDocument(event) {
  if (event) { event.preventDefault(); event.stopPropagation(); }
  openModal('newDocModal');
}

function createNewProject() {
  openModal('newProjectModal');
}

function createNewDoc() {
  openModal('newDocModal');
}

function submitNewProject() {
  const name = document.getElementById('newProjectName').value.trim();
  const desc = document.getElementById('newProjectDesc').value.trim();
  const cat = document.getElementById('newProjectCat').value;
  if (!name) { showToast('⚠️ Please enter a project name'); return; }
  projects.unshift({ title: name, preview: desc || cat, active: false, cat, date: 'Just now', color: 'blue' });
  renderProjects();
  renderProjectsGrid();
  closeModal('newProjectModal');
  document.getElementById('newProjectName').value = '';
  document.getElementById('newProjectDesc').value = '';
  showToast('✅ Project "' + name + '" created!');
  addActivity('Created project "' + name + '"', 'Just now');
}

function submitNewDoc() {
  const title = document.getElementById('newDocTitle').value.trim();
  const type = document.getElementById('newDocType').value;
  if (!title) { showToast('⚠️ Please enter a document title'); return; }
  documents.unshift({ title, type, preview: 'Empty document', date: 'Just now', words: 0 });
  renderDocumentsGrid();
  closeModal('newDocModal');
  document.getElementById('newDocTitle').value = '';
  showToast('📄 Document "' + title + '" created!');
  addActivity('Created document "' + title + '"', 'Just now');
}

// ─── Settings / Help ──────────────────────────────────────────────────────────
function openSettings(event) {
  if (event) event.preventDefault();
  renderSettings();
  openModal('settingsModal');
}

function openHelp(event) {
  if (event) event.preventDefault();
  renderHelp();
  openModal('helpModal');
}

// ─── Header actions ───────────────────────────────────────────────────────────
function upgradeClick() {
  renderUpgrade();
  openModal('upgradeModal');
}

function rewardsClick() {
  showToast('🎁 You have 250 reward points! Redeem soon.');
}

function userMenu() {
  renderUserProfile();
  openModal('userModal');
}

function projectsMenu() {
  showToast('📁 Projects menu — coming soon');
}

function openSearchModal() {
  showToast('🔍 Message search — coming soon');
}

// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ─── Scroll helper ────────────────────────────────────────────────────────────
function scrollToBottom() {
  const area = document.getElementById('messagesArea');
  requestAnimationFrame(() => {
    area.scrollTop = area.scrollHeight;
  });
}

// ─── HTML escape ─────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ─── Headline generator ───────────────────────────────────────────────────────
const headlineTemplates = [
  ['Revolutionize', 'Transform', 'Supercharge', 'Unlock', 'Master'],
  ['Your', 'The Future of', 'Next-Level', 'Powerful', 'Smarter'],
  ['Strategy', 'Workflow', 'Results', 'Approach', 'Experience'],
  ['with AI', 'Using AI', 'Powered by AI', 'Through AI', 'via AI'],
];

function generateHeadlines(topic) {
  const t = topic.length > 40 ? topic.slice(0, 40) + '…' : topic;
  const pool = [
    `"Revolutionize Your ${t} with AI"`,
    `"The Future of ${t}: How AI Changes Everything"`,
    `"Unlock Unprecedented Results in ${t} Using AI"`,
    `"From Zero to Expert: AI-Powered ${t} in Minutes"`,
    `"Why Every Professional Needs AI for ${t}"`,
    `"The Secret Weapon for ${t}: AI That Actually Works"`,
    `"Stop Struggling with ${t} — Let AI Do the Heavy Lifting"`,
    `"${t} Reimagined: The AI Revolution You Can't Ignore"`,
    `"How AI Is Quietly Transforming ${t} Forever"`,
    `"The Ultimate Guide to AI-Driven ${t}"`,
  ];
  // Shuffle and pick 5
  return pool.sort(() => Math.random() - 0.5).slice(0, 5);
}

// ─── Projects data ────────────────────────────────────────────────────────────
const projects = [
  { title: 'AI Chat Copywriter', preview: 'Generate headlines, CTAs & more', active: true, cat: 'Marketing', date: '2 hours ago', color: 'blue' },
  { title: 'Product Launch Campaign', preview: 'Email sequences & ad copy', active: false, cat: 'Marketing', date: 'Yesterday', color: 'orange' },
  { title: 'Blog Content Strategy', preview: 'SEO-optimized articles & outlines', active: false, cat: 'SEO', date: '3 days ago', color: 'green' },
  { title: 'Social Media Calendar', preview: 'Instagram, Twitter, LinkedIn posts', active: false, cat: 'Social Media', date: '1 week ago', color: 'pink' },
  { title: 'Email Newsletter Series', preview: 'Weekly digest templates', active: false, cat: 'Email', date: '1 week ago', color: 'purple' },
  { title: 'Landing Page Copy', preview: 'High-converting headlines & CTAs', active: false, cat: 'Marketing', date: '2 weeks ago', color: 'teal' },
  { title: 'Brand Voice Guidelines', preview: 'Tone, style & vocabulary rules', active: false, cat: 'Branding', date: '1 month ago', color: 'orange' },
];

const colorMap = { blue: '#2563eb', green: '#10b981', purple: '#8b5cf6', orange: '#f59e0b', pink: '#ec4899', teal: '#14b8a6' };

function renderProjects() {
  const list = document.getElementById('projectsList');
  if (!list) return;
  list.innerHTML = projects.map((p, i) => `
    <div class="project-item${p.active ? ' active' : ''}" onclick="selectProject(${i})">
      <div class="project-dot" style="background:${p.active ? colorMap[p.color] || 'var(--accent)' : ''}"></div>
      <div class="project-content">
        <div class="project-title">${escapeHtml(p.title)}</div>
        <div class="project-preview">${escapeHtml(p.preview)}</div>
      </div>
      <button class="icon-btn project-menu-btn" onclick="event.stopPropagation(); projectItemMenu(event,${i})" title="Options">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="2" r="1" fill="currentColor"/><circle cx="6" cy="6" r="1" fill="currentColor"/><circle cx="6" cy="10" r="1" fill="currentColor"/></svg>
      </button>
    </div>`).join('');
}

function selectProject(index) {
  projects.forEach((p, i) => p.active = i === index);
  renderProjects();
  renderProjectsGrid();
  showToast(`📁 Switched to "${projects[index].title}"`);
  // Switch to chat section with project context
  document.querySelectorAll('.section-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('section-chat').classList.add('active');
  document.querySelectorAll('#sidebarNav .nav-item').forEach(el => el.classList.remove('active'));
  document.querySelector('[data-section="chat"]').classList.add('active');
  document.getElementById('chatTitle').textContent = projects[index].title;
}

function projectItemMenu(event, index) {
  showCtxMenu([
    { label: '✏️ Rename', action: () => { const n = prompt('New name:', projects[index].title); if (n) { projects[index].title = n; renderProjects(); renderProjectsGrid(); showToast('Renamed!'); } } },
    { label: '💬 Open in Chat', action: () => selectProject(index) },
    { label: '📋 Duplicate', action: () => { projects.splice(index+1, 0, {...projects[index], title: projects[index].title+' (copy)', active: false}); renderProjects(); renderProjectsGrid(); showToast('Duplicated!'); } },
    { divider: true },
    { label: '🗑 Delete', danger: true, action: () => { if (confirm('Delete "'+projects[index].title+'"?')) { projects.splice(index,1); renderProjects(); renderProjectsGrid(); showToast('Deleted'); } } },
  ], event.currentTarget);
}

function renderProjectsGrid() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;
  grid.innerHTML = '<div class="cards-grid">' + projects.map((p, i) => `
    <div class="card" onclick="selectProject(${i})">
      <div class="card-icon ${p.color}">${p.title.charAt(0)}</div>
      <div class="card-title">${escapeHtml(p.title)}</div>
      <div class="card-desc">${escapeHtml(p.preview)}</div>
      <div class="card-meta">
        <span class="card-tag">${escapeHtml(p.cat)}</span>
        <span class="card-date">${escapeHtml(p.date)}</span>
      </div>
      <div class="card-actions">
        <button class="icon-btn" onclick="event.stopPropagation(); projectItemMenu(event,${i})" title="Options">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="2" r="1" fill="currentColor"/><circle cx="6" cy="6" r="1" fill="currentColor"/><circle cx="6" cy="10" r="1" fill="currentColor"/></svg>
        </button>
      </div>
    </div>`).join('') + '</div>';
}

// ─── Prompts data ─────────────────────────────────────────────────────────────
const prompts = [
  { title: 'Attention-Grabbing Headlines', desc: 'Generate 5 powerful headlines for any topic' },
  { title: 'Email Subject Lines', desc: 'Craft irresistible email subject lines' },
  { title: 'Product Descriptions', desc: 'Write compelling product copy that converts' },
  { title: 'Social Media Posts', desc: 'Create engaging posts for any platform' },
  { title: 'Blog Intro Hooks', desc: 'Start your article with a captivating hook' },
  { title: 'Call-to-Action Copy', desc: 'Write CTAs that drive clicks and conversions' },
  { title: 'Brand Taglines', desc: 'Develop memorable brand slogans' },
  { title: 'Ad Copy Variations', desc: 'Generate A/B test variations for ads' },
  { title: 'SEO Meta Descriptions', desc: 'Optimize your pages for search engines' },
  { title: 'Video Script Outline', desc: 'Structure your video content effectively' },
];

function renderPrompts() {
  const grid = document.getElementById('promptGrid');
  grid.innerHTML = prompts.map(p => `
    <div class="prompt-card" onclick="usePrompt('${escapeHtml(p.title)}')">
      <div class="prompt-card-title">${escapeHtml(p.title)}</div>
      <div class="prompt-card-desc">${escapeHtml(p.desc)}</div>
    </div>`).join('');
}

function usePrompt(title) {
  closeModal('promptsModal');
  const input = document.getElementById('chatInput');
  input.value = `Generate 5 ${title.toLowerCase()} for my project`;
  handleInput(input);
  input.focus();
  showToast(`✨ Prompt loaded: ${title}`);
}

// ─── Templates data ───────────────────────────────────────────────────────────
const templates = [
  { title: 'Attention-Grabbing Headlines', desc: 'Generate 5 powerful headlines for any topic', cat: 'marketing', icon: '📰', color: 'blue' },
  { title: 'Email Subject Lines', desc: 'Craft irresistible email subject lines that get opened', cat: 'email', icon: '📧', color: 'purple' },
  { title: 'Product Descriptions', desc: 'Write compelling product copy that converts browsers to buyers', cat: 'marketing', icon: '🛍️', color: 'orange' },
  { title: 'Instagram Captions', desc: 'Engaging captions with hashtags for maximum reach', cat: 'social', icon: '📸', color: 'pink' },
  { title: 'Twitter/X Threads', desc: 'Viral thread structures that drive engagement', cat: 'social', icon: '🐦', color: 'teal' },
  { title: 'Blog Intro Hooks', desc: 'Start your article with a captivating opening paragraph', cat: 'marketing', icon: '✍️', color: 'green' },
  { title: 'Call-to-Action Copy', desc: 'Write CTAs that drive clicks and conversions', cat: 'marketing', icon: '🎯', color: 'orange' },
  { title: 'SEO Meta Descriptions', desc: 'Optimize your pages for search engines and click-through rates', cat: 'seo', icon: '🔍', color: 'blue' },
  { title: 'SEO Blog Outline', desc: 'Keyword-rich blog structure for top Google rankings', cat: 'seo', icon: '📊', color: 'green' },
  { title: 'Welcome Email Series', desc: 'Onboard new subscribers with a 5-email welcome sequence', cat: 'email', icon: '👋', color: 'purple' },
  { title: 'LinkedIn Posts', desc: 'Professional posts that build thought leadership', cat: 'social', icon: '💼', color: 'blue' },
  { title: 'Brand Taglines', desc: 'Develop memorable brand slogans that stick', cat: 'marketing', icon: '💡', color: 'pink' },
];

let templateFilter = 'all';
function filterTemplates(cat, btn) {
  templateFilter = cat;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderTemplatesGrid();
}

function renderTemplatesGrid() {
  const grid = document.getElementById('templatesGrid');
  if (!grid) return;
  const filtered = templateFilter === 'all' ? templates : templates.filter(t => t.cat === templateFilter);
  grid.innerHTML = '<div class="cards-grid">' + filtered.map((t, i) => `
    <div class="card" onclick="useTemplate('${escapeHtml(t.title)}')">
      <div class="card-icon ${t.color}">${t.icon}</div>
      <div class="card-title">${escapeHtml(t.title)}</div>
      <div class="card-desc">${escapeHtml(t.desc)}</div>
      <div class="card-meta">
        <span class="card-tag">${t.cat}</span>
      </div>
    </div>`).join('') + '</div>';
}

function useTemplate(title) {
  // Switch to chat and load template
  document.querySelectorAll('.section-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('section-chat').classList.add('active');
  document.querySelectorAll('#sidebarNav .nav-item').forEach(el => el.classList.remove('active'));
  document.querySelector('[data-section="chat"]').classList.add('active');
  const input = document.getElementById('chatInput');
  input.value = 'Use the "' + title + '" template for my project';
  handleInput(input);
  input.focus();
  showToast('✨ Template loaded: ' + title);
}

// ─── Documents data ───────────────────────────────────────────────────────────
const documents = [
  { title: 'AI Chat Copywriter — Headlines', type: 'Blog Post', preview: '5 attention-grabbing headlines generated by Script AI', date: '2 hours ago', words: 320 },
  { title: 'Q4 Product Launch Email', type: 'Email', preview: 'Subject: The future of productivity is here...', date: 'Yesterday', words: 480 },
  { title: 'Instagram Content Calendar', type: 'Social Post', preview: '30 days of Instagram captions for October', date: '3 days ago', words: 1200 },
  { title: 'Homepage Hero Copy', type: 'Ad Copy', preview: 'Headline: Write 10x faster with AI...', date: '1 week ago', words: 150 },
  { title: 'Brand Voice Document', type: 'Other', preview: 'Tone: Friendly, professional, innovative...', date: '2 weeks ago', words: 890 },
];

function renderDocumentsGrid() {
  const grid = document.getElementById('documentsGrid');
  if (!grid) return;
  grid.innerHTML = '<div class="cards-grid">' + documents.map((d, i) => `
    <div class="card" onclick="openDocument(${i})">
      <div class="card-icon blue">📄</div>
      <div class="card-title">${escapeHtml(d.title)}</div>
      <div class="card-desc">${escapeHtml(d.preview)}</div>
      <div class="card-meta">
        <span class="card-tag">${escapeHtml(d.type)}</span>
        <span class="card-date">${d.words.toLocaleString()} words · ${escapeHtml(d.date)}</span>
      </div>
      <div class="card-actions">
        <button class="icon-btn" onclick="event.stopPropagation(); docMenu(event,${i})" title="Options">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="2" r="1" fill="currentColor"/><circle cx="6" cy="6" r="1" fill="currentColor"/><circle cx="6" cy="10" r="1" fill="currentColor"/></svg>
        </button>
      </div>
    </div>`).join('') + '</div>';
}

function openDocument(i) {
  showToast('📄 Opening "' + documents[i].title + '"…');
}

function docMenu(event, i) {
  showCtxMenu([
    { label: '✏️ Rename', action: () => { const n = prompt('New title:', documents[i].title); if (n) { documents[i].title = n; renderDocumentsGrid(); showToast('Renamed!'); } } },
    { label: '📋 Duplicate', action: () => { documents.splice(i+1,0,{...documents[i], title: documents[i].title+' (copy)', date:'Just now'}); renderDocumentsGrid(); showToast('Duplicated!'); } },
    { label: '📤 Export', action: () => { const blob = new Blob([documents[i].title+'\n\n'+documents[i].preview], {type:'text/plain'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = documents[i].title+'.txt'; a.click(); showToast('📤 Exported!'); } },
    { divider: true },
    { label: '🗑 Delete', danger: true, action: () => { if (confirm('Delete "'+documents[i].title+'"?')) { documents.splice(i,1); renderDocumentsGrid(); showToast('Deleted'); } } },
  ], event.currentTarget);
}

// ─── Community data ───────────────────────────────────────────────────────────
const communityPosts = [
  { author: 'Marcus Chen', initials: 'MC', color: '#8b5cf6', time: '5 min ago', body: 'Just used Script AI to write a full email sequence in under 10 minutes. The quality is insane — my open rates went up 34% this week! 🚀', likes: 24, liked: false },
  { author: 'Sarah Williams', initials: 'SW', color: '#ec4899', time: '1 hour ago', body: 'Pro tip: Use the "Brand Voice Guidelines" template first, then reference it in every prompt. Your copy will be 10x more consistent. Game changer for agencies!', likes: 47, liked: false },
  { author: 'James Okafor', initials: 'JO', color: '#10b981', time: '3 hours ago', body: 'Anyone else using Script AI for SEO content? I\'ve been generating blog outlines and the keyword integration is surprisingly natural. Google loves it.', likes: 31, liked: false },
  { author: 'Priya Sharma', initials: 'PS', color: '#f59e0b', time: 'Yesterday', body: 'Shared my "Product Launch Campaign" project with my team. The collaboration features are smooth. We shipped our campaign 3 days early! 🎉', likes: 58, liked: false },
  { author: 'Alex Rivera', initials: 'AR', color: '#14b8a6', time: '2 days ago', body: 'Hot take: AI copywriting tools are only as good as your prompts. Spent an hour learning prompt engineering and my output quality doubled overnight.', likes: 92, liked: false },
];

function renderCommunityFeed() {
  const feed = document.getElementById('communityFeed');
  if (!feed) return;
  feed.innerHTML = communityPosts.map((p, i) => `
    <div class="community-post">
      <div class="post-header">
        <div class="post-avatar" style="background:${p.color}">${p.initials}</div>
        <div>
          <div class="post-author">${escapeHtml(p.author)}</div>
          <div class="post-time">${escapeHtml(p.time)}</div>
        </div>
      </div>
      <div class="post-body">${escapeHtml(p.body)}</div>
      <div class="post-actions">
        <button class="post-action-btn${p.liked?' liked':''}" onclick="likePost(${i},this)">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M5 14H3a2 2 0 01-2-2V9a2 2 0 012-2h2m0 7V7m0 7h6.5a2 2 0 001.96-1.6l1-5A2 2 0 0012.5 5H10V3a2 2 0 00-2-2L5 7" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
          ${p.likes}
        </button>
        <button class="post-action-btn" onclick="showToast('💬 Reply — coming soon')">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M2 2h12a1 1 0 011 1v8a1 1 0 01-1 1H5l-3 2V3a1 1 0 011-1z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
          Reply
        </button>
        <button class="post-action-btn" onclick="showToast('🔗 Link copied!')">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="10" cy="2.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="10" cy="10.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="3" cy="6.5" r="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M4.4 7.3l4.2 2.4M8.6 3.3L4.4 5.7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
          Share
        </button>
      </div>
    </div>`).join('');
}

function likePost(i, btn) {
  communityPosts[i].liked = !communityPosts[i].liked;
  communityPosts[i].likes += communityPosts[i].liked ? 1 : -1;
  btn.classList.toggle('liked', communityPosts[i].liked);
  btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M5 14H3a2 2 0 01-2-2V9a2 2 0 012-2h2m0 7V7m0 7h6.5a2 2 0 001.96-1.6l1-5A2 2 0 0012.5 5H10V3a2 2 0 00-2-2L5 7" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg> ${communityPosts[i].likes}`;
}

// ─── History data ─────────────────────────────────────────────────────────────
const historyItems = [
  { title: 'AI Chat Copywriter Headlines', time: '2 hours ago', group: 'Today', msgs: 3 },
  { title: 'Product Launch Email Sequence', time: '5 hours ago', group: 'Today', msgs: 7 },
  { title: 'Instagram Caption Ideas', time: 'Yesterday 3pm', group: 'Yesterday', msgs: 2 },
  { title: 'SEO Blog Outline — AI Tools', time: 'Yesterday 11am', group: 'Yesterday', msgs: 5 },
  { title: 'Brand Tagline Brainstorm', time: 'Mon 2pm', group: 'This Week', msgs: 4 },
  { title: 'Homepage Hero Copy', time: 'Sun 10am', group: 'This Week', msgs: 6 },
  { title: 'Q3 Campaign Strategy', time: 'Last week', group: 'Earlier', msgs: 12 },
];

function addToHistory(title, time) {
  historyItems.unshift({ title, time, group: 'Today', msgs: 1 });
  renderHistoryList();
}

function renderHistoryList() {
  const list = document.getElementById('historyList');
  if (!list) return;
  const groups = {};
  historyItems.forEach(item => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push(item);
  });
  list.innerHTML = Object.entries(groups).map(([group, items]) => `
    <div class="history-group-label">${group}</div>
    ${items.map((item, i) => `
      <div class="history-item" onclick="loadHistoryItem('${escapeHtml(item.title)}')">
        <div class="history-item-icon">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 2h12a1 1 0 011 1v8a1 1 0 01-1 1H5l-3 2V3a1 1 0 011-1z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>
        </div>
        <div class="history-item-content">
          <div class="history-item-title">${escapeHtml(item.title)}</div>
          <div class="history-item-meta">${item.msgs} message${item.msgs!==1?'s':''} · ${escapeHtml(item.time)}</div>
        </div>
        <div class="history-item-actions">
          <button class="icon-btn" onclick="event.stopPropagation(); showToast('📋 Copied link!')" title="Copy link">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="4" y="4" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M1 8V1h7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button class="icon-btn" onclick="event.stopPropagation(); deleteHistoryItem(this)" title="Delete" style="color:#ef4444">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 3h8M4 3V2h4v1M3.5 3l.5 7h4l.5-7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>`).join('')}`).join('');
}

function loadHistoryItem(title) {
  document.querySelectorAll('.section-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('section-chat').classList.add('active');
  document.querySelectorAll('#sidebarNav .nav-item').forEach(el => el.classList.remove('active'));
  document.querySelector('[data-section="chat"]').classList.add('active');
  document.getElementById('chatTitle').textContent = title;
  showToast('📂 Loaded: ' + title);
}

function deleteHistoryItem(btn) {
  btn.closest('.history-item').remove();
  showToast('🗑 Deleted from history');
}

function clearHistory() {
  if (confirm('Clear all chat history? This cannot be undone.')) {
    historyItems.length = 0;
    renderHistoryList();
    showToast('🗑 History cleared');
  }
}

// ─── Activity data ────────────────────────────────────────────────────────────
const activityItems = [
  { text: 'Generated headlines for "AI Chat Copywriter"', time: '2 hours ago' },
  { text: 'Created project "Product Launch Campaign"', time: '5 hours ago' },
  { text: 'Used template "Email Subject Lines"', time: 'Yesterday' },
  { text: 'Exported document "Homepage Hero Copy"', time: '3 days ago' },
  { text: 'Joined the community', time: '1 week ago' },
];

function addActivity(text, time) {
  activityItems.unshift({ text, time });
  renderActivityList();
}

function renderActivityList() {
  const list = document.getElementById('activityList');
  if (!list) return;
  list.innerHTML = activityItems.map(a => `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div class="activity-content">
        <div class="activity-text">${escapeHtml(a.text)}</div>
        <div class="activity-time">${escapeHtml(a.time)}</div>
      </div>
    </div>`).join('');
}

// ─── Settings render ──────────────────────────────────────────────────────────
function renderSettings() {
  const body = document.getElementById('settingsBody');
  if (!body) return;
  body.innerHTML = `
    <div class="settings-section">
      <div class="settings-section-title">Appearance</div>
      <div class="settings-row">
        <div><div class="settings-row-label">Dark Mode</div><div class="settings-row-desc">Switch between light and dark theme</div></div>
        <div class="toggle-switch${document.documentElement.getAttribute('data-theme')==='dark'?' on':''}" onclick="this.classList.toggle('on'); setTheme(this.classList.contains('on')?'dark':'light')"></div>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Compact Sidebar</div><div class="settings-row-desc">Collapse sidebar to icon-only mode</div></div>
        <div class="toggle-switch${document.querySelector('.sidebar').classList.contains('collapsed')?' on':''}" onclick="this.classList.toggle('on'); toggleSidebar()"></div>
      </div>
    </div>
    <div class="settings-section">
      <div class="settings-section-title">AI Model</div>
      <div class="settings-row">
        <div><div class="settings-row-label">Model</div><div class="settings-row-desc">Script AI v1.3 (default)</div></div>
        <select class="form-input" style="width:auto" onchange="showToast('Model changed to '+this.value)">
          <option>Script AI v1.3</option><option>Script AI v2.0 Pro</option><option>Script AI Fast</option>
        </select>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Response Length</div><div class="settings-row-desc">Control how detailed AI responses are</div></div>
        <select class="form-input" style="width:auto" onchange="showToast('Length set to '+this.value)">
          <option>Balanced</option><option>Concise</option><option>Detailed</option>
        </select>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Auto-save Chats</div><div class="settings-row-desc">Automatically save conversations to history</div></div>
        <div class="toggle-switch on" onclick="this.classList.toggle('on'); showToast('Auto-save '+(this.classList.contains('on')?'enabled':'disabled'))"></div>
      </div>
    </div>
    <div class="settings-section">
      <div class="settings-section-title">Notifications</div>
      <div class="settings-row">
        <div><div class="settings-row-label">Email Notifications</div><div class="settings-row-desc">Receive updates and tips via email</div></div>
        <div class="toggle-switch on" onclick="this.classList.toggle('on'); showToast('Email notifications '+(this.classList.contains('on')?'on':'off'))"></div>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Community Digest</div><div class="settings-row-desc">Weekly summary of top community posts</div></div>
        <div class="toggle-switch" onclick="this.classList.toggle('on'); showToast('Community digest '+(this.classList.contains('on')?'on':'off'))"></div>
      </div>
    </div>
    <div class="settings-section">
      <div class="settings-section-title">Account</div>
      <div class="settings-row">
        <div><div class="settings-row-label">Emilia Caitlin</div><div class="settings-row-desc">hey@unspace.agency · Free Plan</div></div>
        <button class="primary-btn" onclick="closeModal('settingsModal'); upgradeClick()">Upgrade</button>
      </div>
      <div class="settings-row">
        <div><div class="settings-row-label">Delete Account</div><div class="settings-row-desc">Permanently delete your account and data</div></div>
        <button class="danger-btn" onclick="showToast('⚠️ Contact support to delete your account')">Delete</button>
      </div>
    </div>`;
}

// ─── Help render ──────────────────────────────────────────────────────────────
function renderHelp() {
  const body = document.getElementById('helpBody');
  if (!body) return;
  const items = [
    { icon: '🚀', title: 'Getting Started', desc: 'Learn the basics of Script AI and write your first prompt' },
    { icon: '💡', title: 'Prompt Engineering Tips', desc: 'Get better results with these proven prompt techniques' },
    { icon: '📁', title: 'Managing Projects', desc: 'Organize your work with projects and folders' },
    { icon: '🎨', title: 'Using Templates', desc: 'Speed up your workflow with pre-built prompt templates' },
    { icon: '👥', title: 'Community Guidelines', desc: 'How to participate and get the most from the community' },
    { icon: '💳', title: 'Billing & Plans', desc: 'Understand your plan, usage limits, and upgrade options' },
    { icon: '🔒', title: 'Privacy & Security', desc: 'How we protect your data and conversations' },
    { icon: '📧', title: 'Contact Support', desc: 'Get help from our team — we respond within 24 hours' },
  ];
  body.innerHTML = items.map(item => `
    <div class="help-item" onclick="showToast('📖 Opening: ${item.title}')">
      <div class="help-icon">${item.icon}</div>
      <div>
        <div class="help-item-title">${item.title}</div>
        <div class="help-item-desc">${item.desc}</div>
      </div>
    </div>`).join('');
}

// ─── Upgrade render ───────────────────────────────────────────────────────────
function renderUpgrade() {
  const body = document.getElementById('upgradeBody');
  if (!body) return;
  body.innerHTML = `
    <div class="upgrade-plans">
      <div class="upgrade-plan">
        <div class="upgrade-plan-name">Free</div>
        <div class="upgrade-plan-price">$0<span>/mo</span></div>
        <div class="upgrade-feature">50 AI messages/month</div>
        <div class="upgrade-feature">5 projects</div>
        <div class="upgrade-feature">Basic templates</div>
        <div class="upgrade-feature">Community access</div>
      </div>
      <div class="upgrade-plan featured">
        <div class="upgrade-plan-name">Pro ⭐</div>
        <div class="upgrade-plan-price">$19<span>/mo</span></div>
        <div class="upgrade-feature">Unlimited messages</div>
        <div class="upgrade-feature">Unlimited projects</div>
        <div class="upgrade-feature">All 50+ templates</div>
        <div class="upgrade-feature">Priority support</div>
        <div class="upgrade-feature">GPT-4 powered</div>
        <div class="upgrade-feature">Team collaboration</div>
      </div>
    </div>
    <button class="primary-btn" style="width:100%;justify-content:center;padding:12px" onclick="showToast('🎉 Redirecting to checkout…'); closeModal('upgradeModal')">Upgrade to Pro — $19/mo</button>
    <p style="text-align:center;font-size:11px;color:var(--text-3);margin-top:10px">Cancel anytime · 7-day free trial · No credit card required</p>`;
}

// ─── User profile render ──────────────────────────────────────────────────────
function renderUserProfile() {
  const body = document.getElementById('userProfileBody');
  if (!body) return;
  body.innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar-lg">EC</div>
      <div>
        <div class="profile-name">Emilia Caitlin</div>
        <div class="profile-email">hey@unspace.agency</div>
        <div class="profile-plan">Free Plan</div>
      </div>
    </div>
    <div class="profile-stats">
      <div class="profile-stat"><div class="profile-stat-num">47</div><div class="profile-stat-label">Chats</div></div>
      <div class="profile-stat"><div class="profile-stat-num">7</div><div class="profile-stat-label">Projects</div></div>
      <div class="profile-stat"><div class="profile-stat-num">5</div><div class="profile-stat-label">Docs</div></div>
    </div>
    <div class="profile-actions">
      <button class="secondary-btn" style="flex:1;justify-content:center" onclick="showToast('✏️ Edit profile — coming soon')">Edit Profile</button>
      <button class="primary-btn" style="flex:1;justify-content:center" onclick="closeModal('userModal'); upgradeClick()">Upgrade Plan</button>
    </div>
    <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">
      <button class="danger-btn" style="width:100%;justify-content:center" onclick="showToast('👋 Signed out!'); closeModal('userModal')">Sign Out</button>
    </div>`;
}

// ─── Context menu ─────────────────────────────────────────────────────────────
function showCtxMenu(items, anchor) {
  const menu = document.getElementById('ctxMenu');
  const inner = document.getElementById('ctxMenuInner');
  inner.innerHTML = items.map(item => {
    if (item.divider) return '<div class="ctx-divider"></div>';
    return `<div class="ctx-item${item.danger?' danger':''}" onclick="hideCtxMenu(); (${item.action.toString()})()">
      ${item.label}
    </div>`;
  }).join('');
  const rect = anchor.getBoundingClientRect();
  menu.style.left = rect.left + 'px';
  menu.style.top = (rect.bottom + 4) + 'px';
  menu.classList.add('open');
}

function hideCtxMenu() {
  document.getElementById('ctxMenu').classList.remove('open');
}

// ─── Sidebar search ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Restore theme
  const saved = localStorage.getItem('script-theme') || 'light';
  setTheme(saved);

  // Render all dynamic content
  renderProjects();
  renderProjectsGrid();
  renderTemplatesGrid();
  renderDocumentsGrid();
  renderCommunityFeed();
  renderHistoryList();
  renderActivityList();
  renderPrompts();

  // Sidebar search filter
  document.getElementById('sidebarSearch').addEventListener('input', function () {
    const q = this.value.toLowerCase();
    document.querySelectorAll('#sidebarNav .nav-item').forEach(item => {
      const label = item.textContent.toLowerCase();
      item.style.display = label.includes(q) ? '' : 'none';
    });
  });

  // Keyboard shortcut: Cmd/Ctrl+K focuses sidebar search
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      document.getElementById('sidebarSearch').focus();
    }
  });

  // Close modal on Escape, close ctx menu on click outside
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      hideCtxMenu();
    }
  });

  document.addEventListener('click', e => {
    const menu = document.getElementById('ctxMenu');
    if (menu.classList.contains('open') && !menu.contains(e.target)) {
      hideCtxMenu();
    }
  });
});
