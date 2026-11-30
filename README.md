# Pinheiro Roberg Paraguassu Ponzi · proposta de site

Proposta da Concept Agência. HTML, CSS e JS estáticos. Não há build.

No ar: https://guleite.github.io/prpp-advogados/

## Rodar

Servidor local na porta 5201 (configuração `prpp-advogados` em `.claude/launch.json`).
Para pular a abertura animada: `index.html?sem-intro`.

## Onde trocar

| O quê | Onde |
|---|---|
| Número do WhatsApp | `assets/js/caminho.js`, constante `PRPP_WHATSAPP` |
| Destino extra do contato (CRM, planilha) | `assets/js/caminho.js`, constante `PRPP_LEAD_ENDPOINT` |
| Sala no América Office Tower | `index.html`, seção Contato, `[sala]` |
| E-mail | `index.html` e `privacidade.html`, `[e-mail de contato]` |
| OAB de Leonardo Pinheiro e Warllen Paraguassu | rodapé, `[nº]` |

## Publicação

GitHub Pages, branch `main`, raiz. `noindex` em todas as páginas e `robots.txt` bloqueando, por ser proposta.
Depois de editar CSS ou JS, aumente o `?v=` em `index.html`.
