'use strict';

const STORAGE_KEY = 'melevaali:drivers';
const MESSAGE = 'Olá, vi sua rota no Me Leva Ali e tenho interesse na carona.';

// Telefones fictícios: troque por um número real para testar a conversa.
const DEMO_DRIVERS = [
  { id: 'demo-1', name: 'Ana Souza', phone: '11900000001', city: 'São Paulo', neighborhood: 'Tatuapé', region: 'Avenida Paulista', address: 'Próximo ao MASP', departure: '07:00', return: '18:00', brand: 'Chevrolet', model: 'Onix', color: 'Prata', plan: 'Mensal', price: 280 },
  { id: 'demo-2', name: 'Carlos Lima', phone: '11900000002', city: 'São Paulo', neighborhood: 'Santana', region: 'Faria Lima', address: 'Perto do Largo da Batata', departure: '06:45', return: '17:30', brand: 'Hyundai', model: 'HB20', color: 'Branco', plan: 'Semanal', price: 80 },
  { id: 'demo-3', name: 'Mariana Alves', phone: '82900000003', city: 'Maceió', neighborhood: 'Benedito Bentes', region: 'Centro', address: 'Praça dos Palmares', departure: '07:15', return: '17:45', brand: 'Fiat', model: 'Argo', color: 'Vermelho', plan: 'Diário', price: 12 },
  { id: 'demo-4', name: 'João Pereira', phone: '82900000004', city: 'Maceió', neighborhood: 'Serraria', region: 'Jaraguá', address: 'Rua Sá e Albuquerque', departure: '07:30', return: '18:15', brand: 'Volkswagen', model: 'Polo', color: 'Azul', plan: 'Mensal', price: 220 },
  { id: 'demo-5', name: 'Fernanda Rocha', phone: '81900000005', city: 'Recife', neighborhood: 'Casa Forte', region: 'Boa Viagem', address: 'Avenida Conselheiro Aguiar', departure: '06:50', return: '18:00', brand: 'Toyota', model: 'Yaris', color: 'Cinza', plan: 'Semanal', price: 90 },
  { id: 'demo-6', name: 'Rafael Costa', phone: '11900000006', city: 'São Paulo', neighborhood: 'Vila Mariana', region: 'Berrini', address: 'Próximo à estação Berrini', departure: '08:00', return: '19:00', brand: 'Honda', model: 'City', color: 'Preto', plan: 'Diário', price: 15 }
];

const $ = (selector) => document.querySelector(selector);

const form = $('#driver-form');
const searchForm = $('#search-form');
const destinationInput = $('#search-destination');
const originInput = $('#search-origin');
const results = $('#results');
const resultsCount = $('#results-count');
const emptyState = $('#empty');
const toast = $('#toast');
const menu = $('#menu');
const menuToggle = $('.navbar__toggle');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

let toastTimer;

/*os motoristas salvos em localStorage*/
function readSavedDrivers() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((d) => d && d.name && d.phone) : [];
  } catch {
    return [];
  }
}

let savedDrivers = readSavedDrivers();

function saveDriver(driver) {
  const updated = [driver, ...readSavedDrivers()];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    return false;
  }
  savedDrivers = updated;
  return true;
}

const normalize = (text) =>
  String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

const STOP_WORDS = new Set(['a', 'ao', 'o', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'para', 'av', 'avenida', 'rua']);

function matches(query, fields) {
  const words = normalize(query).split(/[\s,.-]+/).filter(Boolean);
  const relevant = words.filter((word) => !STOP_WORDS.has(word));
  const haystack = normalize(fields.join(' '));
  return (relevant.length ? relevant : words).every((word) => haystack.includes(word));
}

function whatsappLink(phone) {
  let number = String(phone).replace(/\D/g, '');
  if (number.length <= 11) number = `55${number}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(MESSAGE)}`;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createIcon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#${id}`);
  svg.append(use);
  return svg;
}

// textContent evita injeção de HTML com dados digitados pelo usuário.
function createDriverCard(driver) {
  const card = createElement('article', 'card driver');

  const head = createElement('div', 'driver__head');
  const initials = driver.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const identity = createElement('div');
  identity.append(
    createElement('h3', '', driver.name),
    createElement('p', 'driver__city', driver.city)
  );
  head.append(createElement('span', 'driver__avatar', initials), identity);

  const details = createElement('dl', 'driver__details');
  [
    ['Bairro', driver.neighborhood],
    ['Destino', `${driver.region} (${driver.address})`],
    ['Saída', driver.departure],
    ['Retorno', driver.return],
    ['Veículo', `${driver.brand} ${driver.model}, ${driver.color}`]
  ].forEach(([term, value]) => {
    const row = createElement('div');
    row.append(createElement('dt', '', term), createElement('dd', '', value));
    details.append(row);
  });

  const price = createElement('div', 'driver__price');
  price.append(
    createElement('span', 'tag', `Plano ${driver.plan}`),
    createElement('strong', '', currency.format(driver.price))
  );

  const contact = createElement('a', 'btn btn--accent btn--block');
  contact.href = whatsappLink(driver.phone);
  contact.target = '_blank';
  contact.rel = 'noopener noreferrer';
  contact.append(createIcon('i-chat'), 'Falar com Motorista');

  card.append(head, details, price, contact);
  return card;
}

function renderResults() {
  const destination = destinationInput.value;
  const origin = originInput.value;

  const found = [...savedDrivers, ...DEMO_DRIVERS].filter((driver) =>
    matches(destination, [driver.region, driver.address, driver.city]) &&
    matches(origin, [driver.neighborhood, driver.city])
  );

  results.replaceChildren(...found.map(createDriverCard));
  emptyState.hidden = found.length > 0;
  resultsCount.textContent = found.length === 1 ? '1 rota encontrada' : `${found.length} rotas encontradas`;
}

const validators = {
  name: (v) => /^\p{L}[\p{L}'.-]*(\s+\p{L}[\p{L}'.-]*)+$/u.test(v) || 'Informe nome e sobrenome.',
  phone: (v) => /^[1-9]{2}9\d{8}$/.test(v.replace(/\D/g, '')) || 'Informe um celular com DDD, ex.: (11) 91234-5678.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Informe um e-mail válido.',
  plate: (v) => /^[A-Z]{3}\d[A-Z0-9]\d{2}$/i.test(v.replace('-', '')) || 'Use o formato ABC1234 ou ABC1D23.',
  return: (v) => v !== form.elements.departure.value || 'O retorno deve ser diferente da saída.',
  price: (v) => (Number(v) >= 1 && Number(v) <= 5000) || 'Informe um valor entre R$ 1 e R$ 5.000.'
};

function errorElement(input) {
  if (input.name === 'plan') return $('#plan-error');
  if (input.name === 'consent') return $('#consent-error');

  let error = input.parentElement.querySelector('.error');
  if (!error) {
    error = createElement('small', 'error');
    error.id = `${input.id}-error`;
    input.setAttribute('aria-describedby', error.id);
    input.parentElement.append(error);
  }
  return error;
}

function validateField(input) {
  let message = '';

  if (input.name === 'plan') {
    if (!form.elements.plan.value) message = 'Escolha um plano.';
  } else if (input.name === 'consent') {
    if (!input.checked) message = 'Marque a autorização para publicar sua rota.';
  } else if (!input.value.trim()) {
    message = 'Campo obrigatório.';
  } else if (validators[input.name]) {
    const result = validators[input.name](input.value.trim());
    if (result !== true) message = result;
  }

  errorElement(input).textContent = message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}

function maskPhone(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.length > 11 && digits.startsWith('55')) digits = digits.slice(2);
  digits = digits.slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function showToast(message) {
  $('#toast-message').textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4500);
}

form.addEventListener('input', ({ target }) => {
  if (target.name === 'phone') target.value = maskPhone(target.value);
  if (target.name === 'plate') target.value = target.value.toUpperCase();
  if (target.name === 'plan') {
    $('#price-label').textContent = `Valor do plano ${target.value.toLowerCase()} (R$)`;
  }
  if (target.getAttribute('aria-invalid') === 'true') validateField(target);
});

form.addEventListener('focusout', ({ target }) => {
  if (target.matches('input:not([type="radio"]):not([type="checkbox"])') && target.value) {
    validateField(target);
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = [...form.querySelectorAll('input')].filter(
    (input, index, all) => all.findIndex((other) => other.name === input.name) === index
  );
  const invalid = fields.filter((input) => !validateField(input));

  if (invalid.length) {
    invalid[0].focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  Object.keys(data).forEach((key) => (data[key] = data[key].trim()));
  delete data.consent;

  const saved = saveDriver({
    ...data,
    id: `driver-${Date.now()}`,
    phone: data.phone.replace(/\D/g, ''),
    plate: data.plate.replace('-', ''),
    price: Number(data.price)
  });

  if (!saved) {
    showToast('Não foi possível salvar. Verifique o armazenamento do navegador.');
    return;
  }

  form.reset();
  $('#price-label').textContent = 'Valor do plano escolhido (R$)';
  form.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
  searchForm.reset();
  showToast('Rota cadastrada com sucesso! Ela já aparece na busca.');
  $('#buscar').scrollIntoView();
});

searchForm.addEventListener('input', renderResults);
searchForm.addEventListener('submit', (event) => event.preventDefault());
// O reset limpa os campos somente depois do evento.
searchForm.addEventListener('reset', () => setTimeout(renderResults));

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', ({ target }) => {
  if (target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape') setMenu(false);
});

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

renderResults();
