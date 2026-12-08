# Pathway Logbook — contexto para o Claude Code

## O que é
Aplicação web pessoal do Raul Sousa para conduzir o "curso internacional extraoficial" dele: um programa
executivo próprio, gratuito e online, de 22 semanas (7/dez/2026 a 7/mai/2027), com a mesma forma de cinco
módulos de um programa presencial de escola de negócios que custa US$ 35.500 e que ele não vai custear agora.
O app é o lugar onde ele registra as sessões diárias, marca conteúdo concluído, publica entregáveis e guarda
as notas de coaching. Programa completo e raciocínio: `docs/PROGRAM.md`.

## Quem usa e por quê
- Raul lidera tecnologia de Open Platform e BaaS em um banco Tier-1 no Brasil e mira cargos de VP/CTO
  internacionais em cerca de 3 anos.
- Lacunas que o programa ataca: inglês executivo, narrativa de P&L, linguagem de board, rede internacional.
- Disponibilidade: 1h por dia útil com foco total + 2h em fins de semana alternados (cerca de 126h líquidas).
- Ele tem aulas diárias de inglês; a nota diária em inglês do app vira a pauta da aula.
- Usa principalmente celular e iPad. Mobile vem primeiro.
- Conversa em português do Brasil. A interface do app é em inglês de propósito (imersão). Não traduzir a
  interface sem ele pedir.

## Estado atual (7/dez/2026)
- Funciona: três abas (Today, Route, Logbook) mais Settings na engrenagem; edição por leg ("Edit this leg"),
  tema auto/claro/escuro, backup por exportar/importar JSON, persistência em `localStorage`.
- Today é um passo a passo: painel com o que estudar no dia, registrar o tempo, escrever a nota. A faixa da
  semana (7 dias) escolhe o dia. Route lista as cinco legs; a página de cada leg junta estudo, entregável,
  coaching e conversa com executivo. Logbook mostra o histórico por semana e copia as notas para o professor.
- Verificado em Chromium headless, 390px e 1200px, temas claro e escuro, sem erros de console.
- Repositório: https://github.com/ramasousa/pathway-logbook (branch `main`).
- Publicado no Vercel (time velo-ai, projeto `pathway-logbook`): https://pathway-logbook.vercel.app. Cada push
  na `main` publica.

## Arquitetura
- Um único `index.html` com CSS e JS inline, sem build e sem dependências. Fontes auto-hospedadas em `fonts/`.
- Estado em um objeto `S`, salvo em `localStorage` na chave `pathway.logbook.v1`. Estado de interface em `U`.
- Renderização: funções `viewToday/viewRoute/viewLeg/viewLog/viewSettings` devolvem strings HTML; `render()`
  troca o `innerHTML` de `#view`. `brief(d)` traduz o plano do dia em texto para o painel de Today.
- `journey[i]` e `forums[i]` pertencem à leg `i` e aparecem na página dela.
- Eventos por delegação no `document`: `data-act` (cliques), `data-bind="caminho.no.estado"` (inputs; grava
  sem re-renderizar para não perder o foco), `data-rerender` (grava e re-renderiza no `change`).
- Conteúdo inicial do programa em `defaults()`. O usuário edita tudo pelo app; `defaults()` só vale para
  quem começa do zero ou usa "Reset everything".

### Modelo de dados
```
S = {
  v: 1,
  meta: { owner, start: 'YYYY-MM-DD' (uma segunda-feira), weeks: 22, target: 126, theme, holidays: [] },
  log:  { 'YYYY-MM-DD': { mins, note } },
  modules: [{ id, title, weeks: [de, até], thesis,
              items: [{ id, title, src, url, hours, done }],
              deliverable: { title, status: 'todo'|'draft'|'published', url } }],
  journey: [{ id, title, how, notes, commit, done }],        // 5 exercícios de coaching
  forums:  [{ id, who, date, questions, takeaways, done }]   // 5 conversas com executivos
}
```
Ao mudar o formato, subir `v` e acrescentar um passo em `migrate()` (usada por `load()` e pela importação
de backup); nunca descartar o progresso salvo. Importar sobre progresso existente pede confirmação.

### Regras de calendário (`planFor`)
- Semana n = dias desde `meta.start` / 7 + 1. Módulos ocupam as semanas 1–5, 6–9, 10–15, 16–18, 19–22.
- Segunda a quinta: estudo, 60 min. Sexta: semanas ímpares "Apply", pares "Coaching".
- Fim de semana longo (2h de escrita do entregável) depois das semanas pares.
- Feriados de `meta.holidays` não contam como sessão planejada e não quebram a sequência.

## Direção de design (não usar o design system Velo.ai)
Pedido do Raul: zelo e layout "nível C-Level Big Tech", identidade própria. A primeira versão (caixas brancas
com borda sobre fundo cinza, grade de 22 semanas, botão Edit global, aba Journey só de formulários) foi
rejeitada por ele em 7/dez como "anos 2000" e difícil de entender. Não voltar a isso.
- Uma coisa por tela, e a tela diz o que fazer em seguida. Sem caixas com borda: página limpa, espaço e
  fios finos só em listas. O único bloco de destaque é o painel escuro da sessão do dia.
- Alvos de toque de 44px ou mais; ações principais em botão largo.
- Conceito: diário de bordo de piloto. Horas logadas, cinco "legs", a rota das 22 semanas como herói da tela.
  Vem da fala dele de "alçar esses voos". Manter o conceito sóbrio, sem ilustrações de avião.
- Cores: fundo `#FFFFFF`, ink `#10222E`, superfície `#F1F4F7`, linha `#DDE4EA`, azul de curso `#1D5FD1`,
  âmbar `#B87400` (hoje e pendências), verde `#1E7A55` (feito). Tema escuro definido nas variáveis CSS.
- Tipos: Bricolage Grotesque (títulos, levemente condensado) e Instrument Sans (texto). Numerais tabulares.
- Evitar: creme com serifada e terracota, rótulos em caixa alta, fonte mono para rótulos, cartões idênticos
  com sombra, setas em botões, animações de entrada. Movimento só em resposta a uma ação.
- Texto da interface: frases simples, sentence case, o botão diz o que acontece.
- Sem logos nem nomes de escolas de negócios como marca. O rodapé de Settings declara que o programa é
  independente e não dá certificado; manter.

## Próximos passos combinados ou oferecidos
1. Sincronização entre aparelhos (celular e iPad). Proposta: Supabase com login por magic link, uma tabela
   `logbooks(user_id, state jsonb, updated_at)` com RLS por usuário, `localStorage` como cache offline e
   resolução "última gravação vence". O Raul ainda não confirmou.
2. Ideias ainda não pedidas: PWA instalável, lembrete diário, tela de revisão de cada leg.

## Perguntas em aberto com o Raul
- As 2h de fim de semana são no total (assumido) ou por dia?
- Começar em 7/dez (assumido) ou em 4/jan? A data já é editável em Settings.
- Manter "Digital e AI" fora do estudo do módulo 1 (assumido, por ser a prática diária dele)?
- Nomes para as cinco conversas com executivos.

## Regras de trabalho
- Não inserir dados internos do banco no app nem nos entregáveis: só números públicos ou fictícios.
- Links de cursos: várias páginas foram achadas por busca, não abertas uma a uma, e alguns itens são
  indicação de memória (ver `docs/PROGRAM.md`). Confirmar antes de afirmar que algo é gratuito.
- Depois de qualquer mudança de interface, rodar a verificação e olhar as capturas:
  ```
  python3 -m http.server 8765 &
  node scripts/check.js http://localhost:8765/index.html [pasta-das-capturas]   # requer Playwright para Node
  ```
  O script sai com código 1 se houver erro de console ou verificação falha (persistência, importação de
  backup com confirmação, migração, rolagem lateral).
