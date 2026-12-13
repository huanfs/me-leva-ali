# Me Leva Ali: como o código funciona

Aplicação web estática (HTML, CSS e JavaScript puro, sem frameworks) que conecta motoristas e passageiros para caronas recorrentes até o trabalho. Para usar, abra `index.html` no navegador.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Estrutura da página: landing, busca, cadastro, rodapé e ícones SVG |
| `style.css` | Visual, em CSS aninhado, mobile first |
| `script.js` | Dados, busca, validação, foto, WhatsApp e animações |

## Fluxo geral

1. Ao abrir a página, `script.js` junta os **motoristas de demonstração** com os **motoristas salvos** no `localStorage` (chave `me_leva_ali_motoristas`).
2. `renderizar_resultados()` filtra essa lista pelo que está digitado na busca e cria um card (`<li>`) por motorista.
3. O cadastro valida os campos, monta o objeto do motorista e grava no `localStorage`. A busca é atualizada na hora.
4. O botão "Falar com Motorista" abre `https://wa.me/NUMERO?text=...` com a mensagem pronta.

Os dados ficam só no navegador de quem cadastrou. Outros aparelhos não enxergam essas rotas.

## Dados do motorista

Cada motorista é um objeto cujas chaves são iguais aos atributos `name` do formulário:

`nome_completo`, `telefone_whatsapp`, `email`, `sexo`, `foto`, `cidade`, `bairro_saida`, `regiao_destino`, `endereco_destino`, `horario_saida`, `horario_retorno`, `tipo_veiculo`, `marca`, `modelo`, `cor`, `placa`, `assentos_disponiveis`, `plano`, `valor_plano`.

`foto` é uma imagem em texto (data URL) ou `null`. Os motoristas de teste estão no array `motoristas_demonstracao`, no topo do `script.js`.

## Partes principais do `script.js`

- **Busca:** `corresponde_busca()` ignora acentos, maiúsculas e palavras comuns ("de", "avenida"). Todas as palavras digitadas precisam aparecer nos campos comparados. O destino compara região, endereço e cidade. A origem, que é opcional, compara bairro e cidade. Se a passageira escolher "Mulher", as motoristas mulheres vão para o topo da lista.
- **Cards:** `criar_card_motorista()` monta os elementos com `textContent`, o que evita injeção de HTML.
- **Avatar:** `atualizar_avatar()` mostra a foto. Sem foto, mostra as iniciais (primeiro e último nome) com as cores do sexo.
- **Foto:** `redimensionar_imagem()` recorta a imagem em quadrado de 256 px e a converte em JPEG para caber no `localStorage`.
- **Validação:** o objeto `validadores` tem uma regra por campo de texto. `mensagens_obrigatorias` cobre os campos de escolha. Os erros aparecem num `<small data-erro>` criado sob o campo.
- **Veículo:** moto limita os assentos a 1. Carro aceita de 1 a `maximo_assentos_carro` (7).
- **Telefone:** a máscara `(11) 91234-5678` é aplicada ao digitar. O link do WhatsApp acrescenta `55` quando o número tem 11 dígitos ou menos.
- **Menu e animações:** o menu móvel usa `aria-expanded`. As animações ao rolar usam `IntersectionObserver` e o atributo `data-visivel`.

## Convenções do projeto

- Nomes em português, em `snake_case`.
- Sem `class` no HTML. Os poucos `id` servem para âncoras de navegação e ícones SVG.
- O CSS seleciona por elemento, estrutura e atributos `data-*`. O JavaScript usa os atributos `data-*` e `name` como pontos de ligação.
- Os atributos `data-*` têm estes usos:
  - `data-botao` define o estilo do botão: `primario`, `destaque`, `fantasma` ou `contorno`.
  - `data-sexo` define as cores do avatar e do selo.
  - `data-resultados`, `data-contador` e `data-vazio` marcam elementos que o JavaScript preenche.
  - `data-erro` marca a mensagem de erro de um campo.
  - `data-avatar` marca o círculo da foto ou das iniciais.
  - `data-fundo` e `data-tamanho` são variações visuais.

## Limites atuais

- Não há servidor nem banco de dados, então nada é compartilhado entre aparelhos.
- Não há login nem verificação de identidade ou de telefone.
- A busca compara texto. Não calcula distância.
