# Biblioteca — Jornada Intelectual

Uma biblioteca estática, mobile first e personalizável, com 65 livros em 10 etapas de leitura. Projeto em HTML, CSS e JavaScript puro, sem backend, banco de dados, API paga ou dependências de build. Hospedagem no GitHub Pages e suporte PWA.

**[Acessar a biblioteca](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/)** · [Minha jornada](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/dashboard.html) · [Diário](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/diario.html)

## Atalhos para editar no GitHub

Status, diário e metas também podem ser marcados pelo próprio site, sem editar JSON: veja [Marcar pelo site](#marcar-pelo-site-sem-editar-json).

| Arquivo | O que alterar | Edição direta |
| --- | --- | --- |
| [`progresso.json`](progresso.json) | Status dos livros | [Editar progresso](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/progresso.json) |
| [`diario.json`](diario.json) | Datas, notas e reflexões | [Editar diário](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/diario.json) |
| [`metas.json`](metas.json) | Ritmo e metas de leitura | [Editar metas](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/metas.json) |
| [`livros.js`](livros.js) | Catálogo, capas e metadados | [Editar livros](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/livros.js) |
| [`etapas.json`](etapas.json) | Divisão das etapas (sem editar JS) | [Editar etapas](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/etapas.json) |
| [`estilo.css`](estilo.css) | Aparência e cores | [Editar estilos](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/estilo.css) |
| [`index.html`](index.html) | Página inicial | [Editar página](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/index.html) |
| [`personalizar.html`](personalizar.html) | Guia e prompt de IA | [Editar guia](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/personalizar.html) |

Se estiver num fork, abra o arquivo pela primeira coluna e clique no lápis no seu próprio repositório. Os links de edição direta apontam para o original.

## Prévia

![Página inicial da biblioteca](docs/imagens/biblioteca-home.webp)

![Catálogo, filtros e progresso de leitura](docs/imagens/biblioteca-catalogo.webp)

*Capturas da versão anterior; a versão 2.0 acrescenta os recursos descritos abaixo.*

## Conheça as páginas da versão 2.0

| Página | O que você pode fazer |
| --- | --- |
| [Explorar acervo](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/) | Navegar, pesquisar e filtrar os 65 livros por etapa, status, dificuldade, gênero, tema e avaliação; abrir informações e perguntas de reflexão. |
| [Minha jornada](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/dashboard.html) | Ver indicadores de leitura, metas mensal e anual, próxima obra recomendada e progresso por etapa. Inclui instruções para configurar metas. |
| [Diário](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/diario.html) | Consultar registros, datas, notas, citações, ideias e reflexões; filtrar por livro e consultar o guia de preenchimento. |
| [Mapa do conhecimento](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/mapa.html) | Explorar áreas, livros, autores, conceitos e conexões calculadas por temas compartilhados. |
| [Linha do tempo](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/linha-do-tempo.html) | Consultar as obras em ordem histórica, com filtro por etapa. |
| [Calculadora](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/calculadora.html) | Estimar o tempo total e por etapa, com base nas páginas e no ritmo de leitura. |
| [Hábito](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/habito.html) | Marcar se leu em cada dia, ver o quadro anual e relatórios, e configurar o lembrete diário. |
| [Personalizar lista](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/personalizar.html) | Copiar um prompt para gerar uma biblioteca própria com IA e ver como configurar os arquivos no GitHub. |

## Uso no celular

- Menu superior compacto e fixo durante a rolagem, com acesso a todas as páginas, ao tema e à instalação PWA quando disponível. Toque em **Menu** para abrir ou fechar a navegação.
- Catálogo com capas, informações e resumos em largura confortável; botões e campos maiores para toque e filtros avançados recolhíveis em **Mais filtros**.
- Dashboard, diário, mapa, linha do tempo, calculadora e guia de personalização adaptados a telas pequenas. Em telas largas, o menu completo continua disponível.
- A aparência original, os dados no GitHub e o funcionamento offline continuam preservados.

## Recursos

- Catálogo com capas locais, resumos, buscas na Amazon Brasil, data de referência, origem, gênero, temas, dificuldade, motivo da leitura e perguntas.
- Filtros por etapa, título, autor, status, dificuldade, gênero, tema e avaliação.
- Dashboard: progresso, páginas, metas, leitura atual, próxima obra e prazo estimado.
- Diário de leitura, mapa dos conceitos e linha do tempo.
- Calculadora por páginas cadastradas, com média configurável para livros sem páginas.
- Prompt de estudo com IA e compartilhamento individual por link.
- Impressão ou PDF usando a função nativa do navegador; os filtros selecionados definem a lista impressa.
- Tema claro/escuro (só a preferência visual é armazenada localmente).
- Guia de personalização por IA, recursos offline PWA e validação automática.

### Como usar os recursos do acervo

- **Mais sobre esta leitura:** abra os detalhes de um livro para consultar metadados, motivo da leitura e perguntas de reflexão. A dificuldade é uma indicação editorial de 1 a 5.
- **Estudar com IA:** copie o prompt preparado para aquela obra e cole no serviço de IA de sua escolha. O site não envia informações a nenhum modelo.
- **Compartilhar:** use o compartilhamento do navegador ou copie o endereço direto do livro.
- **Imprimir / salvar PDF:** aplique os filtros desejados, clique no botão e selecione **Salvar como PDF** na janela de impressão.
- **Tema:** o visual claro original é o padrão. O botão de tema permite ativar manualmente o modo escuro; a preferência fica no navegador.

## Marcar pelo site (sem editar JSON)

A configuração é feita uma vez em cada aparelho. Você precisa de um *token* do GitHub, uma chave que autoriza o site a gravar no seu repositório.

### 1. Criar o token

1. Entre na sua conta do GitHub e abra [Fine-grained tokens → Generate new token](https://github.com/settings/personal-access-tokens/new).
2. Em **Token name**, escreva algo como `biblioteca`.
3. Em **Expiration**, escolha a validade. Quando vencer, crie outro e repita o passo 2 abaixo.
4. Em **Repository access**, escolha **Only select repositories** e marque somente o repositório da biblioteca.
5. Em **Permissions → Repository permissions**, defina **Contents** como **Read and write**. Não marque mais nada.
6. Clique em **Generate token** e copie o texto. Ele é mostrado uma única vez.

### 2. Salvar no aparelho

1. Abra a página [Hábito](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/habito.html).
2. No fim da página, em **Acesso ao GitHub**, toque em **Configurar token**.
3. Cole o token e toque em **Salvar token**. Deve aparecer **Token salvo neste aparelho**.

No iPhone, se você usa o app instalado na tela de início, salve o token dentro do app: ele não compartilha os dados com o Safari.

### 3. Marcar

| O que marcar | Onde | Como |
| --- | --- | --- |
| Início da leitura | Explorar acervo | No cartão, ajuste **Dia em que comecei** (vem com hoje) e toque em **Comecei a ler**. O livro passa a **Lendo** e a data vai para o diário. Numa releitura, a conclusão antiga é limpa. |
| Status do livro | Explorar acervo | No cartão do livro, escolha em **Marcar como**: Pendente, Lendo, Lido ou Reler. Salva na hora. |
| Datas, páginas, nota e anotações | Diário | Em **Escrever no diário**, escolha o livro, preencha e toque em **Salvar registro**. Para alterar, use **Editar registro**. |
| Metas e ritmo | Minha jornada | Em **Metas de leitura**, ajuste os números e toque em **Salvar metas**. |
| Dias lidos e horário do lembrete | Hábito | **✓ Li** / **✕ Não li** e **Salvar horário**. |

- Ao marcar **Lendo** ou **Lido**, a data de início ou conclusão é preenchida no diário, se estiver vazia. Numa releitura, ajuste as datas no formulário para ela contar na meta atual.
- Cada gravação vira um commit na branch `main`. O aparelho com token vê a mudança na hora; os demais, depois que o GitHub Pages republicar.
- O catálogo (`livros.js`) e as etapas (`etapas.json`) continuam sendo editados no GitHub.

### Segurança

- O repositório é público: tudo o que você salvar, inclusive anotações e histórico, fica visível.
- O token fica no `localStorage` do navegador, compartilhado com todos os sites em `<usuário>.github.io`. Não use em aparelho de terceiros.
- Para retirar o acesso, toque em **Remover deste aparelho** na página Hábito. Se perder o aparelho, [revogue o token no GitHub](https://github.com/settings/personal-access-tokens).
- Em um fork, crie o token para o seu repositório e abra o site pelo seu endereço do GitHub Pages.

## Guia rápido: como registrar uma leitura

O caminho mais simples é [marcar pelo site](#marcar-pelo-site-sem-editar-json). Sem token, edite os arquivos direto no GitHub:

1. Encontre no acervo o número do livro (por exemplo, 01).
2. Abra [progresso.json](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/progresso.json) e mova o ID para `lendo`.
3. Abra [diario.json](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/diario.json), adicione um registro com o mesmo ID e preencha a data de início e as páginas já lidas.
4. Atualize o diário conforme avança. Ao concluir, preencha a data de conclusão, a avaliação se desejar e mova o ID para `lidos` em `progresso.json`.
5. Abra **Minha jornada** para acompanhar as metas, o tempo restante e o progresso.

Em cada edição no GitHub, clique em **Commit changes**, confirme na branch `main` e aguarde a publicação. Se estiver trabalhando em um fork, edite os arquivos do seu repositório. Os JSONs são a fonte de verdade; o site só grava neles quando há um token salvo no aparelho.

## Hábito diário e lembrete

A página **Hábito** grava cada dia em [`habito.json`](habito.json) pela API do GitHub, usando o [token configurado no aparelho](#marcar-pelo-site-sem-editar-json). Como o repositório é público, o histórico também é.

Para ativar o lembrete (padrão: 20h de Brasília):

1. No computador, com o `gh` autenticado: `node scripts/configurar-push.mjs`; depois faça commit e push de `lembrete.json`.
2. No aparelho, abra **Hábito** e toque em **Ativar neste aparelho** (no iPhone, instale antes o app na tela de início).
3. Salve o texto gerado no secret `PUSH_SUBSCRIPTION` do repositório.
4. Teste em **Actions → Lembrete de leitura → Run workflow**.

O agendamento do GitHub pode atrasar, e é desativado após 60 dias sem atividade em repositórios públicos.

## Como controlar o status dos livros

Edite `progresso.json`:

```json
{
  "lidos": [],
  "reler": [1, 2, 3, 4],
  "lendo": []
}
```

| Status | Configuração |
| --- | --- |
| Lido | ID em `lidos` |
| Lendo | ID em `lendo` |
| Reler | ID em `reler` |
| Pendente | ID ausente das três listas |

Quando começar a reler o primeiro livro, mova seu ID de `reler` para `lendo`:

```json
{
  "lidos": [],
  "reler": [2, 3, 4],
  "lendo": [1]
}
```

Ao concluir, mova-o para `lidos`:

```json
{
  "lidos": [1],
  "reler": [2, 3, 4],
  "lendo": []
}
```

Os exemplos são ilustrativos; preserve os demais IDs do seu arquivo. Um ID não pode aparecer em mais de uma lista. Releituras e livros em andamento ainda contam como trabalho a fazer nesta jornada, até serem concluídos.

Para salvar, clique no lápis, edite o JSON, clique em **Commit changes** e publique na branch `main`. Aguarde o GitHub Pages. O progresso nunca fica salvo no navegador.

## Diário de leitura

Edite `diario.json`. O arquivo começa vazio, sem anotações fictícias. Exemplo (substitua pelos dados reais):

```json
{
  "registros": [
    {
      "id": 1,
      "inicio": "2026-12-08",
      "conclusao": "",
      "avaliacao": 0,
      "paginasLidas": 20,
      "ideias": ["Uma ideia que quero investigar"],
      "citacoes": [],
      "concordo": "",
      "discordo": "",
      "reflexoes": "",
      "relacoes": []
    }
  ]
}
```

### Campos do diário

| Campo | Como preencher |
| --- | --- |
| `id` | Número do livro no catálogo, sem zeros à esquerda. Um registro por ID. |
| `inicio` | Data de início no formato AAAA-MM-DD; `""` se não souber. |
| `conclusao` | Data de término no mesmo formato; `""` enquanto estiver lendo. |
| `avaliacao` | Número inteiro de 1 a 5; 0 significa sem nota. |
| `paginasLidas` | Total acumulado de páginas lidas na edição escolhida. |
| `ideias` | Lista de ideias principais. |
| `citacoes` | Lista de citações curtas ou referências, indicando página se possível. |
| `concordo` / `discordo` | Textos sobre concordâncias e discordâncias. |
| `reflexoes` | Texto livre com reflexões pessoais. |
| `relacoes` | Lista de relações com outras leituras ou experiências. |

Para adicionar outro livro, acrescente um novo objeto dentro de `registros`, separado por vírgula do anterior; não substitua os registros existentes. Para atualizar o progresso de um livro, edite o objeto que já possui seu ID. Use `[]` para listas vazias, `""` para textos ainda não preenchidos e números sem aspas.

Ao terminar uma obra, marque-a como Lido no progresso e preencha a data de conclusão no diário. As metas anuais e mensais contam os registros de livros com status Lido e datas no período. As páginas lidas usam a estimativa do catálogo ou o progresso registrado; não são uma medição de páginas realmente lidas sem registros.

**Privacidade:** o repositório e o site são públicos. Não coloque dados pessoais sensíveis ou anotações privadas nos JSONs. Todo dado publicado e seu histórico podem ficar visíveis.

## Metas e calculadora

`metas.json` tem valores iniciais ajustáveis:

```json
{
  "mensal": 1,
  "anual": 12,
  "paginasPorDia": 20,
  "diasPorSemana": 7
}
```

| Campo | Significado |
| --- | --- |
| `mensal` | Quantidade desejada de livros concluídos por mês. |
| `anual` | Quantidade desejada de livros concluídos no ano. |
| `paginasPorDia` | Páginas por dia de leitura, usadas no dashboard e na calculadora. |
| `diasPorSemana` | Dias de leitura na semana (1 a 7). |

Por exemplo, para definir a meta de 2 livros por mês e 24 por ano, lendo 30 páginas em cinco dias da semana:

```json
{
  "mensal": 2,
  "anual": 24,
  "paginasPorDia": 30,
  "diasPorSemana": 5
}
```

Use números inteiros positivos. As metas mensal e anual são independentes. Os valores no arquivo são os padrões persistentes; alterações feitas somente na calculadora são simulações e não modificam o GitHub.

A calculadora soma páginas estimadas das obras, descontando o que já foi registrado para livros em andamento quando calcula o restante da jornada. A média informada serve como fallback para obras sem páginas cadastradas. A duração considera dias de leitura por semana. Não há cobrança nem serviços externos para o cálculo.

## Personalizar a biblioteca

Abra **[Personalizar lista](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/personalizar.html)** para copiar um prompt completo e gerar os arquivos com uma IA de sua preferência. O site não faz chamadas a uma IA: apenas fornece prompts que você pode levar ao serviço de sua escolha.

### Catálogo: livros.js

O arquivo contém uma declaração JavaScript `const BOOKS = [...];` com objetos de sintaxe JSON. Exemplo ilustrativo:

```js
const BOOKS = [
  {
    "id": 1,
    "title": "A Revolução dos Bichos",
    "author": "George Orwell",
    "summary": "Uma fábula política sobre poder, propaganda e corrupção.",
    "cover": "capas/01.webp",
    "coverSource": "",
    "sourcePage": "",
    "amazon": "https://www.amazon.com.br/s?k=A+Revolu%C3%A7%C3%A3o+dos+Bichos+George+Orwell",
    "year": 1945,
    "pages": 112,
    "origin": "Reino Unido",
    "genre": "Ficção política",
    "difficulty": 1,
    "topics": ["Poder", "Propaganda"],
    "why": "Investigue poder e igualdade.",
    "questions": ["Como a linguagem modifica as relações de poder?"]
  }
];
```

- IDs inteiros, únicos e consecutivos a partir de 1.
- `year`: data de referência da publicação ou composição (negativo = a.C.; null se desconhecido).
- `pages`: número de páginas estimado, altere para a edição que você usa.
- `origin`: origem ou contexto associado ao autor, não uma classificação estrita de cidadania.
- `difficulty`: de 1 (iniciante) a 5 (desafiadora), avaliação editorial subjetiva.
- `topics` e `questions`: listas de textos originais.
- `freeSearch`: opcional, termos de busca no Project Gutenberg para consultar edições gratuitas; não é garantia de domínio público em todos os países.
- `cover`: caminho local; use string vazia se não houver capa. Não invente URLs de imagens. O site exibe uma capa tipográfica quando necessário.

As datas e páginas são referências editoriais aproximadas, não foram conferidas edição por edição. Consulte o link de busca de edições da [Open Library](https://openlibrary.org/) de cada livro. O acervo não oferece downloads de livros protegidos. Consulte os [termos do Project Gutenberg](https://www.gutenberg.org/policy/terms_of_use.html) e os direitos locais/da tradução antes de baixar.

### Etapas: etapas.json

Não precisa editar JavaScript. Exemplo:

```json
[
  {"name":"Minha primeira etapa","short":"Etapa 1","desc":"Introdução","first":1,"last":5},
  {"name":"Segunda etapa","short":"Etapa 2","desc":"Aprofundamento","first":6,"last":10}
]
```

Os intervalos inclusivos devem ser consecutivos e abranger todos os IDs sem sobreposição. Ao substituir o catálogo, revise também os IDs de `progresso.json` e `diario.json`. Não mantenha dados associados a livros que mudaram de ID.

### Publicar no GitHub Pages

1. Crie um fork ou clone seu próprio repositório.
2. Edite os arquivos de catálogo, etapas, progresso, diário e metas.
3. Execute os testes descritos abaixo e envie os arquivos.
4. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
5. Aguarde a publicação e abra o endereço informado.

[Documentação oficial do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Executar localmente e validar

```sh
python3 -m http.server 8000
```

Abra http://localhost:8000. O protocolo file:// pode bloquear os JSONs.

```sh
node scripts/validate.mjs
node scripts/test.cjs
```

A validação verifica catálogo, IDs, etapas, progresso, diário, metas, arquivos locais de capas, sintaxe JS e recursos essenciais do cache. O workflow GitHub Actions executa a validação e os testes de funcionamento a cada push ou pull request. Consulte [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) e [HANDOFF.md](HANDOFF.md) para a continuidade técnica do projeto.

## Dúvidas frequentes

- **Não aparece o campo para marcar:** o token precisa estar salvo nesse navegador ou app. Depois de salvar, recarregue a página.
- **Token inválido ou sem acesso:** confira a validade, o repositório selecionado e a permissão **Contents: Read and write**.
- **Atualizei o JSON, mas o site não mudou:** confirme se o commit foi salvo na branch que publica o site e aguarde a atualização do GitHub Pages. Recarregue a página quando estiver online.
- **O progresso não aparece:** confira se o JSON está válido, se os IDs existem e se nenhum livro está em mais de um status.
- **Minha meta não aumentou:** o livro deve estar em `lidos` e ter uma data de `conclusao` no diário dentro do mês ou ano atual.
- **O tempo restante não mudou quando atualizei as páginas lidas:** além do registro no diário, o ID precisa estar em `lendo` no arquivo de progresso.
- **Quero manter reflexões privadas:** não as publique neste repositório público; mantenha-as em um arquivo privado separado.

## Instalar como aplicativo (PWA)

Use a opção de instalação do navegador Chrome/Edge; no Safari do iPhone/iPad, use Compartilhar → Adicionar à Tela de Início. Após o primeiro acesso online e a conclusão do cache, páginas, catálogo, capas locais e dados JSON podem ser consultados offline. Links externos exigem internet. O service worker busca dados atualizados quando online.

## Apoie a jornada

[Me presenteie com um livro pelo GitHub Sponsors](https://github.com/sponsors/lvdamaceno).

Desenvolvido por [DMCN Tech](https://damacenotech.com.br/#).

## Conteúdo e direitos

As capas são representações ilustrativas de edições, pertencentes aos respectivos titulares. Use imagens que tenha direito de utilizar. Os resumos e perguntas são originais; links da Amazon são buscas, não indicação de edição ou garantia de disponibilidade.
