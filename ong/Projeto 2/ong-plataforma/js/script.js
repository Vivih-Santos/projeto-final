// script.js - SPA (em servidor), navegação normal (em arquivo local)

// Helper: Query by selector
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

// Detectar se está em servidor ou arquivo local
const isLocalFile = window.location.protocol === 'file:';

// Se abrir local, usar navegação normal (sem SPA)
if (isLocalFile) {
  // Remover data-link para permitir navegação normal
  $$('a[data-link]').forEach(a => {
    a.removeAttribute('data-link');
  });
}

// Simple template renderer
function renderTemplate(templateEl, data = {}) {
  const clone = templateEl.content.cloneNode(true);
  Object.keys(data).forEach(k => {
    const el = clone.querySelector(`.${k}`);
    if (el) {
      if (el.tagName === 'IMG') {
        el.src = data[k];
        el.alt = data.alt || '';
      } else {
        el.textContent = data[k];
      }
    }
  });
  return clone;
}

// SPA Router (apenas se em servidor)
async function navigateTo(url, push = true) {
  try {
    const resp = await fetch(url, {cache: 'no-store'});
    if (!resp.ok) throw new Error('Página não encontrada');
    const text = await resp.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');
    const main = $('main');
    const remoteMain = doc.querySelector('main');
    if (main && remoteMain) {
      main.innerHTML = remoteMain.innerHTML;
      const newTitle = doc.querySelector('title');
      if (newTitle) document.title = newTitle.textContent;
      if (push) history.pushState({url}, '', url);
      initPage();
    }
  } catch (err) {
    console.warn('Erro ao navegar:', err);
  }
}

// Catch link clicks com data-link para SPA (apenas se em servidor)
function enableSpaLinks() {
  if (isLocalFile) return; // Pular SPA em arquivo local
  
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (a) {
      e.preventDefault();
      const url = a.getAttribute('href');
      $$('a[data-link]').forEach(el => el.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'page');
      navigateTo(url);
    }
  });
  
  window.addEventListener('popstate', (e) => {
    const url = (e.state && e.state.url) || window.location.pathname;
    navigateTo(url, false);
  });
}

// Initialization per page load
function initPage() {
  // Re-wire form handlers and masks if present
  applyMasksAndValidation();
  renderProjectsIfNeeded();
  applyAccessibility();
}

// Apply masks and validation (formerly inlined)
function applyMasksAndValidation() {
  const cpfInput = $('#cpf');
  const telInput = $('#telefone');
  const cepInput = $('#cep');
  const form = $('#registerForm');
  const formMessage = $('#formMessage');

  if (cpfInput) {
    cpfInput.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0,11);
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      e.target.value = v;
    });
  }

  if (telInput) {
    telInput.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0,11);
      if (v.length > 10) {
        v = v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
      } else if (v.length > 6) {
        v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
      } else if (v.length > 2) {
        v = v.replace(/^(\d{2})(\d+)/, '($1) $2');
      } else {
        v = v.replace(/^(\d*)/, '($1');
      }
      e.target.value = v;
    });
  }

  if (cepInput) {
    cepInput.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '').slice(0,8);
      if (v.length > 5) v = v.replace(/^(\d{5})(\d+)/, '$1-$2');
      e.target.value = v;
    });

    cepInput.addEventListener('blur', async e => {
      const cep = e.target.value.replace(/\D/g,'');
      if (cep.length === 8) {
        if (cep.startsWith('010')) {
          const city = $('#cidade');
          const state = $('#estado');
          const address = $('#endereco');
          if (city) city.value = 'São Paulo';
          if (state) state.value = 'SP';
          if (address) address.value = 'Exemplo de logradouro';
        }
      }
    });
  }

  // Form validation & localStorage draft (if form exists)
  if (!form) return;
  function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g,'');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    const calc = (t) => {
      let sum = 0;
      for (let i = 0; i < t - 1; i++) sum += parseInt(cpf.charAt(i)) * (t - i);
      const d = 11 - (sum % 11);
      return d >= 10 ? 0 : d;
    };
    return calc(10) === parseInt(cpf.charAt(9)) && calc(11) === parseInt(cpf.charAt(10));
  }

  // Store draft in localStorage
  const draftKey = 'cadastro:draft';
  function saveDraft() {
    if (!form) return;
    const data = {};
    new FormData(form).forEach((v,k) => data[k] = v);
    localStorage.setItem(draftKey, JSON.stringify({data, ts: Date.now()}));
  }
  function loadDraft() {
    const raw = localStorage.getItem(draftKey);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  // rehydrate draft
  const saved = loadDraft();
  if (saved && saved.data) {
    Object.keys(saved.data).forEach(k => {
      const el = form.elements[k];
      if (el) el.value = saved.data[k];
    });
    if (formMessage) formMessage.textContent = 'Rascunho restaurado do localStorage.';
  }

  // mark unsaved on input
  let isDirty = false;
  form.addEventListener('input', () => { isDirty = true; saveDraft(); });

  // prevent accidental navigation if dirty
  window.addEventListener('beforeunload', (e) => {
    if (isDirty) { e.returnValue = 'Existem alterações não salvas.'; return e.returnValue; }
  });

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (formMessage) formMessage.textContent = '';

    const nome = (form.nome && form.nome.value.trim()) || '';
    const email = (form.email && form.email.value.trim()) || '';
    const cpf = (form.cpf && form.cpf.value.trim()) || '';
    const telefone = (form.telefone && form.telefone.value.trim()) || '';

    const setInvalid = (el, msg) => {
      if (!el) return;
      el.setAttribute('aria-invalid', 'true');
      el.focus();
      if (formMessage) {
        formMessage.style.color = 'var(--color-error)';
        formMessage.textContent = msg;
      }
    };

    if (nome.length < 3) {
      setInvalid(form.nome, 'Por favor, informe seu nome completo.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setInvalid(form.email, 'E-mail inválido.');
      return;
    }
    if (!validarCPF(cpf)) {
      setInvalid(form.cpf, 'CPF inválido.');
      return;
    }
    if (telefone.replace(/\D/g,'').length < 10) {
      setInvalid(form.telefone, 'Telefone inválido.');
      return;
    }

    if (formMessage) {
      formMessage.style.color = 'var(--color-success)';
      formMessage.textContent = 'Cadastro validado! Enviando dados...';
    }

    setTimeout(() => {
      if (formMessage) formMessage.textContent = 'Cadastro enviado com sucesso. Obrigado!';
      form.reset();
      localStorage.removeItem(draftKey);
      isDirty = false;
    }, 1000);
  });
}

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
  enableSpaLinks();
  initPage();
});

// Render projects if the page contains projects container
function renderProjectsIfNeeded() {
  const container = $('#projectsList');
  if (!container) return;
  const template = $('#projectCardTemplate');
  // default projects
  const sample = [
    {title: 'Projeto Educação', desc: 'Capacitação de jovens em tecnologia e inclusão digital.', img: 'imag/imagem1.png', alt: 'Projeto Educação'},
    {title: 'Projeto Alimentar', desc: 'Distribuição de cestas básicas e apoio a famílias.', img: 'imag/imagem2.png', alt: 'Projeto Alimentar'}
  ];
  const saved = localStorage.getItem('projects:data');
    let projects = saved ? JSON.parse(saved) : sample;
  container.innerHTML = '';
  projects.forEach((p, idx) => {
    const node = renderTemplate(template, { 'project-title': p.title, 'project-desc': p.desc, 'img': p.img, 'alt': p.alt, 'img': p.img });
    // use correct classes in template mapping
    const article = (node.querySelector && node.querySelector('.project-card')) || node.firstElementChild;
    if (article) {
      const img = article.querySelector('img');
      if (img) { img.src = p.img; img.alt = p.alt; }
      const t = article.querySelector('.project-title'); if (t) t.textContent = p.title;
      const d = article.querySelector('.project-desc'); if (d) d.textContent = p.desc;
      container.appendChild(article);
    }
  });

    // Add project creation form handling
    const addForm = $('#addProjectForm');
    if (addForm && !addForm.hasAttribute('data-bound')) {
      addForm.setAttribute('data-bound','1');
      addForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const title = addForm.title.value.trim();
        const desc = addForm.desc.value.trim();
        const img = addForm.img.value.trim() || 'imag/imagem1.png';
        if (!title) return;
        const p = {title, desc, img, alt: title};
        projects.push(p);
        localStorage.setItem('projects:data', JSON.stringify(projects));
        renderProjectsIfNeeded();
        addForm.reset();
        // close details if possible
        const details = addForm.closest('details'); if (details) details.removeAttribute('open');
      });
    }
}

// Accessibility helpers: ensure main is focusable, add keyboard shortcuts
function applyAccessibility() {
  const main = $('#main');
  if (main) main.setAttribute('tabindex', '-1');
  // keyboard shortcut: press 'g' to focus the main content
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const mainEl = $('#main');
      if (mainEl) mainEl.focus();
    }
  });
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  enableSpaLinks();
  initPage();
});