/**
 * Módulo de gráficos Chart.js com ciclo de vida controlado (destroy seguro).
 */

import Chart from 'chart.js/auto';

const activeCharts = new Map();

export function destroyAllCharts() {
  activeCharts.forEach((chart) => {
    try {
      chart.destroy();
    } catch {
      // ignora destruição redundante
    }
  });
  activeCharts.clear();
}

export function renderDashboardCharts(state) {
  destroyAllCharts();

  const revCanvas = document.getElementById('chart-monthly-revenue');
  if (revCanvas) {
    const { labels, revenue, costs } = state.data.monthlyRevenueSeries;
    const chart = new Chart(revCanvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Faturamento (R$)',
            data: revenue,
            backgroundColor: '#1d5ce6',
            borderRadius: 6,
            maxBarThickness: 34,
          },
          {
            label: 'Custos operacionais (R$)',
            data: costs,
            backgroundColor: '#cbd5e1',
            borderRadius: 6,
            maxBarThickness: 34,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'circle',
              color: '#475569',
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
            },
          },
          tooltip: {
            backgroundColor: '#0b1f3a',
            padding: 10,
            callbacks: {
              label(ctx) {
                return `${ctx.dataset.label}: R$ ${Number(ctx.raw).toLocaleString('pt-BR')}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#64748b', font: { size: 12 } },
          },
          y: {
            grid: { color: '#edf2f7' },
            border: { display: false },
            ticks: {
              color: '#64748b',
              font: { family: "'IBM Plex Mono', monospace", size: 11 },
              callback(value) {
                return `R$ ${Number(value) / 1000}k`;
              },
            },
          },
        },
      },
    });
    activeCharts.set('monthlyRevenue', chart);
  }

  const statusCanvas = document.getElementById('chart-orders-status');
  if (statusCanvas) {
    const orders = state.data.orders;
    const counts = {
      triagem: orders.filter((o) => o.status === 'triagem').length,
      diagnostico: orders.filter((o) => o.status === 'diagnostico').length,
      aguardando_aprovacao: orders.filter((o) => o.status === 'aguardando_aprovacao').length,
      em_execucao: orders.filter((o) => o.status === 'em_execucao').length,
      pronta: orders.filter((o) => o.status === 'pronta').length,
    };

    const chart = new Chart(statusCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Triagem', 'Diagnóstico', 'Aguard. aprovação', 'Em execução', 'Pronta'],
        datasets: [
          {
            data: [
              counts.triagem,
              counts.diagnostico,
              counts.aguardando_aprovacao,
              counts.em_execucao,
              counts.pronta,
            ],
            backgroundColor: ['#64748b', '#0284c7', '#d97706', '#1d5ce6', '#15803d'],
            borderWidth: 2,
            borderColor: '#ffffff',
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 10,
              padding: 14,
              usePointStyle: true,
              pointStyle: 'circle',
              color: '#334155',
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 12 },
            },
          },
          tooltip: {
            backgroundColor: '#0b1f3a',
            padding: 10,
          },
        },
      },
    });
    activeCharts.set('ordersStatus', chart);
  }
}

export function renderReportsCharts(state) {
  destroyAllCharts();

  const prodCanvas = document.getElementById('chart-reports-productivity');
  if (prodCanvas) {
    const mechanics = state.data.mechanics;
    const osPerMechanic = mechanics.map(
      (m) => state.data.orders.filter((o) => o.mechanic === m).length
    );

    const chart = new Chart(prodCanvas, {
      type: 'bar',
      data: {
        labels: mechanics,
        datasets: [
          {
            label: 'Ordens atribuídas (mês)',
            data: osPerMechanic,
            backgroundColor: '#0b1f3a',
            borderRadius: 6,
            maxBarThickness: 38,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#0b1f3a' },
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { stepSize: 1, color: '#64748b' },
            grid: { color: '#edf2f7' },
          },
          y: {
            grid: { display: false },
            ticks: { color: '#0f172a', font: { size: 12, weight: '500' } },
          },
        },
      },
    });
    activeCharts.set('reportsProductivity', chart);
  }

  const catCanvas = document.getElementById('chart-reports-categories');
  if (catCanvas) {
    const chart = new Chart(catCanvas, {
      type: 'line',
      data: {
        labels: state.data.monthlyRevenueSeries.labels,
        datasets: [
          {
            label: 'Ticket Médio (R$)',
            data: [1580, 1640, 1690, 1730, 1795, 1867],
            borderColor: '#1d5ce6',
            backgroundColor: 'rgba(29, 92, 230, 0.08)',
            fill: true,
            tension: 0.3,
            pointRadius: 4,
            pointBackgroundColor: '#1d5ce6',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b1f3a',
            callbacks: {
              label(ctx) {
                return `Ticket médio: R$ ${Number(ctx.raw).toLocaleString('pt-BR')}`;
              },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#64748b' } },
          y: {
            grid: { color: '#edf2f7' },
            ticks: {
              color: '#64748b',
              callback(v) {
                return `R$ ${v}`;
              },
            },
          },
        },
      },
    });
    activeCharts.set('reportsCategories', chart);
  }
}
