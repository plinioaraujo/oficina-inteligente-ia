/**
 * Modais Bootstrap 5 demonstráveis para fluxos administrativos e de suporte.
 */

import {
  addClient,
  addFinancialEntry,
  addServiceCatalogItem,
  addServiceOrder,
  addUser,
  addVehicle,
  getState,
  updateOrderStatus,
} from '../state/store.js';
import {
  escapeHtml,
  formatCurrency,
  formatDateBR,
  ORDER_STATUS_META,
  renderStatusLabel,
  showToast,
} from '../utils/formatters.js';

function openBootstrapModal(html, onBind) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = html;
  const modalEl = root.querySelector('.modal');
  if (!modalEl || !window.bootstrap) return;

  const instance = new window.bootstrap.Modal(modalEl);
  if (typeof onBind === 'function') {
    onBind(modalEl, instance);
  }
  modalEl.addEventListener('hidden.bs.modal', () => {
    instance.dispose();
    root.innerHTML = '';
  });
  instance.show();
}

export function openNewOrderModal() {
  const { data } = getState();
  const vehicleOptions = data.vehicles
    .map(
      (v) =>
        `<option value="${escapeHtml(v.id)}">${escapeHtml(v.plate)} — ${escapeHtml(v.brand)} ${escapeHtml(v.model)} (${escapeHtml(v.clientName)})</option>`
    )
    .join('');

  const mechanicOptions = data.mechanics
    .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
    .join('');

  const html = `
    <div class="modal fade" tabindex="-1" aria-labelledby="modalNewOsTitle" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title" id="modalNewOsTitle">Nova Ordem de Serviço</h5>
              <div class="text-muted small">Registro demonstrativo com atualização imediata no painel e no pátio.</div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <form id="form-new-os">
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-8">
                  <label class="form-label" for="os-vehicle">Veículo e Cliente</label>
                  <select class="form-select" id="os-vehicle" required>
                    ${vehicleOptions}
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label" for="os-status">Etapa Inicial</label>
                  <select class="form-select" id="os-status">
                    <option value="triagem">Em triagem</option>
                    <option value="diagnostico">Em diagnóstico</option>
                    <option value="aguardando_aprovacao">Aguardando aprovação</option>
                    <option value="em_execucao">Em execução</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label" for="os-mechanic">Mecânico Responsável</label>
                  <select class="form-select" id="os-mechanic" required>
                    ${mechanicOptions}
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label" for="os-entry-date">Data de Entrada</label>
                  <input type="date" class="form-control" id="os-entry-date" value="2026-12-16" required />
                </div>
                <div class="col-md-4">
                  <label class="form-label" for="os-est-date">Previsão de Conclusão</label>
                  <input type="date" class="form-control" id="os-est-date" value="2026-12-18" required />
                </div>
                <div class="col-md-8">
                  <label class="form-label" for="os-summary">Relato do Cliente / Serviço Principal</label>
                  <input
                    type="text"
                    class="form-control"
                    id="os-summary"
                    placeholder="Ex.: Revisão periódica + inspeção de suspensão dianteira"
                    required
                  />
                </div>
                <div class="col-md-4">
                  <label class="form-label" for="os-total">Valor Estimado (R$)</label>
                  <input type="number" min="0" step="10" class="form-control oi-mono" id="os-total" value="890" required />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn oi-btn-primary">Criar Ordem de Serviço</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    const form = modalEl.querySelector('#form-new-os');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const vehicleId = modalEl.querySelector('#os-vehicle').value;
      const vehicle = data.vehicles.find((v) => v.id === vehicleId);
      if (!vehicle) return;

      const created = addServiceOrder({
        clientId: vehicle.clientId,
        clientName: vehicle.clientName,
        vehicleId: vehicle.id,
        vehicleLabel: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
        plate: vehicle.plate,
        mechanic: modalEl.querySelector('#os-mechanic').value,
        entryDate: modalEl.querySelector('#os-entry-date').value,
        estimatedDate: modalEl.querySelector('#os-est-date').value,
        status: modalEl.querySelector('#os-status').value,
        summary: modalEl.querySelector('#os-summary').value.trim(),
        total: modalEl.querySelector('#os-total').value,
      });

      instance.hide();
      showToast(`Ordem ${created.id} criada com sucesso.`, 'success');
    });
  });
}

export function openOrderDetailModal(orderId) {
  const { data } = getState();
  const order = data.orders.find((o) => o.id === orderId);
  if (!order) return;

  const statusOptions = Object.entries(ORDER_STATUS_META)
    .map(
      ([key, meta]) =>
        `<option value="${key}" ${order.status === key ? 'selected' : ''}>${escapeHtml(meta.label)}</option>`
    )
    .join('');

  const html = `
    <div class="modal fade" tabindex="-1" aria-labelledby="modalOrderDetailTitle" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title oi-mono" id="modalOrderDetailTitle">${escapeHtml(order.id)}</h5>
              <div class="text-muted small">${escapeHtml(order.vehicleLabel)} · Placa ${escapeHtml(order.plate)}</div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3 mb-4">
              <div class="col-sm-6 col-md-4">
                <div class="text-muted small">Cliente</div>
                <div class="fw-semibold">${escapeHtml(order.clientName)}</div>
              </div>
              <div class="col-sm-6 col-md-4">
                <div class="text-muted small">Mecânico responsável</div>
                <div class="fw-semibold">${escapeHtml(order.mechanic)}</div>
              </div>
              <div class="col-sm-6 col-md-4">
                <div class="text-muted small">Status atual</div>
                <div class="mt-1">${renderStatusLabel(order.status)}</div>
              </div>
              <div class="col-sm-6 col-md-4">
                <div class="text-muted small">Entrada</div>
                <div class="oi-mono">${formatDateBR(order.entryDate)} · ${escapeHtml(order.entryTime)}</div>
              </div>
              <div class="col-sm-6 col-md-4">
                <div class="text-muted small">Previsão de conclusão</div>
                <div class="oi-mono">${formatDateBR(order.estimatedDate)}</div>
              </div>
              <div class="col-sm-6 col-md-4">
                <div class="text-muted small">Valor total</div>
                <div class="fw-bold oi-mono text-primary">${formatCurrency(order.total)}</div>
              </div>
            </div>

            <div class="p-3 rounded-2 border bg-light mb-4">
              <div class="small fw-semibold text-secondary mb-1">Escopo e Diagnóstico Técnico</div>
              <div class="small text-dark mb-2"><strong>Solicitação:</strong> ${escapeHtml(order.summary)}</div>
              <div class="small text-secondary">${escapeHtml(order.diagnosticSummary)}</div>
            </div>

            <div class="row g-3 align-items-end">
              <div class="col-md-7">
                <label class="form-label" for="detail-os-status">Atualizar etapa operacional</label>
                <select class="form-select" id="detail-os-status">
                  ${statusOptions}
                </select>
              </div>
              <div class="col-md-5 d-grid">
                <button type="button" class="btn oi-btn-primary" id="btn-save-order-status">
                  Salvar novo status
                </button>
              </div>
            </div>
          </div>
          <div class="modal-footer justify-content-between">
            <span class="small text-muted">Dados fictícios para validação de fluxo.</span>
            <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Fechar</button>
          </div>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    modalEl.querySelector('#btn-save-order-status').addEventListener('click', () => {
      const nextStatus = modalEl.querySelector('#detail-os-status').value;
      updateOrderStatus(order.id, nextStatus);
      instance.hide();
      showToast(`Status da ${order.id} atualizado.`, 'success');
    });
  });
}

export function openNewClientModal() {
  const html = `
    <div class="modal fade" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Cadastrar Novo Cliente</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <form id="form-new-client">
            <div class="modal-body d-flex flex-column gap-3">
              <div>
                <label class="form-label" for="cli-name">Nome completo</label>
                <input type="text" id="cli-name" class="form-control" required placeholder="Ex.: André Luiz Santos" />
              </div>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label" for="cli-phone">Telefone / WhatsApp</label>
                  <input type="text" id="cli-phone" class="form-control" required placeholder="(11) 99999-0000" />
                </div>
                <div class="col-md-6">
                  <label class="form-label" for="cli-doc">CPF / CNPJ (fictício)</label>
                  <input type="text" id="cli-doc" class="form-control oi-mono" placeholder="000.***.***-00" />
                </div>
              </div>
              <div>
                <label class="form-label" for="cli-email">E-mail</label>
                <input type="email" id="cli-email" class="form-control" required placeholder="cliente@exemplo.demo" />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn oi-btn-primary">Salvar Cliente</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    modalEl.querySelector('#form-new-client').addEventListener('submit', (e) => {
      e.preventDefault();
      addClient({
        name: modalEl.querySelector('#cli-name').value.trim(),
        phone: modalEl.querySelector('#cli-phone').value.trim(),
        document: modalEl.querySelector('#cli-doc').value.trim(),
        email: modalEl.querySelector('#cli-email').value.trim(),
      });
      instance.hide();
      showToast('Cliente demonstrativo adicionado.', 'success');
    });
  });
}

export function openNewVehicleModal() {
  const { data } = getState();
  const clientsOptions = data.clients
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
    .join('');

  const html = `
    <div class="modal fade" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Cadastrar Veículo</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <form id="form-new-vehicle">
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label" for="vei-client">Proprietário</label>
                  <select id="vei-client" class="form-select" required>${clientsOptions}</select>
                </div>
                <div class="col-6">
                  <label class="form-label" for="vei-plate">Placa</label>
                  <input type="text" id="vei-plate" class="form-control oi-mono" required placeholder="ABC-1D23" />
                </div>
                <div class="col-6">
                  <label class="form-label" for="vei-year">Ano</label>
                  <input type="number" id="vei-year" class="form-control oi-mono" value="2024" required />
                </div>
                <div class="col-6">
                  <label class="form-label" for="vei-brand">Marca</label>
                  <input type="text" id="vei-brand" class="form-control" required placeholder="Honda" />
                </div>
                <div class="col-6">
                  <label class="form-label" for="vei-model">Modelo</label>
                  <input type="text" id="vei-model" class="form-control" required placeholder="HR-V Advance" />
                </div>
                <div class="col-6">
                  <label class="form-label" for="vei-km">Quilometragem</label>
                  <input type="number" id="vei-km" class="form-control oi-mono" value="25000" required />
                </div>
                <div class="col-6">
                  <label class="form-label" for="vei-fuel">Combustível</label>
                  <select id="vei-fuel" class="form-select">
                    <option value="Flex">Flex</option>
                    <option value="Gasolina">Gasolina</option>
                    <option value="Híbrido">Híbrido</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Elétrico">Elétrico</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn oi-btn-primary">Salvar Veículo</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    modalEl.querySelector('#form-new-vehicle').addEventListener('submit', (e) => {
      e.preventDefault();
      addVehicle({
        clientId: modalEl.querySelector('#vei-client').value,
        plate: modalEl.querySelector('#vei-plate').value.trim(),
        year: modalEl.querySelector('#vei-year').value,
        brand: modalEl.querySelector('#vei-brand').value.trim(),
        model: modalEl.querySelector('#vei-model').value.trim(),
        km: modalEl.querySelector('#vei-km').value,
        fuel: modalEl.querySelector('#vei-fuel').value,
      });
      instance.hide();
      showToast('Veículo cadastrado com sucesso.', 'success');
    });
  });
}

export function openNewServiceModal() {
  const html = `
    <div class="modal fade" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Novo Serviço no Catálogo</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <form id="form-new-service">
            <div class="modal-body d-flex flex-column gap-3">
              <div>
                <label class="form-label" for="srv-name">Nome do serviço</label>
                <input type="text" id="srv-name" class="form-control" required placeholder="Ex.: Revisão de arrefecimento" />
              </div>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label" for="srv-cat">Categoria</label>
                  <select id="srv-cat" class="form-select">
                    <option>Revisão</option>
                    <option>Freios</option>
                    <option>Suspensão</option>
                    <option>Motor</option>
                    <option>Diagnóstico</option>
                    <option>Transmissão</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label" for="srv-dur">Tempo médio</label>
                  <input type="text" id="srv-dur" class="form-control" value="1h30" required />
                </div>
              </div>
              <div>
                <label class="form-label" for="srv-price">Valor de referência (R$)</label>
                <input type="number" id="srv-price" class="form-control oi-mono" value="280" required />
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn oi-btn-primary">Adicionar Serviço</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    modalEl.querySelector('#form-new-service').addEventListener('submit', (e) => {
      e.preventDefault();
      addServiceCatalogItem({
        name: modalEl.querySelector('#srv-name').value.trim(),
        category: modalEl.querySelector('#srv-cat').value,
        duration: modalEl.querySelector('#srv-dur').value.trim(),
        price: modalEl.querySelector('#srv-price').value,
      });
      instance.hide();
      showToast('Serviço adicionado ao catálogo.', 'success');
    });
  });
}

export function openNewFinanceModal() {
  const html = `
    <div class="modal fade" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Novo Lançamento Financeiro</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <form id="form-new-finance">
            <div class="modal-body d-flex flex-column gap-3">
              <div>
                <label class="form-label" for="fin-desc">Descrição</label>
                <input type="text" id="fin-desc" class="form-control" required placeholder="Ex.: Pagamento OS ou fornecedor" />
              </div>
              <div class="row g-3">
                <div class="col-6">
                  <label class="form-label" for="fin-type">Tipo</label>
                  <select id="fin-type" class="form-select">
                    <option value="Receita">Receita</option>
                    <option value="Despesa">Despesa</option>
                  </select>
                </div>
                <div class="col-6">
                  <label class="form-label" for="fin-amount">Valor (R$)</label>
                  <input type="number" id="fin-amount" class="form-control oi-mono" required value="450" />
                </div>
                <div class="col-6">
                  <label class="form-label" for="fin-method">Forma</label>
                  <select id="fin-method" class="form-select">
                    <option>PIX</option>
                    <option>Cartão 3x</option>
                    <option>Boleto</option>
                    <option>Débito</option>
                  </select>
                </div>
                <div class="col-6">
                  <label class="form-label" for="fin-status">Situação</label>
                  <select id="fin-status" class="form-select">
                    <option value="Pago">Pago</option>
                    <option value="A receber">A receber</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn oi-btn-primary">Registrar Lançamento</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    modalEl.querySelector('#form-new-finance').addEventListener('submit', (e) => {
      e.preventDefault();
      addFinancialEntry({
        date: '2026-12-16',
        description: modalEl.querySelector('#fin-desc').value.trim(),
        type: modalEl.querySelector('#fin-type').value,
        amount: modalEl.querySelector('#fin-amount').value,
        method: modalEl.querySelector('#fin-method').value,
        status: modalEl.querySelector('#fin-status').value,
      });
      instance.hide();
      showToast('Lançamento registrado no demonstrativo financeiro.', 'success');
    });
  });
}

export function openNewUserModal() {
  const html = `
    <div class="modal fade" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Adicionar Membro da Equipe</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <form id="form-new-user">
            <div class="modal-body d-flex flex-column gap-3">
              <div>
                <label class="form-label" for="usr-name">Nome</label>
                <input type="text" id="usr-name" class="form-control" required placeholder="Ex.: Diego Barbosa" />
              </div>
              <div>
                <label class="form-label" for="usr-email">E-mail corporativo</label>
                <input type="email" id="usr-email" class="form-control" required placeholder="diego@oficinainteligente.demo" />
              </div>
              <div class="row g-3">
                <div class="col-6">
                  <label class="form-label" for="usr-role">Função</label>
                  <select id="usr-role" class="form-select">
                    <option>Mecânico Pleno</option>
                    <option>Consultor Técnico</option>
                    <option>Financeiro</option>
                    <option>Administrador</option>
                  </select>
                </div>
                <div class="col-6">
                  <label class="form-label" for="usr-access">Escopo</label>
                  <input type="text" id="usr-access" class="form-control" value="OS, Pátio" required />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn oi-btn-ghost" data-bs-dismiss="modal">Cancelar</button>
              <button type="submit" class="btn oi-btn-primary">Adicionar Usuário</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  openBootstrapModal(html, (modalEl, instance) => {
    modalEl.querySelector('#form-new-user').addEventListener('submit', (e) => {
      e.preventDefault();
      addUser({
        name: modalEl.querySelector('#usr-name').value.trim(),
        email: modalEl.querySelector('#usr-email').value.trim(),
        role: modalEl.querySelector('#usr-role').value,
        access: modalEl.querySelector('#usr-access').value.trim(),
      });
      instance.hide();
      showToast('Usuário adicionado à equipe.', 'success');
    });
  });
}

export function openDemoInfoModal() {
  const html = `
    <div class="modal fade" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Fase 1 — Prototipagem Visual</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <div class="modal-body small text-secondary lh-lg">
            <p class="mb-2 text-dark fw-semibold">Oficina Inteligente IA</p>
            <p class="mb-2">
              Este protótipo apresenta os dois ambientes independentes do produto — <strong>Painel Administrativo</strong> (desktop e tablet) e <strong>Portal do Cliente</strong> (mobile-first) — construídos em HTML5, CSS3, JavaScript puro, Bootstrap 5, Bootstrap Icons e Chart.js.
            </p>
            <p class="mb-0">
              Todos os clientes, veículos, valores financeiros, diagnósticos e respostas do assistente exibidos nesta fase são <strong>dados fictícios locais</strong> criados exclusivamente para demonstração de interface e navegação, prontos para posterior migração ao Google Apps Script HtmlService.
            </p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn oi-btn-primary" data-bs-dismiss="modal">Entendido</button>
          </div>
        </div>
      </div>
    </div>
  `;
  openBootstrapModal(html);
}
