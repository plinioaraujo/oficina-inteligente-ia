/**
 * Tela 1: Dashboard Administrativo
 * Exibe os 8 indicadores operacionais/financeiros, gráficos Chart.js,
 * ordens recentes, atividades recentes e alertas operacionais.
 */

import { openNewOrderModal, openOrderDetailModal } from '../../components/modals.js';
import { setAdminRoute } from '../../state/store.js';
import {
  escapeHtml,
  formatCurrency,
  formatDateBR,
  renderStatusLabel,
} from '../../utils/formatters.js';

export function renderDashboardView(state) {
  const { orders, financialEntries, monthlyRevenueSeries, activities, alerts } = state.data;

  const activeOrders = orders.filter((o) => o.status !== 'finalizada');
  const vehiclesInYard = activeOrders.length;
  const waitingApproval = orders.filter((o) => o.status === 'aguardando_aprovacao').length;
  const inExecution = orders.filter((o) => o.status === 'em_execucao').length;
  const readyForDelivery = orders.filter((o) => o.status === 'pronta').length;

  const monthlyRevenue = monthlyRevenueSeries.revenue[monthlyRevenueSeries.revenue.length - 1];
  const accountsReceivable = financialEntries
    .filter((f) => f.type === 'Receita' && f.status === 'A receber')
    .reduce((acc, f) => acc + f.amount, 0);

  const avgTicket = orders.length
    ? Math.round(orders.reduce((acc, o) => acc + o.total, 0) / orders.length)
    : 0;

  const recentOrders = orders.slice(0, 6);

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Visão Geral da Oficina</h2>
        <p class="oi-section-desc">Indicadores operacionais e financeiros demonstrativos — Dezembro de 2026</p>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn oi-btn-ghost" data-jump-route="patio">
          <i class="bi bi-kanban me-1"></i>Ver Pátio
        </button>
        <button type="button" class="btn oi-btn-primary" id="btn-dash-new-os">
          <i class="bi bi-plus-lg me-1"></i>Nova Ordem de Serviço
        </button>
      </div>
    </div>

    <!-- 8 Indicadores solicitados em grade de 4x2 limpa -->
    <section class="oi-kpi-grid" aria-label="Indicadores principais">
      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Veículos no pátio</span>
          <i class="bi bi-car-front oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${vehiclesInYard}</div>
        <div class="oi-kpi-meta">Capacidade atual · 10 boxes</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Ordens abertas</span>
          <i class="bi bi-file-earmark-text oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${activeOrders.length}</div>
        <div class="oi-kpi-meta is-info">Fluxo ativo em andamento</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Aguardando aprovação</span>
          <i class="bi bi-clock-history oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${waitingApproval}</div>
        <div class="oi-kpi-meta is-warning">Orçamentos enviados ao cliente</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Em execução</span>
          <i class="bi bi-wrench-adjustable oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${inExecution}</div>
        <div class="oi-kpi-meta is-info">Serviços alocados em box</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Prontas para entrega</span>
          <i class="bi bi-check-circle oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${readyForDelivery}</div>
        <div class="oi-kpi-meta is-positive">Revisadas e liberadas</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Faturamento mensal</span>
          <i class="bi bi-graph-up-arrow oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${formatCurrency(monthlyRevenue)}</div>
        <div class="oi-kpi-meta is-positive">+6,4% vs mês anterior</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Contas a receber</span>
          <i class="bi bi-wallet2 oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${formatCurrency(accountsReceivable)}</div>
        <div class="oi-kpi-meta">Faturas e cartões em aberto</div>
      </article>

      <article class="oi-kpi-card">
        <div class="oi-kpi-top">
          <span class="oi-kpi-label">Ticket médio</span>
          <i class="bi bi-receipt oi-kpi-icon" aria-hidden="true"></i>
        </div>
        <div class="oi-kpi-value oi-tabular">${formatCurrency(avgTicket)}</div>
        <div class="oi-kpi-meta">Média por ordem registrada</div>
      </article>
    </section>

    <!-- Gráficos principais -->
    <div class="row g-3 mb-3">
      <div class="col-12 col-xl-8">
        <section class="oi-card h-100">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Faturamento mensal</h3>
              <p class="oi-card-subtitle">Comparativo demonstrativo entre receita bruta e custos (Jul – Dez)</p>
            </div>
            <button type="button" class="btn btn-sm oi-btn-ghost" data-jump-route="relatorios">
              Ver relatórios
            </button>
          </div>
          <div class="oi-card-body">
            <div class="oi-chart-box">
              <canvas id="chart-monthly-revenue" aria-label="Gráfico de faturamento mensal"></canvas>
            </div>
          </div>
        </section>
      </div>

      <div class="col-12 col-xl-4">
        <section class="oi-card h-100">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Ordens por status</h3>
              <p class="oi-card-subtitle">Distribuição atual no pátio</p>
            </div>
          </div>
          <div class="oi-card-body d-flex align-items-center">
            <div class="oi-chart-box">
              <canvas id="chart-orders-status" aria-label="Gráfico de ordens por status"></canvas>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- Ordens recentes + Alertas e Atividades -->
    <div class="row g-3">
      <div class="col-12 col-xl-8">
        <section class="oi-card">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Ordens de serviço recentes</h3>
              <p class="oi-card-subtitle">Clique em uma ordem para visualizar detalhes ou atualizar status</p>
            </div>
            <button type="button" class="btn btn-sm oi-btn-ghost" data-jump-route="ordens">
              Ver todas (${orders.length})
            </button>
          </div>
          <div class="table-responsive">
            <table class="oi-table">
              <thead>
                <tr>
                  <th>Nº OS</th>
                  <th>Cliente / Veículo</th>
                  <th>Placa</th>
                  <th>Previsão</th>
                  <th>Status</th>
                  <th class="text-end">Valor</th>
                </tr>
              </thead>
              <tbody>
                ${recentOrders
                  .map(
                    (o) => `
                  <tr style="cursor: pointer;" data-open-order="${escapeHtml(o.id)}">
                    <td class="oi-mono fw-semibold text-primary">${escapeHtml(o.id)}</td>
                    <td>
                      <div class="fw-semibold">${escapeHtml(o.clientName)}</div>
                      <div class="text-muted small">${escapeHtml(o.vehicleLabel)}</div>
                    </td>
                    <td><span class="oi-plate">${escapeHtml(o.plate)}</span></td>
                    <td class="oi-mono text-secondary">${formatDateBR(o.estimatedDate)}</td>
                    <td>${renderStatusLabel(o.status)}</td>
                    <td class="text-end oi-mono fw-semibold">${formatCurrency(o.total)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div class="col-12 col-xl-4 d-flex flex-column gap-3">
        <section class="oi-card">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Alertas operacionais</h3>
              <p class="oi-card-subtitle">Pontos que requerem atenção da equipe</p>
            </div>
          </div>
          <div class="oi-list-stack">
            ${alerts
              .map(
                (a) => `
              <div class="oi-list-row">
                <div class="d-flex gap-2 align-items-start">
                  <span class="oi-status-label ${a.level} mt-1"><i class="bi ${a.icon}"></i></span>
                  <div>
                    <p class="oi-list-title">${escapeHtml(a.title)}</p>
                    <div class="oi-list-meta">${escapeHtml(a.detail)}</div>
                  </div>
                </div>
                <button type="button" class="btn btn-sm oi-btn-ghost" data-jump-route="${a.route}">
                  Abrir
                </button>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="oi-card">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Atividades recentes</h3>
              <p class="oi-card-subtitle">Últimas movimentações registradas</p>
            </div>
          </div>
          <div class="oi-list-stack">
            ${activities
              .slice(0, 5)
              .map(
                (act) => `
              <div class="oi-list-row">
                <div>
                  <p class="oi-list-title">${escapeHtml(act.title)}</p>
                  <div class="oi-list-meta">${escapeHtml(act.detail)}</div>
                </div>
                <span class="text-muted small text-nowrap">${escapeHtml(act.time)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

export function bindDashboardEvents(container) {
  const btnNew = container.querySelector('#btn-dash-new-os');
  if (btnNew) btnNew.addEventListener('click', openNewOrderModal);

  container.querySelectorAll('[data-jump-route]').forEach((btn) => {
    btn.addEventListener('click', () => setAdminRoute(btn.dataset.jumpRoute));
  });

  container.querySelectorAll('[data-open-order]').forEach((row) => {
    row.addEventListener('click', () => openOrderDetailModal(row.dataset.openOrder));
  });
}
