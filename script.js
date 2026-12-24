"use strict";

// Painel de Monitoramento — simulação de estudo/portfólio.
// Os status são simulados no navegador; nenhuma checagem real de rede é feita.

const CHAVE_ITENS = "painel-monitoramento-itens";
const CHAVE_EVENTOS = "painel-monitoramento-eventos";
const CHAVE_VERIFICACAO = "painel-monitoramento-ultima-verificacao";
const MAX_EVENTOS = 50;

const ICONES_TIPO = {
  "Servidor": "🖥️",
  "Computador": "💻",
  "Impressora": "🖨️",
  "Roteador": "📶",
  "Sistema": "🧩"
};

const ROTULOS_STATUS = {
  online: "🟢 Online",
  offline: "🔴 Offline",
  alerta: "🟠 Em alerta"
};

function agora() {
  return new Date().toISOString();
}

function formatarHorario(iso) {
  if (!iso) return "—";
  const data = new Date(iso);
  return data.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  });
}

function itensExemplo() {
  const base = Date.now();
  const minutosAtras = (min) => new Date(base - min * 60000).toISOString();
  return [
    { id: 1, nome: "Servidor de arquivos", tipo: "Servidor", endereco: "192.168.0.10", status: "online", respostaMs: 12, ultimaVerificacao: minutosAtras(2) },
    { id: 2, nome: "Servidor de e-mail", tipo: "Servidor", endereco: "192.168.0.11", status: "online", respostaMs: 28, ultimaVerificacao: minutosAtras(2) },
    { id: 3, nome: "Roteador principal", tipo: "Roteador", endereco: "192.168.0.1", status: "online", respostaMs: 4, ultimaVerificacao: minutosAtras(2) },
    { id: 4, nome: "Impressora do financeiro", tipo: "Impressora", endereco: "192.168.0.50", status: "alerta", respostaMs: 640, ultimaVerificacao: minutosAtras(2) },
    { id: 5, nome: "Computador da recepção", tipo: "Computador", endereco: "192.168.0.101", status: "online", respostaMs: 18, ultimaVerificacao: minutosAtras(2) },
    { id: 6, nome: "Sistema de ponto", tipo: "Sistema", endereco: "ponto.empresa.local", status: "offline", respostaMs: null, ultimaVerificacao: minutosAtras(2) },
    { id: 7, nome: "Notebook da diretoria", tipo: "Computador", endereco: "192.168.0.120", status: "online", respostaMs: 35, ultimaVerificacao: minutosAtras(2) }
  ];
}

function eventosExemplo() {
  const base = Date.now();
  const minutosAtras = (min) => new Date(base - min * 60000).toISOString();
  return [
    { id: 3, tipo: "caiu", mensagem: "🔴 Sistema de ponto ficou offline (sem resposta).", horario: minutosAtras(14) },
    { id: 2, tipo: "alerta", mensagem: "🟠 Impressora do financeiro em alerta: resposta lenta (640 ms).", horario: minutosAtras(31) },
    { id: 1, tipo: "voltou", mensagem: "🟢 Servidor de e-mail voltou a responder.", horario: minutosAtras(58) }
  ];
}

function carregar(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return padrao();
    const dados = JSON.parse(bruto);
    return Array.isArray(dados) ? dados : padrao();
  } catch (erro) {
    return padrao();
  }
}

let itens = carregar(CHAVE_ITENS, itensExemplo);
let eventos = carregar(CHAVE_EVENTOS, eventosExemplo);
let ultimaVerificacaoGeral = localStorage.getItem(CHAVE_VERIFICACAO) || null;

function salvar() {
  localStorage.setItem(CHAVE_ITENS, JSON.stringify(itens));
  localStorage.setItem(CHAVE_EVENTOS, JSON.stringify(eventos.slice(0, MAX_EVENTOS)));
  if (ultimaVerificacaoGeral) {
    localStorage.setItem(CHAVE_VERIFICACAO, ultimaVerificacaoGeral);
  }
}

function registrarEvento(tipo, mensagem) {
  eventos.unshift({ id: Date.now() + Math.random(), tipo, mensagem, horario: agora() });
  eventos = eventos.slice(0, MAX_EVENTOS);
}

function escaparHtml(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizar(texto) {
  return String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const el = (id) => document.getElementById(id);

function renderizar() {
  const total = itens.length;
  const online = itens.filter((i) => i.status === "online").length;
  const offline = itens.filter((i) => i.status === "offline");
  const alerta = itens.filter((i) => i.status === "alerta").length;

  el("total-itens").textContent = total;
  el("total-online").textContent = online;
  el("total-offline").textContent = offline.length;
  el("total-alerta").textContent = alerta;

  const caixaAlerta = el("alerta-offline");
  if (offline.length > 0) {
    caixaAlerta.hidden = false;
    caixaAlerta.textContent = "⚠️ ATENÇÃO: " + offline.map((i) => i.nome).join(", ") +
      (offline.length === 1 ? " está offline!" : " estão offline!");
  } else {
    caixaAlerta.hidden = true;
    caixaAlerta.textContent = "";
  }

  el("ultima-verificacao").textContent = ultimaVerificacaoGeral
    ? "Última verificação: " + formatarHorario(ultimaVerificacaoGeral)
    : "Nenhuma verificação feita ainda nesta sessão.";

  const busca = normalizar(el("busca").value);
  const filtroStatus = el("filtro-status").value;
  const visiveis = itens.filter((item) => {
    const combinaBusca = !busca ||
      normalizar(item.nome).includes(busca) ||
      normalizar(item.tipo).includes(busca) ||
      normalizar(item.endereco).includes(busca);
    const combinaStatus = !filtroStatus || item.status === filtroStatus;
    return combinaBusca && combinaStatus;
  });

  el("contador").textContent = "Mostrando " + visiveis.length + " de " + total + " item(ns).";

  const lista = el("lista-itens");
  if (visiveis.length === 0) {
    lista.innerHTML = '<p class="vazio">Nenhum item encontrado. Ajuste a busca ou cadastre um item abaixo.</p>';
  } else {
    const ordem = { offline: 0, alerta: 1, online: 2 };
    lista.innerHTML = visiveis
      .slice()
      .sort((a, b) => ordem[a.status] - ordem[b.status] || a.nome.localeCompare(b.nome, "pt-BR"))
      .map((item) => {
        const resposta = item.status === "offline" || item.respostaMs == null
          ? "sem resposta"
          : item.respostaMs + " ms";
        return `
        <article class="item status-${item.status}">
          <h3>${ICONES_TIPO[item.tipo] || "📟"} ${escaparHtml(item.nome)}
            <span class="selo selo-${item.status}">${ROTULOS_STATUS[item.status]}</span>
          </h3>
          <p class="detalhes">
            ${escaparHtml(item.tipo)}${item.endereco ? " · " + escaparHtml(item.endereco) : ""}<br>
            Tempo de resposta: <strong>${resposta}</strong><br>
            Última verificação: ${formatarHorario(item.ultimaVerificacao)}
          </p>
          <div class="acoes-item">
            <button type="button" class="botao-excluir" data-remover="${item.id}">🗑️ Remover</button>
          </div>
        </article>`;
      })
      .join("");
  }

  const listaEventos = el("lista-eventos");
  if (eventos.length === 0) {
    listaEventos.innerHTML = '<p class="vazio">Nenhum evento registrado ainda. Clique em "Verificar agora".</p>';
  } else {
    listaEventos.innerHTML = eventos
      .slice(0, 20)
      .map((evento) => `
        <div class="evento evento-${escaparHtml(evento.tipo)}">
          ${escaparHtml(evento.mensagem)}
          <time>${formatarHorario(evento.horario)}</time>
        </div>`)
      .join("");
  }
}

// Simula uma nova checagem: cada status pode mudar de forma plausível.
// - online: quase sempre continua online; às vezes entra em alerta (lento) ou cai.
// - alerta: pode normalizar, continuar lento ou cair.
// - offline: pode voltar ou continuar fora.
function simularChecagem(item) {
  const sorteio = Math.random();
  let novoStatus = item.status;
  if (item.status === "online") {
    if (sorteio < 0.08) novoStatus = "offline";
    else if (sorteio < 0.20) novoStatus = "alerta";
  } else if (item.status === "alerta") {
    if (sorteio < 0.45) novoStatus = "online";
    else if (sorteio < 0.60) novoStatus = "offline";
  } else if (item.status === "offline") {
    if (sorteio < 0.40) novoStatus = "online";
    else if (sorteio < 0.50) novoStatus = "alerta";
  }

  item.ultimaVerificacao = agora();
  if (novoStatus === "offline") {
    item.respostaMs = null;
  } else if (novoStatus === "alerta") {
    item.respostaMs = 400 + Math.round(Math.random() * 800);
  } else {
    item.respostaMs = 3 + Math.round(Math.random() * 60);
  }

  if (novoStatus !== item.status) {
    if (novoStatus === "offline") {
      registrarEvento("caiu", "🔴 " + item.nome + " ficou offline (sem resposta).");
    } else if (novoStatus === "alerta") {
      registrarEvento("alerta", "🟠 " + item.nome + " em alerta: resposta lenta (" + item.respostaMs + " ms).");
    } else {
      registrarEvento("voltou", "🟢 " + item.nome + " voltou a responder (" + item.respostaMs + " ms).");
    }
    item.status = novoStatus;
  }
}

el("botao-verificar").addEventListener("click", () => {
  const botao = el("botao-verificar");
  botao.disabled = true;
  botao.textContent = "⏳ Verificando...";
  setTimeout(() => {
    itens.forEach(simularChecagem);
    ultimaVerificacaoGeral = agora();
    salvar();
    renderizar();
    botao.disabled = false;
    botao.textContent = "🔄 Verificar agora";
  }, 700);
});

el("form-item").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const nome = el("nome").value.trim();
  if (!nome) return;
  const novo = {
    id: Date.now(),
    nome,
    tipo: el("tipo").value,
    endereco: el("endereco").value.trim(),
    status: "online",
    respostaMs: 3 + Math.round(Math.random() * 60),
    ultimaVerificacao: agora()
  };
  itens.push(novo);
  registrarEvento("voltou", "🟢 " + novo.nome + " entrou no monitoramento e está online (" + novo.respostaMs + " ms).");
  salvar();
  evento.target.reset();
  renderizar();
});

el("lista-itens").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-remover]");
  if (!botao) return;
  const id = Number(botao.dataset.remover);
  const item = itens.find((i) => i.id === id);
  if (!item) return;
  if (!confirm('Remover "' + item.nome + '" do monitoramento?')) return;
  itens = itens.filter((i) => i.id !== id);
  registrarEvento("alerta", "🗑️ " + item.nome + " foi removido do monitoramento.");
  salvar();
  renderizar();
});

el("busca").addEventListener("input", renderizar);
el("filtro-status").addEventListener("change", renderizar);

el("botao-restaurar").addEventListener("click", () => {
  if (!confirm("Restaurar os dados de exemplo? Os itens e eventos atuais serão substituídos.")) return;
  itens = itensExemplo();
  eventos = eventosExemplo();
  ultimaVerificacaoGeral = null;
  localStorage.removeItem(CHAVE_VERIFICACAO);
  salvar();
  renderizar();
});

salvar();
renderizar();
