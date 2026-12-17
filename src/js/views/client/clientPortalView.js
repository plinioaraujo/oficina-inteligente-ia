/**
 * AMBIENTE 2: PORTAL DO CLIENTE (MOBILE-FIRST INDEPENDENTE)
 * Experiência dedicada ao cliente final:
 * - Seus veículos
 * - Ordens de serviço
 * - Progresso da manutenção
 * - Diagnóstico liberado
 * - Orçamento e aprovação de serviços
 * - Histórico
 * - Assistente virtual
 */

import { DEMO_ASSETS } from '../../data/mockData.js';
import {
  approveClientQuote,
  sendClientAiMessage,
  setClientTab,
  setEnvironment,
  setSelectedClientVehicle,
  toggleClientQuoteItem,
} from '../../state/store.js';
import {
  escapeHtml,
  formatCurrency,
  formatDateBR,
  formatNumber,
  renderStatusLabel,
  showToast,
} from '../../utils/formatters.js';

const CLIENT_TABS = [
  { id: 'inicio', label: 'Início', icon: 'bi-house' },
  { id: 'progresso', label: 'Progresso', icon: 'bi-clipboard2-pulse' },
  { id: 'orcamento', label: 'Orçamento', icon: 'bi-receipt' },
  { id: 'historico', label: 'Histórico', icon: 'bi-clock-history' },
  { id: 'assistente', label: 'Assistente', icon: 'bi-chat-dots' },
];

const CLIENT_SUGGESTIONS = [
  'Quando meu carro fica pronto?',
  'Explicar troca das pastilhas e discos',
  'Quais são as formas de pagamento?',
  'Qual a garantia dos serviços?',
];

export function renderClientPortal(state) {
  const clientId = 'CLI-01'; // Cliente demonstrativo: Mariana Costa
  const clientVehicles = state.data.vehicles.filter((v) => v.clientId === clientId);
  const selectedVehicle =
    clientVehicles.find((v) => v.id === state.selectedClientVehicleId) || clientVehicles[0];

  const vehicleOrders = state.data.orders.filter((o) => o.vehicleId === selectedVehicle.id);
  const activeOrder = vehicleOrders.find((o) => o.status !== 'finalizada') || null;
  const allClientOrders = state.data.orders.filter((o) => o.clientId === clientId);

  let tabBody = '';
  switch (state.clientTab) {
    case 'progresso':
      tabBody = renderClientProgressTab(selectedVehicle, activeOrder);
      break;
    case 'orcamento':
      tabBody = renderClientQuoteTab(selectedVehicle, activeOrder);
      break;
    case 'historico':
      tabBody = renderClientHistoryTab(allClientOrders);
      break;
    case 'assistente':
      tabBody = renderClientAssistantTab(state);
      break;
    case 'inicio':
    default:
      tabBody = renderClientHomeTab(selectedVehicle, activeOrder, state.data.workshop);
      break;
  }

  return `
    <!-- Header independente do Portal do Cliente -->
    <header class="oi-client-topbar">
      <div class="oi-client-topbar-inner">
        <div class="oi-client-brand">
          <span class="oi-brand-mark" style="width: 28px; height: 28px; font-size: 0.85rem;" aria-hidden="true">
            <i class="bi bi-gear-wide-connected"></i>
          </span>
          <span>Oficina Inteligente IA</span>
        </div>

        <nav class="oi-client-desktop-nav" aria-label="Navegação do portal do cliente">
          ${CLIENT_TABS.map(
            (tab) => `
            <button
              type="button"
              class="oi-client-desktop-tab ${state.clientTab === tab.id ? 'is-active' : ''}"
              data-client-tab="${tab.id}"
            >
              ${escapeHtml(tab.label)}
            </button>
          `
          ).join('')}
        </nav>

        <button type="button" class="oi-client-return-btn" id="btn-return-admin">
          <i class="bi bi-layout-sidebar-inset"></i>
          <span>Painel Admin</span>
        </button>
      </div>
    </header>

    <main class="oi-client-container">
      <!-- Hero de boas-vindas e seletor de veículos -->
      <section class="oi-client-hero" aria-label="Meus veículos">
        <img
          src="${DEMO_ASSETS.workshopBay}"
          alt="Ambiente da oficina mecânica"
          class="oi-client-hero-bg"
          referrerpolicy="no-referrer"
        />
        <div class="oi-client-hero-scrim">
          <div class="oi-client-greeting">
            <img
              src="${DEMO_ASSETS.avatarClient}"
              alt="Mariana Costa"
              class="oi-client-avatar"
              referrerpolicy="no-referrer"
            />
            <div>
              <div class="small text-white-50">Portal do Cliente · Protótipo demonstrativo</div>
              <h1 class="h5 fw-bold mb-0 text-white">Olá, Mariana Costa</h1>
            </div>
          </div>

          <div class="oi-vehicle-switcher" role="tablist" aria-label="Selecionar veículo">
            ${clientVehicles
              .map(
                (v) => `
              <button
                type="button"
                class="oi-vehicle-tab ${v.id === selectedVehicle.id ? 'is-active' : ''}"
                data-select-vehicle="${escapeHtml(v.id)}"
              >
                <span class="oi-vehicle-tab-model">${escapeHtml(v.brand)} ${escapeHtml(v.model)}</span>
                <span class="oi-vehicle-tab-meta">${escapeHtml(v.plate)} · ${formatNumber(v.km)} km</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- Conteúdo da aba selecionada -->
      ${tabBody}

      <footer class="text-center text-muted small py-4">
        Portal do Cliente · Oficina Inteligente IA — Dados fictícios de demonstração (Fase 1)
      </footer>
    </main>

    <!-- Barra de navegação inferior mobile-first (Thumb Zone) -->
    <nav class="oi-client-bottom-nav" aria-label="Menu inferior mobile">
      ${CLIENT_TABS.map(
        (tab) => `
        <button
          type="button"
          class="oi-bottom-tab ${state.clientTab === tab.id ? 'is-active' : ''}"
          data-client-tab="${tab.id}"
        >
          <i class="bi ${tab.icon}" aria-hidden="true"></i>
          <span>${escapeHtml(tab.label)}</span>
        </button>
      `
      ).join('')}
    </nav>
  `;
}

function renderClientHomeTab(vehicle, activeOrder, workshop) {
  const needsApproval = activeOrder && activeOrder.status === 'aguardando_aprovacao';

  return `
    <div class="row g-3">
      <div class="col-12 col-lg-7 d-flex flex-column gap-3">
        ${
          activeOrder
            ? `
          <section class="oi-card">
            <div class="oi-card-header">
              <div>
                <h2 class="oi-card-title">Atendimento em andamento</h2>
                <p class="oi-card-subtitle oi-mono">${escapeHtml(activeOrder.id)} · Entrada em ${formatDateBR(activeOrder.entryDate)} às ${escapeHtml(activeOrder.entryTime)}</p>
              </div>
              ${renderStatusLabel(activeOrder.status)}
            </div>
            <div class="oi-card-body">
              <p class="small text-secondary mb-3">${escapeHtml(activeOrder.summary)}</p>

              <div class="row g-3 mb-3 pb-3 border-bottom">
                <div class="col-6">
                  <div class="small text-muted">Previsão de entrega</div>
                  <div class="fw-semibold oi-mono">${formatDateBR(activeOrder.estimatedDate)} · 16h30</div>
                </div>
                <div class="col-6">
                  <div class="small text-muted">Técnico responsável</div>
                  <div class="fw-semibold">${escapeHtml(activeOrder.mechanic)}</div>
                </div>
                <div class="col-6">
                  <div class="small text-muted">Diagnóstico</div>
                  <div class="fw-semibold text-success">
                    ${activeOrder.diagnosticReleased ? 'Liberado para visualização' : 'Em inspeção técnica'}
                  </div>
                </div>
                <div class="col-6">
                  <div class="small text-muted">Orçamento atual</div>
                  <div class="fw-bold oi-mono text-primary">${formatCurrency(activeOrder.total)}</div>
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2">
                ${
                  needsApproval
                    ? `<button type="button" class="btn oi-btn-primary flex-grow-1" data-client-tab="orcamento">
                        Revisar e Aprovar Orçamento
                      </button>`
                    : `<button type="button" class="btn oi-btn-primary flex-grow-1" data-client-tab="progresso">
                        Acompanhar Etapas
                      </button>`
                }
                <button type="button" class="btn oi-btn-ghost flex-grow-1" data-client-tab="progresso">
                  Ver Diagnóstico
                </button>
              </div>
            </div>
          </section>
        `
            : `
          <section class="oi-card">
            <div class="oi-card-body">
              <div class="d-flex align-items-center gap-2 mb-2 text-success fw-semibold">
                <i class="bi bi-check-circle"></i>
                <span>Nenhuma ordem aberta para este veículo</span>
              </div>
              <p class="small text-secondary mb-3">
                Seu ${escapeHtml(vehicle.brand)} ${escapeHtml(vehicle.model)} (${escapeHtml(vehicle.plate)}) está com a manutenção em dia. Próxima revisão preventiva recomendada aos ${formatNumber(vehicle.nextRevisionKm)} km.
              </p>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn oi-btn-primary" id="btn-client-request-booking">
                  Solicitar Agendamento Preventivo
                </button>
                <button type="button" class="btn oi-btn-ghost" data-client-tab="historico">
                  Ver Histórico
                </button>
              </div>
            </div>
          </section>
        `
        }

        <section class="oi-card">
          <div class="oi-card-header">
            <h2 class="oi-card-title">Ações rápidas</h2>
          </div>
          <div class="oi-list-stack">
            <button type="button" class="oi-list-row btn text-start border-0 rounded-0 w-100" data-client-tab="progresso">
              <div>
                <p class="oi-list-title">Progresso e diagnóstico técnico</p>
                <div class="oi-list-meta">Fotos da inspeção e checklist de segurança</div>
              </div>
              <i class="bi bi-chevron-right text-muted"></i>
            </button>
            <button type="button" class="oi-list-row btn text-start border-0 rounded-0 w-100" data-client-tab="orcamento">
              <div>
                <p class="oi-list-title">Orçamento e aprovação de serviços</p>
                <div class="oi-list-meta">Itens detalhados de peças, mão de obra e opcionais</div>
              </div>
              <i class="bi bi-chevron-right text-muted"></i>
            </button>
            <button type="button" class="oi-list-row btn text-start border-0 rounded-0 w-100" data-client-tab="assistente">
              <div>
                <p class="oi-list-title">Tirar dúvidas com o Assistente Virtual</p>
                <div class="oi-list-meta">Respostas rápidas sobre prazos, serviços e pagamento</div>
              </div>
              <i class="bi bi-chevron-right text-muted"></i>
            </button>
          </div>
        </section>
      </div>

      <div class="col-12 col-lg-5 d-flex flex-column gap-3">
        <section class="oi-card">
          <div class="oi-card-header">
            <h2 class="oi-card-title">Ficha do veículo</h2>
            <span class="oi-plate">${escapeHtml(vehicle.plate)}</span>
          </div>
          <div class="oi-card-body">
            <div class="row g-3 small">
              <div class="col-6">
                <div class="text-muted">Modelo</div>
                <div class="fw-semibold">${escapeHtml(vehicle.brand)} ${escapeHtml(vehicle.model)}</div>
              </div>
              <div class="col-6">
                <div class="text-muted">Ano / Cor</div>
                <div class="fw-semibold">${vehicle.year} · ${escapeHtml(vehicle.color)}</div>
              </div>
              <div class="col-6">
                <div class="text-muted">Quilometragem</div>
                <div class="fw-semibold oi-mono">${formatNumber(vehicle.km)} km</div>
              </div>
              <div class="col-6">
                <div class="text-muted">Próxima revisão</div>
                <div class="fw-semibold oi-mono">${formatNumber(vehicle.nextRevisionKm)} km</div>
              </div>
            </div>
          </div>
        </section>

        <section class="oi-card">
          <div class="oi-card-header">
            <h2 class="oi-card-title">Unidade responsável</h2>
          </div>
          <div class="oi-card-body small text-secondary d-flex flex-column gap-2">
            <div class="fw-semibold text-dark">${escapeHtml(workshop.name)}</div>
            <div><i class="bi bi-geo-alt me-2 text-primary"></i>${escapeHtml(workshop.address)}</div>
            <div><i class="bi bi-telephone me-2 text-primary"></i>${escapeHtml(workshop.phone)}</div>
            <div><i class="bi bi-clock me-2 text-primary"></i>${escapeHtml(workshop.hours)}</div>
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderClientProgressTab(vehicle, activeOrder) {
  if (!activeOrder) {
    return `
      <section class="oi-card">
        <div class="oi-card-body text-center py-5">
          <h2 class="h6 fw-bold mb-2">Nenhuma manutenção ativa para ${escapeHtml(vehicle.plate)}</h2>
          <p class="small text-muted mb-3">Selecione o Honda Civic (BRA-2E19) acima para visualizar uma ordem em andamento com diagnóstico liberado.</p>
          <button type="button" class="btn oi-btn-primary" data-select-vehicle="VEI-01">Ver Honda Civic BRA-2E19</button>
        </div>
      </section>
    `;
  }

  const stageOrder = ['triagem', 'diagnostico', 'aguardando_aprovacao', 'em_execucao', 'pronta'];
  const currentIdx = Math.max(0, stageOrder.indexOf(activeOrder.status));

  const steps = [
    {
      title: 'Veículo recebido na oficina',
      desc: `Checklist de entrada concluído em ${formatDateBR(activeOrder.entryDate)} às ${activeOrder.entryTime}.`,
    },
    {
      title: 'Diagnóstico técnico concluído',
      desc: `Inspeção completa realizada por ${activeOrder.mechanic}.`,
    },
    {
      title: 'Orçamento liberado para aprovação',
      desc:
        activeOrder.status === 'aguardando_aprovacao'
          ? 'Aguardando sua confirmação na aba Orçamento.'
          : 'Orçamento aprovado pelo cliente via Portal.',
    },
    {
      title: 'Serviço em execução no box',
      desc: `Execução técnica alocada em ${activeOrder.bay}.`,
    },
    {
      title: 'Controle de qualidade e entrega',
      desc: `Previsão de retirada em ${formatDateBR(activeOrder.estimatedDate)}.`,
    },
  ];

  return `
    <div class="row g-3">
      <div class="col-12 col-lg-5">
        <section class="oi-card h-100">
          <div class="oi-card-header">
            <div>
              <h2 class="oi-card-title">Progresso da manutenção</h2>
              <p class="oi-card-subtitle oi-mono">${escapeHtml(activeOrder.id)} · ${escapeHtml(vehicle.plate)}</p>
            </div>
            ${renderStatusLabel(activeOrder.status)}
          </div>
          <div class="oi-card-body">
            <div class="oi-stepper">
              ${steps
                .map((step, idx) => {
                  const statusClass =
                    idx < currentIdx ? 'is-done' : idx === currentIdx ? 'is-current' : '';
                  return `
                  <div class="oi-step-item ${statusClass}">
                    <div class="oi-step-rail">
                      <div class="oi-step-marker">
                        ${
                          idx < currentIdx
                            ? '<i class="bi bi-check-lg"></i>'
                            : idx === currentIdx
                              ? '<i class="bi bi-dot fs-4"></i>'
                              : idx + 1
                        }
                      </div>
                      <div class="oi-step-line"></div>
                    </div>
                    <div>
                      <div class="oi-step-title">${escapeHtml(step.title)}</div>
                      <div class="oi-step-desc">${escapeHtml(step.desc)}</div>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
        </section>
      </div>

      <div class="col-12 col-lg-7">
        <section class="oi-card h-100">
          <div class="oi-card-header">
            <div>
              <h2 class="oi-card-title">Diagnóstico liberado</h2>
              <p class="oi-card-subtitle">Laudo simplificado e registro fotográfico da inspeção</p>
            </div>
            <span class="oi-status-label is-success">
              <i class="bi bi-patch-check"></i><span>Liberado</span>
            </span>
          </div>
          <div class="oi-card-body">
            <div class="row g-3 mb-3">
              <div class="col-12 col-md-5">
                <img
                  src="${DEMO_ASSETS.diagnosticBrakes}"
                  alt="Inspeção técnica do disco de freio com paquímetro digital"
                  class="oi-diag-photo"
                  referrerpolicy="no-referrer"
                />
                <div class="small text-muted mt-1">Medição do conjunto dianteiro · Box 02</div>
              </div>
              <div class="col-12 col-md-7">
                <div class="small fw-semibold text-dark mb-1">Parecer técnico (${escapeHtml(activeOrder.mechanic)})</div>
                <p class="small text-secondary lh-base mb-3">${escapeHtml(activeOrder.diagnosticSummary)}</p>
                <button type="button" class="btn oi-btn-primary btn-sm" data-client-tab="orcamento">
                  Ir para o Orçamento Detalhado
                </button>
              </div>
            </div>

            <div class="pt-3 border-top">
              <div class="small fw-semibold text-dark mb-2">Checklist de sistemas verificados</div>
              ${(activeOrder.diagnosticChecklist || [])
                .map(
                  (item) => `
                <div class="oi-checklist-row">
                  <div>
                    <div class="small fw-semibold text-dark">${escapeHtml(item.system)}</div>
                    <div class="small text-muted">${escapeHtml(item.note)}</div>
                  </div>
                  <span class="oi-status-label ${item.tone}">
                    <i class="bi ${
                      item.tone === 'is-success'
                        ? 'bi-check-circle'
                        : item.tone === 'is-warning'
                          ? 'bi-exclamation-circle'
                          : 'bi-exclamation-triangle'
                    }"></i>
                    <span>${escapeHtml(item.status)}</span>
                  </span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderClientQuoteTab(vehicle, activeOrder) {
  if (!activeOrder || !activeOrder.quoteItems || !activeOrder.quoteItems.length) {
    return `
      <section class="oi-card">
        <div class="oi-card-body text-center py-5">
          <h2 class="h6 fw-bold mb-2">Nenhum orçamento pendente para ${escapeHtml(vehicle.plate)}</h2>
          <p class="small text-muted mb-3">Selecione o Honda Civic (BRA-2E19) para testar a aprovação interativa de itens do orçamento.</p>
          <button type="button" class="btn oi-btn-primary" data-select-vehicle="VEI-01">Ver Orçamento do Civic</button>
        </div>
      </section>
    `;
  }

  const isApproved = activeOrder.status !== 'aguardando_aprovacao';
  const selectedTotal = activeOrder.quoteItems
    .filter((i) => i.approved)
    .reduce((acc, i) => acc + i.price, 0);

  return `
    <div class="row g-3">
      <div class="col-12 col-lg-8">
        <section class="oi-card">
          <div class="oi-card-header">
            <div>
              <h2 class="oi-card-title">Orçamento detalhado · ${escapeHtml(activeOrder.id)}</h2>
              <p class="oi-card-subtitle">Você pode selecionar ou desmarcar os itens opcionais antes de aprovar</p>
            </div>
            ${renderStatusLabel(activeOrder.status)}
          </div>
          <div class="oi-card-body">
            ${activeOrder.quoteItems
              .map(
                (item) => `
              <label class="oi-quote-item" style="cursor: ${item.required || isApproved ? 'default' : 'pointer'};">
                <div class="d-flex align-items-start gap-3">
                  <input
                    type="checkbox"
                    class="form-check-input oi-quote-check"
                    data-quote-order="${escapeHtml(activeOrder.id)}"
                    data-quote-item="${escapeHtml(item.id)}"
                    ${item.approved ? 'checked' : ''}
                    ${item.required || isApproved ? 'disabled' : ''}
                  />
                  <div>
                    <div class="small fw-semibold text-dark">${escapeHtml(item.name)}</div>
                    <div class="small text-muted">
                      ${escapeHtml(item.type)} · ${item.required ? 'Item essencial para segurança' : 'Recomendado (opcional)'}
                    </div>
                  </div>
                </div>
                <div class="oi-mono fw-semibold text-nowrap ${item.approved ? 'text-dark' : 'text-muted text-decoration-line-through'}">
                  ${formatCurrency(item.price)}
                </div>
              </label>
            `
              )
              .join('')}
          </div>
        </section>
      </div>

      <div class="col-12 col-lg-4">
        <section class="oi-card">
          <div class="oi-card-header">
            <h2 class="oi-card-title">Resumo e aprovação</h2>
          </div>
          <div class="oi-card-body">
            <div class="d-flex justify-content-between align-items-center mb-2 small">
              <span class="text-muted">Itens selecionados</span>
              <span class="oi-mono fw-semibold">${activeOrder.quoteItems.filter((i) => i.approved).length} de ${activeOrder.quoteItems.length}</span>
            </div>
            <div class="d-flex justify-content-between align-items-center mb-3 small">
              <span class="text-muted">Garantia demonstrativa</span>
              <span class="fw-medium">90 dias serviço · 6m peças</span>
            </div>

            <div class="oi-quote-summary-bar mb-3">
              <div class="small text-muted">Total selecionado</div>
              <div class="h4 fw-bold oi-mono text-primary mb-1">${formatCurrency(selectedTotal)}</div>
              <div class="small text-muted">Até 6x sem juros ou PIX na retirada</div>
            </div>

            ${
              isApproved
                ? `
              <div class="p-3 rounded-2 border bg-light small">
                <div class="fw-semibold text-success mb-1">
                  <i class="bi bi-check-circle-fill me-1"></i>Orçamento aprovado
                </div>
                <div class="text-secondary">
                  A ordem já foi encaminhada automaticamente para <strong>Em execução</strong> no Painel Administrativo.
                </div>
              </div>
            `
                : `
              <div class="d-grid gap-2">
                <button type="button" class="btn oi-btn-primary py-2" id="btn-client-approve-quote" data-approve-order="${escapeHtml(activeOrder.id)}">
                  <i class="bi bi-check2-circle me-1"></i>Aprovar Orçamento
                </button>
                <button type="button" class="btn oi-btn-ghost py-2" id="btn-client-request-review">
                  Solicitar contato do consultor
                </button>
              </div>
            `
            }
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderClientHistoryTab(allClientOrders) {
  return `
    <section class="oi-card">
      <div class="oi-card-header">
        <div>
          <h2 class="oi-card-title">Histórico de ordens de serviço</h2>
          <p class="oi-card-subtitle">Todos os registros demonstrativos vinculados aos seus veículos</p>
        </div>
        <span class="small text-muted oi-tabular">${allClientOrders.length} ordens</span>
      </div>

      <div class="oi-list-stack">
        ${allClientOrders
          .map(
            (o) => `
          <article class="oi-list-row flex-column flex-md-row align-items-md-center">
            <div>
              <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
                <span class="oi-mono fw-semibold text-primary">${escapeHtml(o.id)}</span>
                <span class="oi-plate">${escapeHtml(o.plate)}</span>
                ${renderStatusLabel(o.status)}
              </div>
              <p class="oi-list-title">${escapeHtml(o.vehicleLabel)} — ${escapeHtml(o.summary)}</p>
              <div class="oi-list-meta">
                Entrada: ${formatDateBR(o.entryDate)} · Técnico: ${escapeHtml(o.mechanic)}
              </div>
            </div>
            <div class="text-md-end mt-2 mt-md-0">
              <div class="oi-mono fw-bold text-dark">${formatCurrency(o.total)}</div>
              <div class="small text-muted">${o.status === 'finalizada' ? 'Concluída' : 'Em andamento'}</div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderClientAssistantTab(state) {
  const messages = state.data.clientAiMessages;

  return `
    <section class="oi-card overflow-hidden">
      <div class="oi-ai-header">
        <div class="oi-ai-identity">
          <div class="oi-ai-avatar" aria-hidden="true">
            <i class="bi bi-chat-square-text"></i>
          </div>
          <div>
            <div class="fw-semibold text-dark">Assistente Virtual da Oficina</div>
            <div class="small text-muted">Atendimento demonstrativo sobre seu veículo e orçamento</div>
          </div>
        </div>
      </div>

      <div class="oi-ai-messages" id="client-ai-messages" style="max-height: 400px;">
        ${messages
          .map(
            (msg) => `
          <div class="oi-msg ${msg.sender === 'user' ? 'is-user' : 'is-assistant'}">
            <div class="oi-msg-bubble">
              <div>${escapeHtml(msg.text).replaceAll('\n', '<br />')}</div>
              <div class="oi-msg-time">${escapeHtml(msg.time)}</div>
            </div>
          </div>
        `
          )
          .join('')}

        ${
          state.isClientAiTyping
            ? `
          <div class="oi-msg is-assistant">
            <div class="oi-msg-bubble">
              <div class="oi-typing-indicator">
                <span>Elaborando resposta</span>
                <span class="oi-typing-dots" aria-hidden="true">
                  <span></span><span></span><span></span>
                </span>
              </div>
            </div>
          </div>
        `
            : ''
        }
      </div>

      <div class="oi-ai-suggestions">
        ${CLIENT_SUGGESTIONS.map(
          (q) => `
          <button type="button" class="oi-suggestion-btn" data-client-ai-prompt="${escapeHtml(q)}">
            ${escapeHtml(q)}
          </button>
        `
        ).join('')}
      </div>

      <form class="oi-ai-composer" id="form-client-ai">
        <input
          type="text"
          id="client-ai-input"
          class="form-control"
          placeholder="Escreva sua dúvida sobre o serviço ou orçamento..."
          autocomplete="off"
          ${state.isClientAiTyping ? 'disabled' : ''}
        />
        <button type="submit" class="btn oi-btn-primary" ${state.isClientAiTyping ? 'disabled' : ''}>
          <i class="bi bi-send"></i>
        </button>
      </form>
    </section>
  `;
}

export function bindClientPortalEvents(container) {
  const btnReturn = container.querySelector('#btn-return-admin');
  if (btnReturn) {
    btnReturn.addEventListener('click', () => {
      setEnvironment('admin');
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }

  container.querySelectorAll('[data-client-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setClientTab(btn.dataset.clientTab);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });

  container.querySelectorAll('[data-select-vehicle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setSelectedClientVehicle(btn.dataset.selectVehicle);
    });
  });

  container.querySelectorAll('[data-quote-item]').forEach((chk) => {
    chk.addEventListener('change', () => {
      toggleClientQuoteItem(chk.dataset.quoteOrder, chk.dataset.quoteItem);
    });
  });

  const btnApprove = container.querySelector('#btn-client-approve-quote');
  if (btnApprove) {
    btnApprove.addEventListener('click', () => {
      approveClientQuote(btnApprove.dataset.approveOrder);
      showToast('Orçamento aprovado! O status foi sincronizado com o Painel Administrativo.', 'success');
    });
  }

  const btnReview = container.querySelector('#btn-client-request-review');
  if (btnReview) {
    btnReview.addEventListener('click', () => {
      showToast('Solicitação registrada. Um consultor técnico entrará em contato.', 'info');
    });
  }

  const btnBook = container.querySelector('#btn-client-request-booking');
  if (btnBook) {
    btnBook.addEventListener('click', () => {
      showToast('Solicitação de agendamento preventivo enviada (demonstração).', 'success');
    });
  }

  const messagesBox = container.querySelector('#client-ai-messages');
  if (messagesBox) {
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  container.querySelectorAll('[data-client-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => sendClientAiMessage(btn.dataset.clientAiPrompt));
  });

  const formAi = container.querySelector('#form-client-ai');
  if (formAi) {
    formAi.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = container.querySelector('#client-ai-input');
      if (input && input.value.trim()) {
        sendClientAiMessage(input.value);
      }
    });
  }
}
