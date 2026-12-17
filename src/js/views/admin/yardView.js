/**
 * Tela 5: Pátio Operacional
 * Visualização dos veículos por etapa operacional com cartões contendo:
 * Placa, Modelo, Cliente, Horário de entrada, Responsável e Status atual.
 * Suporta arrastar e soltar (drag-and-drop) e avanço rápido de etapa.
 */

import { openNewOrderModal, openOrderDetailModal } from '../../components/modals.js';
import { updateOrderStatus } from '../../state/store.js';
import {
  escapeHtml,
  renderStatusLabel,
  showToast,
  YARD_STAGES,
} from '../../utils/formatters.js';

export function renderYardView(state) {
  const activeOrders = state.data.orders.filter((o) => o.status !== 'finalizada');

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Controle de Pátio</h2>
        <p class="oi-section-desc">
          Acompanhamento visual por etapa operacional · Arraste um cartão ou utilize os botões para avançar a etapa
        </p>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="small text-muted oi-tabular me-2">${activeOrders.length} veículos no pátio</span>
        <button type="button" class="btn oi-btn-primary" id="btn-yard-new-os">
          <i class="bi bi-plus-lg me-1"></i>Receber Veículo
        </button>
      </div>
    </div>

    <div class="oi-yard-board" id="yard-board">
      ${YARD_STAGES.map((stage, stageIdx) => {
        const cards = activeOrders.filter((o) => o.status === stage.id);
        const nextStage = YARD_STAGES[stageIdx + 1] || null;
        const prevStage = YARD_STAGES[stageIdx - 1] || null;

        return `
          <section class="oi-yard-col" data-yard-stage="${stage.id}" aria-label="${escapeHtml(stage.title)}">
            <header class="oi-yard-col-head">
              <h3 class="oi-yard-col-title">
                <i class="bi ${stage.icon} me-1 text-primary" aria-hidden="true"></i>
                ${escapeHtml(stage.title)}
              </h3>
              <span class="oi-yard-col-count">${cards.length}</span>
            </header>

            <div class="oi-yard-cards">
              ${
                cards.length
                  ? cards
                      .map(
                        (order) => `
                  <article class="oi-yard-card" draggable="true" data-drag-order="${escapeHtml(order.id)}">
                    <div class="oi-yard-card-top">
                      <span class="oi-plate">${escapeHtml(order.plate)}</span>
                      <span class="oi-mono small text-muted">${escapeHtml(order.id)}</span>
                    </div>

                    <h4 class="oi-yard-vehicle">${escapeHtml(order.vehicleLabel)}</h4>
                    <p class="oi-yard-client">${escapeHtml(order.clientName)}</p>

                    <div class="mb-2">${renderStatusLabel(order.status)}</div>

                    <div class="oi-yard-meta">
                      <div>Entrada: <strong class="text-dark oi-mono">${escapeHtml(order.entryTime)}</strong> · ${escapeHtml(order.bay)}</div>
                      <div>Responsável: <strong class="text-dark">${escapeHtml(order.mechanic)}</strong></div>
                    </div>

                    <div class="oi-yard-actions">
                      <button
                        type="button"
                        class="btn btn-sm oi-btn-ghost py-1 px-2"
                        data-yard-detail="${escapeHtml(order.id)}"
                      >
                        Detalhes
                      </button>

                      <div class="d-flex gap-1">
                        ${
                          prevStage
                            ? `<button
                                type="button"
                                class="btn btn-sm oi-btn-ghost py-1 px-2"
                                title="Voltar para ${escapeHtml(prevStage.title)}"
                                data-move-order="${escapeHtml(order.id)}"
                                data-target-stage="${prevStage.id}"
                              >
                                <i class="bi bi-arrow-left"></i>
                              </button>`
                            : ''
                        }
                        ${
                          nextStage
                            ? `<button
                                type="button"
                                class="btn btn-sm oi-btn-primary py-1 px-2"
                                title="Avançar para ${escapeHtml(nextStage.title)}"
                                data-move-order="${escapeHtml(order.id)}"
                                data-target-stage="${nextStage.id}"
                              >
                                <i class="bi bi-arrow-right"></i>
                              </button>`
                            : `<button
                                type="button"
                                class="btn btn-sm oi-btn-navy py-1 px-2"
                                title="Concluir entrega"
                                data-move-order="${escapeHtml(order.id)}"
                                data-target-stage="finalizada"
                              >
                                Entregar
                              </button>`
                        }
                      </div>
                    </div>
                  </article>
                `
                      )
                      .join('')
                  : `
                  <div class="text-center py-4 px-2 text-muted small">
                    Nenhum veículo nesta etapa.
                  </div>
                `
              }
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;
}

export function bindYardEvents(container) {
  const btnNew = container.querySelector('#btn-yard-new-os');
  if (btnNew) btnNew.addEventListener('click', openNewOrderModal);

  container.querySelectorAll('[data-yard-detail]').forEach((btn) => {
    btn.addEventListener('click', () => openOrderDetailModal(btn.dataset.yardDetail));
  });

  container.querySelectorAll('[data-move-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orderId = btn.dataset.moveOrder;
      const targetStage = btn.dataset.targetStage;
      updateOrderStatus(orderId, targetStage);
      showToast(
        targetStage === 'finalizada'
          ? `Veículo da ${orderId} marcado como entregue.`
          : `Veículo da ${orderId} movido de etapa.`,
        'success'
      );
    });
  });

  // Drag-and-drop nativo HTML5
  let draggedOrderId = null;

  container.querySelectorAll('[data-drag-order]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      draggedOrderId = card.dataset.dragOrder;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', draggedOrderId);
    });
  });

  container.querySelectorAll('[data-yard-stage]').forEach((col) => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('is-drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('is-drag-over');
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('is-drag-over');
      const orderId = e.dataTransfer.getData('text/plain') || draggedOrderId;
      const stageId = col.dataset.yardStage;
      if (orderId && stageId) {
        updateOrderStatus(orderId, stageId);
        showToast(`${orderId} movida para a nova etapa do pátio.`, 'info');
      }
      draggedOrderId = null;
    });
  });
}
