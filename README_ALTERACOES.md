# Me Leva Ali: como alterar funcionalidades e estilo

Leia antes o `README.md`. Regras do projeto: nomes em português e `snake_case`, sem `class` no HTML, CSS aninhado, e `id` só quando não há alternativa.

## Estilo

**Cores e medidas:** edite as variáveis no bloco `:root` do `style.css`.
- Azul: `--azul_900`, `--azul_700`, `--azul_500` e `--azul_100`.
- Verde: `--verde_700`, `--verde_500` e `--verde_100`.
- Rosa: `--rosa_700`, `--rosa_500` e `--rosa_100`.
- Outras: `--raio`, `--sombra` e `--altura_menu`.

**Cores por sexo (avatar e selo):** procure `[data-sexo="homem"]` e `[data-sexo="mulher"]` dentro de `main`. Cada bloco define quatro variáveis:
- `--tom_inicio` e `--tom_fim` formam o degradê do avatar.
- `--tom_fundo` e `--tom_texto` colorem o selo "Motorista ...".

**Largura da página:** troque `1120px` em `--margem_lateral`.

**Colunas dos cards:** altere o `minmax(...)` do `grid-template-columns`.
- `240px` vale para etapas e benefícios.
- `290px` vale para os resultados, no bloco `ul[data-resultados]`.

**Novo estilo de botão:**
1. No CSS, dentro de `[data-botao] { ... }`, crie `&[data-botao="meu_estilo"] { ... }`.
2. No HTML, use `data-botao="meu_estilo"`.

**Ponto de quebra:** o layout parte do celular. Os `@media (min-width: ...)` ficam dentro dos blocos que mudam: 640px (tablet) e 960px (computador).

**Regra para estilizar sem classe:** prefira `elemento`, `elemento > filho`, `:nth-child()`, `:has()` e `[data-...]`. Se precisar de uma variação, crie um atributo `data-` novo em vez de uma classe.

## Funcionalidades

### Mudar a mensagem do WhatsApp
Edite `mensagem_whatsapp` no topo do `script.js`.

### Mudar os planos
No `index.html`, edite os `<input type="radio" name="plano">` do cadastro. O `value` é o texto exibido no card ("Plano Mensal").

### Mudar limites do veículo
- Máximo de assentos do carro: `maximo_assentos_carro` no `script.js`. Ajuste também o `max="7"` do campo no HTML.
- A moto é limitada a 1 em `obter_maximo_assentos()`.

### Mudar os motoristas de teste
Edite o array `motoristas_demonstracao`. Cada objeto precisa de todas as chaves listadas no `README.md`.

### Adicionar um campo ao cadastro
Exemplo: "ano do veículo".
1. **HTML:** dentro do `<fieldset>` certo, em `form[name="cadastro_motorista"]`, adicione:
   ```html
   <label>
     Ano do veículo
     <input type="number" name="ano_veiculo" min="1990" max="2030">
   </label>
   ```
   O `name` precisa estar em `snake_case`.
2. **Validação:** se o campo precisar de regra além de "obrigatório", adicione uma entrada em `validadores` no `script.js`:
   ```js
   ano_veiculo: (valor) => (Number(valor) >= 1990 && Number(valor) <= 2030) || 'Informe um ano válido.',
   ```
3. **Salvamento:** nada a fazer. `FormData` inclui o campo e ele é gravado com o mesmo nome. Só converta o tipo em `salvar_motorista({...})` se quiser número em vez de texto, como é feito com `valor_plano`.
4. **Exibição no card:** em `criar_card_motorista()`, acrescente uma linha ao array `detalhes`:
   ```js
   ['Ano', motorista.ano_veiculo],
   ```
   Motoristas já salvos não terão o campo. Trate o valor ausente ou limpe o `localStorage`.

### Adicionar um filtro à busca
Exemplo: filtrar por tipo de veículo.
1. No HTML, crie o campo em `form[name="busca_caronas"]`, com um `name` próprio.
2. Em `renderizar_resultados()`, leia o valor em `formulario_busca.elements` e acrescente a condição ao `.filter(...)`.
3. A busca já reage ao evento `input` do formulário, então o resultado atualiza sozinho. Campos dentro desse formulário também são limpos pelo botão "Limpar".

### Mostrar só motoristas mulheres para passageiras
Em `renderizar_resultados()`, hoje as mulheres apenas sobem na lista. Para filtrar, acrescente ao `.filter(...)` a condição:
```js
(sexo_passageiro.value !== 'mulher' || motorista.sexo === 'mulher')
```
Você pode oferecer isso como caixa de seleção em vez de impor.

### Mudar o critério de compatibilidade
Edite `corresponde_busca()` e os campos passados a ela em `renderizar_resultados()`. Para ignorar mais palavras, use `palavras_ignoradas`.

### Nova seção ou novo card
- Uma seção nova em `<main>` segue o padrão `<section id="..."><header>...</header> ...</section>`, e já recebe espaçamento, título e animação.
- Para cards em grade, use `<ul>` ou `<ol>` como filho direto da seção, com `<li>` por card.

### Novo ícone
Adicione um `<symbol id="icone_nome">` ao sprite no começo do `<body>` e use `<svg><use href="#icone_nome"/></svg>`.

## Dados e testes

- **Limpar os cadastros salvos:** no console do navegador, rode `localStorage.removeItem('me_leva_ali_motoristas')`.
- **Trocar a estrutura dos dados:** troque também o valor de `chave_armazenamento`, para não misturar com cadastros antigos incompatíveis.
- **Testar o WhatsApp:** os telefones de teste são fictícios. Cadastre uma rota com seu próprio número.
- **Checklist depois de alterar:**
  1. Abra a página com o console aberto e confirme que não há erros.
  2. Cadastre um motorista com foto e outro sem foto.
  3. Pesquise e confira os cards.
  4. Teste a largura de celular (360px) e a de computador.

## Próximo passo comum: banco de dados

Para compartilhar rotas entre aparelhos, substitua `ler_motoristas_salvos()` e `salvar_motorista()` por chamadas a uma API (`fetch`). O resto do código continua igual, desde que a lista de motoristas mantenha as mesmas chaves.
