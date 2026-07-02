// ─── State ───────────────────────────────────────────────────────
let pages = [
  { id: 'home', name: 'Home', components: [] },
  { id: 'about', name: 'About', components: [] }
];
let currentPage = 'home';
let selectedId = null;
let viewMode = 'desktop';
let nextId = 1;
let sidebarDragType = null;
let canvasDragId = null;
let dropIndexPreview = null;

// ─── Component Definitions ───────────────────────────────────────
const COMPONENT_DEFS = {
  navbar: {
    name: 'Navbar', icon: '🔝', category: 'Navigation',
    defaults: { logo: 'My Brand', links: 'Home, About, Contact', bgColor: '#ffffff', textColor: '#1a1a2e', ctaText: 'Get Started', ctaColor: '#3b82f6' }
  },
  hero: {
    name: 'Hero Section', icon: '⭐', category: 'Sections',
    defaults: { heading: 'Build Something Great', subtext: 'The fastest way to launch your website. No code required.', ctaPrimary: 'Get Started', ctaSecondary: 'See Demo', bgColor: '#0f172a', textColor: '#ffffff', accentColor: '#3b82f6' }
  },
  features: {
    name: 'Features Grid', icon: '✦', category: 'Sections',
    defaults: { heading: 'Why Choose Us', subtitle: 'Everything you need to grow your business online.', bgColor: '#f8fafc', textColor: '#1e293b', cardBg: '#ffffff', accentColor: '#3b82f6' }
  },
  text: {
    name: 'Text Block', icon: '📝', category: 'Content',
    defaults: { heading: 'About Us', body: 'We are a passionate team dedicated to building amazing products. Our mission is to make the web more accessible and beautiful for everyone.', bgColor: '#ffffff', textColor: '#1e293b' }
  },
  image: {
    name: 'Image', icon: '🖼', category: 'Content',
    defaults: { src: '', alt: 'Image', height: '300', bgColor: '#f1f5f9' }
  },
  testimonials: {
    name: 'Testimonials', icon: '💬', category: 'Social Proof',
    defaults: { heading: 'What Our Customers Say', bgColor: '#f8fafc', textColor: '#1e293b', cardBg: '#ffffff' }
  },
  pricing: {
    name: 'Pricing', icon: '💰', category: 'Conversion',
    defaults: { heading: 'Simple Pricing', subtitle: 'No hidden fees. Cancel anytime.', bgColor: '#ffffff', textColor: '#1e293b', accentColor: '#3b82f6' }
  },
  cta: {
    name: 'CTA Banner', icon: '🎯', category: 'Conversion',
    defaults: { heading: 'Ready to Get Started?', subtext: 'Join thousands of happy customers.', ctaText: 'Start Free Trial', bgColor: '#3b82f6', textColor: '#ffffff' }
  },
  footer: {
    name: 'Footer', icon: '⬇', category: 'Navigation',
    defaults: { text: '© 2025 My Brand. All rights reserved.', bgColor: '#f8fafc', textColor: '#64748b' }
  }
};

const CATEGORIES = ['Navigation', 'Sections', 'Content', 'Social Proof', 'Conversion'];

// ─── Init ─────────────────────────────────────────────────────────
function init() {
  renderPageTabs();
  renderComponentsList('');
  renderCanvas();
}

// ─── Pages ───────────────────────────────────────────────────────
function renderPageTabs() {
  document.getElementById('pageTabs').innerHTML = pages.map(p =>
    `<div class="page-tab ${p.id === currentPage ? 'active' : ''}" onclick="switchPage('${p.id}')">${p.name}</div>`
  ).join('');
}

function switchPage(id) {
  currentPage = id;
  selectedId = null;
  renderPageTabs();
  renderCanvas();
  renderProps();
}

function addPage() {
  const name = prompt('Page name:');
  if (!name) return;
  const id = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
  pages.push({ id, name, components: [] });
  currentPage = id;
  renderPageTabs();
  renderCanvas();
  renderProps();
}

function getPage() {
  return pages.find(p => p.id === currentPage);
}

// ─── Component List (Left Sidebar) ──────────────────────────────
function filterComponents(val) {
  renderComponentsList(val.toLowerCase());
}

function renderComponentsList(filter) {
  document.getElementById('componentsList').innerHTML = CATEGORIES.map(cat => {
    const items = Object.entries(COMPONENT_DEFS)
      .filter(([k, v]) => v.category === cat && (!filter || v.name.toLowerCase().includes(filter)));
    if (!items.length) return '';
    return `<div class="comp-category">
      <div class="comp-category-label">${cat}</div>
      ${items.map(([k, v]) => `
        <div class="comp-item" draggable="true"
          ondragstart="onSidebarDragStart(event,'${k}')"
          onclick="addComponentClick('${k}')">
          <span class="comp-icon">${v.icon}</span>
          <span class="comp-name">${v.name}</span>
        </div>
      `).join('')}
    </div>`;
  }).join('');
}

// ─── Canvas Drag & Drop ──────────────────────────────────────────
function onSidebarDragStart(e, type) {
  sidebarDragType = type;
  canvasDragId = null;
  e.dataTransfer.effectAllowed = 'copy';
}

function onCanvasDragStart(e, id) {
  canvasDragId = id;
  sidebarDragType = null;
  e.dataTransfer.effectAllowed = 'move';
  e.stopPropagation();
}

function onDropZoneDragOver(e) {
  e.preventDefault();
  const zone = document.getElementById('dropZone');
  const comps = zone.querySelectorAll('.canvas-component');
  let idx = getPage().components.length;
  const y = e.clientY;
  for (let i = 0; i < comps.length; i++) {
    const rect = comps[i].getBoundingClientRect();
    if (y < rect.top + rect.height / 2) { idx = i; break; }
  }
  if (dropIndexPreview !== idx) {
    dropIndexPreview = idx;
    renderCanvas(idx);
  }
}

function onDropZoneDrop(e) {
  e.preventDefault();
  const page = getPage();
  const idx = dropIndexPreview !== null ? dropIndexPreview : page.components.length;
  dropIndexPreview = null;

  if (sidebarDragType) {
    const def = COMPONENT_DEFS[sidebarDragType];
    const comp = { id: 'c' + (nextId++), type: sidebarDragType, props: { ...def.defaults } };
    page.components.splice(idx, 0, comp);
    selectedId = comp.id;
    sidebarDragType = null;
  } else if (canvasDragId) {
    const fromIdx = page.components.findIndex(c => c.id === canvasDragId);
    if (fromIdx !== -1) {
      const [moved] = page.components.splice(fromIdx, 1);
      page.components.splice(idx > fromIdx ? idx - 1 : idx, 0, moved);
    }
    canvasDragId = null;
  }
  renderCanvas();
  renderProps();
}

function onDropZoneDragLeave(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) {
    dropIndexPreview = null;
    renderCanvas();
  }
}

function addComponentClick(type) {
  const page = getPage();
  const def = COMPONENT_DEFS[type];
  const comp = { id: 'c' + (nextId++), type, props: { ...def.defaults } };
  page.components.push(comp);
  selectedId = comp.id;
  renderCanvas();
  renderProps();
  showToast(`${def.name} added`);
}

// ─── Canvas Render ───────────────────────────────────────────────
function renderCanvas(dropIdx = null) {
  const page = getPage();
  const zone = document.getElementById('dropZone');

  if (page.components.length === 0 && dropIdx === null) {
    zone.innerHTML = `<div class="canvas-empty">
      <div class="canvas-empty-icon">🧩</div>
      <h3>Your canvas is empty</h3>
      <p>Drag components from the left sidebar or click to add them</p>
    </div>`;
  } else {
    let html = '';
    const total = page.components.length;
    for (let i = 0; i <= total; i++) {
      if (dropIdx === i) html += `<div class="drop-indicator"></div>`;
      if (i < total) html += renderComponent(page.components[i], i, total);
    }
    zone.innerHTML = html;
  }

  zone.ondragover = onDropZoneDragOver;
  zone.ondrop = onDropZoneDrop;
  zone.ondragleave = onDropZoneDragLeave;

  zone.querySelectorAll('.canvas-component').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.ctrl-btn')) return;
      selectedId = el.dataset.id;
      zone.querySelectorAll('.canvas-component').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
      renderProps();
    });
    if (selectedId === el.dataset.id) el.classList.add('selected');
  });
}

function renderComponent(comp, idx, total) {
  return `<div class="canvas-component" data-id="${comp.id}" draggable="true"
    ondragstart="onCanvasDragStart(event,'${comp.id}')">
    <div class="component-controls">
      ${idx > 0 ? `<button class="ctrl-btn ctrl-up" onclick="moveComp('${comp.id}',-1)">↑</button>` : ''}
      ${idx < total - 1 ? `<button class="ctrl-btn ctrl-down" onclick="moveComp('${comp.id}',1)">↓</button>` : ''}
      <button class="ctrl-btn ctrl-delete" onclick="deleteComp('${comp.id}')">✕</button>
    </div>
    <div class="drag-handle">⋮⋮</div>
    ${getComponentHTML(comp)}
  </div>`;
}

function moveComp(id, dir) {
  const page = getPage();
  const idx = page.components.findIndex(c => c.id === id);
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= page.components.length) return;
  [page.components[idx], page.components[newIdx]] = [page.components[newIdx], page.components[idx]];
  renderCanvas();
}

function deleteComp(id) {
  const page = getPage();
  page.components = page.components.filter(c => c.id !== id);
  if (selectedId === id) { selectedId = null; renderProps(); }
  renderCanvas();
}

// ─── Component HTML Generators ───────────────────────────────────
function getComponentHTML(comp) {
  const p = comp.props;
  switch (comp.type) {

    case 'navbar':
      return `<div class="r-navbar" style="background:${p.bgColor};color:${p.textColor}">
        <div class="nav-logo" style="color:${p.textColor}">${p.logo}</div>
        <div class="nav-links">${p.links.split(',').map(l => `<a href="#" style="color:${p.textColor};opacity:0.75">${l.trim()}</a>`).join('')}</div>
        <button class="nav-cta" style="background:${p.ctaColor};color:#fff">${p.ctaText}</button>
      </div>`;

    case 'hero':
      return `<div class="r-hero" style="background:${p.bgColor};color:${p.textColor}">
        <h1>${p.heading}</h1>
        <p>${p.subtext}</p>
        <div class="cta-group">
          <button class="r-btn-primary" style="background:${p.accentColor};color:#fff">${p.ctaPrimary}</button>
          <button class="r-btn-secondary" style="color:${p.textColor};border:2px solid ${p.accentColor}">${p.ctaSecondary}</button>
        </div>
      </div>`;

    case 'features':
      return `<div class="r-features" style="background:${p.bgColor};color:${p.textColor}">
        <h2>${p.heading}</h2>
        <p class="subtitle">${p.subtitle}</p>
        <div class="r-features-grid">
          ${[['⚡','Fast & Reliable','Built for speed with 99.9% uptime guarantee.'],
             ['🎨','Beautiful Design','Stunning templates to make you stand out.'],
             ['🔒','Secure by Default','Enterprise-grade security included.']]
            .map(([icon, title, desc]) => `
              <div class="r-feature-card" style="background:${p.cardBg}">
                <div class="r-feature-icon">${icon}</div>
                <div class="r-feature-title" style="color:${p.textColor}">${title}</div>
                <div class="r-feature-desc">${desc}</div>
              </div>`).join('')}
        </div>
      </div>`;

    case 'text':
      return `<div class="r-text" style="background:${p.bgColor};color:${p.textColor}">
        <h2>${p.heading}</h2>
        <p>${p.body}</p>
      </div>`;

    case 'image':
      return `<div class="r-image" style="background:${p.bgColor};height:${p.height}px">
        ${p.src && p.src.startsWith('http')
          ? `<img src="${p.src}" alt="${p.alt}" style="width:100%;height:100%;object-fit:cover">`
          : `<div style="height:${p.height}px;display:flex;align-items:center;justify-content:center;flex-direction:column">
               <span style="font-size:40px;opacity:0.2">🖼</span>
               <p style="font-size:13px;opacity:0.4;margin-top:8px">Add an image URL in the panel →</p>
             </div>`}
      </div>`;

    case 'testimonials':
      return `<div class="r-testimonial" style="background:${p.bgColor};color:${p.textColor}">
        <h2>${p.heading}</h2>
        <div class="r-testimonial-grid">
          ${[['Sarah K.','This platform completely transformed how I build websites. Incredible!'],
             ['Mike R.','The easiest website builder I\'ve ever used. Launched in under an hour.']]
            .map(([name, quote]) => `
              <div class="r-testimonial-card" style="background:${p.cardBg}">
                <div class="r-testimonial-quote" style="color:${p.textColor}">"${quote}"</div>
                <div class="r-testimonial-author" style="color:${p.textColor}">${name}</div>
              </div>`).join('')}
        </div>
      </div>`;

    case 'pricing':
      return `<div class="r-pricing" style="background:${p.bgColor};color:${p.textColor}">
        <h2>${p.heading}</h2>
        <p class="subtitle">${p.subtitle}</p>
        <div class="r-pricing-grid">
          ${[['Starter','$9','month',false],['Pro','$29','month',true],['Enterprise','$99','month',false]]
            .map(([plan, price, per, featured]) => `
              <div class="r-pricing-card ${featured ? 'featured' : ''}"
                style="background:${featured ? p.accentColor + '15' : p.bgColor};border-color:${featured ? p.accentColor : 'transparent'}">
                <div class="r-pricing-plan" style="color:${p.accentColor}">${plan}</div>
                <div class="r-pricing-price" style="color:${p.textColor}">${price}</div>
                <div class="r-pricing-period" style="color:${p.textColor}">per ${per}</div>
                <button class="r-pricing-btn"
                  style="background:${featured ? p.accentColor : 'transparent'};color:${featured ? '#fff' : p.accentColor};border:2px solid ${p.accentColor}">
                  Get Started
                </button>
              </div>`).join('')}
        </div>
      </div>`;

    case 'cta':
      return `<div class="r-cta-banner" style="background:${p.bgColor};color:${p.textColor}">
        <h2>${p.heading}</h2>
        <p>${p.subtext}</p>
        <button class="r-btn-primary" style="background:#fff;color:${p.bgColor}">${p.ctaText}</button>
      </div>`;

    case 'footer':
      return `<div class="r-footer" style="background:${p.bgColor}">
        <p style="color:${p.textColor}">${p.text}</p>
      </div>`;

    default:
      return '<div style="padding:20px;color:#999">Unknown component</div>';
  }
}

// ─── Properties Panel ────────────────────────────────────────────
const PROP_FIELDS = {
  navbar:       [{ key:'logo', label:'Logo Text', type:'text' }, { key:'links', label:'Nav Links (comma separated)', type:'text' }, { key:'ctaText', label:'CTA Button Text', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }, { key:'ctaColor', label:'CTA Color', type:'color' }],
  hero:         [{ key:'heading', label:'Heading', type:'text' }, { key:'subtext', label:'Subtext', type:'textarea' }, { key:'ctaPrimary', label:'Primary Button', type:'text' }, { key:'ctaSecondary', label:'Secondary Button', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }, { key:'accentColor', label:'Accent Color', type:'color' }],
  features:     [{ key:'heading', label:'Heading', type:'text' }, { key:'subtitle', label:'Subtitle', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }, { key:'cardBg', label:'Card Background', type:'color' }, { key:'accentColor', label:'Accent Color', type:'color' }],
  text:         [{ key:'heading', label:'Heading', type:'text' }, { key:'body', label:'Body Text', type:'textarea' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }],
  image:        [{ key:'src', label:'Image URL', type:'text' }, { key:'alt', label:'Alt Text', type:'text' }, { key:'height', label:'Height (px)', type:'text' }, { key:'bgColor', label:'Background', type:'color' }],
  testimonials: [{ key:'heading', label:'Heading', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }, { key:'cardBg', label:'Card Background', type:'color' }],
  pricing:      [{ key:'heading', label:'Heading', type:'text' }, { key:'subtitle', label:'Subtitle', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }, { key:'accentColor', label:'Accent Color', type:'color' }],
  cta:          [{ key:'heading', label:'Heading', type:'text' }, { key:'subtext', label:'Subtext', type:'text' }, { key:'ctaText', label:'Button Text', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }],
  footer:       [{ key:'text', label:'Footer Text', type:'text' }, { key:'bgColor', label:'Background', type:'color' }, { key:'textColor', label:'Text Color', type:'color' }]
};

function renderProps() {
  const panel = document.getElementById('propsPanel');
  if (!selectedId) {
    panel.innerHTML = '<div class="empty-props">Select a component to edit its properties</div>';
    return;
  }
  const comp = getPage().components.find(c => c.id === selectedId);
  if (!comp) { panel.innerHTML = '<div class="empty-props">Component not found</div>'; return; }

  const def = COMPONENT_DEFS[comp.type];
  const p = comp.props;
  const fields = PROP_FIELDS[comp.type] || [];

  panel.innerHTML = `
    <div class="props-header">
      <div class="props-title">${def.icon} ${def.name}</div>
      <div class="props-subtitle">ID: ${comp.id}</div>
    </div>
    <div class="prop-group">
      <div class="prop-group-label">Content & Style</div>
      ${fields.map(f => `
        <div class="prop-row">
          <label class="prop-label">${f.label}</label>
          ${f.type === 'color'
            ? `<div class="prop-color">
                 <input type="color" value="${p[f.key]}"
                   onchange="updateProp('${comp.id}','${f.key}',this.value)"
                   oninput="updateProp('${comp.id}','${f.key}',this.value)" />
                 <input class="prop-input" value="${p[f.key]}"
                   onchange="updateProp('${comp.id}','${f.key}',this.value)" style="flex:1" />
               </div>`
            : f.type === 'textarea'
            ? `<textarea class="prop-textarea"
                 onchange="updateProp('${comp.id}','${f.key}',this.value)"
                 oninput="updateProp('${comp.id}','${f.key}',this.value)">${p[f.key]}</textarea>`
            : `<input class="prop-input" value="${escAttr(p[f.key])}"
                 onchange="updateProp('${comp.id}','${f.key}',this.value)"
                 oninput="updateProp('${comp.id}','${f.key}',this.value)" />`
          }
        </div>
      `).join('')}
    </div>
    <div class="prop-group">
      <div class="prop-group-label">Actions</div>
      <button onclick="duplicateComp('${comp.id}')"
        style="width:100%;padding:8px;border-radius:6px;background:#1e3a5f;color:#93c5fd;border:none;cursor:pointer;font-size:12px;font-weight:600;margin-bottom:6px">
        ⧉ Duplicate
      </button>
      <button onclick="deleteComp('${comp.id}')"
        style="width:100%;padding:8px;border-radius:6px;background:#7f1d1d;color:#fca5a5;border:none;cursor:pointer;font-size:12px;font-weight:600">
        ✕ Delete
      </button>
    </div>`;
}

function escAttr(s) {
  return String(s).replace(/"/g, '&quot;');
}

function updateProp(id, key, val) {
  const comp = getPage().components.find(c => c.id === id);
  if (!comp) return;
  comp.props[key] = val;
  renderCanvas();
  document.getElementById('dropZone').querySelectorAll('.canvas-component').forEach(el => {
    if (el.dataset.id === selectedId) el.classList.add('selected');
  });
}

function duplicateComp(id) {
  const page = getPage();
  const idx = page.components.findIndex(c => c.id === id);
  const comp = page.components[idx];
  const newComp = { id: 'c' + (nextId++), type: comp.type, props: { ...comp.props } };
  page.components.splice(idx + 1, 0, newComp);
  selectedId = newComp.id;
  renderCanvas();
  renderProps();
  showToast('Component duplicated');
}

// ─── View Modes ──────────────────────────────────────────────────
function setView(mode) {
  viewMode = mode;
  document.getElementById('canvasFrame').className = `canvas-frame ${mode}`;
  ['Desktop', 'Tablet', 'Mobile'].forEach(m =>
    document.getElementById('view' + m).classList.toggle('active', m.toLowerCase() === mode)
  );
}

// ─── Export CSS (used in exported pages) ─────────────────────────
function getExportCSS() {
  return `* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
.r-hero { padding: 80px 40px; text-align: center; }
.r-hero h1 { font-size: 48px; font-weight: 800; line-height: 1.1; margin-bottom: 16px; }
.r-hero p { font-size: 18px; line-height: 1.6; margin-bottom: 28px; max-width: 560px; margin-left: auto; margin-right: auto; opacity: 0.75; }
.cta-group { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.r-btn-primary { padding: 12px 28px; border-radius: 8px; font-size: 15px; font-weight: 600; border: none; cursor: pointer; }
.r-btn-secondary { padding: 12px 28px; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; background: transparent; }
.r-navbar { display: flex; align-items: center; justify-content: space-between; padding: 16px 40px; }
.nav-logo { font-size: 20px; font-weight: 700; }
.nav-links { display: flex; gap: 24px; }
.nav-links a { font-size: 14px; text-decoration: none; }
.nav-cta { padding: 8px 20px; border-radius: 6px; font-size: 14px; font-weight: 600; border: none; cursor: pointer; }
.r-features { padding: 60px 40px; }
.r-features h2 { font-size: 32px; font-weight: 700; text-align: center; margin-bottom: 8px; }
.r-features .subtitle { text-align: center; opacity: 0.65; margin-bottom: 40px; font-size: 16px; }
.r-features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.r-feature-card { padding: 24px; border-radius: 12px; }
.r-feature-icon { font-size: 28px; margin-bottom: 12px; }
.r-feature-title { font-size: 16px; font-weight: 600; margin-bottom: 6px; }
.r-feature-desc { font-size: 13px; line-height: 1.5; opacity: 0.7; }
.r-text { padding: 40px; }
.r-text h2 { font-size: 28px; font-weight: 700; margin-bottom: 12px; }
.r-text p { font-size: 15px; line-height: 1.7; opacity: 0.75; }
.r-cta-banner { padding: 60px 40px; text-align: center; }
.r-cta-banner h2 { font-size: 32px; font-weight: 700; margin-bottom: 12px; }
.r-cta-banner p { font-size: 16px; opacity: 0.75; margin-bottom: 28px; }
.r-footer { padding: 24px 40px; text-align: center; border-top: 1px solid rgba(0,0,0,0.1); }
.r-footer p { font-size: 13px; opacity: 0.5; }
.r-image { overflow: hidden; }
.r-testimonial { padding: 60px 40px; }
.r-testimonial h2 { font-size: 28px; font-weight: 700; text-align: center; margin-bottom: 32px; }
.r-testimonial-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.r-testimonial-card { padding: 24px; border-radius: 12px; border: 1px solid rgba(0,0,0,0.08); }
.r-testimonial-quote { font-size: 14px; line-height: 1.6; margin-bottom: 16px; opacity: 0.8; }
.r-testimonial-author { font-size: 13px; font-weight: 600; }
.r-pricing { padding: 60px 40px; }
.r-pricing h2 { font-size: 32px; font-weight: 700; text-align: center; margin-bottom: 8px; }
.r-pricing .subtitle { text-align: center; opacity: 0.65; margin-bottom: 40px; font-size: 16px; }
.r-pricing-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.r-pricing-card { padding: 28px; border-radius: 12px; border: 2px solid transparent; text-align: center; }
.r-pricing-plan { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
.r-pricing-price { font-size: 40px; font-weight: 800; margin-bottom: 4px; }
.r-pricing-period { font-size: 12px; opacity: 0.6; margin-bottom: 20px; }
.r-pricing-btn { width: 100%; padding: 10px; border-radius: 8px; font-size: 14px; font-weight: 600; border: none; cursor: pointer; }
@media (max-width: 768px) {
  .r-hero { padding: 48px 20px; }
  .r-hero h1 { font-size: 32px; }
  .r-features-grid { grid-template-columns: 1fr; }
  .r-testimonial-grid { grid-template-columns: 1fr; }
  .r-pricing-grid { grid-template-columns: 1fr; }
  .r-navbar { flex-wrap: wrap; gap: 12px; padding: 12px 20px; }
  .nav-links { display: none; }
}`;
}

// ─── Build exported page HTML ─────────────────────────────────────
function buildPageHTML(page, allPages) {
  const nav = allPages.map(pg =>
    `<a href="${pg.id === 'home' ? 'index' : pg.id}.html" style="color:inherit;text-decoration:none;font-size:13px">${pg.name}</a>`
  ).join(' &nbsp;|&nbsp; ');

  const body = page.components.map(c => getComponentHTML(c)).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name}</title>
  <style>
${getExportCSS()}
  </style>
</head>
<body>
${body}
<!-- Page navigation footer -->
<div style="background:#0f172a;padding:12px 40px;text-align:center;color:#94a3b8;font-size:13px">
  Pages: ${nav}
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <span style="color:#475569">Built with Cremers Web Co.</span>
</div>
</body>
</html>`;
}

// ─── Export ───────────────────────────────────────────────────────
function exportHTML() {
  const page = getPage();
  if (page.components.length === 0) {
    showToast('Add some components first!');
    return;
  }

  if (pages.length === 1) {
    downloadFile('index.html', buildPageHTML(page, pages));
    showToast('Downloaded index.html');
  } else {
    const choice = confirm(
      `Export all ${pages.length} pages as separate HTML files?\n\nOK = Export all pages\nCancel = Export current page only`
    );
    if (choice) {
      pages.forEach((pg, i) => {
        const filename = `${pg.id === 'home' ? 'index' : pg.id}.html`;
        setTimeout(() => downloadFile(filename, buildPageHTML(pg, pages)), i * 300);
      });
      showToast(`Downloading ${pages.length} HTML files...`);
    } else {
      const filename = `${currentPage === 'home' ? 'index' : currentPage}.html`;
      downloadFile(filename, buildPageHTML(page, pages));
      showToast(`Downloaded ${filename}`);
    }
  }
}

function downloadFile(filename, content) {
  const blob = new Blob([content], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Preview ─────────────────────────────────────────────────────
function showPreview() {
  const page = getPage();
  const w = window.open('', '_blank');
  w.document.write(buildPageHTML(page, pages));
  w.document.close();
}

// ─── Toast ────────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ─── Start ────────────────────────────────────────────────────────
init();
