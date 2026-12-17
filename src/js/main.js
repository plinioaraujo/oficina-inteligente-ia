/**
 * Ponto de entrada principal da aplicação — Oficina Inteligente IA (Fase 1).
 * Carrega Bootstrap 5, Bootstrap Icons, CSS modular e coordena os dois ambientes:
 * 1) Painel Administrativo (12 telas)
 * 2) Portal do Cliente (Mobile-First independente)
 */

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import * as bootstrap from 'bootstrap';

import '../css/tokens.css';
import '../css/admin.css';
import '../css/client.css';

import { destroyAllCharts, renderDashboardCharts, renderReportsCharts } from './components/charts.js';
import { openDemoInfoModal, openNewOrderModal } from './components/modals.js';
import { getState, setAdminRoute, setEnvironment, subscribe } from './state/store.js';
import { bindAiAssistantEvents, renderAiAssistantView } from './views/admin/aiAssistantView.js';
import { bindDashboardEvents, renderDashboardView } from './views/admin/dashboardView.js';
import { bindOrdersEvents, renderOrdersView } from './views/admin/ordersView.js';
import {
  bindClientsEvents,
  bindFinanceEvents,
  bindInventoryEvents,
  bindReportsEvents,
  bindServicesEvents,
  bindSettingsEvents,
  bindUsersEvents,
  bindVehiclesEvents,
  renderClientsView,
  renderFinanceView,
  renderInventoryView,
  renderReportsView,
  renderServicesView,
  renderSettingsView,
  renderUsersView,
  renderVehiclesView,
} from './views/admin/secondaryViews.js';
import { bindYardEvents, renderYardView } from './views/admin/yardView.js';
import { bindClientPortalEvents, renderClientPortal } from './views/client/clientPortalView.js';

// Disponibiliza Bootstrap globalmente para modais/toasts e futura compatibilidade GAS
window.bootstrap = bootstrap;

const ADMIN_MENU = [
  {
    group: 'Operação',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
      { id: 'clientes', label: 'Clientes', icon: 'bi-people' },
      { id: 'veiculos', label: 'Veículos', icon: 'bi-car-front' },
      { id: 'ordens', label: 'Ordens de Serviço', icon: 'bi-file-earmark-text', countKey: 'activeOrders' },
      { id: 'patio', label: 'Pátio', icon: 'bi-kanban', countKey: 'yardCount' },
    ],
  },
  {
    group: 'Gestão e Recursos',
    items: [
      { id: 'servicos', label: 'Serviços', icon: 'bi-tools' },
      { id: 'estoque', label: 'Estoque', icon: 'bi-box-seam', countKey: 'lowStock' },
      { id: 'financeiro', label: 'Financeiro', icon: 'bi-cash-stack' },
      { id: 'relatorios', label: 'Relatórios', icon: 'bi-bar-chart-line' },
    ],
  },
  {
    group: 'Inteligência e Sistema',
    items: [
      { id: 'assistente', label: 'Assistente IA', icon: 'bi-cpu' },
      { id: 'usuarios', label: 'Usuários', icon: 'bi-shield-check' },
      { id: 'configuracoes', label: 'Configurações', icon: 'bi-sliders' },
    ],
  },
];

const ROUTE_TITLES = {
  dashboard: 'Dashboard',
  clientes: 'Clientes',
  veiculos: 'Veículos',
  ordens: 'Ordens de Serviço',
  patio: 'Pátio',
  servicos: 'Serviços',
  estoque: 'Estoque',
  financeiro: 'Financeiro',
  relatorios: 'Relatórios',
  assistente: 'Assistente IA',
  usuarios: 'Usuários',
  configuracoes: 'Configurações',
};

function renderSidebar(state) {
  const nav = document.getElementById('admin-sidebar-nav');
  if (!nav) return;

  const activeOrders = state.data.orders.filter((o) => o.status !== 'finalizada').length;
  const lowStock = state.data.inventory.filter((i) => i.qty <= i.minQty).length;
  const counts = {
    activeOrders,
    yardCount: activeOrders,
    lowStock: lowStock > 0 ? lowStock : null,
  };

  nav.innerHTML = ADMIN_MENU.map(
    (section) => `
      <div class="oi-nav-group-label">${section.group}</div>
      ${section.items
        .map(
          (item) => `
        <button
          type="button"
          class="oi-nav-item ${state.adminRoute === item.id ? 'is-active' : ''}"
          data-admin-route="${item.id}"
          aria-current="${state.adminRoute === item.id ? 'page' : 'false'}"
        >
          <i class="bi ${item.icon}" aria-hidden="true"></i>
          <span>${item.label}</span>
          ${item.countKey && counts[item.countKey] ? `<span class="oi-nav-count">${counts[item.countKey]}</span>` : ''}
        </button>
      `
        )
        .join('')}
    `
  ).join('');

  nav.querySelectorAll('[data-admin-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setAdminRoute(btn.dataset.adminRoute);
      closeMobileSidebar();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });
}

function renderAdminContent(state) {
  const container = document.getElementById('admin-content');
  const titleEl = document.getElementById('topbar-page-title');
  if (!container) return;

  if (titleEl) {
    titleEl.textContent = ROUTE_TITLES[state.adminRoute] || 'Dashboard';
  }

  destroyAllCharts();

  switch (state.adminRoute) {
    case 'clientes':
      container.innerHTML = renderClientsView(state);
      bindClientsEvents(container);
      break;
    case 'veiculos':
      container.innerHTML = renderVehiclesView(state);
      bindVehiclesEvents(container);
      break;
    case 'ordens':
      container.innerHTML = renderOrdersView(state);
      bindOrdersEvents(container);
      break;
    case 'patio':
      container.innerHTML = renderYardView(state);
      bindYardEvents(container);
      break;
    case 'servicos':
      container.innerHTML = renderServicesView(state);
      bindServicesEvents(container);
      break;
    case 'estoque':
      container.innerHTML = renderInventoryView(state);
      bindInventoryEvents(container);
      break;
    case 'financeiro':
      container.innerHTML = renderFinanceView(state);
      bindFinanceEvents(container);
      break;
    case 'relatorios':
      container.innerHTML = renderReportsView(state);
      bindReportsEvents(container, state);
      renderReportsCharts(state);
      break;
    case 'assistente':
      container.innerHTML = renderAiAssistantView(state);
      bindAiAssistantEvents(container);
      break;
    case 'usuarios':
      container.innerHTML = renderUsersView(state);
      bindUsersEvents(container);
      break;
    case 'configuracoes':
      container.innerHTML = renderSettingsView(state);
      bindSettingsEvents(container);
      break;
    case 'dashboard':
    default:
      container.innerHTML = renderDashboardView(state);
      bindDashboardEvents(container);
      renderDashboardCharts(state);
      break;
  }
}

function renderApp(state) {
  const adminShell = document.getElementById('admin-shell');
  const clientShell = document.getElementById('client-shell');
  if (!adminShell || !clientShell) return;

  if (state.environment === 'client') {
    destroyAllCharts();
    adminShell.hidden = true;
    clientShell.hidden = false;
    clientShell.innerHTML = renderClientPortal(state);
    bindClientPortalEvents(clientShell);
  } else {
    clientShell.hidden = true;
    clientShell.innerHTML = '';
    adminShell.hidden = false;
    renderSidebar(state);
    renderAdminContent(state);
  }
}

function openMobileSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.add('is-open');
  if (backdrop) backdrop.hidden = false;
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.remove('is-open');
  if (backdrop) backdrop.hidden = true;
}

function bindGlobalAdminShellEvents() {
  const openBtn = document.getElementById('btn-open-sidebar');
  const closeBtn = document.getElementById('btn-close-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (openBtn) openBtn.addEventListener('click', openMobileSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeMobileSidebar);
  if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);

  const newOsBtn = document.getElementById('btn-topbar-new-os');
  if (newOsBtn) newOsBtn.addEventListener('click', openNewOrderModal);

  const switchButtons = [
    document.getElementById('btn-switch-to-client'),
    document.getElementById('btn-switch-to-client-sidebar'),
    document.getElementById('btn-switch-to-client-menu'),
  ];
  switchButtons.forEach((btn) => {
    if (btn) {
      btn.addEventListener('click', () => {
        closeMobileSidebar();
        setEnvironment('client');
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    }
  });

  const demoInfoBtn = document.getElementById('btn-open-demo-info');
  if (demoInfoBtn) demoInfoBtn.addEventListener('click', openDemoInfoModal);

  document.querySelectorAll('.oi-brand[data-admin-route], .dropdown-item[data-admin-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      setAdminRoute(el.dataset.adminRoute);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindGlobalAdminShellEvents();
  subscribe(renderApp);
  renderApp(getState());
});
