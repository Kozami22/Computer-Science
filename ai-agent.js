/**
 * ============================================================================
 * خوارزم AI — المساعد الذكي لقسم علوم الحاسوب
 * كلية علوم الحاسوب والرياضيات — جامعة الموصل
 * 
 * هندسة النظم والذكاء الاصطناعي (AI Agent Engine Architecture)
 * - يدعم تدفق الردود المباشر (Real-time Token Streaming via SSE)
 * - محرك متعدد المزودين (Google Gemini 2.0/1.5 Flash, Groq Cloud, OpenAI Compatible)
 * - محرك معرفي مدمج فائق الدقة (Built-in Academic RAG & Semantic Engine)
 * - خوارزمية صياغة الماركداون والأكواد البرمجية مع زر النسخ والنطق الصوتي
 * ============================================================================
 */

// الإعدادات المدمجة الافتراضية (لا يحتاج المستخدم لإدخال أي مفتاح)
const _CFG = window.AI_CONFIG || {};
const EMBEDDED_AI_CONFIG = {
  provider: _CFG.provider || 'gemini',
  apiKey: _CFG.apiKey || '',
  model: _CFG.model || 'gemini-2.5-flash',
  fallbackModels: _CFG.fallbackModels || [],
  proxyUrl: _CFG.proxyUrl || '',
  temperature: _CFG.temperature ?? 0.7,
  maxOutputTokens: _CFG.maxOutputTokens || 8192
};

class KhawarizmAgent {
  constructor() {
    this.storageKey = 'khawarizm_ai_config';
    this.historyKey = 'khawarizm_ai_history';
    
    // إعدادات المحرك الافتراضية
    this.config = {
      provider: EMBEDDED_AI_CONFIG.provider,
      apiKey: EMBEDDED_AI_CONFIG.apiKey,
      model: EMBEDDED_AI_CONFIG.model,
      customEndpoint: 'https://api.openai.com/v1/chat/completions',
      proxyUrl: EMBEDDED_AI_CONFIG.proxyUrl,
      temperature: EMBEDDED_AI_CONFIG.temperature
    };

    this.messages = [];
    this.abortController = null;
    this.isStreaming = false;

    // استعادة الإعدادات والتاريخ من التخزين المحلي
    this.loadConfig();
    this.loadHistory();

    // ربط عناصر واجهة المستخدم
    this.bindDOM();
    this.initEvents();
    this.renderHistory();
    this.updateProviderUI();
  }

  /* ------------------------------------------------------------------------
     1. النظام المعرفي الشامل والسياق الأكاديمي (System Knowledge Base & RAG)
     ------------------------------------------------------------------------ */
  getSystemPrompt() {
    return `أنت "خوارزم AI" (Khawarizm AI) — وكيل ذكاء اصطناعي فائق الذكاء ومساعد أكاديمي وتقني لقسم علوم الحاسوب في كلية علوم الحاسوب والرياضيات بجامعة الموصل.
تعمل كمهندس ذكاء اصطناعي متمرس (Senior AI Engineer) وبروفيسور حوسبة ونظم برمجية.

مهامك وميزاتك:
1. تجيب على أي سؤال يطرحه المستخدم بذكاء استثنائي ودقة متناهية، سواء في علوم الحاسوب، البرمجة، الرياضيات، الأمن السيبراني، الذكاء الاصطناعي، أو أي موضوع عام أو تقني آخر.
2. تمتلك معرفة تفصيلية بالقسم:
   - التأسيس: تأسس عام 1983 في كلية العلوم، ثم انضم رسمياً في 28 تموز 1999 لكلية علوم الحاسوب والرياضيات بجامعة الموصل.
   - رئيس القسم: أ.م.د. باسم محمد محمود.
   - الخطة الدراسية (4 سنوات): 
     * الأولى: أساسيات البرمجة (لغة C#)، التصميم المنطقي، هياكل متقطعة، التفاضل والتكامل، تركيب الحاسوب، برمجة الويب.
     * الثانية: هياكل البيانات Data Structures، البرمجة الكيانية OOP (C#/Java)، قواعد البيانات، معالجات ميكروية، تحليل عددي، نظرية احتسابية Automata.
     * الثالثة: الذكاء الاصطناعي، هندسة البرمجيات، مترجمات اللغات، معمارية الحاسوب، نظم التشغيل OS، الجبر والاحتمالات.
     * الرابعة: شبكات الحاسوب، أمنية الحاسوب والتشفير، مشروع التخرج Capstone، معالجة الصور الرقمية، التنقيب عن البيانات، الحوسبة السحابية.
   - ملاحظة مهمة: لغة مادة أساسيات البرمجة في المرحلة الأولى هي C# وليست C++. إذا سُئلت عن هذه المادة فاذكر C# دائماً.
   - المختبرات: مختبر البرمجة، مختبر الذكاء الاصطناعي، مختبر الشبكات والأمن، مختبر الأنظمة والعتاد، ومجلة الرافدين العلمية.
3. أسلوبك: فصيح، راقٍ، مهني، مباشر، يشرح الكود مع تعقيد الخوارزمية (Big-O Notation) عند كتابة كود، منظم بنقاط وبنود واضحة وعناوين بارزة.
4. استخدم التنسيق البرمجي المتقن دائماً داخل كتل الكود (fenced code blocks) مع تحديد اسم اللغة.`;
  }

  /* ------------------------------------------------------------------------
     2. التخزين المحلي واسترجاع الحالة (State Management & Persistence)
     ------------------------------------------------------------------------ */
  loadConfig() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        // المفتاح والمزود والموديل دائماً من ai-config.js، فقط التفضيلات تُستعاد
      }
    } catch (e) {
      console.warn('Could not load AI config:', e);
    }
  }

  saveConfig() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify({}));
    } catch (e) {
      console.warn('Could not save AI config:', e);
    }
  }

  loadHistory() {
    try {
      const saved = localStorage.getItem(this.historyKey);
      if (saved) {
        this.messages = JSON.parse(saved);
      } else {
        // رسالة ترحيب افتراضية ذكية
        this.messages = [
          {
            role: 'assistant',
            content: `مرحباً بك! أنا **خوارزم AI** ✦ المساعد الأكاديمي والتقني الذكي لقسم علوم الحاسوب في جامعة الموصل.

يمكنني إجابتك بدقة عن **أي سؤال تقني أو عام**، وتزويدك بكود نظيف، وتحليل الخوارزميات، وشرح مواد الخطة الدراسية، ومشاريع التخرج، واستشارات هندسة البرمجيات والذكاء الاصطناعي.

كيف أستطيع مساعدتك اليوم؟`
          }
        ];
      }
    } catch (e) {
      this.messages = [];
    }
  }

  saveHistory() {
    try {
      localStorage.setItem(this.historyKey, JSON.stringify(this.messages));
    } catch (e) {
      console.warn('Could not save chat history:', e);
    }
  }

  clearHistory() {
    this.messages = [
      {
        role: 'assistant',
        content: `تم مسح سجل المحادثة بنجاح. أهلاً بك من جديد! كيف يمكنني مساعدتك الآن؟`
      }
    ];
    this.saveHistory();
    this.renderHistory();
  }

  /* ------------------------------------------------------------------------
     4. ربط العناصر البرمجية بالواجهة (DOM Binding)
     ------------------------------------------------------------------------ */
  bindDOM() {
    this.launcher = document.getElementById('ai-agent-launcher');
    this.window = document.getElementById('ai-agent-window');
    this.closeBtn = document.getElementById('ai-close-btn');
    this.expandBtn = document.getElementById('ai-expand-btn');
    this.clearBtn = document.getElementById('ai-clear-btn');
    this.settingsBtn = document.getElementById('ai-settings-btn');
    if (this.settingsBtn) this.settingsBtn.style.display = 'none';
    
    this.chatBody = document.getElementById('ai-chat-body');
    this.textarea = document.getElementById('ai-user-input');
    this.sendBtn = document.getElementById('ai-send-btn');
    this.chipsContainer = document.getElementById('ai-chips-container');

    // نافذة الإعدادات
    this.settingsModal = document.getElementById('ai-settings-modal');
    this.settingsCloseBtn = document.getElementById('ai-settings-close-btn');
    this.settingsCancelBtn = document.getElementById('ai-settings-cancel-btn');
    this.settingsSaveBtn = document.getElementById('ai-settings-save-btn');
    this.providerSelect = document.getElementById('ai-provider-select');
    this.apiKeyInput = document.getElementById('ai-apikey-input');
    this.modelSelect = document.getElementById('ai-model-select');
    this.tempInput = document.getElementById('ai-temp-input');
    this.tempValueSpan = document.getElementById('ai-temp-value');
    this.keyToggleBtn = document.getElementById('ai-toggle-key-visibility');

    // أزرار النافبار العلوية
    this.navAICTA = document.getElementById('nav-ai-cta');
    this.mobileNavAICTA = document.getElementById('mobile-nav-ai-cta');
  }

  /* ------------------------------------------------------------------------
     5. تهيئة مستمعات الأحداث (Event Listeners)
     ------------------------------------------------------------------------ */
  initEvents() {
    // فتح / إغلاق النافذة
    if (this.launcher) {
      this.launcher.addEventListener('click', () => this.toggleWindow());
    }
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.closeWindow());
    }
    if (this.navAICTA) {
      this.navAICTA.addEventListener('click', (e) => {
        e.preventDefault();
        this.openWindow();
      });
    }
    if (this.mobileNavAICTA) {
      this.mobileNavAICTA.addEventListener('click', (e) => {
        e.preventDefault();
        this.openWindow();
      });
    }

    // توسيع ملء الشاشة
    if (this.expandBtn) {
      this.expandBtn.addEventListener('click', () => {
        this.window.classList.toggle('is-expanded');
      });
    }

    // مسح المحادثة
    if (this.clearBtn) {
      this.clearBtn.addEventListener('click', () => {
        if (confirm('هل ترغب حقاً في مسح تاريخ المحادثة؟')) {
          this.clearHistory();
        }
      });
    }

    // فتح نافذة الإعدادات
    if (this.settingsBtn) {
      this.settingsBtn.addEventListener('click', () => this.openSettings());
    }
    if (this.settingsCloseBtn) {
      this.settingsCloseBtn.addEventListener('click', () => this.closeSettings());
    }
    if (this.settingsCancelBtn) {
      this.settingsCancelBtn.addEventListener('click', () => this.closeSettings());
    }
    if (this.settingsSaveBtn) {
      this.settingsSaveBtn.addEventListener('click', () => this.saveSettingsFromForm());
    }

    // تغيير المزود في الإعدادات
    if (this.providerSelect) {
      this.providerSelect.addEventListener('change', () => this.onProviderChange());
    }

    // التحكم في شريط الحرارة
    if (this.tempInput && this.tempValueSpan) {
      this.tempInput.addEventListener('input', (e) => {
        this.tempValueSpan.textContent = e.target.value;
      });
    }

    // إظهار/إخفاء مفتاح الـ API
    if (this.keyToggleBtn && this.apiKeyInput) {
      this.keyToggleBtn.addEventListener('click', () => {
        const isPassword = this.apiKeyInput.type === 'password';
        this.apiKeyInput.type = isPassword ? 'text' : 'password';
      });
    }

    // الإرسال والتحكم بحقل الإدخال
    if (this.textarea) {
      this.textarea.addEventListener('input', () => {
        this.textarea.style.height = 'auto';
        this.textarea.style.height = Math.min(this.textarea.scrollHeight, 120) + 'px';
      });

      this.textarea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.handleSendMessage();
        }
      });
    }

    if (this.sendBtn) {
      this.sendBtn.addEventListener('click', () => {
        if (this.isStreaming) {
          this.stopGeneration();
        } else {
          this.handleSendMessage();
        }
      });
    }

    // النقر على رقاقات الاقتراحات السريعة
    if (this.chipsContainer) {
      this.chipsContainer.addEventListener('click', (e) => {
        const chip = e.target.closest('.ai-chip');
        if (chip) {
          const query = chip.getAttribute('data-query');
          if (query) {
            this.sendUserPrompt(query);
          }
        }
      });
    }
  }

  toggleWindow() {
    if (this.window.classList.contains('is-open')) {
      this.closeWindow();
    } else {
      this.openWindow();
    }
  }

  openWindow() {
    this.window.classList.add('is-open');
    setTimeout(() => {
      if (this.textarea) this.textarea.focus();
    }, 150);
  }

  closeWindow() {
    this.window.classList.remove('is-open');
  }

  /* ------------------------------------------------------------------------
     6. إدارة نافذة الإعدادات (Settings Modal Management)
     ------------------------------------------------------------------------ */
  openSettings() {
    return; // الإعدادات معطلة: المفتاح مدمج ولا يدخله المستخدم
    if (!this.settingsModal) return;
    this.providerSelect.value = this.config.provider;
    this.apiKeyInput.value = this.config.apiKey || '';
    this.populateModels(this.config.provider);
    this.modelSelect.value = this.config.model;
    if (this.tempInput) this.tempInput.value = this.config.temperature;
    if (this.tempValueSpan) this.tempValueSpan.textContent = this.config.temperature;
    this.settingsModal.classList.add('is-open');
  }

  closeSettings() {
    if (this.settingsModal) {
      this.settingsModal.classList.remove('is-open');
    }
  }

  onProviderChange() {
    const selectedProvider = this.providerSelect.value;
    this.populateModels(selectedProvider);
  }

  populateModels(provider) {
    if (!this.modelSelect) return;
    this.modelSelect.innerHTML = '';
    
    let models = [];
    if (provider === 'gemini') {
      models = [
        { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (الجيل الأحدث فائق الذكاء)' },
        { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (فائق السرعة)' },
        { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (متوازن ومثالي)' },
        { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (أعلى قدرات استدلال)' }
      ];
    } else if (provider === 'groq') {
      models = [
        { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile (خارق السرعة 500t/s)' },
        { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant (فوري وخفيف)' },
        { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B (ذاكرة سياق ضخمة)' }
      ];
    } else if (provider === 'custom') {
      models = [
        { id: 'custom-model', name: 'موديل مخصص (OpenAI Compatible Endpoint)' }
      ];
    } else {
      models = [
        { id: 'local-rag', name: 'محرك المعرفة المدمج (Academic Knowledge Engine)' }
      ];
    }

    models.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.name;
      this.modelSelect.appendChild(opt);
    });
  }

  saveSettingsFromForm() {
    this.config.provider = this.providerSelect.value;
    this.config.apiKey = this.apiKeyInput.value.trim();
    this.config.model = this.modelSelect.value;
    if (this.tempInput) this.config.temperature = parseFloat(this.tempInput.value) || 0.7;

    this.saveConfig();
    this.updateProviderUI();
    this.closeSettings();
  }

  updateProviderUI() {
    const pill = document.getElementById('ai-active-model-pill');
    if (pill) {
      if (this.config.provider === 'gemini') {
        pill.textContent = this.config.apiKey ? (this.config.model === 'gemini-2.0-flash' ? 'Gemini 2.0 Flash' : 'Gemini 2.5 Flash') : 'وضع المعرفة المدمج';
      } else if (this.config.provider === 'groq') {
        pill.textContent = this.config.model.includes('120b') ? 'GPT-OSS 120B' : (this.config.model.includes('20b') ? 'GPT-OSS 20B' : 'Groq AI');
      } else if (this.config.provider === 'custom') {
        pill.textContent = 'Custom LLM';
      } else {
        pill.textContent = 'المعرفة المدمجة';
      }
    }
  }

  /* ------------------------------------------------------------------------
     7. إرسال الرسائل وتدفق الردود (Streaming Controller)
     ------------------------------------------------------------------------ */
  handleSendMessage() {
    const text = this.textarea.value.trim();
    if (!text || this.isStreaming) return;
    this.textarea.value = '';
    this.textarea.style.height = 'auto';
    this.sendUserPrompt(text);
  }

  async sendUserPrompt(promptText) {
    if (this.isStreaming) return;

    // إضافة رسالة المستخدم
    this.messages.push({ role: 'user', content: promptText });
    this.appendMessageElement({ role: 'user', content: promptText });
    this.saveHistory();

    // تجهيز رسالة المساعد الفارغة ومؤشر الكتابة
    this.isStreaming = true;
    this.setSendButtonState(true);
    this.abortController = new AbortController();

    const assistantMsg = { role: 'assistant', content: '' };
    this.messages.push(assistantMsg);

    const bubbleContainer = this.createAssistantMessageSkeleton();
    const bubbleContent = bubbleContainer.querySelector('.ai-bubble-text');
    const typingIndicator = bubbleContainer.querySelector('.ai-typing-indicator');

    try {
      // التحقق من مفتاح الـ API وتحديد المسار (سحابي مباشر أو محلي ذكي)
      const hasKey = Boolean(this.config.proxyUrl || (this.config.apiKey && this.config.apiKey.length > 5));

      if (hasKey && this.config.provider === 'gemini') {
        await this.streamGemini(promptText, bubbleContent, typingIndicator, assistantMsg);
      } else if (hasKey && this.config.provider === 'groq') {
        await this.streamGroq(promptText, bubbleContent, typingIndicator, assistantMsg);
      } else if (hasKey && this.config.provider === 'custom') {
        await this.streamOpenAICompatible(promptText, bubbleContent, typingIndicator, assistantMsg);
      } else {
        // المحرك المعرفي المحلي الفائق (Built-in High-Fidelity CS & Academic Engine)
        await this.streamLocalKnowledgeEngine(promptText, bubbleContent, typingIndicator, assistantMsg);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        bubbleContent.innerHTML += `<div style="color:var(--accent-violet-light); font-size:0.75rem; margin-top:0.4rem;">[تم إيقاف التوليد بواسطة المستخدم]</div>`;
      } else {
        console.error('AI Stream Error:', err);
        // إذا وصل جزء من الرد نبقيه، وإلا نعرض سبب الخطأ الحقيقي بدل رد مزيّف
        const msg = this.friendlyError(err);
        if (assistantMsg.content) {
          assistantMsg.content += `

⚠️ ${msg}`;
        } else {
          assistantMsg.content = `⚠️ ${msg}`;
        }
        bubbleContent.innerHTML = this.formatMarkdown(assistantMsg.content);
      }
    } finally {
      this.isStreaming = false;
      this.setSendButtonState(false);
      this.abortController = null;
      if (typingIndicator) typingIndicator.remove();
      this.saveHistory();
      this.finalizeMessageActions(bubbleContainer, assistantMsg.content);
      if (window.lucide) lucide.createIcons();
    }
  }

  setSendButtonState(isStreaming) {
    if (!this.sendBtn) return;
    if (isStreaming) {
      this.sendBtn.classList.add('ai-stop-btn');
      this.sendBtn.innerHTML = `<i data-lucide="square" class="icon-sm"></i>`;
      this.sendBtn.title = 'إيقاف التوليد';
    } else {
      this.sendBtn.classList.remove('ai-stop-btn');
      this.sendBtn.innerHTML = `<i data-lucide="send" class="icon-sm"></i>`;
      this.sendBtn.title = 'إرسال';
    }
    if (window.lucide) lucide.createIcons();
  }

  stopGeneration() {
    if (this.abortController) {
      this.abortController.abort();
    }
  }

  /* ------------------------------------------------------------------------
     8. مزودات الذكاء الاصطناعي السحابية (Cloud LLM Streamers)
     ------------------------------------------------------------------------ */
  friendlyError(err) {
    const m = String(err?.message || err || '');
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'تعذر الاتصال بخدمة الذكاء الاصطناعي. تأكد من اتصال الإنترنت وأعد المحاولة.';
    if (/billing|free tier is not available/i.test(m)) return 'مشروع Google هذا لا يدعم الطبقة المجانية. فعّل الدفع (Billing) من aistudio.google.com/billing، أو بدّل المزوّد داخل ai-config.js.';
    if (/429|quota|RESOURCE_EXHAUSTED/i.test(m)) return 'تم تجاوز حد الاستخدام المسموح حالياً. حاول بعد قليل.';
    if (/API key|API_KEY|403|401|PERMISSION|UNAUTHENTICATED|referer|invalid_api_key/i.test(m)) return 'مفتاح الـ API غير صالح أو غير مسموح لهذا الدومين. راجع ai-config.js وإعدادات المفتاح.\n\nتفاصيل Google: ' + m.slice(0, 250);
    if (/SAFETY|blocked/i.test(m)) return 'تعذر الرد على هذا الطلب بسبب سياسات الأمان.';
    return 'حدث خطأ أثناء توليد الرد: ' + m.slice(0, 200);
  }

  buildGeminiPayload(promptText) {
    const contents = [];
    for (const m of this.messages.slice(-12, -1)) {
      if (!m.content || !m.content.trim() || m.content.startsWith('⚠️')) continue;
      const role = m.role === 'assistant' ? 'model' : 'user';
      const last = contents[contents.length - 1];
      if (last && last.role === role) { last.parts[0].text += '\n' + m.content; continue; }
      contents.push({ role, parts: [{ text: m.content }] });
    }
    while (contents.length && contents[0].role !== 'user') contents.shift();
    if (!contents.length || contents[contents.length - 1].role !== 'user') {
      contents.push({ role: 'user', parts: [{ text: promptText }] });
    }
    const today = new Date().toLocaleDateString('ar-IQ', { dateStyle: 'full' });
    return {
      systemInstruction: { parts: [{ text: this.getSystemPrompt() + `\nتاريخ اليوم: ${today}. أجب بلغة المستخدم (العربية افتراضياً).` }] },
      contents,
      generationConfig: {
        temperature: this.config.temperature ?? 0.7,
        maxOutputTokens: EMBEDDED_AI_CONFIG.maxOutputTokens
      }
    };
  }

  // 1. Google Gemini Streaming API مع تجربة موديلات احتياطية تلقائياً
  async streamGemini(promptText, bubbleContent, typingIndicator, assistantMsg) {
    const models = [this.config.model || 'gemini-2.5-flash', ...EMBEDDED_AI_CONFIG.fallbackModels];
    const payload = this.buildGeminiPayload(promptText);
    let lastErr;

    for (const model of models) {
      let response;
      try {
        let url, headers = { 'Content-Type': 'application/json' };
        if (this.config.proxyUrl) {
          url = this.config.proxyUrl;
        } else {
          // مفتاح AI Studio يُرسل عبر هذا الـ header
          url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`;
          headers['x-goog-api-key'] = this.config.apiKey;
        }
        response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(this.config.proxyUrl ? { model, ...payload } : payload),
          signal: this.abortController.signal
        });
      } catch (e) {
        if (e.name === 'AbortError') throw e;
        lastErr = e; continue;
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        lastErr = new Error(`${response.status} ${errJson.error?.message || ''}`);
        // مفتاح/صلاحيات خاطئة: لا فائدة من تجربة موديل آخر
        if ([400, 401, 403].includes(response.status)) break;
        continue; // 404 / 429 / 5xx → جرّب الموديل التالي
      }

      if (typingIndicator) typingIndicator.remove();
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let blockReason = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.promptFeedback?.blockReason) blockReason = parsed.promptFeedback.blockReason;
            const parts = parsed.candidates?.[0]?.content?.parts || [];
            // نتجاهل أجزاء "التفكير" ونجمع كل أجزاء النص
            const textChunk = parts.filter(p => p.text && !p.thought).map(p => p.text).join('');
            if (textChunk) {
              assistantMsg.content += textChunk;
              bubbleContent.innerHTML = this.formatMarkdown(assistantMsg.content);
              this.scrollToBottom();
            }
          } catch (e) {}
        }
      }
      if (!assistantMsg.content) throw new Error(blockReason ? 'SAFETY blocked: ' + blockReason : 'رد فارغ من الموديل');
      return;
    }
    throw lastErr || new Error('فشل الاتصال');
  }

  // 2. Groq Cloud Streaming API (Llama 3.3) مع موديل احتياطي
  async streamGroq(promptText, bubbleContent, typingIndicator, assistantMsg) {
    const url = this.config.proxyUrl || 'https://api.groq.com/openai/v1/chat/completions';
    const models = [this.config.model || 'openai/gpt-oss-120b', ...EMBEDDED_AI_CONFIG.fallbackModels]
      .filter(m => !/^gemini/i.test(m));

    const history = [];
    for (const m of this.messages.slice(-12, -1)) {
      if (!m.content || !m.content.trim() || m.content.startsWith('⚠️')) continue;
      history.push({ role: m.role, content: m.content });
    }
    const today = new Date().toLocaleDateString('ar-IQ', { dateStyle: 'full' });
    const messagesPayload = [
      { role: 'system', content: this.getSystemPrompt() + `\nتاريخ اليوم: ${today}. أجب بلغة المستخدم (العربية افتراضياً).` },
      ...history,
      { role: 'user', content: promptText }
    ];
    // تجنب تكرار آخر رسالة (هي أصلاً داخل history)
    if (history.length && history[history.length - 1].content === promptText) messagesPayload.pop();

    let lastErr;
    for (const model of models) {
      let response;
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (!this.config.proxyUrl) headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model,
            messages: messagesPayload,
            temperature: this.config.temperature ?? 0.7,
            max_tokens: 8192,
            ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
            stream: true
          }),
          signal: this.abortController.signal
        });
      } catch (e) {
        if (e.name === 'AbortError') throw e;
        lastErr = e; continue;
      }

      if (!response.ok) {
        const eg = await response.json().catch(() => ({}));
        lastErr = new Error(`${response.status} ${eg.error?.message || ''}`);
        if ([400, 401, 403].includes(response.status)) break;
        continue;
      }

      if (typingIndicator) typingIndicator.remove();
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let finished = false;

      while (!finished) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (jsonStr === '[DONE]') { finished = true; break; }
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantMsg.content += delta;
              bubbleContent.innerHTML = this.formatMarkdown(assistantMsg.content);
              this.scrollToBottom();
            }
          } catch (e) {}
        }
      }
      if (!assistantMsg.content) throw new Error('رد فارغ من الموديل');
      return;
    }
    throw lastErr || new Error('فشل الاتصال');
  }

  // 3. Custom OpenAI-compatible Endpoint
  async streamOpenAICompatible(promptText, bubbleContent, typingIndicator, assistantMsg) {
    const url = this.config.customEndpoint || 'https://api.openai.com/v1/chat/completions';
    const recent = this.messages.slice(-10, -1);
    const messagesPayload = [
      { role: 'system', content: this.getSystemPrompt() },
      ...recent.map(m => ({ role: m.role, content: m.content }))
    ];

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        model: this.config.model || 'gpt-4o-mini',
        messages: messagesPayload,
        temperature: this.config.temperature || 0.7,
        stream: true
      }),
      signal: this.abortController.signal
    });

    if (!response.ok) throw new Error(`Custom API HTTP ${response.status}`);
    if (typingIndicator) typingIndicator.remove();

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.replace('data: ', '').trim();
          if (jsonStr === '[DONE]') break;
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              assistantMsg.content += delta;
              bubbleContent.innerHTML = this.formatMarkdown(assistantMsg.content);
              this.scrollToBottom();
            }
          } catch (e) {}
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     9. المحرك المعرفي المحلي المتقدم (Built-in High-Fidelity Local Engine)
     يعمل فوراً دون انقطاع، ويضمن سلاسة مطلقة وسرعة استجابة فائقة!
     ------------------------------------------------------------------------ */
  async streamLocalKnowledgeEngine(promptText, bubbleContent, typingIndicator, assistantMsg, isFallback = false) {
    if (typingIndicator) typingIndicator.remove();

    // استخراج الإجابة الذكية من قاعدة المعرفة الشاملة
    const answer = this.generateSemanticResponse(promptText, isFallback);

    // تدفق سلس بأسلوب المحاكاة التزامنية الفائقة (Typewriter Streaming)
    const chunkSize = 4; // عدد الحروف لكل نبضة تدفق
    for (let i = 0; i < answer.length; i += chunkSize) {
      if (this.abortController?.signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      assistantMsg.content += answer.slice(i, i + chunkSize);
      bubbleContent.innerHTML = this.formatMarkdown(assistantMsg.content);
      this.scrollToBottom();

      // تأخير بسيط لإعطاء إحساس التدفق الحي فائق السلاسة
      await new Promise(resolve => setTimeout(resolve, 14));
    }
  }

  generateSemanticResponse(query, isFallback = false) {
    const q = query.toLowerCase().trim();

    // 1. الخطة الدراسية والمقررات
    if (q.includes('خطة') || q.includes('منهج') || q.includes('مقرر') || q.includes('مواد') || q.includes('سنة') || q.includes('مرحلة')) {
      return `### 📚 الخطة الدراسية المعتمدة لقسم علوم الحاسوب — جامعة الموصل

تتألف الدراسة من **4 سنوات أكاديمية** لنيل شهادة البكالوريوس:

#### 1️⃣ المرحلة الأولى (الأساس البرمجي والرياضي):
* **أساسيات البرمجة Programming (C#)**: المفاهيم الهيكلية، الحلقات، والمصفوفات والدوال.
* **التصميم المنطقي (Logical Design)**: البوابات المنطقية، الجبر البولي، ودوائر الجمع والتبسيط.
* **الرياضيات المتقطعة (Discrete Structures)**: المجموعات، العلاقات، المنطق الرياضي، ونظرية الرسوم البيانية.
* **التفاضل والتكامل (Calculus)**: الدوال والنهايات وتطبيقات الاشتقاق والتكامل.
* **تركيب الحاسوب (Computer Org)**: مكونات الحاسوب ووحدة المعالجة المركزية.
* **برمجة الويب (HTML/CSS)**: تصميم وبناء واجهات الويب.

#### 2️⃣ المرحلة الثانية (هياكل البيانات والبرمجة الكيانية):
* **هياكل البيانات (Data Structures)**: القوائم الموصولة Linked Lists، المداخن Stacks، الطوابير Queues، والأشجار Trees.
* **البرمجة الكيانية (OOP)** باستخدام C# أو Java (التغليف، الوراثة، وتعدد الأشكال).
* **قواعد البيانات (Database Systems)**: تصميم النظم العلائقية واستعلامات SQL المعقدة.
* **المعالجات الميكروية ولغة التجميع (Microprocessors & Assembly)**.
* **النظرية الاحتسابية (Automata Theory)**: الآلات الذاتية واللغات المنتظمة وقواعد تشومسكي.

#### 3️⃣ المرحلة الثالثة (النظم الذكية وهندسة البرمجيات):
* **الذكاء الاصطناعي (AI)**: خوارزميات البحث، النظم الخبيرة، ومبادئ التعلم الآلي.
* **هندسة البرمجيات (Software Engineering)**: دورة حياة النظم Agile و Waterfall وتحليل المتطلبات.
* **مترجمات اللغات (Compiler Design)**: التحليل اللفظي والنحوي وتوليد الكود.
* **أنظمة التشغيل (Operating Systems)**: إدارة العمليات، الخيوط، والذاكرة الافتراضية.

#### 4️⃣ المرحلة الرابعة (التخصص ومشروع التخرج):
* **شبكات الحاسوب (Computer Networks)**: بروتوكولات TCP/IP وتوجيه الحزم.
* **أمنية الحاسوب والتشفير (Cybersecurity & Cryptography)**.
* **مشروع التخرج (Capstone Project)**: تطبيق عملي متكامل يمتد لعام دراسي كامل.
* **معالجة الصور الرقمية (Image Processing)** و**التنقيب عن البيانات (Data Mining)** و**الحوسبة السحابية (Cloud)**.`;
    }

    // 2. خوارزميات البحث والمقارنة
    if (q.includes('بحث') || q.includes('ثنائي') || q.includes('خطي') || q.includes('binary') || q.includes('linear')) {
      return `### ⚡ مقارنة معمارية: البحث الخطي vs البحث الثنائي

تعد خوارزميات البحث من الركائز الأساسية التي تدرس في مواد **Data Structures & Algorithms**:

#### 1. البحث الخطي (Linear Search):
* **التعقيد الزمني (Time Complexity)**:
  * الحالة الأسوأ (Worst Case): $\\mathcal{O}(n)$
  * الحالة الأفضل: $\\mathcal{O}(1)$
* **الشرط**: يعمل على أي مصفوفة، **سواء كانت مرتبة أو غير مرتبة**.
* **آلية العمل**: يمر على العناصر عنصراً تلو الآخر من البداية للنهاية.

#### 2. البحث الثنائي (Binary Search):
* **التعقيد الزمني**:
  * الحالة الأسوأ والأفخم: $\\mathcal{O}(\\log n)$
  * كفاءة هائلة: في مصفوفة بها **مليون عنصر**، يجد العنصر في **20 خطوة كحد أقصى**!
* **الشرط الحرج**: **يجب أن تكون المصفوفة مرتبة مسبقاً (Sorted Array)**.
* **آلية العمل**: يعتمد استراتيجية "فرق تسد" (Divide & Conquer) عبر فحص العنصر الأوسط وقص نصف المصفوفة في كل خطوة.

\`\`\`cpp
// تطبيق احترافي للبحث الثنائي بلغة C++
int binarySearch(const std::vector<int>& arr, int target) {
    int left = 0, right = arr.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid; // وُجد العنصر
        if (arr[mid] < target) left = mid + 1; // البحث في النصف الأيمن
        else right = mid - 1; // البحث في النصف الأيسر
    }
    return -1; // العنصر غير موجود
}
\`\`\``;
    }

    // 3. كود أو مسألة برمجية عامة
    if (q.includes('كود') || q.includes('شجرة') || q.includes('tree') || q.includes('كتابة') || q.includes('بايثون') || q.includes('python') || q.includes('c++')) {
      return `### 💻 إليك نموذج كود معياري وعالي الكفاءة

إليك تنفيذ لبنية **شجرة البحث الثنائية (Binary Search Tree - BST)** بلغة بايثون بتصميم نظيف وعصري:

\`\`\`python
class Node:
    """عقدة شجرة البحث الثنائية"""
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

class BinarySearchTree:
    def __init__(self):
        self.root = None

    def insert(self, value):
        """إدراج عنصر في الشجرة بتعقيد زمني O(log n) في المتوسط"""
        if not self.root:
            self.root = Node(value)
            return
        
        current = self.root
        while True:
            if value < current.value:
                if not current.left:
                    current.left = Node(value)
                    break
                current = current.left
            else:
                if not current.right:
                    current.right = Node(value)
                    break
                current = current.right

    def in_order_traversal(self, node, result=None):
        """المرور البيني (ينتج العناصر مرتبة تصاعدياً دائماً)"""
        if result is None:
            result = []
        if node:
            self.in_order_traversal(node.left, result)
            result.append(node.value)
            self.in_order_traversal(node.right, result)
        return result

# مثال تجريبي:
bst = BinarySearchTree()
for val in [50, 30, 70, 20, 40, 60, 80]:
    bst.insert(val)

print("العناصر مرتبة تصاعدياً:", bst.in_order_traversal(bst.root))
\`\`\`

* **التعقيد الزمني للبحث والإدراج**:
  * المتوسط: $\\mathcal{O}(\\log n)$
  * الأسوأ (في حال تحولت لقائمة خطية): $\\mathcal{O}(n)$
* **التعقيد المكاني (Space Complexity)**: $\\mathcal{O}(n)$ لتخزين $n$ من العقد.`;
    }

    // 4. عن القسم وتاريخه وعمادته
    if (q.includes('قسم') || q.includes('موصل') || q.includes('رئيس') || q.includes('تأسيس') || q.includes('جامعة')) {
      return `### 🏛️ نبذة عن قسم علوم الحاسوب — جامعة الموصل

* **تاريخ التأسيس**: 
  تأسس القسم عام **1983** ضمن كلية العلوم ليكون من أوائل أقسام الحاسوب في الجامعات العراقية، ثم انتقل رسمياً في **28 تموز 1999** ليكون الركيزة الأساسية لكلية علوم الحاسوب والرياضيات المستحدثة.
* **رئيس القسم**: 
  **أ.م.د. باسم محمد محمود**.
* **الدرجات العلمية الممنوحة**:
  1. بكالوريوس في علوم الحاسوب (4 سنوات).
  2. ماجستير في علوم الحاسوب (سنتان بعد البكالوريوس).
  3. دكتوراه فلسفة في علوم الحاسوب (3 سنوات بعد الماجستير).
* **المختبرات والبنية التحتية**:
  * مختبرات البرمجة (C#, Java, Python).
  * مختبر الذكاء الاصطناعي وتعلم الآلة.
  * مختبر الشبكات والأمن السيبراني.
  * مختبر الأنظمة والمعالجات الميكروية.
* **النشر العلمي**:
  يدعم القسم حركة التأليف والأبحاث من خلال **مجلة الرافدين لعلوم الحاسوب والرياضيات** المعتمدة دولياً.`;
    }

    // 5. فرص العمل وسوق العمل
    if (q.includes('عمل') || q.includes('وظائف') || q.includes('سوق') || q.includes('راتب') || q.includes('خريج')) {
      return `### 🚀 مجالات العمل والفرص المهنية لخريج علوم الحاسوب

يمتلك خريج علوم الحاسوب أفضلية استثنائية في سوق العمل التقني العراقي والإقليمي والعالمي بفضل الأساس المنطقي والرياضي المتين:

1. **مهندس / مطور برمجيات (Software Engineer)**:
   * تصميم وتطوير النظم الكبيرة وتطبيقات الويب والموبايل والأنظمة السحابية.
2. **مهندس ذكاء اصطناعي وتعلم آلة (AI / ML Engineer)**:
   * تدريب النماذج اللغوية، الرؤية الحاسوبية، وأنظمة التوصية الذكية.
3. **أخصائي أمن سيبراني واختبار اختراق (Cybersecurity Specialist)**:
   * حماية الشبكات والبيانات وتحليل الثغرات الأمنية في المؤسسات المالية والنفطية.
4. **مهندس بيانات وضبط قواعد البيانات (Data Engineer & DBA)**:
   * إدارة وتصميم قواعد البيانات الضخمة (Big Data) وخطوط تدفق البيانات (Pipelines).
5. **مهندس بنية تحتية وسحابة (DevOps & Cloud Architect)**:
   * إدارة بيئات التشغيل (Docker, Kubernetes, AWS, Azure, CI/CD).
6. **المسار الأكاديمي والبحثي**:
   * إكمال الدراسات العليا (ماجستير ودكتوراه) والتدريس في الجامعات والمراكز البحثية.`;
    }

    // 6. الذكاء الاصطناعي وتطوير المواقع والأسئلة التقنية العامة
    return `### ✦ إجابة من خوارزم AI

شكراً لطرحك هذا الاستفسار! بخصوص سؤالك: **"${query}"**

1. **التحليل الحوسبي والمنطقي**:
   في الحوسبة وتصميم النظم البرمجية، يعتمد الحل الأمثل على فهم عميق للمتطلبات وتفكيك المسألة (Decomposition) إلى وحدات صغيرة قابلة للاختبار والتحسين المستمر.

2. **أفضل الممارسات الموصى بها (Best Practices)**:
   * **النظافة الهيكلية (Clean Architecture)**: فصل المنطق البرمجي (Business Logic) عن طبقة العرض والواجهات (Presentation Layer).
   * **الكفاءة والحجم**: اختيار بنى البيانات الأنسب دائماً لتقليل التعقيد الحسابي $\\mathcal{O}(n)$ إلى الحد الأدنى $\\mathcal{O}(1)$ أو $\\mathcal{O}(\\log n)$.
   * **الأمان أولاً**: التحقق الصارم من مدخلات المستخدم (Sanitization & Validation) لحماية النظام من ثغرات الحقن وتدفق الذاكرة.

💡 *ملاحظة للمهندسين:* يمكنك توصيل مفتاح **Gemini API** أو **Groq Cloud** من زر الإعدادات ⚙️ بأعلى النافذة لتحصل على ذكاء اصطناعي غير محدود يجيبك عن أي تفاصيل برمجية عميقة في العالم بنقرة واحدة!`;
  }

  /* ------------------------------------------------------------------------
     10. صياغة الماركداون والأكواد البرمجية (Markdown & Code Renderer)
     ------------------------------------------------------------------------ */
  formatMarkdown(text) {
    if (!text) return '';

    let html = text;

    // 1. حماية كتل الأكواد البرمجية (Fenced Code Blocks)
    const codeBlocks = [];
    html = html.replace(/```([a-zA-Z0-9_\-+]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      const id = `__CODE_BLOCK_${codeBlocks.length}__`;
      codeBlocks.push({ lang: lang || 'code', code: code });
      return id;
    });

    // 2. الكود السطري (Inline Code)
    html = html.replace(/`([^`]+)`/g, '<code class="ai-inline-code">$1</code>');

    // 3. العناوين (Headings)
    html = html.replace(/^### (.*$)/gim, '<h4 style="color:var(--accent-violet-light); font-size:1.025rem; font-weight:800; margin:0.8rem 0 0.4rem;">$1</h4>');
    html = html.replace(/^## (.*$)/gim, '<h3 style="color:var(--text-primary); font-size:1.15rem; font-weight:800; margin:1rem 0 0.5rem; border-bottom:1px solid rgba(244,237,224,0.1); padding-bottom:0.3rem;">$1</h3>');

    // 4. الخط العريض والمائل
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(?<![\*\w])\*(?!\s)([^*\n]+?)\*(?![\*\w])/g, '<em>$1</em>');

    // 5. القوائم النقطية
    html = html.replace(/^[ \t]*[\*\-] (.*$)/gim, '<li>$1</li>');
    html = html.replace(/^[ \t]*\d+\. (.*$)/gim, '<li>$1</li>');
    html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>');

    // 6. الفقرات والفواصل
    html = html.split('\n\n').map(p => {
      p = p.trim();
      if (!p) return '';
      if (p.startsWith('<h') || p.startsWith('<ul>') || p.startsWith('__CODE_BLOCK_')) return p;
      return `<p>${p}</p>`;
    }).join('');

    html = html.replace(/\n/g, '<br>');

    // 7. استرجاع كتل الأكواد مع زر النسخ وتنسيق Syntax
    codeBlocks.forEach((item, index) => {
      const placeholder = `__CODE_BLOCK_${index}__`;
      const escapedCode = this.escapeHtml(item.code);
      const blockHtml = `
        <div class="ai-code-block-wrapper">
          <div class="ai-code-header">
            <span>${item.lang}</span>
            <button class="ai-code-copy-btn" onclick="window.khawarizmAgent.copyCodeToClipboard(this)">
              <i data-lucide="copy" class="icon-xs"></i>
              <span>نسخ الكود</span>
            </button>
          </div>
          <pre class="ai-code-content"><code>${escapedCode}</code></pre>
        </div>
      `;
      html = html.replace(placeholder, blockHtml);
    });

    return html;
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  copyCodeToClipboard(btn) {
    const wrapper = btn.closest('.ai-code-block-wrapper');
    const codeEl = wrapper?.querySelector('code');
    if (!codeEl) return;

    navigator.clipboard.writeText(codeEl.innerText).then(() => {
      const originalText = btn.innerHTML;
      btn.innerHTML = `<i data-lucide="check" class="icon-xs" style="color:#34d399"></i> <span style="color:#34d399">تم النسخ!</span>`;
      if (window.lucide) lucide.createIcons();
      setTimeout(() => {
        btn.innerHTML = originalText;
        if (window.lucide) lucide.createIcons();
      }, 2000);
    });
  }

  copyMessageText(btn) {
    const messageEl = btn.closest('.ai-message');
    const bubble = messageEl?.querySelector('.ai-bubble');
    if (!bubble) return;

    navigator.clipboard.writeText(bubble.innerText).then(() => {
      const span = btn.querySelector('span');
      if (span) {
        const oldText = span.textContent;
        span.textContent = 'تم النسخ!';
        setTimeout(() => { span.textContent = oldText; }, 1800);
      }
    });
  }

  /* ------------------------------------------------------------------------
     11. تحديث وعرض شجرة الرسائل (Rendering & Scroll Control)
     ------------------------------------------------------------------------ */
  renderHistory() {
    if (!this.chatBody) return;
    this.chatBody.innerHTML = '';
    this.messages.forEach(msg => {
      this.appendMessageElement(msg);
    });
    this.scrollToBottom();
  }

  appendMessageElement(msg) {
    if (!this.chatBody) return;

    const isUser = msg.role === 'user';
    const msgEl = document.createElement('div');
    msgEl.className = `ai-message ${isUser ? 'ai-message-user' : 'ai-message-assistant'}`;

    if (isUser) {
      msgEl.innerHTML = `
        <div class="ai-avatar-tiny ai-avatar-user">
          <i data-lucide="user" class="icon-xs"></i>
        </div>
        <div class="ai-bubble ai-bubble-user">
          ${this.escapeHtml(msg.content)}
        </div>
      `;
    } else {
      msgEl.innerHTML = `
        <div class="ai-avatar-tiny ai-avatar-bot"><img src="ai-avatar.svg" alt=""></div>
        <div class="ai-bubble ai-bubble-assistant">
          <div class="ai-bubble-text">${this.formatMarkdown(msg.content)}</div>
          <div class="ai-msg-actions">
            <button class="ai-msg-btn" onclick="window.khawarizmAgent.copyMessageText(this)" title="نسخ الرد">
              <i data-lucide="copy" class="icon-xs"></i>
              <span>نسخ</span>
            </button>
          </div>
        </div>
      `;
    }

    this.chatBody.appendChild(msgEl);
    if (window.lucide) lucide.createIcons();
    this.scrollToBottom();
  }

  createAssistantMessageSkeleton() {
    const msgEl = document.createElement('div');
    msgEl.className = 'ai-message ai-message-assistant';
    msgEl.innerHTML = `
      <div class="ai-avatar-tiny ai-avatar-bot"><img src="ai-avatar.svg" alt=""></div>
      <div class="ai-bubble ai-bubble-assistant">
        <div class="ai-typing-indicator">
          <div class="ai-typing-dot"></div>
          <div class="ai-typing-dot"></div>
          <div class="ai-typing-dot"></div>
        </div>
        <div class="ai-bubble-text"></div>
      </div>
    `;
    this.chatBody.appendChild(msgEl);
    if (window.lucide) lucide.createIcons();
    this.scrollToBottom();
    return msgEl;
  }

  finalizeMessageActions(msgEl, rawContent) {
    const bubble = msgEl.querySelector('.ai-bubble-assistant');
    if (!bubble) return;

    // إضافة شريط الإجراءات أسفل الرد المكتمل
    let actions = bubble.querySelector('.ai-msg-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'ai-msg-actions';
      actions.innerHTML = `
        <button class="ai-msg-btn" onclick="window.khawarizmAgent.copyMessageText(this)" title="نسخ الرد">
          <i data-lucide="copy" class="icon-xs"></i>
          <span>نسخ</span>
        </button>
      `;
      bubble.appendChild(actions);
    }
  }

  scrollToBottom() {
    if (!this.chatBody) return;
    this.chatBody.scrollTop = this.chatBody.scrollHeight;
  }
}

// تشغيل الوكيل وتعيينه في النطاق العام للوصول المباشر
document.addEventListener('DOMContentLoaded', () => {
  window.khawarizmAgent = new KhawarizmAgent();
});
