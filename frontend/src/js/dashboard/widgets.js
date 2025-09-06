// widgets.js - funciones puras para construir elementos del dashboard

/**
 * Crea un elemento de tarjeta de métrica.
 * @param {Object} metric
 * @param {string} metric.key
 * @param {number|string} metric.value
 * @param {number} [metric.delta] variación (positiva o negativa)
 * @returns {HTMLElement}
 */
export function createMetricCard(metric){
  const { key, value, delta } = metric;
  const card = document.createElement('div');
  card.className = 'card-metric';

  const keyEl = document.createElement('div');
  keyEl.className = 'card-metric__key';
  keyEl.textContent = key;

  const valEl = document.createElement('div');
  valEl.className = 'card-metric__value';
  valEl.textContent = value;

  card.appendChild(keyEl);
  card.appendChild(valEl);

  if(typeof delta === 'number'){
    const deltaEl = document.createElement('div');
    const dir = delta >= 0 ? 'up' : 'down';
    deltaEl.className = `card-metric__delta card-metric__delta--${dir}`;
    deltaEl.innerHTML = `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}%`;
    card.appendChild(deltaEl);
  }

  return card;
}

/**
 * Renderiza la tabla de ofertas.
 * @param {HTMLElement} tbody cuerpo de la tabla
 * @param {Array} offers
 */
export function renderOffers(tbody, offers){
  tbody.innerHTML = '';
  const frag = document.createDocumentFragment();
  offers.forEach(of => {
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    tdId.textContent = of.id;

    const tdCorreo = document.createElement('td');
    tdCorreo.textContent = of.email;

    const tdEstado = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge ${mapOfferStateToBadge(of.state)}`;
    badge.textContent = estadoLabel(of.state);
    tdEstado.appendChild(badge);

    const tdFecha = document.createElement('td');
    tdFecha.textContent = of.date;

    const tdEnlace = document.createElement('td');
    const link = document.createElement('a');
    link.href = of.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.className = 'external-link';
    link.textContent = 'Ver';
    tdEnlace.appendChild(link);

    tr.append(tdId, tdCorreo, tdEstado, tdFecha, tdEnlace);
    frag.appendChild(tr);
  });
  tbody.appendChild(frag);
}

function mapOfferStateToBadge(state){
  switch(state){
    case 'activa': return 'badge--accepted';
    case 'en_revision': return 'badge--review';
    case 'vencida': return 'badge--rejected';
    default: return 'badge--pending';
  }
}

function estadoLabel(state){
  if(state === 'activa') return 'Activa';
  if(state === 'en_revision') return 'En Revisión';
  if(state === 'vencida') return 'Vencida';
  return state;
}
