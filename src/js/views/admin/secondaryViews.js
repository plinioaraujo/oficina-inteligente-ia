/**
 * Telas complementares do Painel Administrativo:
 * Clientes, Veículos, Serviços, Estoque, Financeiro, Relatórios, Usuários e Configurações.
 */

import {
  openNewClientModal,
  openNewFinanceModal,
  openNewServiceModal,
  openNewUserModal,
  openNewVehicleModal,
} from '../../components/modals.js';
import {
  adjustInventoryStock,
  markFinancialEntryPaid,
  setSimpleFilter,
  toggleUserActive,
  updateWorkshopSettings,
} from '../../state/store.js';
import {
  escapeHtml,
  formatCurrency,
  formatDateBR,
  formatNumber,
  showToast,
} from '../../utils/formatters.js';

/* ---------- 2. CLIENTES ---------- */
export function renderClientsView(state) {
  const q = state.clientsSearch.trim().toLowerCase();
  const list = state.data.clients.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(q)
  );

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Clientes</h2>
        <p class="oi-section-desc">Base cadastral demonstrativa com histórico de visitas e faturamento</p>
      </div>
      <button type="button" class="btn oi-btn-primary" id="btn-new-client">
        <i class="bi bi-person-plus me-1"></i>Novo Cliente
      </button>
    </div>

    <section class="oi-card">
      <div class="oi-toolbar">
        <div class="oi-search-group">
          <i class="bi bi-search"></i>
          <input
            type="search"
            id="clients-search-input"
            class="form-control"
            placeholder="Buscar cliente por nome, telefone ou e-mail..."
            value="${escapeHtml(state.clientsSearch)}"
          />
        </div>
        <span class="small text-muted oi-tabular">${list.length} clientes listados</span>
      </div>

      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Contato</th>
              <th>Documento</th>
              <th class="text-center">Veículos</th>
              <th>Última visita</th>
              <th class="text-end">Total acumulado</th>
              <th>Perfil</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map(
                (c) => `
              <tr>
                <td>
                  <div class="fw-semibold">${escapeHtml(c.name)}</div>
                  <div class="small text-muted oi-mono">${escapeHtml(c.id)}</div>
                </td>
                <td>
                  <div>${escapeHtml(c.phone)}</div>
                  <div class="small text-muted">${escapeHtml(c.email)}</div>
                </td>
                <td class="oi-mono text-secondary">${escapeHtml(c.document)}</td>
                <td class="text-center oi-mono fw-semibold">${c.vehiclesCount}</td>
                <td class="oi-mono text-secondary">${formatDateBR(c.lastVisit)}</td>
                <td class="text-end oi-mono fw-semibold">${formatCurrency(c.totalSpent)}</td>
                <td>
                  <span class="oi-status-label ${c.status === 'Recorrente' ? 'is-primary' : 'is-success'}">
                    <i class="bi ${c.status === 'Recorrente' ? 'bi-award' : 'bi-check-circle'}"></i>
                    <span>${escapeHtml(c.status)}</span>
                  </span>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindClientsEvents(container) {
  const btn = container.querySelector('#btn-new-client');
  if (btn) btn.addEventListener('click', openNewClientModal);

  const input = container.querySelector('#clients-search-input');
  if (input) {
    input.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      setSimpleFilter('clientsSearch', e.target.value);
      const fresh = document.getElementById('clients-search-input');
      if (fresh) {
        fresh.focus();
        fresh.setSelectionRange(pos, pos);
      }
    });
  }
}

/* ---------- 3. VEÍCULOS ---------- */
export function renderVehiclesView(state) {
  const q = state.vehiclesSearch.trim().toLowerCase();
  const list = state.data.vehicles.filter(
    (v) =>
      !q ||
      v.plate.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q) ||
      v.brand.toLowerCase().includes(q) ||
      v.clientName.toLowerCase().includes(q)
  );

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Veículos</h2>
        <p class="oi-section-desc">Frota atendida com controle de placa, quilometragem e próxima revisão</p>
      </div>
      <button type="button" class="btn oi-btn-primary" id="btn-new-vehicle">
        <i class="bi bi-plus-lg me-1"></i>Cadastrar Veículo
      </button>
    </div>

    <section class="oi-card">
      <div class="oi-toolbar">
        <div class="oi-search-group">
          <i class="bi bi-search"></i>
          <input
            type="search"
            id="vehicles-search-input"
            class="form-control"
            placeholder="Buscar por placa, marca, modelo ou proprietário..."
            value="${escapeHtml(state.vehiclesSearch)}"
          />
        </div>
        <span class="small text-muted oi-tabular">${list.length} veículos cadastrados</span>
      </div>

      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>Placa</th>
              <th>Veículo</th>
              <th>Proprietário</th>
              <th>Combustível</th>
              <th class="text-end">Hodômetro</th>
              <th class="text-end">Próx. revisão</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map(
                (v) => `
              <tr>
                <td><span class="oi-plate">${escapeHtml(v.plate)}</span></td>
                <td>
                  <div class="fw-semibold">${escapeHtml(v.brand)} ${escapeHtml(v.model)}</div>
                  <div class="small text-muted">${v.year} · ${escapeHtml(v.color)}</div>
                </td>
                <td>${escapeHtml(v.clientName)}</td>
                <td>${escapeHtml(v.fuel)}</td>
                <td class="text-end oi-mono">${formatNumber(v.km)} km</td>
                <td class="text-end oi-mono text-secondary">${formatNumber(v.nextRevisionKm)} km</td>
                <td>
                  <span class="oi-status-label ${v.inYard ? 'is-primary' : 'is-neutral'}">
                    <i class="bi ${v.inYard ? 'bi-building' : 'bi-check2'}"></i>
                    <span>${v.inYard ? 'No pátio' : 'Fora da oficina'}</span>
                  </span>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindVehiclesEvents(container) {
  const btn = container.querySelector('#btn-new-vehicle');
  if (btn) btn.addEventListener('click', openNewVehicleModal);

  const input = container.querySelector('#vehicles-search-input');
  if (input) {
    input.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      setSimpleFilter('vehiclesSearch', e.target.value);
      const fresh = document.getElementById('vehicles-search-input');
      if (fresh) {
        fresh.focus();
        fresh.setSelectionRange(pos, pos);
      }
    });
  }
}

/* ---------- 6. SERVIÇOS ---------- */
export function renderServicesView(state) {
  const categories = ['todos', ...new Set(state.data.servicesCatalog.map((s) => s.category))];
  const filtered =
    state.servicesCategory === 'todos'
      ? state.data.servicesCatalog
      : state.data.servicesCatalog.filter((s) => s.category === state.servicesCategory);

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Catálogo de Serviços</h2>
        <p class="oi-section-desc">Padronização de mão de obra, tempo estimado e valores de referência</p>
      </div>
      <button type="button" class="btn oi-btn-primary" id="btn-new-service">
        <i class="bi bi-plus-lg me-1"></i>Novo Serviço
      </button>
    </div>

    <section class="oi-card">
      <div class="oi-toolbar">
        <div class="oi-segmented">
          ${categories
            .map(
              (cat) => `
            <button
              type="button"
              class="oi-segmented-btn ${state.servicesCategory === cat ? 'is-active' : ''}"
              data-srv-cat="${escapeHtml(cat)}"
            >
              ${cat === 'todos' ? 'Todas categorias' : escapeHtml(cat)}
            </button>
          `
            )
            .join('')}
        </div>
        <span class="small text-muted oi-tabular">${filtered.length} serviços</span>
      </div>

      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Descrição do Serviço</th>
              <th>Categoria</th>
              <th>Tempo padrão</th>
              <th class="text-end">Valor referência</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (s) => `
              <tr>
                <td class="oi-mono text-secondary">${escapeHtml(s.id)}</td>
                <td class="fw-semibold">${escapeHtml(s.name)}</td>
                <td>${escapeHtml(s.category)}</td>
                <td class="oi-mono">${escapeHtml(s.duration)}</td>
                <td class="text-end oi-mono fw-semibold">${formatCurrency(s.price)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindServicesEvents(container) {
  const btn = container.querySelector('#btn-new-service');
  if (btn) btn.addEventListener('click', openNewServiceModal);

  container.querySelectorAll('[data-srv-cat]').forEach((b) => {
    b.addEventListener('click', () => setSimpleFilter('servicesCategory', b.dataset.srvCat));
  });
}

/* ---------- 7. ESTOQUE ---------- */
export function renderInventoryView(state) {
  const items = state.data.inventory;
  const lowCount = items.filter((i) => i.qty <= i.minQty).length;
  const filtered =
    state.inventoryFilter === 'baixo' ? items.filter((i) => i.qty <= i.minQty) : items;

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Estoque de Peças e Insumos</h2>
        <p class="oi-section-desc">Controle de saldo, ponto mínimo de reposição e ajuste rápido de entrada/saída</p>
      </div>
      <div class="oi-segmented">
        <button type="button" class="oi-segmented-btn ${state.inventoryFilter === 'todos' ? 'is-active' : ''}" data-inv-filter="todos">
          Todos os itens (${items.length})
        </button>
        <button type="button" class="oi-segmented-btn ${state.inventoryFilter === 'baixo' ? 'is-active' : ''}" data-inv-filter="baixo">
          Estoque baixo (${lowCount})
        </button>
      </div>
    </div>

    <section class="oi-card">
      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Peça / Insumo</th>
              <th>Categoria</th>
              <th class="text-end">Custo</th>
              <th class="text-end">Venda</th>
              <th class="text-center">Saldo / Mín.</th>
              <th>Situação</th>
              <th class="text-end">Ajuste rápido</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((item) => {
                const isLow = item.qty <= item.minQty;
                return `
                  <tr>
                    <td class="oi-mono text-secondary">${escapeHtml(item.sku)}</td>
                    <td class="fw-semibold">${escapeHtml(item.name)}</td>
                    <td>${escapeHtml(item.category)}</td>
                    <td class="text-end oi-mono text-secondary">${formatCurrency(item.unitCost)}</td>
                    <td class="text-end oi-mono fw-semibold">${formatCurrency(item.salePrice)}</td>
                    <td class="text-center oi-mono fw-semibold">${item.qty} / ${item.minQty}</td>
                    <td>
                      <span class="oi-status-label ${isLow ? 'is-danger' : 'is-success'}">
                        <i class="bi ${isLow ? 'bi-exclamation-triangle' : 'bi-check-circle'}"></i>
                        <span>${isLow ? 'Repor estoque' : 'Normal'}</span>
                      </span>
                    </td>
                    <td class="text-end">
                      <div class="d-inline-flex gap-1">
                        <button type="button" class="btn btn-sm oi-btn-ghost py-1 px-2" data-stock-id="${item.id}" data-stock-delta="-1" aria-label="Dar baixa de 1 unidade">
                          <i class="bi bi-dash"></i>
                        </button>
                        <button type="button" class="btn btn-sm oi-btn-ghost py-1 px-2" data-stock-id="${item.id}" data-stock-delta="1" aria-label="Adicionar 1 unidade">
                          <i class="bi bi-plus"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindInventoryEvents(container) {
  container.querySelectorAll('[data-inv-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setSimpleFilter('inventoryFilter', btn.dataset.invFilter));
  });

  container.querySelectorAll('[data-stock-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.stockDelta);
      adjustInventoryStock(btn.dataset.stockId, delta);
      showToast(delta > 0 ? 'Entrada de 1 unidade registrada.' : 'Saída de 1 unidade registrada.', 'info');
    });
  });
}

/* ---------- 8. FINANCEIRO ---------- */
export function renderFinanceView(state) {
  const entries = state.data.financialEntries;
  const totalPaidIn = entries
    .filter((e) => e.type === 'Receita' && e.status === 'Pago')
    .reduce((acc, e) => acc + e.amount, 0);
  const totalReceivable = entries
    .filter((e) => e.type === 'Receita' && e.status === 'A receber')
    .reduce((acc, e) => acc + e.amount, 0);
  const totalExpenses = entries
    .filter((e) => e.type === 'Despesa')
    .reduce((acc, e) => acc + e.amount, 0);

  const filtered =
    state.financeFilter === 'todos'
      ? entries
      : entries.filter((e) =>
          state.financeFilter === 'receber' ? e.status === 'A receber' : e.type === state.financeFilter
        );

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Financeiro</h2>
        <p class="oi-section-desc">Fluxo de caixa demonstrativo, contas a receber e baixas de pagamento</p>
      </div>
      <button type="button" class="btn oi-btn-primary" id="btn-new-finance">
        <i class="bi bi-plus-lg me-1"></i>Novo Lançamento
      </button>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-md-4">
        <article class="oi-kpi-card">
          <div class="oi-kpi-top">
            <span class="oi-kpi-label">Receitas liquidadas (período)</span>
            <i class="bi bi-arrow-down-left-circle oi-kpi-icon"></i>
          </div>
          <div class="oi-kpi-value oi-tabular">${formatCurrency(totalPaidIn)}</div>
          <div class="oi-kpi-meta is-positive">Recebido em conta</div>
        </article>
      </div>
      <div class="col-md-4">
        <article class="oi-kpi-card">
          <div class="oi-kpi-top">
            <span class="oi-kpi-label">Contas a receber</span>
            <i class="bi bi-clock oi-kpi-icon"></i>
          </div>
          <div class="oi-kpi-value oi-tabular">${formatCurrency(totalReceivable)}</div>
          <div class="oi-kpi-meta is-warning">Faturas e parcelamentos</div>
        </article>
      </div>
      <div class="col-md-4">
        <article class="oi-kpi-card">
          <div class="oi-kpi-top">
            <span class="oi-kpi-label">Despesas operacionais</span>
            <i class="bi bi-arrow-up-right-circle oi-kpi-icon"></i>
          </div>
          <div class="oi-kpi-value oi-tabular">${formatCurrency(totalExpenses)}</div>
          <div class="oi-kpi-meta">Fornecedores e infraestrutura</div>
        </article>
      </div>
    </div>

    <section class="oi-card">
      <div class="oi-toolbar">
        <div class="oi-segmented">
          <button type="button" class="oi-segmented-btn ${state.financeFilter === 'todos' ? 'is-active' : ''}" data-fin-filter="todos">Todos</button>
          <button type="button" class="oi-segmented-btn ${state.financeFilter === 'Receita' ? 'is-active' : ''}" data-fin-filter="Receita">Receitas</button>
          <button type="button" class="oi-segmented-btn ${state.financeFilter === 'Despesa' ? 'is-active' : ''}" data-fin-filter="Despesa">Despesas</button>
          <button type="button" class="oi-segmented-btn ${state.financeFilter === 'receber' ? 'is-active' : ''}" data-fin-filter="receber">A receber</button>
        </div>
        <span class="small text-muted oi-tabular">${filtered.length} lançamentos</span>
      </div>

      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Descrição</th>
              <th>Tipo</th>
              <th>Forma</th>
              <th>Situação</th>
              <th class="text-end">Valor</th>
              <th class="text-end">Ação</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (f) => `
              <tr>
                <td class="oi-mono text-secondary">${formatDateBR(f.date)}</td>
                <td class="fw-medium">${escapeHtml(f.description)}</td>
                <td>${escapeHtml(f.type)}</td>
                <td>${escapeHtml(f.method)}</td>
                <td>
                  <span class="oi-status-label ${f.status === 'Pago' ? 'is-success' : 'is-warning'}">
                    <i class="bi ${f.status === 'Pago' ? 'bi-check-circle' : 'bi-clock'}"></i>
                    <span>${escapeHtml(f.status)}</span>
                  </span>
                </td>
                <td class="text-end oi-mono fw-semibold ${f.type === 'Despesa' ? 'text-danger' : 'text-dark'}">
                  ${f.type === 'Despesa' ? '-' : ''}${formatCurrency(f.amount)}
                </td>
                <td class="text-end">
                  ${
                    f.status === 'A receber'
                      ? `<button type="button" class="btn btn-sm oi-btn-ghost py-1" data-mark-paid="${escapeHtml(f.id)}">Confirmar baixa</button>`
                      : `<span class="small text-muted">Liquidado</span>`
                  }
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindFinanceEvents(container) {
  const btn = container.querySelector('#btn-new-finance');
  if (btn) btn.addEventListener('click', openNewFinanceModal);

  container.querySelectorAll('[data-fin-filter]').forEach((b) => {
    b.addEventListener('click', () => setSimpleFilter('financeFilter', b.dataset.finFilter));
  });

  container.querySelectorAll('[data-mark-paid]').forEach((b) => {
    b.addEventListener('click', () => {
      markFinancialEntryPaid(b.dataset.markPaid);
      showToast('Baixa financeira registrada.', 'success');
    });
  });
}

/* ---------- 9. RELATÓRIOS ---------- */
export function renderReportsView(state) {
  const totalOrders = state.data.orders.length;
  const approvedRate = '86%';

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Relatórios Gerenciais</h2>
        <p class="oi-section-desc">Desempenho técnico da equipe e evolução do ticket médio (dados demonstrativos)</p>
      </div>
      <button type="button" class="btn oi-btn-ghost" id="btn-export-demo-csv">
        <i class="bi bi-download me-1"></i>Exportar resumo (CSV)
      </button>
    </div>

    <div class="row g-3 mb-3">
      <div class="col-md-4">
        <article class="oi-kpi-card">
          <div class="oi-kpi-label">Taxa de aprovação de orçamentos</div>
          <div class="oi-kpi-value oi-tabular">${approvedRate}</div>
          <div class="oi-kpi-meta is-positive">Baseado em envios no Portal do Cliente</div>
        </article>
      </div>
      <div class="col-md-4">
        <article class="oi-kpi-card">
          <div class="oi-kpi-label">Tempo médio de permanência</div>
          <div class="oi-kpi-value oi-tabular">1,6 dias</div>
          <div class="oi-kpi-meta">Da recepção até liberação no box</div>
        </article>
      </div>
      <div class="col-md-4">
        <article class="oi-kpi-card">
          <div class="oi-kpi-label">Volume de OS analisadas</div>
          <div class="oi-kpi-value oi-tabular">${totalOrders}</div>
          <div class="oi-kpi-meta">Registros fictícios no período</div>
        </article>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-lg-6">
        <section class="oi-card h-100">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Ordens atribuídas por mecânico</h3>
              <p class="oi-card-subtitle">Distribuição atual da carga técnica</p>
            </div>
          </div>
          <div class="oi-card-body">
            <div class="oi-chart-box-sm">
              <canvas id="chart-reports-productivity"></canvas>
            </div>
          </div>
        </section>
      </div>

      <div class="col-lg-6">
        <section class="oi-card h-100">
          <div class="oi-card-header">
            <div>
              <h3 class="oi-card-title">Evolução do ticket médio</h3>
              <p class="oi-card-subtitle">Tendência semestral demonstrativa (R$)</p>
            </div>
          </div>
          <div class="oi-card-body">
            <div class="oi-chart-box-sm">
              <canvas id="chart-reports-categories"></canvas>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}

export function bindReportsEvents(container, state) {
  const btn = container.querySelector('#btn-export-demo-csv');
  if (btn) {
    btn.addEventListener('click', () => {
      const rows = [
        ['Numero_OS', 'Cliente', 'Veiculo', 'Placa', 'Mecanico', 'Status', 'Valor_BRL'],
        ...state.data.orders.map((o) => [
          o.id,
          o.clientName,
          o.vehicleLabel,
          o.plate,
          o.mechanic,
          o.status,
          o.total,
        ]),
      ];
      const csv = rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'relatorio-demonstrativo-oficina-inteligente.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Arquivo CSV demonstrativo exportado.', 'success');
    });
  }
}

/* ---------- 11. USUÁRIOS ---------- */
export function renderUsersView(state) {
  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Usuários e Permissões</h2>
        <p class="oi-section-desc">Gestão demonstrativa de acessos da equipe interna (sem autenticação real nesta fase)</p>
      </div>
      <button type="button" class="btn oi-btn-primary" id="btn-new-user">
        <i class="bi bi-person-plus me-1"></i>Novo Usuário
      </button>
    </div>

    <section class="oi-card">
      <div class="table-responsive">
        <table class="oi-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Função</th>
              <th>Escopo de acesso</th>
              <th>Status</th>
              <th class="text-end">Ativo</th>
            </tr>
          </thead>
          <tbody>
            ${state.data.users
              .map(
                (u) => `
              <tr>
                <td class="fw-semibold">${escapeHtml(u.name)}</td>
                <td class="text-secondary">${escapeHtml(u.email)}</td>
                <td>${escapeHtml(u.role)}</td>
                <td class="small text-secondary">${escapeHtml(u.access)}</td>
                <td>
                  <span class="oi-status-label ${u.active ? 'is-success' : 'is-neutral'}">
                    <i class="bi ${u.active ? 'bi-check-circle' : 'bi-pause-circle'}"></i>
                    <span>${u.active ? 'Ativo' : 'Inativo'}</span>
                  </span>
                </td>
                <td class="text-end">
                  <div class="form-check form-switch d-inline-block m-0">
                    <input
                      class="form-check-input"
                      type="checkbox"
                      role="switch"
                      data-toggle-user="${escapeHtml(u.id)}"
                      ${u.active ? 'checked' : ''}
                      aria-label="Alternar status de ${escapeHtml(u.name)}"
                    />
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindUsersEvents(container) {
  const btn = container.querySelector('#btn-new-user');
  if (btn) btn.addEventListener('click', openNewUserModal);

  container.querySelectorAll('[data-toggle-user]').forEach((input) => {
    input.addEventListener('change', () => {
      toggleUserActive(input.dataset.toggleUser);
      showToast('Status de acesso atualizado.', 'info');
    });
  });
}

/* ---------- 12. CONFIGURAÇÕES ---------- */
export function renderSettingsView(state) {
  const w = state.data.workshop;
  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Configurações da Oficina</h2>
        <p class="oi-section-desc">Parâmetros gerais da unidade, prefixo de OS e comportamento do Portal do Cliente</p>
      </div>
    </div>

    <form id="form-workshop-settings" class="row g-3">
      <div class="col-lg-7">
        <section class="oi-card">
          <div class="oi-card-header">
            <h3 class="oi-card-title">Identidade e Contato da Unidade</h3>
          </div>
          <div class="oi-card-body d-flex flex-column gap-3">
            <div>
              <label class="form-label" for="cfg-name">Nome da Oficina</label>
              <input type="text" id="cfg-name" class="form-control" value="${escapeHtml(w.name)}" required />
            </div>
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label" for="cfg-phone">Telefone Principal</label>
                <input type="text" id="cfg-phone" class="form-control" value="${escapeHtml(w.phone)}" />
              </div>
              <div class="col-md-6">
                <label class="form-label" for="cfg-prefix">Prefixo de Numeração OS</label>
                <input type="text" id="cfg-prefix" class="form-control oi-mono" value="${escapeHtml(w.osPrefix)}" />
              </div>
            </div>
            <div>
              <label class="form-label" for="cfg-address">Endereço</label>
              <input type="text" id="cfg-address" class="form-control" value="${escapeHtml(w.address)}" />
            </div>
            <div>
              <label class="form-label" for="cfg-hours">Horário de Funcionamento</label>
              <input type="text" id="cfg-hours" class="form-control" value="${escapeHtml(w.hours)}" />
            </div>
          </div>
        </section>
      </div>

      <div class="col-lg-5">
        <section class="oi-card">
          <div class="oi-card-header">
            <h3 class="oi-card-title">Portal do Cliente e Assistente IA</h3>
          </div>
          <div class="oi-card-body d-flex flex-column gap-3">
            <div class="form-check form-switch">
              <input class="form-check-input" type="checkbox" id="cfg-notify" ${w.notifyClientOnStageChange ? 'checked' : ''} />
              <label class="form-check-label small" for="cfg-notify">
                Notificar cliente automaticamente ao mudar etapa no pátio
              </label>
            </div>

            <div class="form-check form-switch">
              <input class="form-check-input" type="checkbox" id="cfg-diag" ${w.autoReleaseDiagnostic ? 'checked' : ''} />
              <label class="form-check-label small" for="cfg-diag">
                Liberar diagnóstico técnico no portal sem revisão do consultor
              </label>
            </div>

            <div>
              <label class="form-label" for="cfg-ai-tone">Tom de voz do Assistente IA</label>
              <select id="cfg-ai-tone" class="form-select">
                <option ${w.aiTone === 'Objetivo e técnico' ? 'selected' : ''}>Objetivo e técnico</option>
                <option ${w.aiTone === 'Cordial e explicativo' ? 'selected' : ''}>Cordial e explicativo</option>
                <option ${w.aiTone === 'Executivo resumido' ? 'selected' : ''}>Executivo resumido</option>
              </select>
            </div>

            <div class="pt-2 border-top">
              <button type="submit" class="btn oi-btn-primary w-100">Salvar Configurações</button>
            </div>
          </div>
        </section>
      </div>
    </form>
  `;
}

export function bindSettingsEvents(container) {
  const form = container.querySelector('#form-workshop-settings');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    updateWorkshopSettings({
      name: container.querySelector('#cfg-name').value.trim(),
      phone: container.querySelector('#cfg-phone').value.trim(),
      osPrefix: container.querySelector('#cfg-prefix').value.trim(),
      address: container.querySelector('#cfg-address').value.trim(),
      hours: container.querySelector('#cfg-hours').value.trim(),
      notifyClientOnStageChange: container.querySelector('#cfg-notify').checked,
      autoReleaseDiagnostic: container.querySelector('#cfg-diag').checked,
      aiTone: container.querySelector('#cfg-ai-tone').value,
    });
    showToast('Configurações demonstrativas atualizadas.', 'success');
  });
}
