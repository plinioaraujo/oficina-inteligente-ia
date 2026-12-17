/**
 * Tela 4: Ordens de Serviço
 * Inclui Número da OS, Cliente, Veículo, Placa, Mecânico, Data de entrada,
 * Previsão de conclusão, Status, Valor total, pesquisa, filtros, paginação e Nova OS.
 */

import { openNewOrderModal, openOrderDetailModal } from '../../components/modals.js';
import { updateOrdersFilter } from '../../state/store.js';
import {
  escapeHtml,
  formatCurrency,
  formatDateBR,
  ORDER_STATUS_META,
  renderStatusLabel,
} from '../../utils/formatters.js';

export function renderOrdersView(state) {
  const { orders, mechanics } = state.data;
  const { search, status, mechanic, page, pageSize } = state.ordersFilter;

  const query = search.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    const matchesSearch =
      !query ||
      o.id.toLowerCase().includes(query) ||
      o.clientName.toLowerCase().includes(query) ||
      o.vehicleLabel.toLowerCase().includes(query) ||
      o.plate.toLowerCase().includes(query) ||
      o.mechanic.toLowerCase().includes(query);
    const matchesStatus = status === 'todos' || o.status === status;
    const matchesMechanic = mechanic === 'todos' || o.mechanic === mechanic;
    return matchesSearch && matchesStatus && matchesMechanic;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = filtered.slice(startIndex, startIndex + pageSize);

  const statusFilterTabs = [
    { key: 'todos', label: 'Todas' },
    { key: 'triagem', label: 'Triagem' },
    { key: 'diagnostico', label: 'Diagnóstico' },
    { key: 'aguardando_aprovacao', label: 'Aguard. aprovação' },
    { key: 'em_execucao', label: 'Em execução' },
    { key: 'pronta', label: 'Prontas' },
    { key: 'finalizada', label: 'Entregues' },
  ];

  const pageButtons = Array.from({ length: totalPages }, (_, idx) => {
    const p = idx + 1;
    return `
      <li class="page-item ${p === safePage ? 'active' : ''}">
        <button type="button" class="page-link" data-page="${p}">${p}</button>
      </li>
    `;
  }).join('');

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Ordens de Serviço</h2>
        <p class="oi-section-desc">Gerenciamento completo de ordens, prazos, mecânicos e valores estimados</p>
      </div>
      <button type="button" class="btn oi-btn-primary" id="btn-orders-new-os">
        <i class="bi bi-plus-lg me-1"></i>Nova Ordem de Serviço
      </button>
    </div>

    <section class="oi-card">
      <div class="oi-toolbar">
        <div class="oi-search-group">
          <i class="bi bi-search"></i>
          <input
            type="search"
            id="orders-search-input"
            class="form-control"
            placeholder="Pesquisar por OS, cliente, veículo ou placa..."
            value="${escapeHtml(search)}"
            aria-label="Pesquisar ordens de serviço"
          />
        </div>

        <div class="d-flex align-items-center gap-2 flex-wrap">
          <select id="orders-mechanic-filter" class="form-select" style="width: auto; min-width: 190px;" aria-label="Filtrar por mecânico">
            <option value="todos" ${mechanic === 'todos' ? 'selected' : ''}>Todos os mecânicos</option>
            ${mechanics
              .map(
                (m) =>
                  `<option value="${escapeHtml(m)}" ${mechanic === m ? 'selected' : ''}>${escapeHtml(m)}</option>`
              )
              .join('')}
          </select>

          ${
            search || status !== 'todos' || mechanic !== 'todos'
              ? `<button type="button" class="btn oi-btn-ghost" id="btn-orders-reset-filters">Limpar filtros</button>`
              : ''
          }
        </div>
      </div>

      <div class="px-3 py-2 border-bottom bg-light d-flex align-items-center justify-content-between gap-2 flex-wrap">
        <div class="oi-segmented" role="tablist" aria-label="Filtrar ordens por status">
          ${statusFilterTabs
            .map(
              (tab) => `
            <button
              type="button"
              class="oi-segmented-btn ${status === tab.key ? 'is-active' : ''}"
              data-status-filter="${tab.key}"
            >
              ${escapeHtml(tab.label)}
            </button>
          `
            )
            .join('')}
        </div>
        <span class="small text-muted oi-tabular">
          ${filtered.length} ${filtered.length === 1 ? 'registro encontrado' : 'registros encontrados'}
        </span>
      </div>

      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>Nº OS</th>
              <th>Cliente</th>
              <th>Veículo</th>
              <th>Placa</th>
              <th>Mecânico</th>
              <th>Entrada</th>
              <th>Previsão</th>
              <th>Status</th>
              <th class="text-end">Valor total</th>
              <th class="text-end">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${
              pageItems.length
                ? pageItems
                    .map(
                      (o) => `
                <tr>
                  <td class="oi-mono fw-semibold text-primary">${escapeHtml(o.id)}</td>
                  <td class="fw-medium">${escapeHtml(o.clientName)}</td>
                  <td>
                    <div>${escapeHtml(o.vehicleLabel)}</div>
                    <div class="text-muted small text-truncate" style="max-width: 240px;">${escapeHtml(o.summary)}</div>
                  </td>
                  <td><span class="oi-plate">${escapeHtml(o.plate)}</span></td>
                  <td>${escapeHtml(o.mechanic)}</td>
                  <td class="oi-mono text-secondary">${formatDateBR(o.entryDate)}</td>
                  <td class="oi-mono text-secondary">${formatDateBR(o.estimatedDate)}</td>
                  <td>${renderStatusLabel(o.status)}</td>
                  <td class="text-end oi-mono fw-semibold">${formatCurrency(o.total)}</td>
                  <td class="text-end">
                    <button
                      type="button"
                      class="btn btn-sm oi-btn-ghost"
                      data-view-order="${escapeHtml(o.id)}"
                    >
                      Detalhes
                    </button>
                  </td>
                </tr>
              `
                    )
                    .join('')
                : `
                <tr>
                  <td colspan="10" class="text-center py-5">
                    <div class="fw-semibold text-dark mb-1">Nenhuma ordem corresponde aos filtros atuais</div>
                    <div class="small text-muted mb-3">Ajuste os critérios de pesquisa ou abra uma nova ordem de serviço.</div>
                    <button type="button" class="btn oi-btn-primary btn-sm" id="btn-empty-new-os">Criar Nova OS</button>
                  </td>
                </tr>
              `
            }
          </tbody>
        </table>
      </div>

      <div class="px-3 py-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div class="small text-muted oi-tabular">
          Exibindo ${filtered.length ? startIndex + 1 : 0}–${Math.min(startIndex + pageSize, filtered.length)} de ${filtered.length} ordens
        </div>
        <nav aria-label="Paginação de ordens de serviço">
          <ul class="pagination pagination-sm mb-0">
            <li class="page-item ${safePage <= 1 ? 'disabled' : ''}">
              <button type="button" class="page-link" data-page="${safePage - 1}" ${safePage <= 1 ? 'disabled' : ''}>Anterior</button>
            </li>
            ${pageButtons}
            <li class="page-item ${safePage >= totalPages ? 'disabled' : ''}">
              <button type="button" class="page-link" data-page="${safePage + 1}" ${safePage >= totalPages ? 'disabled' : ''}>Próxima</button>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  `;
}

export function bindOrdersEvents(container) {
  const btnNew = container.querySelector('#btn-orders-new-os');
  if (btnNew) btnNew.addEventListener('click', openNewOrderModal);

  const btnEmptyNew = container.querySelector('#btn-empty-new-os');
  if (btnEmptyNew) btnEmptyNew.addEventListener('click', openNewOrderModal);

  const searchInput = container.querySelector('#orders-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const caretPos = e.target.selectionStart;
      updateOrdersFilter({ search: e.target.value, page: 1 });
      const freshInput = document.getElementById('orders-search-input');
      if (freshInput) {
        freshInput.focus();
        freshInput.setSelectionRange(caretPos, caretPos);
      }
    });
  }

  const mechSelect = container.querySelector('#orders-mechanic-filter');
  if (mechSelect) {
    mechSelect.addEventListener('change', (e) => {
      updateOrdersFilter({ mechanic: e.target.value, page: 1 });
    });
  }

  container.querySelectorAll('[data-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateOrdersFilter({ status: btn.dataset.statusFilter, page: 1 });
    });
  });

  const btnReset = container.querySelector('#btn-orders-reset-filters');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      updateOrdersFilter({ search: '', status: 'todos', mechanic: 'todos', page: 1 });
    });
  }

  container.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPage = Number(btn.dataset.page);
      if (!Number.isNaN(targetPage) && targetPage >= 1) {
        updateOrdersFilter({ page: targetPage });
      }
    });
  });

  container.querySelectorAll('[data-view-order]').forEach((btn) => {
    btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.viewOrder));
  });
}

export { ORDER_STATUS_META };
