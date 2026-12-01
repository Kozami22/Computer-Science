/**
 * ============================================================================
 * كلية علوم الحاسوب والرياضيات — جامعة الموصل
 * كود الجافاسكريبت الرئيسي (Clean & Modular JavaScript)
 * 
 * هذا الملف مسؤول فقط عن المنطق التفاعلي (Logic).
 * جميع التنسيقات والألوان والأبعاد والحركات تدار عبر style.css من خلال كلاسات CSS نقية.
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initScrollEffects();
  initAlgorithmVisualizer();
  initFAQAccordion();
  initMobileMenu();
  lucide.createIcons();
  initCampusMap(); // قسم "موقعنا"
});

/* ==========================================================================
   1. خلفية الـ Canvas التفاعلية (شبكة العقد والبيانات)
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = canvas.parentElement.offsetWidth);
  let height = (canvas.height = canvas.parentElement.offsetHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
    createNodes();
  });

  const mouse = { x: null, y: null, radius: 150 };

  window.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  let nodes = [];
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  function getNodeCount() {
    const lightMode = isTouchDevice || width < 640;
    const divisor = lightMode ? 26000 : 14000;
    const cap = lightMode ? 45 : 85;
    return Math.min(Math.floor((width * height) / divisor), cap);
  }

  class Node {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.radius = Math.random() * 2 + 1.2;
      this.color = Math.random() > 0.4 ? '#FF6B5B' : '#F4EDE0';
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // تفاعل ناعم مع حركة الفأرة
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 2;
          this.y -= (dy / dist) * force * 2;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  class Packet {
    constructor(nodeA, nodeB) {
      this.nodeA = nodeA;
      this.nodeB = nodeB;
      this.progress = 0;
      this.speed = 0.008 + Math.random() * 0.012;
      this.color = '#8B5CF6';
    }

    update() {
      this.progress += this.speed;
      return this.progress < 1;
    }

    draw() {
      const currentX = this.nodeA.x + (this.nodeB.x - this.nodeA.x) * this.progress;
      const currentY = this.nodeA.y + (this.nodeB.y - this.nodeA.y) * this.progress;
      ctx.beginPath();
      ctx.arc(currentX, currentY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#E8DCC4';
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#8B5CF6';
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function createNodes() {
    nodes = [];
    const count = getNodeCount();
    for (let i = 0; i < count; i++) {
      nodes.push(new Node());
    }
  }

  createNodes();

  let packets = [];
  const maxDistance = 140;

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // رسم الخطوط بين العقد المتجاورة
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].update();
      nodes[i].draw();

      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDistance) {
          const alpha = (1 - dist / maxDistance) * 0.35;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(232, 220, 196, ${alpha * 0.7})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();

          // انطلاق حزم بيانات بين العقد
          if (Math.random() < 0.0006 && packets.length < 15) {
            packets.push(new Packet(nodes[i], nodes[j]));
          }
        }
      }
    }

    // ربط خط مع مؤشر الفأرة
    if (mouse.x !== null && mouse.y !== null) {
      for (let i = 0; i < nodes.length; i++) {
        const dx = nodes[i].x - mouse.x;
        const dy = nodes[i].y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const alpha = (1 - dist / mouse.radius) * 0.65;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    packets = packets.filter(packet => {
      const alive = packet.update();
      if (alive) packet.draw();
      return alive;
    });

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. تأثيرات التمرير وشريط القراءة والعودة لأعلى
   ========================================================================== */
function initScrollEffects() {
  const progressBar = document.getElementById('progress-bar');
  const navbar = document.getElementById('main-nav');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${scrollPercent}%`;
    }

    // إضافة كلاس التثبيت المعرف بالكامل في CSS
    if (navbar) {
      if (scrollTop > 50) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }

    // زر العودة للأعلى
    if (backToTopBtn) {
      if (scrollTop > 600) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ظهور العناصر عند التمرير إليها (Scroll Reveal)
  const reveals = document.querySelectorAll('.reveal-on-scroll');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach(el => observer.observe(el));
}

/* ==========================================================================
   3. مختبر هياكل البيانات التفاعلي (البحث الخطي vs البحث الثنائي)
   ========================================================================== */
function initAlgorithmVisualizer() {
  const container = document.getElementById('algo-bars-container');
  const targetSelect = document.getElementById('algo-target-select');
  const btnLinear = document.getElementById('btn-run-linear');
  const btnBinary = document.getElementById('btn-run-binary');
  const btnReset = document.getElementById('btn-reset-algo');
  const stepsDisplay = document.getElementById('algo-steps-count');
  const complexityDisplay = document.getElementById('algo-complexity');
  const statusDisplay = document.getElementById('algo-status-message');

  if (!container || !targetSelect) return;

  const data = [4, 9, 15, 21, 28, 33, 40, 47, 55, 62, 70, 78, 84, 91, 98, 105];
  let isRunning = false;

  targetSelect.innerHTML = data.map(val => `<option value="${val}">${val}</option>`).join('');
  targetSelect.value = '70';

  function renderBars(activeIndices = [], foundIndex = -1, low = -1, high = -1) {
    container.innerHTML = '';
    const maxVal = Math.max(...data);

    data.forEach((val, idx) => {
      const heightPercent = Math.max((val / maxVal) * 100, 16);
      const col = document.createElement('div');
      col.className = 'algo-bar-col';

      if (idx === foundIndex) {
        col.classList.add('algo-bar-found');
      } else if (activeIndices.includes(idx)) {
        col.classList.add('algo-bar-active');
      } else if (low !== -1 && high !== -1 && (idx < low || idx > high)) {
        col.classList.add('algo-bar-dimmed');
      }

      col.innerHTML = `
        <span class="algo-bar-val-text font-mono">${val}</span>
        <div class="algo-bar" style="height: ${heightPercent}%;"></div>
        <span class="algo-bar-idx-text font-mono">[${idx}]</span>
      `;
      container.appendChild(col);
    });
  }

  renderBars();

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  // تشغيل البحث الخطي O(n)
  async function runLinearSearch() {
    if (isRunning) return;
    isRunning = true;
    disableButtons(true);
    const target = parseInt(targetSelect.value);
    complexityDisplay.textContent = 'O(n) - خطي';
    complexityDisplay.className = 'algo-complexity-tag badge-violet';
    statusDisplay.textContent = `بدء البحث الخطي عن العنصر (${target})... فحص عنصر تلو الآخر بالترتيب.`;

    let steps = 0;
    let found = false;

    for (let i = 0; i < data.length; i++) {
      steps++;
      stepsDisplay.textContent = steps;
      renderBars([i], -1);
      await sleep(240);

      if (data[i] === target) {
        renderBars([], i);
        statusDisplay.textContent = `تم العثور على الرقم (${target}) في الفهرس [${i}] بعد ${steps} خطوات فحص!`;
        found = true;
        break;
      }
    }

    if (!found) {
      statusDisplay.textContent = `العنصر (${target}) غير موجود بعد فحص المصفوفة بالكامل.`;
    }

    isRunning = false;
    disableButtons(false);
  }

  // تشغيل البحث الثنائي O(log n)
  async function runBinarySearch() {
    if (isRunning) return;
    isRunning = true;
    disableButtons(true);
    const target = parseInt(targetSelect.value);
    complexityDisplay.textContent = 'O(log n) - لوغاريتمي';
    complexityDisplay.className = 'algo-complexity-tag badge-violet';
    statusDisplay.textContent = `بدء البحث الثنائي عن العنصر (${target})... تقسيم مصفوفة البحث إلى نصفين في كل خطوة!`;

    let low = 0;
    let high = data.length - 1;
    let steps = 0;
    let found = false;

    while (low <= high) {
      steps++;
      stepsDisplay.textContent = steps;
      const mid = Math.floor((low + high) / 2);

      renderBars([mid], -1, low, high);
      statusDisplay.textContent = `خطوة ${steps}: فحص العنصر الأوسط في الفهرس [${mid}] ذو القيمة (${data[mid]}). نطاق البحث: [${low}..${high}]`;
      await sleep(550);

      if (data[mid] === target) {
        renderBars([], mid);
        statusDisplay.textContent = ` مذهل! عُثر على (${target}) خلال ${steps} خطوات فقط بفضل خوارزمية البحث الثنائي O(log n)!`;
        found = true;
        break;
      } else if (data[mid] < target) {
        low = mid + 1;
        statusDisplay.textContent = `القيمة (${data[mid]}) أقل من (${target}) -> استبعاد النصف الأيسر بالكامل!`;
        await sleep(350);
      } else {
        high = mid - 1;
        statusDisplay.textContent = `القيمة (${data[mid]}) أكبر من (${target}) -> استبعاد النصف الأيمن بالكامل!`;
        await sleep(350);
      }
    }

    if (!found) {
      statusDisplay.textContent = `العنصر غير موجود. استغرقت العملية ${steps} خطوات فقط.`;
    }

    isRunning = false;
    disableButtons(false);
  }

  function disableButtons(disabled) {
    btnLinear.disabled = disabled;
    btnBinary.disabled = disabled;
    btnReset.disabled = disabled;
    targetSelect.disabled = disabled;
    if (disabled) {
      btnLinear.classList.add('algo-btn-disabled');
      btnBinary.classList.add('algo-btn-disabled');
    } else {
      btnLinear.classList.remove('algo-btn-disabled');
      btnBinary.classList.remove('algo-btn-disabled');
    }
  }

  btnLinear.addEventListener('click', runLinearSearch);
  btnBinary.addEventListener('click', runBinarySearch);

  btnReset.addEventListener('click', () => {
    stepsDisplay.textContent = '0';
    complexityDisplay.textContent = 'O(?)';
    complexityDisplay.className = 'algo-complexity-tag font-mono';
    statusDisplay.textContent = 'اختر خوارزمية واضغط على الزر لمشاهدة الفرق في سرعة الأداء وعدد المقارنات.';
    renderBars();
  });

  targetSelect.addEventListener('change', () => {
    stepsDisplay.textContent = '0';
    renderBars();
  });
}

/* ==========================================================================
   4. الأكورديون التفاعلي للأسئلة الشائعة (Interactive FAQ)
   ========================================================================== */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // إغلاق باقي الأسئلة
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('is-open');
      });

      // فتح أو غلق السؤال الحالي
      if (!isOpen) {
        item.classList.add('is-open');
      }
    });
  });
}

/* ==========================================================================
   5. قائمة الجوال المنسدلة (Mobile Drawer Navigation)
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-drawer-btn');

  if (!toggleBtn || !menu) return;

  function setMenuState(open) {
    menu.classList.toggle('is-open', open);
    toggleBtn.classList.toggle('is-active', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    if (backdrop) backdrop.classList.toggle('is-open', open);
  }

  function toggleMenu() {
    setMenuState(!menu.classList.contains('is-open'));
  }

  function closeMenu() {
    setMenuState(false);
  }

  toggleBtn.addEventListener('click', toggleMenu);
  if (backdrop) backdrop.addEventListener('click', closeMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* ==========================================================================
   6. قسم "موقعنا" — خريطة Mapbox التفاعلية ومسارات الوصول
   ========================================================================== */

// ضع الـ Access Token الخاص بك هنا (من https://account.mapbox.com/access-tokens/)
// نصيحة: قيّد التوكن بنطاق موقعك (URL restrictions) من لوحة Mapbox لحمايته.
const MAPBOX_ACCESS_TOKEN = 'pk.eyJ1IjoiYWJkYWxyYWhtYW4tMjVjczQ1NyIsImEiOiJjbXc2ZTNveHgwZ29nMnhxd2s1Y25uanc3In0.kwK_FHhOLoeAyBVB7-10Jg';

// نوع المسار: 'driving' (سيارة) أو 'walking' (مشي) أو 'cycling'
const ROUTING_PROFILE = 'driving';

// إحداثيات القسم [Longitude, Latitude]
const DEPARTMENT_COORDS = [43.143937, 36.378980];

// بيانات البوابات: coords = إحداثيات الباب [Longitude, Latitude].
// المسار نفسه يُجلب من Mapbox Directions API عند الضغط على الزر.
const locationsData = [
  {
    id: "agriculture",
    name: "باب كلية الزراعة",
    description: "ادخل من باب الزراعة، واتبع المسار الموضح على الخريطة للوصول إلى القسم.",
    coords: [43.129318, 36.388013]
  },
  {
    id: "presidency",
    name: "باب رئاسة الجامعة",
    description: "ادخل من باب الرئاسة، واتبع المسار الموضح للوصول إلى القسم.",
    coords: [43.142042, 36.376777]
  },
  {
    id: "industry",
    name: "باب الصناعة",
    description: "ادخل من باب الصناعة، واتبع المسار الموضح للوصول إلى القسم.",
    coords: [43.147654, 36.374616]
  },
  {
    id: "stadium",
    name: "باب ملعب الجامعة",
    description: "ادخل من باب الملعب، واتبع المسار الموضح للوصول إلى القسم.",
    coords: [43.139071, 36.378448]
  },
  {
    id: "alhadbaa",
    name: "باب الحدباء",
    description: "ادخل من باب الحدباء، واتبع المسار الموضح للوصول إلى القسم.",
    coords: [43.146794, 36.388735]
  },
  {
    id: "science",
    name: "باب كلية العلوم",
    description: "ادخل من باب العلوم، واتبع المسار الموضح للوصول إلى القسم.",
    coords: [43.142317, 36.375619]
  }
];

function initCampusMap() {
  const mapEl = document.getElementById('campus-map');
  const tabsEl = document.getElementById('gate-tabs');
  const infoEl = document.getElementById('gate-instructions');
  if (!mapEl || !tabsEl || !infoEl) return;

  const ICON_DOOR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>';
  const ICON_CAP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>';

  const mapboxReady = typeof mapboxgl !== 'undefined' &&
    MAPBOX_ACCESS_TOKEN && !MAPBOX_ACCESS_TOKEN.startsWith('YOUR_');

  let map = null;
  let mapLoaded = false;
  let gateMarker = null;
  let activeGateId = null;

  // ---------- أزرار البوابات (تُولَّد من المصفوفة) ----------
  locationsData.forEach(gate => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gate-tab';
    btn.id = `gate-tab-${gate.id}`;
    btn.dataset.gate = gate.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', 'false');
    btn.innerHTML = ICON_DOOR;
    const label = document.createElement('span');
    label.textContent = gate.name;
    btn.appendChild(label);
    btn.addEventListener('click', () => selectGate(gate.id));
    tabsEl.appendChild(btn);
  });

  // ---------- مساحة التعليمات ----------
  function renderInstructions(gate) {
    infoEl.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'gate-instructions-head';

    const title = document.createElement('h3');
    title.className = 'gate-instructions-title';
    const text = document.createElement('p');
    text.className = 'gate-instructions-text';

    if (gate) {
      const icon = document.createElement('div');
      icon.className = 'icon-box icon-box-md icon-box-violet';
      icon.innerHTML = ICON_DOOR.replace('<svg', '<svg width="20" height="20"');
      head.appendChild(icon);
      title.textContent = gate.name;
      text.textContent = gate.description;
    } else {
      title.textContent = 'اختر البوابة';
      text.textContent = 'اضغط على إحدى البوابات في الأعلى لعرض المسار إلى القسم وتعليمات الوصول.';
    }

    head.appendChild(title);
    infoEl.appendChild(head);
    infoEl.appendChild(text);

    infoEl.classList.remove('is-updating');
    void infoEl.offsetWidth; // إعادة تشغيل حركة الظهور
    infoEl.classList.add('is-updating');
  }

  // ---------- أدوات الخريطة ----------
  function createMarkerEl(type, labelText) {
    const el = document.createElement('div');
    el.className = `map-marker map-marker-${type}`;
    el.innerHTML = type === 'dept' ? ICON_CAP : ICON_DOOR;
    const label = document.createElement('span');
    label.className = 'map-marker-label';
    label.textContent = labelText;
    el.appendChild(label);
    return el;
  }

  function routeFeature(coords) {
    return {
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: coords }
    };
  }

  function getPadding() {
    return 50; // هامش موحد (px) ليظهر الباب والقسم والمسار كاملاً
  }

  // ملاحظة عن المسار (المسافة والزمن) داخل لوحة التعليمات
  function setRouteMeta(text) {
    let meta = infoEl.querySelector('.gate-route-meta');
    if (!meta) {
      meta = document.createElement('p');
      meta.className = 'gate-route-meta';
      infoEl.appendChild(meta);
    }
    meta.textContent = text;
  }

  function formatRouteMeta(route) {
    const d = route.distance;
    const dist = d < 1000 ? `${Math.round(d)} م` : `${(d / 1000).toFixed(1)} كم`;
    const mins = Math.max(1, Math.round(route.duration / 60));
    const by = ROUTING_PROFILE === 'walking' ? 'سيراً على الأقدام'
             : ROUTING_PROFILE === 'cycling' ? 'بالدراجة' : 'بالسيارة';
    return `المسافة: ${dist} — الزمن التقريبي ${by}: ${mins} دقيقة`;
  }

  // جلب المسار الحقيقي من Mapbox Directions API
  async function fetchRoute(from, to, signal) {
    const url =
      `https://api.mapbox.com/directions/v5/mapbox/${ROUTING_PROFILE}/` +
      `${from.join(',')};${to.join(',')}` +
      `?geometries=geojson&overview=full&access_token=${MAPBOX_ACCESS_TOKEN}`;

    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Directions API: HTTP ${res.status}`);
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes || !data.routes.length) {
      throw new Error(`Directions API: ${data.code || 'no route'}`);
    }
    return data.routes[0];
  }

  let routeRequestId = 0;
  let routeAbort = null;

  async function drawRoute(gate) {
    if (!mapLoaded) return;

    // إلغاء أي طلب سابق لم ينتهِ (لتفادي ظهور مسار بوابة قديمة)
    const requestId = ++routeRequestId;
    if (routeAbort) routeAbort.abort();
    routeAbort = new AbortController();

    // مسح المسار القديم وإظهار علامة البوابة الجديدة فوراً
    map.getSource('route').setData(routeFeature([]));
    if (gateMarker) gateMarker.remove();
    gateMarker = new mapboxgl.Marker({ element: createMarkerEl('gate', gate.name) })
      .setLngLat(gate.coords)
      .addTo(map);
    setRouteMeta('جارٍ تحميل المسار...');

    let coords;
    try {
      const route = await fetchRoute(gate.coords, DEPARTMENT_COORDS, routeAbort.signal);
      if (requestId !== routeRequestId) return;
      // نربط الباب والقسم بأطراف المسار (Mapbox يثبّت النقطة على أقرب شارع)
      coords = [gate.coords, ...route.geometry.coordinates, DEPARTMENT_COORDS];
      setRouteMeta(formatRouteMeta(route));
    } catch (err) {
      if (err.name === 'AbortError' || requestId !== routeRequestId) return;
      console.warn('تعذّر جلب المسار:', err);
      coords = [gate.coords, DEPARTMENT_COORDS]; // خط مستقيم احتياطي
      setRouteMeta('تعذّر جلب المسار على الشوارع، والخط الظاهر تقريبي.');
    }

    map.getSource('route').setData(routeFeature(coords));

    // Zoom مناسب يحتوي المسار كاملاً
    const bounds = coords.reduce(
      (b, c) => b.extend(c),
      new mapboxgl.LngLatBounds(coords[0], coords[0])
    );
    map.fitBounds(bounds, { padding: getPadding(), maxZoom: 18, duration: 1500, essential: true });
  }

  function selectGate(id) {
    const gate = locationsData.find(g => g.id === id);
    if (!gate) return;
    activeGateId = id;

    tabsEl.querySelectorAll('.gate-tab').forEach(btn => {
      const active = btn.dataset.gate === id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    renderInstructions(gate);
    drawRoute(gate);
  }

  renderInstructions(null);

  // ---------- حالة عدم توفر Mapbox أو التوكن ----------
  if (!mapboxReady) {
    const needsToken = typeof mapboxgl !== 'undefined';
    mapEl.innerHTML = `
      <div class="campus-map-message">
        <strong>${needsToken ? 'أضف Mapbox Access Token لعرض الخريطة' : 'تعذّر تحميل مكتبة Mapbox'}</strong>
        <span>${needsToken
          ? 'افتح ملف app.js وضع التوكن في المتغير MAPBOX_ACCESS_TOKEN.'
          : 'تحقق من اتصال الإنترنت ثم أعد تحميل الصفحة.'}</span>
      </div>`;
    return;
  }

  // ---------- إنشاء الخريطة ----------
  mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;

  // دعم عرض النصوص العربية (RTL) داخل الخريطة
  try {
    if (mapboxgl.getRTLTextPluginStatus() === 'unavailable') {
      mapboxgl.setRTLTextPlugin(
        'https://api.mapbox.com/mapbox-gl-js/plugins/mapbox-gl-rtl-text/v0.3.0/mapbox-gl-rtl-text.js',
        null,
        true
      );
    }
  } catch (e) { /* غير حرج */ }

  map = new mapboxgl.Map({
    container: 'campus-map',
    style: 'mapbox://styles/mapbox/satellite-streets-v12',
    center: DEPARTMENT_COORDS,
    zoom: 15.5,
    pitch: 45,      // إمالة الكاميرا لإظهار المباني ثلاثية الأبعاد
    maxPitch: 70,
    maxZoom: 19.5,
    cooperativeGestures: true, // يمنع اختطاف التمرير أثناء تصفح الصفحة
    locale: {
      'ScrollZoomBlocker.CtrlMessage': 'استخدم Ctrl + التمرير لتكبير الخريطة',
      'ScrollZoomBlocker.CmdMessage': 'استخدم ⌘ + التمرير لتكبير الخريطة',
      'TouchPanBlocker.Message': 'استخدم إصبعين لتحريك الخريطة'
    }
  });

  map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');

  // العلامة الثابتة للقسم
  const deptMarkerEl = createMarkerEl('dept', 'قسم علوم الحاسوب');
  new mapboxgl.Marker({ element: deptMarkerEl })
    .setLngLat(DEPARTMENT_COORDS)
    .addTo(map);
  bindDepartmentCinematic(map, deptMarkerEl, mapEl.parentElement); // دبل كلك ← رحلة سينمائية

  // ---------- طبقات الواقعية: صور عالية الدقة + طرق كاملة + مباني 3D ----------
  function firstSymbolLayerId() {
    const layer = map.getStyle().layers.find(l => l.type === 'symbol');
    return layer ? layer.id : undefined;
  }

  function addRealismLayers() {
    const labelsId = firstSymbolLayerId(); // نُدرج الطبقات أسفل الأسماء لتبقى النصوص ظاهرة

    // 1) صور أقمار صناعية Esri World Imagery (تُدرج فوق صور Mapbox مباشرة)
    map.addSource('esri-imagery', {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 18,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics'
    });
    const layers = map.getStyle().layers;
    const satIdx = layers.findIndex(l => l.id === 'satellite');
    const aboveSatId = satIdx >= 0 && layers[satIdx + 1] ? layers[satIdx + 1].id : labelsId;
    map.addLayer({ id: 'esri-imagery', type: 'raster', source: 'esri-imagery' }, aboveSatId);

    // 2) بيانات الطرق والمباني من Mapbox Streets
    map.addSource('streets-overlay', { type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8' });

    const roadFilter = ['all',
      ['==', ['geometry-type'], 'LineString'],
      ['!=', ['get', 'structure'], 'tunnel'],
      ['match', ['get', 'class'],
        ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'street', 'street_limited',
         'service', 'pedestrian', 'path', 'track',
         'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link'],
        true, false]
    ];
    const roadWidth = (major, minor, small) => ['interpolate', ['linear'], ['zoom'],
      14, ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], major * 0.35, ['secondary', 'tertiary', 'street'], minor * 0.35, small * 0.35],
      19, ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], major, ['secondary', 'tertiary', 'street'], minor, small]
    ];

    map.addLayer({
      id: 'roads-overlay-casing', type: 'line', source: 'streets-overlay', 'source-layer': 'road',
      minzoom: 13, filter: roadFilter,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': 'rgba(11, 18, 38, 0.55)', 'line-width': roadWidth(24, 18, 10) }
    }, labelsId);

    map.addLayer({
      id: 'roads-overlay', type: 'line', source: 'streets-overlay', 'source-layer': 'road',
      minzoom: 13, filter: roadFilter,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': 'rgba(255, 255, 255, 0.6)', 'line-width': roadWidth(18, 12, 5) }
    }, labelsId);

    map.addLayer({
      id: 'buildings-3d', type: 'fill-extrusion', source: 'streets-overlay', 'source-layer': 'building',
      minzoom: 14.5,
      paint: {
        'fill-extrusion-color': '#efe7d8',
        'fill-extrusion-height': ['max', ['coalesce', ['get', 'height'], 0], 6],
        'fill-extrusion-base': ['coalesce', ['get', 'min_height'], 0],
        'fill-extrusion-opacity': 0.78
      }
    }, labelsId);
  }

  // أزرار تبديل نوع الصور وإمالة الكاميرا (3D)
  function addMapSwitcher() {
    const switcher = document.createElement('div');
    switcher.className = 'map-style-switch';
    switcher.innerHTML = `
      <button type="button" data-mode="esri" class="is-active">قمر صناعي HD</button>
      <button type="button" data-mode="mapbox">قمر Mapbox</button>
      <button type="button" data-mode="3d" class="is-active">3D</button>`;
    mapEl.parentElement.appendChild(switcher);

    const btnEsri = switcher.querySelector('[data-mode="esri"]');
    const btnMapbox = switcher.querySelector('[data-mode="mapbox"]');
    const btn3d = switcher.querySelector('[data-mode="3d"]');

    function setImagery(useEsri) {
      map.setLayoutProperty('esri-imagery', 'visibility', useEsri ? 'visible' : 'none');
      btnEsri.classList.toggle('is-active', useEsri);
      btnMapbox.classList.toggle('is-active', !useEsri);
    }

    btnEsri.addEventListener('click', () => setImagery(true));
    btnMapbox.addEventListener('click', () => setImagery(false));
    btn3d.addEventListener('click', () => {
      const on = !btn3d.classList.contains('is-active');
      btn3d.classList.toggle('is-active', on);
      map.easeTo({ pitch: on ? 45 : 0, duration: 800 });
    });
  }

  map.on('load', () => {
    addRealismLayers();
    addMapSwitcher();
    map.addSource('route', { type: 'geojson', data: routeFeature([]) });

    map.addLayer({
      id: 'route-casing',
      type: 'line',
      source: 'route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#0B1226', 'line-width': 9, 'line-opacity': 0.65 }
    });

    map.addLayer({
      id: 'route-line',
      type: 'line',
      source: 'route',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#00d2ff', 'line-width': 6, 'line-opacity': 0.8 }
    });

    mapLoaded = true;
    map.resize();
    if (activeGateId) selectGate(activeGateId); // إن اختار المستخدم بوابة قبل اكتمال التحميل
  });

  map.on('error', e => console.warn('Mapbox:', e && e.error ? e.error.message : e));

  // إعادة ضبط حجم الخريطة عند تغيّر حجم الحاوية
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => map.resize()).observe(mapEl);
  }
}


/* ==========================================================================
   7. الرحلة السينمائية — من قمر صناعي في الفضاء إلى قسم علوم الحاسوب
   تُشغَّل بـ دبل كلك على علامة القسم الحمراء (أو على موقعه في الخريطة)
   ========================================================================== */
const CINE_PHOTO = 'department.jpg'; // صورة المبنى (ضعها بجانب index.html)
const CINE_FINAL = { zoom: 18.2, pitch: 62, bearing: -20 }; // زاوية الكاميرا الأخيرة، عدّلها كما تحب
const CINE_RESPECT_REDUCED_MOTION = false; // true = يتخطى الرحلة لمن أطفأ "تأثيرات الحركة" بويندوز

// منحنى سلس لا يتجاوز القيم (Fritsch–Carlson)، يبدأ وينتهي بسرعة صفر
function cinePchip(xs, ys) {
  const n = xs.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return t => {
    t = Math.min(Math.max(t, xs[0]), xs[n - 1]);
    let i = 0; while (i < n - 2 && t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (t - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h * m[i] +
           (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h * m[i + 1];
  };
}
const cineSmooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

let cineActive = false;

function bindDepartmentCinematic(map, el, hostEl) {
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', 'قسم علوم الحاسوب — انقر مرتين لرحلة سينمائية');
  el.title = 'انقر مرتين لرحلة سينمائية من الفضاء';

  let last = 0; // يعمل بالماوس واللمس (نقرتان خلال 450ms)
  el.addEventListener('click', e => {
    e.stopPropagation();
    const now = performance.now();
    if (now - last < 450) { last = 0; startDescent(el); } else last = now;
  });
  el.addEventListener('dblclick', e => { e.preventDefault(); e.stopPropagation(); });
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startDescent(el); }
  });

  // دبل كلك على موقع القسم في الخريطة (ضمن 60px)
  map.on('dblclick', e => {
    const p = map.project(DEPARTMENT_COORDS);
    if (Math.hypot(e.point.x - p.x, e.point.y - p.y) < 60) { e.preventDefault(); startDescent(el); }
  });

  const hint = document.createElement('div');
  hint.className = 'map-cine-hint';
  hint.textContent = '🛰️ انقر مرتين على علامة القسم لرحلة سينمائية';
  hostEl.appendChild(hint);
}

async function startDescent(returnEl) {
  if (cineActive) return;
  cineActive = true;

  const D = DEPARTMENT_COORDS, F = CINE_FINAL;
  // [الثانية, zoom, lon, lat, pitch, bearing] — المدار الثابت → العراق → الموصل → الحرم → المبنى
  const keys = [
    [0,    1.3,  -52,  4,    0,   0],
    [1.6,  1.6,  -30,  10,   0,  -8],
    [5.2,  4.6,   30,  30,  12, -20],
    [8.2,  9.2,  D[0] - 0.1, D[1] - 0.1,   35, -30],
    [11.2, 14.4, D[0], D[1] - 0.004,       50, -26],
    [13.6, 17.5, D[0], D[1],               59, F.bearing - 2],
    [15.6, F.zoom, D[0], D[1],             F.pitch, F.bearing]
  ];
  const T = keys.map(k => k[0]);
  const tracks = [1, 2, 3, 4, 5].map(i => cinePchip(T, keys.map(k => k[i])));
  const END = T[T.length - 1];
  const captions = [[0.4, 'كوكب الأرض'], [4.6, 'العراق'], [7.8, 'نينوى — الموصل'],
                    [10.6, 'جامعة الموصل'], [13.4, 'قسم علوم الحاسوب']];
  const phaseOf = alt => alt > 1e6 ? 'المدار الجيوستاتيكي' : alt > 1e5 ? 'الفضاء القريب'
                      : alt > 1.2e4 ? 'الغلاف الجوي' : alt > 1e3 ? 'الطبقات السفلى' : 'الاقتراب من الهدف';
  const fmtAlt = m => m >= 1000 ? Math.round(m / 1000).toLocaleString('en-US') + ' km' : Math.round(m) + ' m';

  const ov = document.createElement('div');
  ov.className = 'cine';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'رحلة سينمائية إلى قسم علوم الحاسوب');
  ov.innerHTML = `
    <div class="cine-map" style="position:absolute;inset:0"></div>
    <div class="cine-haze"></div>
    <div class="cine-vignette"></div>
    <div class="cine-photo">
      <img src="${CINE_PHOTO}" alt="مبنى قسم علوم الحاسوب — جامعة الموصل">
      <p class="cine-photo-err" hidden>تعذّر تحميل الصورة — ضع الملف ${CINE_PHOTO} بجانب index.html</p>
      <div class="cine-photo-card">
        <h3>قسم علوم الحاسوب</h3>
        <p>كلية علوم الحاسوب والرياضيات — جامعة الموصل</p>
        <div class="cine-actions">
          <button type="button" data-act="replay">إعادة المشهد</button>
          <button type="button" data-act="close" class="is-primary">العودة للخريطة</button>
        </div>
      </div>
    </div>
    <div class="cine-caption" aria-live="polite"></div>
    <div class="cine-bar cine-bar-top">
      <div class="cine-hud" dir="ltr">
        <span>ALT <b data-hud="alt">—</b></span><span>LAT <b data-hud="lat">—</b></span>
        <span class="hide-sm">LON <b data-hud="lon">—</b></span><em data-hud="phase"></em>
      </div>
    </div>
    <div class="cine-bar cine-bar-bottom">
      <small dir="ltr">© Mapbox © OpenStreetMap · Imagery © Maxar, Esri, Earthstar Geographics</small>
      <span><button type="button" data-act="skip">تخطي ⏭</button>
      <button type="button" data-act="close" aria-label="إغلاق">✕</button></span>
    </div>
    <div class="cine-loading"><i class="cine-spinner"></i><span class="cine-status">جارٍ تجهيز الرحلة…</span></div>`;
  document.body.appendChild(ov);
  document.documentElement.classList.add('cine-lock');
  requestAnimationFrame(() => ov.classList.add('is-open'));

  let map = null, raf = 0, alive = true, skipped = false, flying = false, t0 = 0, capIdx = -1, lastStar = -1;
  const hud = k => ov.querySelector(`[data-hud="${k}"]`);
  const capEl = ov.querySelector('.cine-caption');
  const statusEl = ov.querySelector('.cine-status');
  const status = s => { statusEl.textContent = s; };
  const showPhoto = () => ov.classList.add('is-ready', 'show-photo');

  // شاشة التجهيز تعرض صورة المبنى بدل السواد، ورسالة واضحة إن فشلت الصورة
  ov.querySelector('.cine-loading').style.backgroundImage =
    `linear-gradient(rgba(0,0,0,.72), rgba(0,0,0,.88)), url("${CINE_PHOTO}")`;
  ov.querySelector('.cine-photo img').addEventListener('error', () => {
    console.warn('[cine] لم يتم العثور على الصورة:', CINE_PHOTO);
    ov.querySelector('.cine-photo-err').hidden = false;
  });

  const teardown = () => {
    alive = false;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
    try { map && map.remove(); } catch (e) { /* غير حرج */ }
    ov.remove();
    document.documentElement.classList.remove('cine-lock');
    cineActive = false;
  };
  const close = () => {
    if (!alive) return;
    alive = false;
    ov.classList.remove('is-open');
    setTimeout(teardown, 600);
    if (returnEl) returnEl.focus({ preventScroll: true });
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);

  ov.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'close') close();
    else if (a.dataset.act === 'skip') {
      skipped = true;
      if (flying) t0 = performance.now() - (END + 0.5) * 1000; else showPhoto();
    } else if (a.dataset.act === 'replay') { teardown(); startDescent(returnEl); }
  });
  ov.querySelector('[data-act="skip"]').focus({ preventScroll: true });

  const fog = star => ({
    color: 'rgb(186, 210, 235)', 'high-color': 'rgb(36, 92, 223)',
    'horizon-blend': 0.03, 'space-color': 'rgb(5, 6, 15)', 'star-intensity': star
  });
  const idle = (m, ms) => new Promise(r => { m.once('idle', r); setTimeout(r, ms); });

  // ---------- تجهيز الخريطة (كرة أرضية 3D + صور Esri + مباني) ----------
  try {
    if (CINE_RESPECT_REDUCED_MOTION && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      throw new Error('تأثيرات الحركة مُطفأة في النظام');
    }
    if (typeof mapboxgl === 'undefined') throw new Error('مكتبة Mapbox غير محمّلة');

    status('جارٍ تحميل الخريطة…');
    // نستخدم نفس نمط الخريطة الرئيسية بموقعك (يعمل بنفس التوكن)، وبعده نمط احتياطي
    const STYLES = ['mapbox://styles/mapbox/satellite-streets-v12', 'mapbox://styles/mapbox/satellite-v9'];
    const describeErr = e => {
      const er = (e && e.error) || e || {};
      const url = er.url ? String(er.url).split('?')[0].replace(/^https?:\/\//, '') : ''; // بدون التوكن
      return [er.status ? 'HTTP ' + er.status : '', er.message || '', url].filter(Boolean).join(' — ') || 'خطأ غير معروف';
    };
    map = new mapboxgl.Map({
      container: ov.querySelector('.cine-map'),
      style: STYLES[0],
      projection: 'globe',
      center: [keys[0][2], keys[0][3]], zoom: keys[0][1], pitch: 0, bearing: 0,
      interactive: false, attributionControl: false, fadeDuration: 150, maxPitch: 80, antialias: true
    });
    map.resize();
    map.on('error', e => console.warn('[cine] Mapbox:', e));

    // ننتظر تحميل النمط فقط (لا ننتظر حدث load لأنه يتعلق بكل الصور ويتأخر مع الإنترنت البطيء)
    let styleOk = false, lastErr = '';
    for (let i = 0; i < STYLES.length && !styleOk && alive && !skipped; i++) {
      if (i > 0) { status('نجرّب مصدر صور بديل…'); map.setStyle(STYLES[i]); }
      styleOk = await new Promise(res => {
        const done = ok => { clearTimeout(timer); map.off('style.load', onOk); map.off('error', onBad); res(ok); };
        const onOk = () => done(true);
        const onBad = e => {
          lastErr = describeErr(e);
          const er = (e && e.error) || {};
          if ([401, 403, 404].includes(er.status)) done(false); // خطأ قاطع، لا فائدة من الانتظار
        };
        const timer = setTimeout(() => { lastErr = lastErr || 'انتهت مهلة تحميل النمط'; done(false); }, 12000);
        map.on('style.load', onOk);
        map.on('error', onBad);
      });
    }
    if (!alive || skipped) return;
    if (!styleOk) throw new Error(lastErr || 'تعذّر تحميل الخريطة');

    // نخفي الأسماء والطرق ونبقي صور القمر الصناعي فقط
    map.getStyle().layers.forEach(l => {
      if (!['raster', 'background', 'sky', 'hillshade'].includes(l.type)) {
        map.setLayoutProperty(l.id, 'visibility', 'none');
      }
    });

    map.setFog(fog(0.85));
    map.addSource('esri', {
      type: 'raster', tileSize: 256, maxzoom: 18,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}']
    });
    // صور Esri هي الأساس على كل المستويات (من الكرة كاملة إلى المبنى)، وصور Mapbox تبقى تحتها كاحتياط
    map.addLayer({
      id: 'esri', type: 'raster', source: 'esri',
      paint: { 'raster-saturation': 0.2, 'raster-contrast': 0.08, 'raster-fade-duration': 200 }
    });
    map.addSource('streets', { type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8' });
    map.addLayer({
      id: 'buildings', type: 'fill-extrusion', source: 'streets', 'source-layer': 'building', minzoom: 14.5,
      paint: {
        'fill-extrusion-color': '#d9cfbd',
        'fill-extrusion-height': ['max', ['coalesce', ['get', 'height'], 0], 6],
        'fill-extrusion-base': ['coalesce', ['get', 'min_height'], 0],
        'fill-extrusion-opacity': 0.6
      }
    });

    // تسخين: نمرّ على محطات الرحلة من الأخيرة إلى الأولى لتُحمَّل صورها قبل الانطلاق،
    // فلا تظهر الخريطة سوداء أو مقطّعة أثناء الهبوط (مهم مع الإنترنت البطيء)
    const stops = [6, 5, 4, 3, 2, 0];
    for (let n = 0; n < stops.length; n++) {
      if (!alive || skipped) return;
      const k = keys[stops[n]];
      const last = n === stops.length - 1; // مشهد الفضاء: أهم لقطة، ننتظرها أطول
      status(last ? 'جارٍ تحميل صور الأرض…' : `جارٍ تحميل المشهد ${n + 1}/${stops.length}…`);
      map.jumpTo({ center: [k[2], k[3]], zoom: k[1], pitch: k[4], bearing: k[5] });
      await idle(map, n === 0 ? 5000 : last ? 9000 : 3000);
    }
    if (!alive || skipped) return;
  } catch (err) {
    console.warn('[cine]', err);
    if (alive && !skipped) {
      status('تعذّر تشغيل الرحلة: ' + err.message);
      setTimeout(() => { if (alive) showPhoto(); }, 2000); // نعرض صورة المبنى مباشرة
    }
    return;
  }

  // ---------- الطيران ----------
  ov.classList.add('is-ready');
  flying = true;
  t0 = performance.now() + 600;

  function frame(now) {
    if (!alive) return;
    let t = 0;
    try {
      t = Math.max(0, (now - t0) / 1000);
      const [z, lon, lat, pitch, bear] = tracks.map(f => f(t));
      // ارتفاع الكاميرا التقريبي من مستوى التكبير وحجم الشاشة
      const alt = 1.5 * ov.clientHeight * 78271.52 * Math.cos(lat * Math.PI / 180) / Math.pow(2, z);

      // اهتزاز خفيف أثناء عبور الغلاف الجوي
      const shake = Math.sin(t * 41) * 0.07 * (1 - cineSmooth(1e4, 1.2e5, alt)) * cineSmooth(150, 3000, alt);
      map.jumpTo({ center: [lon, lat], zoom: z, pitch, bearing: bear + shake });

      const star = Math.round(0.85 * (1 - cineSmooth(5, 8, z)) * 50);
      if (star !== lastStar) { lastStar = star; map.setFog(fog(star / 50)); }

      ov.style.setProperty('--haze', (cineSmooth(4e5, 6e4, alt) * (1 - cineSmooth(2e4, 3e3, alt)) * 0.9).toFixed(3));
      hud('alt').textContent = fmtAlt(alt);
      hud('lat').textContent = Math.abs(lat).toFixed(3) + '°' + (lat >= 0 ? 'N' : 'S');
      hud('lon').textContent = Math.abs(lon).toFixed(3) + '°' + (lon >= 0 ? 'E' : 'W');
      hud('phase').textContent = phaseOf(alt);

      let ci = -1;
      captions.forEach((c, i) => { if (t >= c[0]) ci = i; });
      if (ci !== capIdx && ci >= 0) {
        capIdx = ci;
        capEl.textContent = captions[ci][1];
        capEl.classList.remove('is-in'); void capEl.offsetWidth; capEl.classList.add('is-in');
      }

      if (t >= END - 0.4) showPhoto();
    } catch (err) {
      console.warn('[cine] خطأ أثناء الطيران:', err);
      showPhoto();
      return;
    }
    if (t < END + 0.2) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
