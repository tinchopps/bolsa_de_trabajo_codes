// init.js - bootstrap de la página dashboard
import { createMetricCard, renderOffers } from './widgets.js';

// Mock data (Iteración 1)
const metrics = [
  { key: 'Usuarios', value: 120, delta: 5 },
  { key: 'Ofertas activas', value: 34, delta: 2 },
  { key: 'Ofertas (total)', value: 560, delta: 12 },
  { key: 'Empresas', value: 18, delta: -3 }
];

// Mock de ofertas (Iteración ajustes)
const offers = [
  { id: 1, title: 'Desarrollador Frontend', email: 'juan@ejemplo.com', url: 'https://example.com/oferta/1', state: 'activa', date: '2025-09-05' },
  { id: 2, title: 'Analista QA', email: 'maria@ejemplo.com', url: 'https://example.com/oferta/2', state: 'en_revision', date: '2025-09-04' },
  { id: 3, title: 'Full Stack Dev', email: 'ana@ejemplo.com', url: 'https://example.com/oferta/3', state: 'vencida', date: '2025-09-03' },
  { id: 4, title: 'UX Researcher', email: 'luis@ejemplo.com', url: 'https://example.com/oferta/4', state: 'activa', date: '2025-09-02' },
  { id: 5, title: 'Data Analyst', email: 'rocio@ejemplo.com', url: 'https://example.com/oferta/5', state: 'en_revision', date: '2025-09-02' }
];

let currentFilter = 'all';

function getFilteredOffers(){
  if(currentFilter === 'all') return offers;
  return offers.filter(o => o.state === currentFilter);
}

function init(){
  const metricsGrid = document.querySelector('[data-js="metricsGrid"]');
  const offersBody = document.querySelector('[data-js="offersBody"]');
  const toggleBtn = document.querySelector('[data-js="toggleSidebar"]');
  const sidebar = document.querySelector('[data-js="sidebar"]');
  const filterSelect = document.querySelector('[data-js="filterEstado"]');
  let backdrop = null;
  let lastFocusedBeforeOpen = null;

  // Render métricas
  metrics.forEach(m => metricsGrid.appendChild(createMetricCard(m)));

  // Render ofertas iniciales
  renderOffers(offersBody, getFilteredOffers());
  applyDataLabels(offersBody);

  // Filtrado por estado
  filterSelect?.addEventListener('change', (e) => {
    currentFilter = e.target.value;
    renderOffers(offersBody, getFilteredOffers());
  });

  // Toggle sidebar (colapso simple - persistencia llegará en iteración 2)
  // Toggle sidebar off-canvas (mobile) + collapse desktop reuse
  toggleBtn?.addEventListener('click', () => {
    if(window.matchMedia('(max-width: 992px)').matches){
      const isOpen = sidebar.classList.toggle('sidebar--open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      if(isOpen){
        openSidebarMobile();
      } else {
        closeSidebarMobile();
      }
    } else {
      const collapsed = sidebar.classList.toggle('sidebar--collapsed');
      toggleBtn.setAttribute('aria-expanded', String(!collapsed));
    }
  });

  // Accesibilidad: mover foco principal rápido
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){
      if(sidebar.classList.contains('sidebar--open')){ closeSidebarMobile(); return; }
      sidebar.classList.add('sidebar--collapsed');
    }
    if(e.key === 'Tab' && sidebar.classList.contains('sidebar--open')){
      trapFocus(e, sidebar);
    }
  });

  // Close when clicking links (mobile)
  sidebar.addEventListener('click', (e) => {
    const link = e.target.closest('a.sidebar__item');
    if(link && sidebar.classList.contains('sidebar--open')){
      closeSidebarMobile();
    }
  });

  function openSidebarMobile(){
    lastFocusedBeforeOpen = document.activeElement;
    createBackdrop();
    document.body.classList.add('no-scroll');
    const firstLink = sidebar.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
    firstLink && firstLink.focus();
  }

  function closeSidebarMobile(){
    sidebar.classList.remove('sidebar--open');
    removeBackdrop();
    document.body.classList.remove('no-scroll');
    toggleBtn?.focus();
  }

  function createBackdrop(){
    if(backdrop) return;
    backdrop = document.createElement('div');
    backdrop.className = 'backdrop backdrop--visible';
    backdrop.setAttribute('role','presentation');
    backdrop.dataset.js = 'sidebarBackdrop';
    backdrop.addEventListener('click', closeSidebarMobile);
    requestAnimationFrame(() => document.body.appendChild(backdrop));
  }

  function removeBackdrop(){
    if(!backdrop) return;
    backdrop.removeEventListener('click', closeSidebarMobile);
    backdrop.remove();
    backdrop = null;
  }

  function trapFocus(e, container){
    const focusables = container.querySelectorAll('a, button, select, textarea, input, [tabindex]:not([tabindex="-1"])');
    if(!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if(e.shiftKey && document.activeElement === first){
      e.preventDefault(); last.focus();
    } else if(!e.shiftKey && document.activeElement === last){
      e.preventDefault(); first.focus();
    }
  }

  function applyDataLabels(tbody){
    // Add data-label for mobile card pattern
    const headerLabels = ['ID','Correo','Estado','Fecha','Enlace'];
    tbody.querySelectorAll('tr').forEach(tr => {
      tr.querySelectorAll('td').forEach((td,i)=>{
        td.setAttribute('data-label', headerLabels[i] || '');
      });
    });
  }

  // Topbar menu dropdown accessibility + interactions
  const topbarMenuToggle = document.getElementById('topbarMenuToggle');
  const topbarMenu = document.getElementById('topbarMenu');
  if(topbarMenuToggle && topbarMenu){
    function closeTopbarMenu(focusToggle=false){
      if(topbarMenu.hasAttribute('hidden')) return;
      topbarMenu.setAttribute('hidden','');
      topbarMenuToggle.setAttribute('aria-expanded','false');
      if(focusToggle) topbarMenuToggle.focus();
      document.removeEventListener('click', handleOutside, true);
      document.removeEventListener('keydown', handleMenuKeys, true);
    }
    function openTopbarMenu(){
      if(!topbarMenu.hasAttribute('hidden')) return;
      topbarMenu.removeAttribute('hidden');
      topbarMenuToggle.setAttribute('aria-expanded','true');
      document.addEventListener('click', handleOutside, true);
      document.addEventListener('keydown', handleMenuKeys, true);
      const first = topbarMenu.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
      first && first.focus();
    }
    function handleOutside(e){
      if(topbarMenu.contains(e.target) || topbarMenuToggle.contains(e.target)) return;
      closeTopbarMenu();
    }
    function handleMenuKeys(e){
      if(e.key === 'Escape'){ closeTopbarMenu(true); }
      if(e.key === 'Tab' && !topbarMenu.hasAttribute('hidden')){
        const focusables = [...topbarMenu.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')];
        if(!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    }
    topbarMenuToggle.addEventListener('click', () => {
      if(topbarMenu.hasAttribute('hidden')) openTopbarMenu(); else closeTopbarMenu(true);
    });
  }
}

// Evitar fugas globales
window.addEventListener('DOMContentLoaded', init);
