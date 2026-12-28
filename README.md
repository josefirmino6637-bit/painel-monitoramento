# 📡 Painel de Monitoramento

![Tela do projeto](print-tela.png)

![Tela do projeto](docs/screenshot.svg)

Painel que mostra serviços e equipamentos de TI **online, offline ou em alerta**, com histórico de eventos — do jeito que uma equipe de suporte acompanha a infraestrutura no dia a dia.

## O que ele faz

- **Resumo no topo:** total monitorado, quantos estão online, offline e em alerta.
- **Alerta visual destacado** quando algo está offline, dizendo o nome do item que caiu.
- **Lista de itens monitorados:** servidor, computador, impressora, roteador e sistema, cada um com status, endereço/IP fictício, tempo de resposta e horário da última verificação. Quem está offline aparece primeiro.
- **Botão "Verificar agora":** simula uma nova checagem — os status podem mudar (algo pode cair, voltar ou ficar lento), o horário e o tempo de resposta são atualizados.
- **Histórico de eventos:** registro com horário de quando algo caiu, voltou ou entrou em alerta.
- **Cadastrar e remover** itens do monitoramento.
- **Busca e filtro por status** (online / offline / em alerta).
- **Restaurar dados de exemplo** a qualquer momento.

## Tecnologias

- HTML, CSS e JavaScript puro (sem biblioteca).
- Dados guardados no navegador com `localStorage`.
- Layout responsivo, azul/branco, pensado para celular e computador.

## Como usar

Abra a [demonstração online](https://josefirmino6637-bit.github.io/painel-monitoramento/) ou o `index.html` no navegador. Clique em **"Verificar agora"** algumas vezes e veja os status mudarem e o histórico crescer. Cadastre um item novo no formulário e teste a busca e o filtro.

## Limitação honesta

Este é um projeto de **estudo e portfólio**: é uma **simulação**. Os dados são fictícios, ficam só no navegador (`localStorage`) e **nenhuma checagem real de rede é feita** — o botão "Verificar agora" sorteia mudanças plausíveis de status.

O próximo passo, numa versão real, seria checar os equipamentos de verdade pela rede (ping/HTTP) ou por uma API de monitoramento, com um servidor guardando o histórico para toda a equipe ver o mesmo painel.
