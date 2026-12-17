/**
 * Utilitários de formatação, sanitização e semântica visual.
 * JavaScript puro — compatível com futura migração para GAS HtmlService.
 */

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatCurrency(value) {
  const numeric = Number(value) || 0;
  return numeric.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatNumber(value) {
  const numeric = Number(value) || 0;
  return numeric.toLocaleString('pt-BR');
}

export function formatDateBR(isoDate) {
  if (!isoDate) return '—';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const ORDER_STATUS_META = {
  triagem: {
    label: 'Em triagem',
    shortLabel: 'Triagem',
    icon: 'bi-clipboard-check',
    tone: 'is-neutral',
    yardStage: 'triagem',
  },
  diagnostico: {
    label: 'Em diagnóstico',
    shortLabel: 'Diagnóstico',
    icon: 'bi-search',
    tone: 'is-info',
    yardStage: 'diagnostico',
  },
  aguardando_aprovacao: {
    label: 'Aguardando aprovação',
    shortLabel: 'Aguard. aprovação',
    icon: 'bi-clock-history',
    tone: 'is-warning',
    yardStage: 'aguardando_aprovacao',
  },
  em_execucao: {
    label: 'Em execução',
    shortLabel: 'Em execução',
    icon: 'bi-wrench-adjustable',
    tone: 'is-primary',
    yardStage: 'em_execucao',
  },
  pronta: {
    label: 'Pronta para entrega',
    shortLabel: 'Pronta',
    icon: 'bi-check-circle',
    tone: 'is-success',
    yardStage: 'pronta',
  },
  finalizada: {
    label: 'Entregue',
    shortLabel: 'Entregue',
    icon: 'bi-check2-all',
    tone: 'is-neutral',
    yardStage: null,
  },
};

export const YARD_STAGES = [
  { id: 'triagem', title: 'Recepção e Triagem', icon: 'bi-clipboard-check' },
  { id: 'diagnostico', title: 'Diagnóstico Técnico', icon: 'bi-search' },
  { id: 'aguardando_aprovacao', title: 'Aguardando Aprovação', icon: 'bi-clock-history' },
  { id: 'em_execucao', title: 'Em Execução', icon: 'bi-wrench-adjustable' },
  { id: 'pronta', title: 'Pronta para Entrega', icon: 'bi-check-circle' },
];

export function renderStatusLabel(statusKey) {
  const meta = ORDER_STATUS_META[statusKey] || {
    label: statusKey,
    icon: 'bi-circle',
    tone: 'is-neutral',
  };
  return `<span class="oi-status-label ${meta.tone}">
    <i class="bi ${meta.icon}" aria-hidden="true"></i>
    <span>${escapeHtml(meta.label)}</span>
  </span>`;
}

export function showToast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const iconMap = {
    success: 'bi-check-circle-fill text-success',
    warning: 'bi-exclamation-triangle-fill text-warning',
    danger: 'bi-x-circle-fill text-danger',
    info: 'bi-info-circle-fill text-primary',
  };

  const el = document.createElement('div');
  el.className = 'toast align-items-center bg-white border shadow-sm';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-atomic', 'true');
  el.innerHTML = `
    <div class="d-flex align-items-center px-3 py-2 gap-2">
      <i class="bi ${iconMap[type] || iconMap.info}"></i>
      <div class="toast-body p-1 small fw-medium text-dark">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-sm ms-auto" data-bs-dismiss="toast" aria-label="Fechar"></button>
    </div>
  `;

  root.appendChild(el);
  const bootstrapToast = window.bootstrap ? new window.bootstrap.Toast(el, { delay: 3400 }) : null;
  if (bootstrapToast) {
    bootstrapToast.show();
    el.addEventListener('hidden.bs.toast', () => el.remove());
  } else {
    setTimeout(() => el.remove(), 3400);
  }
}
