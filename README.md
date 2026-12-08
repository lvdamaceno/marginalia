# Biblioteca — Jornada Intelectual

Uma biblioteca estática e responsiva para acompanhar uma jornada de leitura pela literatura, filosofia, política, economia e sociedade. Desenvolvida em HTML, CSS e JavaScript puro, com suporte à instalação como Progressive Web App (PWA). Sem backend, banco de dados, login ou dependências de build.

**[Acessar a biblioteca](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/)**

## Atalhos para editar no GitHub

| Arquivo | O que alterar | Edição direta |
| --- | --- | --- |
| [`progresso.json`](progresso.json) | Status dos livros: Lido, Pendente e Reler | [Editar progresso](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/progresso.json) |
| [`livros.js`](livros.js) | Lista de livros, autores, resumos, capas e links | [Editar livros](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/livros.js) |
| [`app.js`](app.js) | Organização e nomes das etapas de leitura | [Editar etapas](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/app.js) |
| [`estilo.css`](estilo.css) | Cores, tags e aparência do site | [Editar estilos](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/estilo.css) |
| [`index.html`](index.html) | Título, textos e estrutura da página inicial | [Editar página](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/index.html) |
| [`calculadora.html`](calculadora.html) | Estrutura da calculadora | [Editar calculadora](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/calculadora.html) |
| [`personalizar.html`](personalizar.html) | Guia e prompt para criar outra lista | [Editar guia](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/personalizar.html) |

Em um fork, abra o arquivo pela primeira coluna e clique no lápis para editar sua própria versão. Os links de edição direta apontam para o repositório original.

## Prévia

![Página inicial da biblioteca](docs/imagens/biblioteca-home.webp)

![Catálogo, filtros e progresso de leitura](docs/imagens/biblioteca-catalogo.webp)

## Executar localmente

Clone ou baixe o repositório e execute o seguinte comando na raiz:

```sh
python3 -m http.server 8000
```

Abra [http://localhost:8000](http://localhost:8000). Abrir o HTML diretamente pelo explorador de arquivos permite ver o catálogo, mas navegadores podem bloquear a leitura de `progresso.json` pelo protocolo `file://`.

## Estrutura dos arquivos

Os arquivos principais estão na raiz do repositório.

| Arquivo | Finalidade |
| --- | --- |
| `index.html` | Página inicial e catálogo |
| `calculadora.html` | Página de cálculo do tempo de leitura |
| `personalizar.html` | Guia para gerar uma lista com IA e publicar um fork |
| `personalizar.js` | Botão para copiar o prompt de personalização |
| `estilo.css` | Personalização visual e responsividade |
| `app.js` | Etapas, busca, filtros e renderização |
| `livros.js` | Lista de livros, autores, resumos, capas e links |
| `progresso.json` | Números dos livros concluídos e a reler |
| `capas/` | Imagens locais das capas |
| `manifest.webmanifest` | Identidade e configurações de instalação PWA |
| `pwa.js` | Registro do service worker e botão de instalação |
| `sw.js` | Cache e acesso offline |
| `icons/` | Ícones da aplicação |
| `docs/imagens/` | Capturas de tela do README |
| `.nojekyll` | Evita processamento desnecessário pelo Jekyll no GitHub Pages |

## Instalar como aplicativo (PWA)

- **Chrome e Edge (computador):** abra o site e use a opção de instalar aplicativo na barra de endereço ou no menu do navegador.
- **Android:** abra o site no Chrome e toque em **Instalar app**, quando aparecer, ou na opção de instalação do menu.
- **iPhone e iPad:** abra o site no Safari, toque em **Compartilhar → Adicionar à Tela de Início**.

Depois do primeiro acesso online e da conclusão do cache, o catálogo, a calculadora, as capas locais e o último progresso disponível podem ser acessados offline. Os links externos, como os da Amazon, precisam de conexão. Ao voltar à internet, o aplicativo prioriza os arquivos atualizados do servidor, incluindo `progresso.json`.

A instalação depende do suporte do navegador e de HTTPS (ou localhost em desenvolvimento). Consulte a [documentação da MDN sobre PWAs instaláveis](https://developer.mozilla.org/pt-BR/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).

## Calculadora de tempo de leitura

No menu superior, clique em **Calculadora** para abrir a [página de cálculo](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/calculadora.html). Informe quantas páginas você lê por dia, a média de páginas por livro e quantos dias por semana costuma ler. A calculadora estima a duração total e de cada etapa. Selecione todos os livros ou somente os pendentes e a reler, de acordo com `progresso.json`. Os resultados são aproximados e não dependem de uma edição específica.

## Como controlar o status dos livros

Cada livro tem uma tag com um dos três status:

| Status | Como configurar | Cor |
| --- | --- | --- |
| **Lido** | ID na lista `lidos` | Verde sálvia |
| **Reler** | ID na lista `reler` | Dourado suave |
| **Pendente** | ID ausente das duas listas | Cinza quente |

O progresso é definido somente pelo arquivo [`progresso.json`](progresso.json). Não é necessário editar o HTML nem o JavaScript. A configuração inicial desta jornada é:

```json
{
  "lidos": [],
  "reler": [1, 2, 3, 4]
}
```

Ao terminar de reler o livro 01 e concluir o livro 05, por exemplo, mova o ID 1 para `lidos` e acrescente o ID 5:

```json
{
  "lidos": [1, 5],
  "reler": [2, 3, 4]
}
```

- Para marcar como **Lido**, coloque o ID em `lidos` e remova-o de `reler`, se necessário.
- Para marcar como **Reler**, coloque o ID em `reler` e remova-o de `lidos`, se necessário.
- Para voltar a **Pendente**, remova o ID das duas listas.

Use o número exibido no catálogo (campo `id` em `livros.js`), sem zeros à esquerda. Separe os números por vírgulas. Cada ID deve estar em apenas uma lista. IDs inválidos ou conflitos entre as listas geram um aviso; duplicatas dentro da mesma lista são contabilizadas uma única vez.

O percentual da jornada considera apenas os livros com status **Lido**. Os livros marcados como **Reler** já foram lidos anteriormente, mas continuam na estimativa de leitura restante, junto com os pendentes.

### Alterar pelo próprio GitHub

1. Abra [`progresso.json`](https://github.com/lvdamaceno/biblioteca-jornada-intelectual/edit/main/progresso.json) para editar diretamente (em um fork, abra o arquivo do seu repositório e clique no lápis).
2. Atualize as listas de IDs.
3. Clique em **Commit changes** e salve na branch que publica o site.
4. Após a atualização do GitHub Pages, recarregue a página.

Nenhum dado é gravado pelo navegador. Todas as alterações ficam no histórico Git. Em um repositório público, o arquivo de progresso também será público.

## Como personalizar a biblioteca em um fork

Acesse [Personalizar lista](https://lvdamaceno.github.io/biblioteca-jornada-intelectual/personalizar.html) no menu do site para copiar um prompt de IA e seguir o guia de edição. Faça um fork do repositório no GitHub para criar a sua própria coleção. Você pode modificar os arquivos diretamente no GitHub ou clonar seu fork para editar localmente.

### 1. Limpar o progresso original

No seu fork, deixe `progresso.json` assim:

```json
{
  "lidos": [],
  "reler": []
}
```

### 2. Editar, adicionar ou remover livros

Abra `livros.js`. O arquivo define uma lista JavaScript chamada `BOOKS`, com objetos de sintaxe JSON. Cada livro tem esta estrutura (exemplo ilustrativo):

```js
{
  "id": 1,
  "title": "A Revolução dos Bichos",
  "author": "George Orwell",
  "summary": "Uma fábula política sobre poder, propaganda e corrupção.",
  "cover": "capas/01.webp",
  "coverSource": "URL da imagem original (opcional)",
  "sourcePage": "URL da página que identifica a capa (opcional)",
  "amazon": "https://www.amazon.com.br/s?k=A+Revolu%C3%A7%C3%A3o+dos+Bichos+George+Orwell"
}
```

- `id`: número único do livro, que determina sua identificação e etapa.
- `title` e `author`: título e autor.
- `summary`: resumo breve, preferencialmente escrito com suas próprias palavras.
- `cover`: caminho relativo à capa que você adicionou à pasta `capas/`. Pode usar JPG, PNG ou WebP.
- `coverSource` e `sourcePage`: links de origem da capa, opcionais; use uma string vazia se não tiver.
- `amazon`: endereço da página ou busca na Amazon Brasil. Para gerar uma busca, use `https://www.amazon.com.br/s?k=` seguido do título e autor separados por sinais de mais ou por URL encoding.

Para substituir um livro, altere os campos do objeto. Para adicionar, duplique um objeto, separe-o por vírgula e escolha um ID novo. Para excluir um livro, remova o objeto e ajuste as vírgulas. Mantenha os IDs positivos, únicos e em ordem crescente na lista.

**Importante:** IDs são a referência do progresso. Se trocar o livro associado a um ID, remova esse ID das duas listas de `progresso.json` caso estivesse marcado. Se renumerar a coleção, atualize também os IDs de progresso.

### 3. Personalizar as etapas de leitura

No início de `app.js`, encontre a lista `stages`. Cada etapa possui esta estrutura:

```js
{ 
  name: 'Minha primeira etapa',
  short: 'Etapa 1',
  desc: 'Uma breve descrição da etapa.',
  first: 1,
  last: 5
}
```

- `name`: título completo da seção.
- `short`: nome curto no menu.
- `desc`: descrição da etapa.
- `first` e `last`: IDs inicial e final, inclusive.

Organize as etapas na ordem desejada. Garanta que todo livro esteja em uma etapa e que os intervalos não se sobreponham. Se adicionar o livro 66, por exemplo, amplie a última etapa para `last: 66` ou adicione uma nova etapa.

Os totais de livros e etapas e a barra de progresso são calculados automaticamente; não é necessário editar o HTML quando alterar a quantidade. As capas em destaque são escolhidas automaticamente entre as obras da coleção.

### 4. Personalizar o visual

Altere as variáveis de cor no começo de `estilo.css`. Você também pode trocar o nome da biblioteca, a frase de apresentação e a descrição em `index.html`.

### 5. Testar antes de publicar

Execute o servidor HTTP local descrito acima e confirme se:

- todos os livros aparecem na etapa certa;
- os IDs não se repetem e o progresso usa IDs existentes e não há conflito entre os status;
- as capas e links funcionam;
- busca e filtros mostram sua nova coleção.

## Publicar com GitHub Pages

1. Certifique-se de que `index.html`, `sw.js` e os demais arquivos estejam na raiz do seu repositório.
2. Envie os arquivos ao seu repositório.
3. Abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**.
5. Escolha a branch `main` e a pasta `/ (root)`, e clique em **Save**.
6. Quando a publicação terminar, abra o endereço mostrado na tela de Pages.

Consulte a [documentação oficial do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) e [como criar um fork](https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo).

## Apoie a jornada

Se a biblioteca lhe foi útil, você pode [me presentear com um livro pelo GitHub Sponsors](https://github.com/sponsors/lvdamaceno).

## Conteúdo e direitos

As capas são imagens ilustrativas de edições em português, pertencentes a seus respectivos titulares, com referência de origem no catálogo. Ao personalizar ou publicar um fork, utilize imagens que você tenha direito de usar. Os resumos são originais; os links da Amazon são buscas por título e autor, sem garantia de preço ou disponibilidade.
