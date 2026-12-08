# Biblioteca — Jornada Intelectual

Uma biblioteca estática, responsiva e personalizável, com 65 livros em 10 etapas de leitura. Projeto em HTML, CSS e JavaScript puro, sem backend, banco de dados, API paga ou dependências de build. Hospedagem no GitHub Pages e suporte PWA.

**[Acessar a biblioteca](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/)** · [Minha jornada](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/dashboard.html) · [Diário](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/diario.html)

## Atalhos para editar no GitHub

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

Quando começar a reler o primeiro livro, mova seu ID de `reler` para `lendo`. Quando terminar, mova-o para `lidos`. Um ID não pode aparecer em mais de uma lista. Releituras ainda contam como trabalho a fazer nesta jornada, até serem concluídas.

Para salvar, clique no lápis, edite o JSON, clique em **Commit changes** e publique na branch `main`. Aguarde o GitHub Pages. A página não grava progresso no navegador.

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

Use datas YYYY-MM-DD, nota de 1 a 5 (0 = sem nota), um registro por ID e páginas lidas da edição escolhida. Ao terminar uma obra, marque-a como Lido no progresso e preencha a data de conclusão no diário. As metas anuais e mensais contam os registros concluídos com datas no período. As páginas lidas usam a estimativa do catálogo ou o progresso registrado; não são uma medição de páginas realmente lidas sem registros.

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
```

A validação verifica catálogo, IDs, etapas, progresso, diário, metas, arquivos locais de capas, sintaxe JS e recursos essenciais do cache. O workflow GitHub Actions executa essas verificações a cada push ou pull request. Consulte [CONTRIBUTING.md](CONTRIBUTING.md) e [CHANGELOG.md](CHANGELOG.md).

## Instalar como aplicativo (PWA)

Use a opção de instalação do navegador Chrome/Edge; no Safari do iPhone/iPad, use Compartilhar → Adicionar à Tela de Início. Após o primeiro acesso online e a conclusão do cache, páginas, catálogo, capas locais e dados JSON podem ser consultados offline. Links externos exigem internet. O service worker busca dados atualizados quando online.

## Apoie a jornada

[Me presenteie com um livro pelo GitHub Sponsors](https://github.com/sponsors/lvdamaceno).

Desenvolvido por [Damaceno Tech](https://damacenotech.com.br/#).

## Conteúdo e direitos

As capas são representações ilustrativas de edições, pertencentes aos respectivos titulares. Use imagens que tenha direito de utilizar. Os resumos e perguntas são originais; links da Amazon são buscas, não indicação de edição ou garantia de disponibilidade.
