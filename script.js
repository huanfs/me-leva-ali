'use strict';

const chave_armazenamento = 'me_leva_ali_motoristas';
const mensagem_whatsapp = 'Olá, vi sua rota no Me Leva Ali e tenho interesse na carona.';
const tamanho_foto_perfil = 256;
const maximo_assentos_carro = 7;

// Telefones fictícios: troque por um número real para testar a conversa.
const motoristas_demonstracao = [
  { nome_completo: 'Ana Souza', telefone_whatsapp: '79999998779', sexo: 'mulher', foto: "profile_pictures/pictureWoman.jpg", cidade: 'Aracaju', bairro_saida: 'Atalaia', regiao_destino: 'Eduardo Gomes', endereco_destino: 'Próximo a UFS', horario_saida: '18:00', horario_retorno: '13:10', tipo_veiculo: 'carro', marca: 'Chevrolet', modelo: 'Onix', cor: 'Prata', assentos_disponiveis: 3, plano: 'Mensal', valor_plano: 280 },
  { nome_completo: 'Carlos Lima', telefone_whatsapp: '79900000002', sexo: 'homem', foto: null, cidade: 'Aracaju', bairro_saida: 'Farolândia', regiao_destino: 'Jardins', endereco_destino: 'Av. Ministro Geraldo Barreto Sobral, próximo ao Shopping Jardins', horario_saida: '06:45', horario_retorno: '17:30', tipo_veiculo: 'carro', marca: 'Hyundai', modelo: 'HB20', cor: 'Branco', assentos_disponiveis: 2, plano: 'Semanal', valor_plano: 80 },
  { nome_completo: 'Mariana Alves', telefone_whatsapp: '79900000003', sexo: 'mulher', foto: null, cidade: 'Aracaju', bairro_saida: 'Augusto Franco', regiao_destino: 'Centro', endereco_destino: 'Praça Fausto Cardoso', horario_saida: '07:15', horario_retorno: '17:45', tipo_veiculo: 'carro', marca: 'Fiat', modelo: 'Argo', cor: 'Vermelho', assentos_disponiveis: 4, plano: 'Diário', valor_plano: 12 },
  { nome_completo: 'João Pereira', telefone_whatsapp: '79900000004', sexo: 'homem', foto: "profile_pictures/pictureMan.png", cidade: 'Aracaju', bairro_saida: 'Atalaia', regiao_destino: 'Bairro Industrial', endereco_destino: 'Av. Presidente Tancredo Neves, próximo ao D.I.A.', horario_saida: '07:30', horario_retorno: '18:15', tipo_veiculo: 'carro', marca: 'Volkswagen', modelo: 'Polo', cor: 'Azul', assentos_disponiveis: 3, plano: 'Mensal', valor_plano: 220 },
  { nome_completo: 'Fernanda Rocha', telefone_whatsapp: '79900000005', sexo: 'mulher', foto: null, cidade: 'Aracaju', bairro_saida: 'Ponto Novo', regiao_destino: 'Siqueira Campos', endereco_destino: 'Rua Bahia, próximo à Praça Dom José Thomaz', horario_saida: '06:50', horario_retorno: '18:00', tipo_veiculo: 'moto', marca: 'Honda', modelo: 'CG 160', cor: 'Preta', assentos_disponiveis: 1, plano: 'Semanal', valor_plano: 60 },
  { nome_completo: 'Rafael Costa', telefone_whatsapp: '79900000006', sexo: 'homem', foto: null, cidade: 'Aracaju', bairro_saida: '13 de Julho', regiao_destino: 'Coroa do Meio', endereco_destino: 'Av. Santos Dumont, próximo ao Caju Hub', horario_saida: '08:00', horario_retorno: '19:00', tipo_veiculo: 'carro', marca: 'Honda', modelo: 'City', cor: 'Preto', assentos_disponiveis: 2, plano: 'Diário', valor_plano: 15 }
];

const palavras_ignoradas = new Set(['a', 'ao', 'o', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'para', 'av', 'avenida', 'rua']);

const selecionar = (seletor) => document.querySelector(seletor);

const formulario_motorista = document.forms.cadastro_motorista;
const formulario_busca = document.forms.busca_caronas;
const lista_resultados = selecionar('[data-resultados]');
const contador_resultados = selecionar('[data-contador]');
const aviso_sem_resultados = selecionar('[data-vazio]');
const aviso_sucesso = selecionar('body > output');
const menu_navegacao = selecionar('body > header nav > ul');
const botao_menu = selecionar('body > header nav > button');
const previa_avatar = formulario_motorista.querySelector('[data-avatar]');
const campo_foto = formulario_motorista.elements.foto;
const botao_remover_foto = formulario_motorista.querySelector('button[type="button"]');
const rotulo_valor_plano = formulario_motorista.elements.valor_plano.closest('label').querySelector('span');
const texto_padrao_rotulo_valor_plano = rotulo_valor_plano.textContent;
const formatador_moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

let temporizador_aviso;
let foto_selecionada = null;
let processamento_foto = Promise.resolve();

function ler_motoristas_salvos() {
  try {
    const salvos = JSON.parse(localStorage.getItem(chave_armazenamento));
    return Array.isArray(salvos)
      ? salvos.filter((motorista) => motorista && motorista.nome_completo && motorista.telefone_whatsapp)
      : [];
  } catch {
    return [];
  }
}

let motoristas_salvos = ler_motoristas_salvos();

function salvar_motorista(motorista) {
  const atualizados = [motorista, ...ler_motoristas_salvos()];
  try {
    localStorage.setItem(chave_armazenamento, JSON.stringify(atualizados));
  } catch {
    return false;
  }
  motoristas_salvos = atualizados;
  return true;
}

const normalizar_texto = (texto) =>
  String(texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

function corresponde_busca(consulta, campos) {
  const palavras = normalizar_texto(consulta).split(/[\s,.-]+/).filter(Boolean);
  const relevantes = palavras.filter((palavra) => !palavras_ignoradas.has(palavra));
  const texto_completo = normalizar_texto(campos.join(' '));
  return (relevantes.length ? relevantes : palavras).every((palavra) => texto_completo.includes(palavra));
}

function montar_link_whatsapp(telefone) {
  let numero = String(telefone).replace(/\D/g, '');
  if (numero.length <= 11) numero = `55${numero}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem_whatsapp)}`;
}

function criar_elemento(tag, texto) {
  const elemento = document.createElement(tag);
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function criar_icone(identificador_icone) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const referencia = document.createElementNS(namespace, 'use');
  svg.setAttribute('aria-hidden', 'true');
  referencia.setAttribute('href', `#${identificador_icone}`);
  svg.append(referencia);
  return svg;
}

function obter_iniciais(nome_completo) {
  const palavras = nome_completo.trim().split(/\s+/).filter(Boolean);
  if (!palavras.length) return '?';
  const ultima = palavras.length > 1 ? palavras.at(-1)[0] : '';
  return (palavras[0][0] + ultima).toUpperCase();
}

// Sem foto, a sigla do nome aparece com as cores do sexo informado.
/*function atualizar_avatar(avatar, nome_completo, sexo, foto) {
  if (sexo) avatar.dataset.sexo = sexo;
  else delete avatar.dataset.sexo;

  if (typeof foto === 'string' && foto.startsWith('data:image/')) {
    const imagem = criar_elemento('img');
    imagem.src = foto;
    imagem.alt = '';
    avatar.replaceChildren(imagem);
  } else {
    avatar.textContent = obter_iniciais(nome_completo);
  }
}*/

function atualizar_avatar(avatar, nome_completo, sexo, foto) {
  if (sexo) avatar.dataset.sexo = sexo;
  else delete avatar.dataset.sexo;

  const foto_valida = typeof foto === 'string' &&
    (foto.startsWith('data:image/') || foto.startsWith('profile_pictures/'));

  if (foto_valida) {
    const imagem = criar_elemento('img');
    imagem.src = foto;
    imagem.alt = '';
    imagem.classList.add('foto-pequena');

    /*adiciona a pequena imagem de perfil uma função que susbtitui sua classe e muda seu estilo*/
    imagem.addEventListener('click', () => {
      imagem.classList.toggle('imagem-ampliada');
    });
    imagem.addEventListener('error', () => {
      avatar.textContent = obter_iniciais(nome_completo);
    });
    avatar.replaceChildren(imagem);
  } else {
    avatar.textContent = obter_iniciais(nome_completo);
  }
}


function criar_avatar(motorista) {
  const avatar = criar_elemento('span');
  avatar.dataset.avatar = '';
  avatar.setAttribute('aria-hidden', 'true');
  atualizar_avatar(avatar, motorista.nome_completo, motorista.sexo, motorista.foto);
  return avatar;
}

// textContent evita injeção de HTML com dados digitados pelo usuário.
function criar_card_motorista(motorista) {
  const sexo = motorista.sexo === 'mulher' ? 'mulher' : 'homem';
  const card = criar_elemento('li');

  const cabecalho = criar_elemento('header');
  const identidade = criar_elemento('div');
  identidade.append(criar_elemento('h3', motorista.nome_completo), criar_elemento('p', motorista.cidade));
  cabecalho.append(criar_avatar({ ...motorista, sexo }), identidade);

  const identificacao_sexo = criar_elemento('p', `Motorista ${sexo}`);
  identificacao_sexo.dataset.sexo = sexo;

  const tipo_veiculo = motorista.tipo_veiculo === 'moto' ? 'Moto' : 'Carro';
  const assentos = Number(motorista.assentos_disponiveis) || 1;
  const detalhes = criar_elemento('dl');
  [
    ['Bairro', motorista.bairro_saida],
    ['Destino', `${motorista.regiao_destino} (${motorista.endereco_destino})`],
    ['Saída', motorista.horario_saida],
    ['Retorno', motorista.horario_retorno],
    ['Veículo', `${tipo_veiculo} ${motorista.marca} ${motorista.modelo}, ${motorista.cor}`],
    ['Vagas', `${assentos} ${assentos === 1 ? 'assento' : 'assentos'}`]
  ].forEach(([termo, valor]) => {
    const linha = criar_elemento('div');
    linha.append(criar_elemento('dt', termo), criar_elemento('dd', valor));
    detalhes.append(linha);
  });

  const rodape = criar_elemento('footer');
  rodape.append(
    criar_elemento('span', `Plano ${motorista.plano}`),
    criar_elemento('strong', formatador_moeda.format(motorista.valor_plano))
  );

  const botao_contato = criar_elemento('a');
  botao_contato.dataset.botao = 'destaque';
  botao_contato.href = montar_link_whatsapp(motorista.telefone_whatsapp);
  botao_contato.target = '_blank';
  botao_contato.rel = 'noopener noreferrer';
  botao_contato.append(criar_icone('icone_conversa'), 'Falar com Motorista');

  card.append(cabecalho, identificacao_sexo, detalhes, rodape, botao_contato);
  return card;
}

function renderizar_resultados() {
  const { destino, origem, sexo_passageiro } = formulario_busca.elements;

  const encontrados = [...motoristas_salvos, ...motoristas_demonstracao].filter((motorista) =>
    corresponde_busca(destino.value, [motorista.regiao_destino, motorista.endereco_destino, motorista.cidade]) &&
    corresponde_busca(origem.value, [motorista.bairro_saida, motorista.cidade])
  );

  const passageira = sexo_passageiro.value === 'mulher';
  if (passageira) {
    encontrados.sort((a, b) => (b.sexo === 'mulher') - (a.sexo === 'mulher'));
  }

  lista_resultados.replaceChildren(...encontrados.map(criar_card_motorista));
  aviso_sem_resultados.hidden = encontrados.length > 0;

  const total = encontrados.length;
  let texto = total === 1 ? '1 rota encontrada' : `${total} rotas encontradas`;
  if (passageira && total > 0) texto += ' · motoristas mulheres aparecem primeiro';
  contador_resultados.textContent = texto;
}

const obter_maximo_assentos = () =>
  formulario_motorista.elements.tipo_veiculo.value === 'moto' ? 1 : maximo_assentos_carro;

const mensagens_obrigatorias = {
  sexo: 'Informe se você é homem ou mulher.',
  tipo_veiculo: 'Informe se o veículo é carro ou moto.',
  plano: 'Escolha um plano.',
  autorizacao: 'Marque a autorização para publicar sua rota.'
};

const validadores = {
  nome_completo: (valor) => /^\p{L}[\p{L}'.-]*(\s+\p{L}[\p{L}'.-]*)+$/u.test(valor) || 'Informe nome e sobrenome.',
  telefone_whatsapp: (valor) => /^[1-9]{2}9\d{8}$/.test(valor.replace(/\D/g, '')) || 'Informe um celular com DDD, ex.: (11) 91234-5678.',
  email: (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor) || 'Informe um e-mail válido.',
  placa: (valor) => /^[A-Z]{3}\d[A-Z0-9]\d{2}$/i.test(valor.replace('-', '')) || 'Use o formato ABC1234 ou ABC1D23.',
  horario_retorno: (valor) => valor !== formulario_motorista.elements.horario_saida.value || 'O retorno deve ser diferente da saída.',
  valor_plano: (valor) => (Number(valor) >= 1 && Number(valor) <= 5000) || 'Informe um valor entre R$ 1 e R$ 5.000.',
  assentos_disponiveis: (valor) => {
    const maximo = obter_maximo_assentos();
    const quantidade = Number(valor);
    if (Number.isInteger(quantidade) && quantidade >= 1 && quantidade <= maximo) return true;
    return maximo === 1 ? 'Moto leva apenas 1 passageiro.' : `Informe de 1 a ${maximo} assentos.`;
  }
};

function obter_elemento_erro(campo) {
  const recipiente = campo.type === 'radio' ? campo.closest('fieldset') : campo.closest('label');
  let erro = recipiente.querySelector(':scope > small[data-erro]');
  if (!erro) {
    erro = criar_elemento('small');
    erro.dataset.erro = '';
    erro.setAttribute('role', 'alert');
    recipiente.append(erro);
  }
  return erro;
}

function validar_campo(campo) {
  let mensagem = '';
  const valor = campo.value.trim();

  if (campo.type === 'radio') {
    if (!formulario_motorista.elements[campo.name].value) mensagem = mensagens_obrigatorias[campo.name];
  } else if (campo.type === 'checkbox') {
    if (!campo.checked) mensagem = mensagens_obrigatorias[campo.name];
  } else if (!valor) {
    mensagem = 'Campo obrigatório.';
  } else if (validadores[campo.name]) {
    const resultado = validadores[campo.name](valor);
    if (resultado !== true) mensagem = resultado;
  }

  obter_elemento_erro(campo).textContent = mensagem;
  const grupo = campo.type === 'radio' ? [...formulario_motorista.elements[campo.name]] : [campo];
  grupo.forEach((item) => item.setAttribute('aria-invalid', String(Boolean(mensagem))));
  return !mensagem;
}

function mascarar_telefone(valor) {
  let digitos = valor.replace(/\D/g, '');
  if (digitos.length > 11 && digitos.startsWith('55')) digitos = digitos.slice(2);
  digitos = digitos.slice(0, 11);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 7) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function exibir_aviso(mensagem) {
  aviso_sucesso.querySelector('span').textContent = mensagem;
  aviso_sucesso.dataset.visivel = '';
  clearTimeout(temporizador_aviso);
  temporizador_aviso = setTimeout(() => delete aviso_sucesso.dataset.visivel, 4500);
}

function atualizar_previa_avatar() {
  const { nome_completo, sexo } = formulario_motorista.elements;
  atualizar_avatar(previa_avatar, nome_completo.value, sexo.value, foto_selecionada);
}

function definir_foto(foto) {
  foto_selecionada = foto;
  botao_remover_foto.hidden = !foto;
  atualizar_previa_avatar();
}

// Reduz e recorta a foto em quadrado para caber no armazenamento do navegador.
async function redimensionar_imagem(arquivo) {
  const imagem = await createImageBitmap(arquivo);
  const lado = Math.min(imagem.width, imagem.height);
  const quadro = document.createElement('canvas');
  quadro.width = tamanho_foto_perfil;
  quadro.height = tamanho_foto_perfil;
  quadro.getContext('2d').drawImage(
    imagem,
    (imagem.width - lado) / 2, (imagem.height - lado) / 2, lado, lado,
    0, 0, tamanho_foto_perfil, tamanho_foto_perfil
  );
  imagem.close();
  return quadro.toDataURL('image/jpeg', 0.85);
}

async function processar_foto(arquivo) {
  const erro = obter_elemento_erro(campo_foto);
  erro.textContent = '';

  if (!arquivo) {
    definir_foto(null);
    return;
  }

  try {
    if (!arquivo.type.startsWith('image/')) throw new Error('Arquivo não é uma imagem.');
    definir_foto(await redimensionar_imagem(arquivo));
  } catch {
    campo_foto.value = '';
    definir_foto(null);
    erro.textContent = 'Não foi possível ler essa imagem. Escolha outro arquivo.';
  }
}

function reiniciar_formulario_motorista() {
  formulario_motorista.reset();
  definir_foto(null);
  rotulo_valor_plano.textContent = texto_padrao_rotulo_valor_plano;
  formulario_motorista.elements.assentos_disponiveis.max = maximo_assentos_carro;
  formulario_motorista.querySelectorAll('[aria-invalid]').forEach((campo) => campo.removeAttribute('aria-invalid'));
  formulario_motorista.querySelectorAll('small[data-erro]').forEach((erro) => (erro.textContent = ''));
}

formulario_motorista.addEventListener('input', ({ target: alvo }) => {
  if (alvo.name === 'telefone_whatsapp') alvo.value = mascarar_telefone(alvo.value);
  if (alvo.name === 'placa') alvo.value = alvo.value.toUpperCase();

  if (alvo.name === 'nome_completo' || alvo.name === 'sexo') atualizar_previa_avatar();

  if (alvo.name === 'plano') {
    rotulo_valor_plano.textContent = `Valor do plano ${alvo.value.toLowerCase()} (R$)`;
  }

  if (alvo.name === 'tipo_veiculo') {
    const campo_assentos = formulario_motorista.elements.assentos_disponiveis;
    campo_assentos.max = obter_maximo_assentos();
    if (alvo.value === 'moto') campo_assentos.value = 1;
    if (campo_assentos.getAttribute('aria-invalid') === 'true') validar_campo(campo_assentos);
  }

  if (alvo.getAttribute('aria-invalid') === 'true') validar_campo(alvo);
});

formulario_motorista.addEventListener('focusout', ({ target: alvo }) => {
  if (alvo.matches('input:not([type="radio"], [type="checkbox"], [type="file"])') && alvo.value) {
    validar_campo(alvo);
  }
});

campo_foto.addEventListener('change', () => {
  processamento_foto = processar_foto(campo_foto.files[0]);
});

botao_remover_foto.addEventListener('click', () => {
  campo_foto.value = '';
  processamento_foto = processar_foto(null);
});

formulario_motorista.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  await processamento_foto;

  const campos = [...formulario_motorista.querySelectorAll('input')].filter(
    (campo, posicao, todos) =>
      campo.type !== 'file' && todos.findIndex((outro) => outro.name === campo.name) === posicao
  );
  const invalidos = campos.filter((campo) => !validar_campo(campo));

  if (invalidos.length) {
    invalidos[0].focus();
    return;
  }

  const dados = Object.fromEntries(new FormData(formulario_motorista));
  delete dados.foto;
  delete dados.autorizacao;
  Object.keys(dados).forEach((chave) => (dados[chave] = dados[chave].trim()));

  const salvou = salvar_motorista({
    ...dados,
    telefone_whatsapp: dados.telefone_whatsapp.replace(/\D/g, ''),
    placa: dados.placa.replace('-', ''),
    assentos_disponiveis: Number(dados.assentos_disponiveis),
    valor_plano: Number(dados.valor_plano),
    foto: foto_selecionada
  });

  if (!salvou) {
    exibir_aviso('Não foi possível salvar. Verifique o armazenamento do navegador.');
    return;
  }

  reiniciar_formulario_motorista();
  formulario_busca.reset();
  renderizar_resultados();
  exibir_aviso('Rota cadastrada com sucesso! Ela já aparece na busca.');
  selecionar('#buscar').scrollIntoView();
});

formulario_busca.addEventListener('input', renderizar_resultados);
formulario_busca.addEventListener('submit', (evento) => evento.preventDefault());
// O reset limpa os campos somente depois do evento.
formulario_busca.addEventListener('reset', () => setTimeout(renderizar_resultados));

function definir_menu(aberto) {
  botao_menu.setAttribute('aria-expanded', String(aberto));
  botao_menu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
}

botao_menu.addEventListener('click', () => {
  definir_menu(botao_menu.getAttribute('aria-expanded') !== 'true');
});

menu_navegacao.addEventListener('click', ({ target: alvo }) => {
  if (alvo.closest('a')) definir_menu(false);
});

document.addEventListener('keydown', ({ key: tecla }) => {
  if (tecla === 'Escape') definir_menu(false);
});

renderizar_resultados();

if ('IntersectionObserver' in window) {
  document.documentElement.dataset.js = '';
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.dataset.visivel = '';
      observador.unobserve(entrada.target);
    });
  }, { threshold: 0 });

  document
    .querySelectorAll('main > section > header, main > section > form, main > section > :is(ul, ol) > li')
    .forEach((elemento) => {
      elemento.dataset.revelar = '';
      observador.observe(elemento);
    });
}
