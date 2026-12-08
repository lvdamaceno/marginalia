# Handoff — Marginália

> Documento de continuidade técnica para manutenção por desenvolvedores ou assistentes de IA. Última revisão: 8 de dezembro de 2026. Versão funcional: 3.1.0.

## 1. Projeto e objetivo

- Repositório: https://github.com/lvdamaceno/marginalia
- Site: https://lvdamaceno.github.io/marginalia/
- Branch de publicação: `main`, raiz do repositório, via GitHub Pages.
- Autor: Damaceno Tech — https://damacenotech.com.br/#.
- Apoio: https://github.com/sponsors/lvdamaceno.
- Biblioteca pessoal de 65 livros organizados em 10 etapas, voltada para clássicos, pensamento crítico, política e sociedade. Pode ser personalizada sem mudar a arquitetura.

### Restrições de projeto

1. Priorizar o celular: menu compacto, leitura confortável, campos grandes e navegação por toque. Manter desktop responsivo.
2. Manter a paleta original: papel claro (`#f7f5ef`), verde escuro (`#173b33`) em destaques, dourado e cards claros. Tema escuro é opcional, neutro, e escolhido pelo usuário.
3. Toda a aplicação deve permanecer estática, gratuita no GitHub Pages, sem backend, login, banco de dados, build obrigatório, API paga ou tokens embutidos no código. Exceção aprovada: a gravação usa um token do próprio usuário, salvo só no navegador dele.
4. Os dados de leitura ficam no GitHub, não no navegador. Apenas a preferência visual e o token podem persistir localmente. Com token, o site grava via API em `habito.json`, `lembrete.json`, `progresso.json`, `diario.json` e `metas.json`; sem token, nenhum controle de edição aparece (exceto na página Hábito).
5. Não modificar o acervo nem os registros pessoais sem solicitação. Não publicar anotações sensíveis em repositório público.
6. Manter PWA instalável, capas locais quando disponíveis, fallback de capa, links relativos (inclusive em forks/subdiretórios) e acessibilidade.

## 2. Mapa de arquivos

| Arquivo | Responsabilidade |
| --- | --- |
| [index.html](index.html) / [app.js](app.js) | Catálogo, cartões (minimizáveis), marcação de status e início de leitura, pesquisa, filtros, detalhes, compartilhamento, prompts e calculadora |
| [dashboard.html](dashboard.html) / [jornada.js](jornada.js) | Indicadores, metas, progresso, próximas leituras; também renderização das páginas de estudo |
| [diario.html](diario.html) | Diário, formulário de registro (em `jornada.js`) e guia de preenchimento |
| [mapa.html](mapa.html) | Mapa de conhecimento por temas |
| [linha-do-tempo.html](linha-do-tempo.html) | Cronologia das obras |
| [habito.html](habito.html) / [habito.js](habito.js) | Marcação diária, quadro de quadradinhos, relatórios e lembrete |
| [habito.json](habito.json), [lembrete.json](lembrete.json) | Dias marcados; horário, fuso e chave pública do push |
| [.github/workflows/lembrete.yml](.github/workflows/lembrete.yml), [scripts/lembrete.cjs](scripts/lembrete.cjs), [scripts/configurar-push.mjs](scripts/configurar-push.mjs) | Envio do lembrete (`web-push@3.6.7` só no workflow) e geração das chaves |
| [calculadora.html](calculadora.html) | Estimativa de duração por páginas e etapas |
| [personalizar.html](personalizar.html) / [personalizar.js](personalizar.js) | Prompt de IA e instruções de personalização com cópia local |
| [github.js](github.js) | Token, leitura e gravação pela API do GitHub |
| [dados.js](dados.js) | Carregamento/normalização dos dados e funções compartilhadas |
| [livros.js](livros.js) | Catálogo (`const BOOKS = [...];`) |
| [etapas.json](etapas.json) | Intervalos, nomes, rótulos e descrições das etapas |
| [progresso.json](progresso.json) | IDs dos livros Lido, Lendo e Reler; ausência = Pendente |
| [diario.json](diario.json) | Registros por livro, datas, avaliação, páginas, ideias e reflexões |
| [metas.json](metas.json) | Meta mensal/anual, páginas por dia e dias por semana |
| [estilo.css](estilo.css) | Estilos compartilhados, tema, impressão e regras responsivas |
| [menu.js](menu.js) | Menu expansível, estados ARIA, fechamento por Escape/link/toque externo; filtros recolhíveis |
| [tema.js](tema.js) | Alternância de tema claro/escuro |
| [manifest.webmanifest](manifest.webmanifest), [pwa.js](pwa.js), [sw.js](sw.js) | Identidade do PWA, instalação, service worker e funcionamento offline |
| `capas/`, `icons/`, `favicon.ico`, `favicon-32.png` | Imagens locais, logotipo e ícones |
| [scripts/validate.mjs](scripts/validate.mjs), [scripts/test.cjs](scripts/test.cjs) | Validação dos dados, sintaxe, links, cache e testes funcionais |
| [README.md](README.md), [CHANGELOG.md](CHANGELOG.md), [CONTRIBUTING.md](CONTRIBUTING.md) | Uso, histórico e contribuição |

## 3. Contrato dos dados

### Catálogo e etapas

Os IDs devem ser inteiros, únicos e consecutivos de 1 até N. Cada livro usa título, autor, resumo, capa (local ou vazia), link Amazon, metadados e campos de estudo. A dificuldade vai de 1 a 5, e as páginas são estimativas positivas. Os intervalos inclusivos de `etapas.json` devem cobrir todos os IDs sem lacunas ou sobreposição. Ao reorganizar IDs, revisar todas as referências em progresso e diário; não associar registros antigos a obras diferentes.

### Progresso, diário e metas

- `progresso.json`: objeto com arrays `lidos`, `reler`, `lendo`. Um ID não deve aparecer em mais de um array. Livros fora dos arrays ficam Pendente; Reler e Lendo ainda contam no restante da jornada.
- `diario.json`: objeto com `registros`, no máximo um por ID. Campos: `id`, `inicio`, `conclusao` (AAAA-MM-DD ou vazio), `avaliacao` (0–5), `paginasLidas`, `ideias`, `citacoes`, `concordo`, `discordo`, `reflexoes`, `relacoes`. Conclusão não pode anteceder início.
- `metas.json`: `mensal`, `anual`, `paginasPorDia` e `diasPorSemana` (1–7), inteiros positivos. Metas contam obras concluídas com status Lido e data dentro do período. A calculadora permite simular outras configurações sem persistir arquivos.
- Consulte o README para exemplos de preenchimento. Preserve o conteúdo existente ao editar.
- O site não chama serviços de IA: apenas gera texto de prompts para copiar e usar externamente.

## 4. Interface e PWA

- Cabeçalho comum em todas as oito páginas. `menu.js` usa os IDs `menu-toggle`, `main-menu`, `theme-toggle` e `install-app` (os dois últimos são usados por seus próprios scripts).
- Menores que 1240px: menu de toque com navegação fixa durante rolagem, expandido sob o cabeçalho. A partir de 1240px: navegação horizontal. Sem JavaScript, links permanecem visíveis.
- Menores que 768px: filtros avançados inicialmente fechados, hero compacto sem pilha de capas decorativa; foco na leitura. Cartões do catálogo reorganizados para textos em largura total nas telas pequenas.
- Preserve `aria-expanded`, `aria-controls`, `aria-current`, foco visível, teclado e contraste. Evite scroll horizontal da página. Permita zoom.
- O service worker usa cache versionado (`v24` na versão 3.1.0) e caminhos relativos ao escopo. A lista `SHELL` precisa incluir novos arquivos essenciais. Ao alterar recursos da aplicação, incremente a versão e confirme a instalação/atualização offline. Capas opcionais não podem impedir a instalação.
- Dados online são priorizados quando disponíveis, com fallback do cache offline. Não adicionar dependências remotas obrigatórias. Testar a atualização de PWA já instalado e os links em um subdiretório.

## 5. Desenvolvimento, teste e publicação

```sh
git clone https://github.com/lvdamaceno/marginalia.git
cd marginalia
python3 -m http.server 8000
```

Abra http://localhost:8000/ (não abra por `file://`). Não é necessário instalar dependências para servir o site.

```sh
node scripts/validate.mjs
node scripts/test.cjs
```

Validação automática: GitHub Actions, workflow **Validar Marginália**, em push/pull request. Validar antes de commitar e verificar o resultado do workflow a seguir. Commits na branch `main` acionam a publicação pelo GitHub Pages.

### Checklist de regressão

- [ ] Catálogo: todos os livros, capas/fallback, pesquisa, filtros, limpeza, links de etapas e links diretos por livro.
- [ ] Mobile em 320, 375, 390, 430 e 768 px: menu abre/fecha, página ativa, tema, instalação, sem corte/largura excedente, toque e textos legíveis.
- [ ] Desktop em 1280 e 1440 px: menu completo, catálogo e filtros sem sobreposição.
- [ ] Teclado: Tab, Escape, estado do botão e foco evidente.
- [ ] Diário, metas, dashboard, mapa, linha do tempo, calculadora e personalização.
- [ ] Tema claro e escuro; impressão/PDF; PWA novo e atualizado, online e offline.
- [ ] Atualizar README, CHANGELOG e este handoff quando arquitetura ou operação mudar.

## 6. Estado entregue e continuidade

- A versão 2.1.0 introduziu o menu mobile, filtros recolhíveis, áreas de toque maiores e cartões com resumo em largura confortável; sem alteração no catálogo, no progresso, no diário ou nas metas.
- Commit funcional: [7323222](https://github.com/lvdamaceno/marginalia/commit/73232225f4888b26eedea62e5b18f52f1125f048).
- [Validação automática do commit mobile](https://github.com/lvdamaceno/marginalia/actions/runs/48135128117): concluída com sucesso.
- A lógica de navegação foi exercitada com eventos simulados (abrir, Escape, toque externo, link, breakpoint, filtros e cache). A inspeção visual em aparelhos físicos/iOS e os testes de viewport do checklist continuam recomendados para a próxima revisão.
- Não há migração, infraestrutura adicional nem custo de hospedagem introduzido pela versão 2.1.0.

### Versão 2.2.0 — hábito de leitura

- Lembrete padrão às 20h (America/Sao_Paulo), verificado de hora em hora; secrets `VAPID_PRIVATE_KEY` (já criado) e `PUSH_SUBSCRIPTION`.
- Configurado e testado em 8/12/2026: gravação pela API e notificação push no aparelho do autor. O envio no horário agendado ainda não foi observado.

### Versão 2.3.0 — edição pelo site

- Status no acervo (`setBookStatus` em `dados.js`), formulário do diário e metas (`jornada.js`). Catálogo e etapas seguem editados no GitHub.
- Gravação coberta por testes com repositório simulado. Layout conferido a 375px no Chrome headless. Gravação testada pelo autor no aparelho com o token real em 8/12/2026.
- 2.4.0: botão **Comecei a ler** no acervo (`startReading` em `dados.js`).

### Versão 3.0.0 — Marginália

- Projeto, repositório e pasta renomeados (antes `biblioteca-jornada-intelectual`); logo e ícones novos, com fonte em `icons/logo.svg`.
- `github.js` e `tema.js` ainda leem as chaves antigas do `localStorage`.

### Versões 3.0.1 a 3.1.0 — ajustes de interface

- Ícone atual: marcador de página com a letra M; favicon em SVG (`icons/logo.svg`).
- Campos de data: CSS próprio para o iPhone, com a data centralizada (`estilo.css`).
- Acervo abre só os livros em **Lendo**, ou o primeiro da lista (`render` e `collapseToggle` em `app.js`); impressão mostra tudo.
- Controles de edição exigem token salvo no navegador ou app; ao trocar de aparelho ou reinstalar, salvar de novo na página Hábito.

## 7. Pendências

- Lembrete: o secret `PUSH_SUBSCRIPTION` é anterior à mudança de endereço. Reativar em **Hábito → Ativar neste aparelho** e atualizar o secret; testar em Actions.
- Observar um envio do lembrete no horário agendado.
- [Issue #2](https://github.com/lvdamaceno/marginalia/issues/2): proteger os dados pessoais (proposta: repositório privado). Aguarda decisão do autor; não implementar sem pedido.

Para dar continuidade, leia este arquivo e o README, consulte o estado atual de `main`, preserve os registros pessoais e aplique mudanças pequenas e verificáveis. Não recrie o projeto do zero.
