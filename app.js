/**
 * TempMail App — Core Logic
 * Uses mail.tm API for disposable email functionality
 */

class TempMailApp {
  constructor() {
    this.email = null;
    this.password = null;
    this.token = null;
    this.accountId = null;
    this.messages = [];
    this.readMessages = new Set();
    this.refreshInterval = null;
    this.startTime = null;
    this.timerInterval = null;
    this.isRefreshing = false;
    this.API_BASE = 'https://api.mail.tm';

    this.init();
  }

  /* ---- Initialization ---- */
  async init() {
    this.bindUI();
    this.startTimer();
    await this.generateNewEmail();
    this.startAutoRefresh();
  }

  bindUI() {
    this.els = {
      emailText: document.getElementById('email-text'),
      copyBtn: document.getElementById('btn-copy'),
      newBtn: document.getElementById('btn-new'),
      refreshBtn: document.getElementById('btn-refresh'),
      messageList: document.getElementById('message-list'),
      msgCount: document.getElementById('msg-count'),
      refreshIndicator: document.getElementById('refresh-indicator'),
      timerEl: document.getElementById('timer'),
      modalOverlay: document.getElementById('modal-overlay'),
      modalSubject: document.getElementById('modal-subject'),
      modalFrom: document.getElementById('modal-from'),
      modalDate: document.getElementById('modal-date'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
      errorBanner: document.getElementById('error-banner'),
      errorText: document.getElementById('error-text'),
      toastContainer: document.getElementById('toast-container'),
    };

    this.els.copyBtn.addEventListener('click', () => this.copyEmail());
    this.els.newBtn.addEventListener('click', () => this.generateNewEmail());
    this.els.refreshBtn.addEventListener('click', () => this.fetchMessages());
    this.els.modalClose.addEventListener('click', () => this.closeModal());
    this.els.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.els.modalOverlay) this.closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });
  }

  /* ---- Timer ---- */
  startTimer() {
    this.startTime = Date.now();
    this.timerInterval = setInterval(() => this.updateTimer(), 1000);
    this.updateTimer();
  }

  updateTimer() {
    if (!this.startTime) return;
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    this.els.timerEl.textContent = `${m}:${s}`;
  }

  /* ---- API Methods ---- */
  async apiRequest(endpoint, options = {}) {
    const url = `${this.API_BASE}${endpoint}`;
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const errorBody = await res.text();
      throw new Error(`API error ${res.status}: ${errorBody}`);
    }
    return res.json();
  }

  async getDomains() {
    const data = await this.apiRequest('/domains');
    return data['hydra:member'] || data;
  }

  async createAccount(address, password) {
    return this.apiRequest('/accounts', {
      method: 'POST',
      body: JSON.stringify({ address, password }),
      headers: {},
    });
  }

  async getToken(address, password) {
    return this.apiRequest('/token', {
      method: 'POST',
      body: JSON.stringify({ address, password }),
      headers: {},
    });
  }

  async getMessages() {
    const data = await this.apiRequest('/messages');
    return data['hydra:member'] || data;
  }

  async getMessage(id) {
    return this.apiRequest(`/messages/${id}`);
  }

  /* ---- Generate Email ---- */
  async generateNewEmail() {
    this.hideError();
    this.setEmailLoading(true);
    this.messages = [];
    this.readMessages.clear();
    this.renderMessages();

    // Reset timer
    this.startTime = Date.now();

    try {
      // 1. Get available domains
      const domains = await this.getDomains();
      if (!domains || domains.length === 0) {
        throw new Error('No domains available');
      }
      const domain = domains[0].domain;

      // 2. Generate random username
      const username = this.generateUsername();
      const address = `${username}@${domain}`;
      const password = this.generatePassword();

      // 3. Create account
      this.token = null;
      const account = await this.createAccount(address, password);
      this.accountId = account.id;
      this.email = address;
      this.password = password;

      // 4. Get auth token
      const tokenData = await this.getToken(address, password);
      this.token = tokenData.token;

      // 5. Update UI
      this.setEmailLoading(false);
      this.els.emailText.textContent = this.email;
      this.showToast('✉️', 'New mailbox created');

    } catch (err) {
      console.error('Failed to generate email:', err);
      this.setEmailLoading(false);
      this.showError('Failed to generate email. Please try again.');
      this.els.emailText.textContent = 'Click "New Address" to retry';
      this.els.emailText.classList.add('loading');
    }
  }

  generateUsername() {
    const adjectives = ['swift', 'cool', 'bright', 'dark', 'fast', 'silent', 'bold', 'sharp', 'calm', 'vivid', 'lunar', 'solar', 'neon', 'cyber', 'alpha', 'nova', 'pixel', 'turbo', 'hyper', 'ultra'];
    const nouns = ['fox', 'wolf', 'hawk', 'star', 'byte', 'wave', 'node', 'flux', 'core', 'link', 'zero', 'nexus', 'spark', 'drift', 'blade', 'echo', 'void', 'pulse', 'arc', 'ray'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 9000) + 1000;
    return `${adj}${noun}${num}`;
  }

  generatePassword() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
    let pass = '';
    for (let i = 0; i < 16; i++) {
      pass += chars[Math.floor(Math.random() * chars.length)];
    }
    return pass;
  }

  /* ---- Fetch Messages ---- */
  async fetchMessages() {
    if (!this.token || this.isRefreshing) return;

    this.isRefreshing = true;
    this.els.refreshIndicator.classList.add('active');

    try {
      const messages = await this.getMessages();
      const newCount = messages.length - this.messages.length;
      this.messages = messages;
      this.renderMessages();

      if (newCount > 0) {
        this.showToast('📬', `${newCount} new email${newCount > 1 ? 's' : ''} received!`);
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    } finally {
      this.isRefreshing = false;
      this.els.refreshIndicator.classList.remove('active');
    }
  }

  /* ---- Render Messages ---- */
  renderMessages() {
    this.els.msgCount.textContent = this.messages.length;

    if (this.messages.length === 0) {
      this.els.messageList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <h3>No emails yet</h3>
          <p>Emails sent to your temporary address will appear here automatically.</p>
        </div>
      `;
      return;
    }

    this.els.messageList.innerHTML = this.messages.map((msg) => {
      const isUnread = !this.readMessages.has(msg.id);
      const time = this.formatTime(msg.createdAt);
      const from = msg.from?.address || msg.from?.name || 'Unknown';
      const subject = msg.subject || '(No Subject)';
      const preview = msg.intro || '';

      return `
        <div class="message-item ${isUnread ? 'unread' : ''}" data-id="${msg.id}" onclick="app.openMessage('${msg.id}')">
          <div class="msg-header">
            <span class="msg-sender">${this.escapeHtml(from)}</span>
            <span class="msg-time">${time}</span>
          </div>
          <div class="msg-subject">${this.escapeHtml(subject)}</div>
          <div class="msg-preview">${this.escapeHtml(preview)}</div>
        </div>
      `;
    }).join('');
  }

  /* ---- Open Message ---- */
  async openMessage(id) {
    this.readMessages.add(id);
    this.renderMessages();

    try {
      const msg = await this.getMessage(id);
      const from = msg.from?.address || msg.from?.name || 'Unknown';
      const date = this.formatDate(msg.createdAt);

      this.els.modalSubject.textContent = msg.subject || '(No Subject)';
      this.els.modalFrom.textContent = from;
      this.els.modalDate.textContent = date;

      if (msg.html && msg.html.length > 0) {
        const htmlContent = msg.html.join('');
        this.els.modalBody.innerHTML = `<div class="email-html-content">${htmlContent}</div>`;
      } else {
        this.els.modalBody.textContent = msg.text || '(Empty email)';
      }

      this.els.modalOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';

    } catch (err) {
      console.error('Failed to load message:', err);
      this.showToast('⚠️', 'Failed to load email content');
    }
  }

  closeModal() {
    this.els.modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  /* ---- Copy Email ---- */
  async copyEmail() {
    if (!this.email) return;

    try {
      await navigator.clipboard.writeText(this.email);
      this.els.copyBtn.classList.add('copied');
      this.els.copyBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        Copied!
      `;
      this.showToast('✅', 'Email address copied!');

      setTimeout(() => {
        this.els.copyBtn.classList.remove('copied');
        this.els.copyBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          Copy
        `;
      }, 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = this.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      this.showToast('✅', 'Email address copied!');
    }
  }

  /* ---- Auto Refresh ---- */
  startAutoRefresh() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
    this.refreshInterval = setInterval(() => this.fetchMessages(), 5000);
  }

  /* ---- UI Helpers ---- */
  setEmailLoading(loading) {
    if (loading) {
      this.els.emailText.textContent = 'Generating new address...';
      this.els.emailText.classList.add('loading');
    } else {
      this.els.emailText.classList.remove('loading');
    }
  }

  showError(message) {
    this.els.errorText.textContent = message;
    this.els.errorBanner.style.display = 'flex';
  }

  hideError() {
    this.els.errorBanner.style.display = 'none';
  }

  showToast(icon, message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${this.escapeHtml(message)}</span>`;
    this.els.toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4000);
  }

  /* ---- Utilities ---- */
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  formatTime(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = (now - date) / 1000;

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleDateString();
  }

  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

// Initialize
const app = new TempMailApp();
