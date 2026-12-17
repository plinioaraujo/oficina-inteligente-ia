/**
 * Tela 10: Assistente IA (Painel Administrativo)
 * Interface de chat comercial com histórico de conversas, sugestões rápidas,
 * identificação visual do assistente, área de respostas e indicador de processamento.
 * Simulação local demonstrativa — sem integração com Gemini API nesta fase.
 */

import {
  createNewAdminAiThread,
  sendAdminAiMessage,
  setActiveAiThread,
} from '../../state/store.js';
import { escapeHtml } from '../../utils/formatters.js';

const ADMIN_SUGGESTIONS = [
  'Quais peças estão abaixo do estoque mínimo?',
  'Listar orçamentos aguardando aprovação',
  'Resumo financeiro e contas a receber',
  'Sugerir mensagem de diagnóstico para cliente',
];

export function renderAiAssistantView(state) {
  const { adminAiThreads } = state.data;
  const activeThread =
    adminAiThreads.find((t) => t.id === state.activeAiThreadId) || adminAiThreads[0];

  return `
    <div class="oi-section-head">
      <div>
        <h2 class="oi-section-heading">Assistente IA Operacional</h2>
        <p class="oi-section-desc">
          Apoio inteligente para gestão de pátio, orçamentos e atendimento · Modo protótipo local (sem API externa)
        </p>
      </div>
    </div>

    <div class="oi-ai-layout">
      <!-- Histórico de conversas -->
      <aside class="oi-ai-sidebar" aria-label="Histórico de conversas">
        <div class="oi-ai-sidebar-top d-grid">
          <button type="button" class="btn oi-btn-primary" id="btn-ai-new-thread">
            <i class="bi bi-plus-lg me-1"></i>Nova conversa
          </button>
        </div>

        <div class="oi-ai-history">
          ${adminAiThreads
            .map(
              (thread) => `
            <button
              type="button"
              class="oi-ai-thread-btn ${thread.id === activeThread.id ? 'is-active' : ''}"
              data-ai-thread="${escapeHtml(thread.id)}"
            >
              <div class="oi-ai-thread-title">${escapeHtml(thread.title)}</div>
              <div class="oi-ai-thread-meta">${escapeHtml(thread.updatedAt)} · ${thread.messages.length} msgs</div>
            </button>
          `
            )
            .join('')}
        </div>
      </aside>

      <!-- Área principal de diálogo -->
      <section class="oi-ai-main">
        <header class="oi-ai-header">
          <div class="oi-ai-identity">
            <div class="oi-ai-avatar" aria-hidden="true">
              <i class="bi bi-cpu"></i>
            </div>
            <div>
              <div class="fw-semibold text-dark">Assistente Oficina Inteligente IA</div>
              <div class="small text-muted">Copiloto administrativo · Respostas simuladas com dados demonstrativos</div>
            </div>
          </div>
          <span class="small text-muted d-none d-md-inline">${escapeHtml(activeThread.updatedAt)}</span>
        </header>

        <div class="oi-ai-messages" id="admin-ai-messages">
          ${activeThread.messages
            .map(
              (msg) => `
            <div class="oi-msg ${msg.sender === 'user' ? 'is-user' : 'is-assistant'}">
              ${
                msg.sender === 'assistant'
                  ? `<div class="oi-ai-avatar" style="width: 32px; height: 32px; font-size: 0.9rem;" aria-hidden="true"><i class="bi bi-cpu"></i></div>`
                  : ''
              }
              <div class="oi-msg-bubble">
                <div>${escapeHtml(msg.text).replaceAll('\n', '<br />')}</div>
                <div class="oi-msg-time">${escapeHtml(msg.time)}</div>
              </div>
            </div>
          `
            )
            .join('')}

          ${
            state.isAdminAiTyping
              ? `
            <div class="oi-msg is-assistant">
              <div class="oi-ai-avatar" style="width: 32px; height: 32px; font-size: 0.9rem;" aria-hidden="true">
                <i class="bi bi-cpu"></i>
              </div>
              <div class="oi-msg-bubble">
                <div class="oi-typing-indicator">
                  <span>Processando consulta operacional</span>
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

        <div class="oi-ai-suggestions" aria-label="Sugestões de perguntas">
          <span class="small text-muted fw-medium me-1">Sugestões:</span>
          ${ADMIN_SUGGESTIONS.map(
            (prompt) => `
            <button type="button" class="oi-suggestion-btn" data-ai-suggestion="${escapeHtml(prompt)}">
              ${escapeHtml(prompt)}
            </button>
          `
          ).join('')}
        </div>

        <form class="oi-ai-composer" id="form-admin-ai">
          <input
            type="text"
            id="admin-ai-input"
            class="form-control"
            placeholder="Digite uma pergunta sobre pátio, estoque, faturamento ou atendimento..."
            autocomplete="off"
            ${state.isAdminAiTyping ? 'disabled' : ''}
          />
          <button type="submit" class="btn oi-btn-primary" ${state.isAdminAiTyping ? 'disabled' : ''}>
            <i class="bi bi-send me-1"></i>Enviar
          </button>
        </form>
      </section>
    </div>
  `;
}

export function bindAiAssistantEvents(container) {
  const messagesBox = container.querySelector('#admin-ai-messages');
  if (messagesBox) {
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  const btnNew = container.querySelector('#btn-ai-new-thread');
  if (btnNew) btnNew.addEventListener('click', createNewAdminAiThread);

  container.querySelectorAll('[data-ai-thread]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveAiThread(btn.dataset.aiThread));
  });

  container.querySelectorAll('[data-ai-suggestion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sendAdminAiMessage(btn.dataset.aiSuggestion);
    });
  });

  const form = container.querySelector('#form-admin-ai');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = container.querySelector('#admin-ai-input');
      if (input && input.value.trim()) {
        sendAdminAiMessage(input.value);
      }
    });
  }
}
