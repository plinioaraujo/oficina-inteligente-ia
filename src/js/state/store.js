/**
 * Gerenciador central de estado em JavaScript puro (padrão Store/Observer).
 * Compartilha estado vivo entre Painel Administrativo e Portal do Cliente
 * durante a demonstração interativa (sem persistência externa nesta fase).
 */

import { createInitialDemoData } from '../data/mockData.js';

const listeners = new Set();

const state = {
  environment: 'admin', // 'admin' | 'client'
  adminRoute: 'dashboard',
  clientTab: 'inicio', // 'inicio' | 'progresso' | 'orcamento' | 'historico' | 'assistente'
  selectedClientVehicleId: 'VEI-01',

  // Filtros e paginação da tela de Ordens de Serviço
  ordersFilter: {
    search: '',
    status: 'todos',
    mechanic: 'todos',
    page: 1,
    pageSize: 6,
  },

  // Filtros das telas secundárias
  clientsSearch: '',
  vehiclesSearch: '',
  inventoryFilter: 'todos',
  financeFilter: 'todos',
  servicesCategory: 'todos',

  // Assistente IA
  activeAiThreadId: 'THR-01',
  isAdminAiTyping: false,
  isClientAiTyping: false,

  // Dados demonstrativos mutáveis na sessão
  data: createInitialDemoData(),
};

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notify() {
  listeners.forEach((fn) => fn(state));
}

export function setEnvironment(env) {
  if (env !== 'admin' && env !== 'client') return;
  state.environment = env;
  notify();
}

export function setAdminRoute(route) {
  state.adminRoute = route;
  notify();
}

export function setClientTab(tab) {
  state.clientTab = tab;
  notify();
}

export function setSelectedClientVehicle(vehicleId) {
  state.selectedClientVehicleId = vehicleId;
  notify();
}

export function updateOrdersFilter(patch) {
  state.ordersFilter = { ...state.ordersFilter, ...patch };
  notify();
}

export function setSimpleFilter(key, value) {
  state[key] = value;
  notify();
}

export function setActiveAiThread(threadId) {
  state.activeAiThreadId = threadId;
  notify();
}

export function addServiceOrder(orderInput) {
  const nextNumber = 1049 + (state.data.orders.length - 12);
  const id = `${state.data.workshop.osPrefix}${nextNumber}`;
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const newOrder = {
    id,
    clientId: orderInput.clientId || 'CLI-NEW',
    clientName: orderInput.clientName,
    vehicleId: orderInput.vehicleId || 'VEI-NEW',
    vehicleLabel: orderInput.vehicleLabel,
    plate: orderInput.plate.toUpperCase(),
    mechanic: orderInput.mechanic,
    entryDate: orderInput.entryDate,
    entryTime: time,
    estimatedDate: orderInput.estimatedDate,
    status: orderInput.status || 'triagem',
    bay: orderInput.bay || 'Recepção',
    summary: orderInput.summary,
    total: Number(orderInput.total) || 0,
    diagnosticReleased: false,
    diagnosticSummary: 'Ordem recém-aberta aguardando inspeção inicial.',
    diagnosticChecklist: [],
    quoteItems: [],
  };

  state.data.orders.unshift(newOrder);
  state.data.activities.unshift({
    id: `ACT-${Date.now()}`,
    title: `Nova OS criada (${id})`,
    detail: `${newOrder.vehicleLabel} · ${newOrder.plate} (${newOrder.clientName})`,
    time: 'Agora mesmo',
  });
  state.ordersFilter.page = 1;
  notify();
  return newOrder;
}

export function updateOrderStatus(orderId, newStatus) {
  const order = state.data.orders.find((item) => item.id === orderId);
  if (!order) return null;
  order.status = newStatus;
  if (newStatus === 'pronta') {
    order.bay = 'Área de Entrega';
  }
  state.data.activities.unshift({
    id: `ACT-${Date.now()}`,
    title: `Status atualizado na ${order.id}`,
    detail: `${order.vehicleLabel} (${order.plate}) movido no fluxo operacional`,
    time: 'Agora mesmo',
  });
  notify();
  return order;
}

export function toggleClientQuoteItem(orderId, itemId) {
  const order = state.data.orders.find((o) => o.id === orderId);
  if (!order) return;
  const item = order.quoteItems.find((qi) => qi.id === itemId);
  if (!item || item.required) return;
  item.approved = !item.approved;
  order.total = order.quoteItems
    .filter((qi) => qi.approved)
    .reduce((acc, qi) => acc + qi.price, 0);
  notify();
}

export function approveClientQuote(orderId) {
  const order = state.data.orders.find((o) => o.id === orderId);
  if (!order) return null;
  order.status = 'em_execucao';
  order.clientApprovedAt = 'Hoje · aprovado via Portal do Cliente';
  state.data.activities.unshift({
    id: `ACT-${Date.now()}`,
    title: `Orçamento aprovado pelo cliente (${order.id})`,
    detail: `${order.clientName} aprovou ${order.vehicleLabel} via Portal do Cliente`,
    time: 'Agora mesmo',
  });
  notify();
  return order;
}

export function addClient(clientInput) {
  const id = `CLI-0${state.data.clients.length + 1}`;
  state.data.clients.unshift({
    id,
    name: clientInput.name,
    document: clientInput.document || '000.***.***-00',
    phone: clientInput.phone,
    email: clientInput.email,
    vehiclesCount: 0,
    totalSpent: 0,
    lastVisit: '2026-12-16',
    status: 'Ativo',
  });
  notify();
}

export function addVehicle(vehicleInput) {
  const id = `VEI-0${state.data.vehicles.length + 1}`;
  const client = state.data.clients.find((c) => c.id === vehicleInput.clientId);
  if (client) client.vehiclesCount += 1;
  state.data.vehicles.unshift({
    id,
    clientId: vehicleInput.clientId,
    clientName: client ? client.name : vehicleInput.clientName,
    plate: vehicleInput.plate.toUpperCase(),
    brand: vehicleInput.brand,
    model: vehicleInput.model,
    year: Number(vehicleInput.year) || 2024,
    color: vehicleInput.color || 'Prata',
    km: Number(vehicleInput.km) || 0,
    fuel: vehicleInput.fuel || 'Flex',
    nextRevisionKm: (Number(vehicleInput.km) || 0) + 10000,
    inYard: false,
  });
  notify();
}

export function adjustInventoryStock(itemId, delta) {
  const item = state.data.inventory.find((i) => i.id === itemId);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  notify();
}

export function addServiceCatalogItem(serviceInput) {
  const id = `SRV-0${state.data.servicesCatalog.length + 1}`;
  state.data.servicesCatalog.unshift({
    id,
    name: serviceInput.name,
    category: serviceInput.category,
    duration: serviceInput.duration,
    price: Number(serviceInput.price) || 0,
    active: true,
  });
  notify();
}

export function addFinancialEntry(entryInput) {
  const id = `FIN-${309 + state.data.financialEntries.length}`;
  state.data.financialEntries.unshift({
    id,
    date: entryInput.date,
    description: entryInput.description,
    type: entryInput.type,
    method: entryInput.method,
    status: entryInput.status,
    amount: Number(entryInput.amount) || 0,
  });
  notify();
}

export function markFinancialEntryPaid(entryId) {
  const entry = state.data.financialEntries.find((e) => e.id === entryId);
  if (!entry) return;
  entry.status = 'Pago';
  notify();
}

export function toggleUserActive(userId) {
  const user = state.data.users.find((u) => u.id === userId);
  if (!user) return;
  user.active = !user.active;
  notify();
}

export function addUser(userInput) {
  const id = `USR-0${state.data.users.length + 1}`;
  state.data.users.unshift({
    id,
    name: userInput.name,
    email: userInput.email,
    role: userInput.role,
    access: userInput.access,
    active: true,
  });
  notify();
}

export function updateWorkshopSettings(patch) {
  state.data.workshop = { ...state.data.workshop, ...patch };
  notify();
}

export function createNewAdminAiThread() {
  const id = `THR-${Date.now()}`;
  state.data.adminAiThreads.unshift({
    id,
    title: 'Nova consulta operacional',
    updatedAt: 'Agora',
    messages: [
      {
        sender: 'assistant',
        time: getCurrentTime(),
        text: 'Nova conversa iniciada (simulação demonstrativa). Como posso ajudar na gestão da oficina hoje?',
      },
    ],
  });
  state.activeAiThreadId = id;
  notify();
}

export function sendAdminAiMessage(promptText) {
  const thread = state.data.adminAiThreads.find((t) => t.id === state.activeAiThreadId);
  if (!thread || !promptText.trim()) return;

  const trimmed = promptText.trim();
  if (thread.title === 'Nova consulta operacional') {
    thread.title = trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed;
  }
  thread.updatedAt = `Hoje · ${getCurrentTime()}`;
  thread.messages.push({
    sender: 'user',
    time: getCurrentTime(),
    text: trimmed,
  });

  state.isAdminAiTyping = true;
  notify();

  setTimeout(() => {
    const reply = generateLocalAdminAiReply(trimmed, state.data);
    thread.messages.push({
      sender: 'assistant',
      time: getCurrentTime(),
      text: reply,
    });
    state.isAdminAiTyping = false;
    notify();
  }, 850);
}

export function sendClientAiMessage(promptText) {
  if (!promptText.trim()) return;
  const trimmed = promptText.trim();
  state.data.clientAiMessages.push({
    sender: 'user',
    time: getCurrentTime(),
    text: trimmed,
  });

  state.isClientAiTyping = true;
  notify();

  setTimeout(() => {
    const reply = generateLocalClientAiReply(trimmed, state.data);
    state.data.clientAiMessages.push({
      sender: 'assistant',
      time: getCurrentTime(),
      text: reply,
    });
    state.isClientAiTyping = false;
    notify();
  }, 800);
}

function getCurrentTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function generateLocalAdminAiReply(question, data) {
  const q = question.toLowerCase();
  const activeOrders = data.orders.filter((o) => o.status !== 'finalizada');
  const waitingApproval = data.orders.filter((o) => o.status === 'aguardando_aprovacao');
  const lowStock = data.inventory.filter((i) => i.qty <= i.minQty);

  if (q.includes('estoque') || q.includes('peça') || q.includes('reposição')) {
    const names = lowStock.map((i) => `• ${i.name} (${i.qty} un. / mín. ${i.minQty})`).join('\n');
    return `Identifiquei ${lowStock.length} itens em nível de atenção no estoque demonstrativo:\n\n${names}\n\nSugestão: priorizar o pedido do Fluido DOT 4 LV e das Pastilhas Cerâmicas Honda Civic para evitar atraso nas ordens de freio.`;
  }

  if (q.includes('aprova') || q.includes('orçamento') || q.includes('pendente')) {
    const list = waitingApproval
      .map((o) => `• ${o.id} — ${o.clientName} (${o.vehicleLabel}) · R$ ${o.total.toLocaleString('pt-BR')}`)
      .join('\n');
    return waitingApproval.length
      ? `Há ${waitingApproval.length} ordens aguardando aprovação neste momento:\n\n${list}\n\nPosso preparar um lembrete curto para envio pelo Portal do Cliente ou WhatsApp da recepção.`
      : 'Todas as ordens com orçamento liberado já foram aprovadas e encaminhadas para execução.';
  }

  if (q.includes('faturamento') || q.includes('financeiro') || q.includes('receber')) {
    const receivable = data.financialEntries
      .filter((e) => e.type === 'Receita' && e.status === 'A receber')
      .reduce((acc, e) => acc + e.amount, 0);
    return `Resumo financeiro (dados fictícios do protótipo):\n\n• Faturamento mensal projetado: R$ 94.850,00 (+6,4% vs mês anterior)\n• Contas a receber em aberto: R$ ${receivable.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n• Ordens ativas no pátio: ${activeOrders.length} veículos.\n\nRecomendação: acompanhar a liquidação das OS faturadas e agilizar a entrega dos veículos prontos.`;
  }

  if (q.includes('mensagem') || q.includes('cliente') || q.includes('whatsapp')) {
    return 'Sugestão de mensagem cordial para o cliente:\n\n"Olá! Informamos que o diagnóstico técnico do seu veículo já foi concluído na Oficina Inteligente IA. O orçamento detalhado e o registro fotográfico estão disponíveis no seu Portal do Cliente para acompanhamento e aprovação rápida. Qualquer dúvida, nossa equipe técnica está à disposição."';
  }

  return `Análise simulada com base nos registros demonstrativos atuais:\n\n• Veículos ativos no pátio: ${activeOrders.length}\n• Orçamentos aguardando aprovação: ${waitingApproval.length}\n• Itens com estoque baixo: ${lowStock.length}\n\nSe desejar, peça um detalhamento específico sobre estoque crítico, orçamentos pendentes, produtividade de mecânicos ou sugestão de mensagem para clientes.`;
}

function generateLocalClientAiReply(question, data) {
  const q = question.toLowerCase();
  const civicOs = data.orders.find((o) => o.id === 'OS-2026-1048');

  if (q.includes('pronto') || q.includes('prazo') || q.includes('entrega') || q.includes('quando')) {
    return civicOs && civicOs.status === 'em_execucao'
      ? 'Seu Honda Civic (OS-2026-1048) já está em execução com o técnico Rafael Mendes. A previsão de entrega permanece para 17/12 às 16h30, após o teste de rodagem e controle de qualidade.'
      : 'A previsão de conclusão do seu Honda Civic (OS-2026-1048) é para amanhã, 17/12, assim que o orçamento for aprovado. Após a aprovação, o serviço de freios leva aproximadamente 2h30.';
  }

  if (q.includes('pastilha') || q.includes('disco') || q.includes('freio') || q.includes('explicar')) {
    return 'Na inspeção técnica do Honda Civic, as pastilhas dianteiras apresentaram 2,6 mm de espessura (abaixo da margem segura de 3,5 mm) e os discos mostraram leve empenamento, causando o ruído ao frear. A troca conjunta garante frenagem uniforme, silenciosa e sem vibração no pedal.';
  }

  if (q.includes('pagamento') || q.includes('parcela') || q.includes('pix')) {
    return 'Na Oficina Inteligente IA (condições demonstrativas), aceitamos PIX com liberação imediata, cartão de débito e parcelamento em até 6x sem juros no cartão de crédito na retirada do veículo.';
  }

  if (q.includes('garantia')) {
    return 'Todos os serviços realizados possuem garantia demonstrativa de 90 dias para mão de obra e garantia de fábrica nas peças substituídas (6 meses para componentes de freio).';
  }

  return 'Entendi sua dúvida! No seu Portal do Cliente você pode acompanhar cada etapa da OS-2026-1048, revisar a foto do diagnóstico técnico e selecionar os itens opcionais do orçamento. Se preferir falar com o consultor técnico responsável, basta clicar em "Solicitar revisão" na aba Orçamento.';
}
