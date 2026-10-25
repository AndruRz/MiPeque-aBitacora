const STATUSES = Object.freeze({
  EX: 'Extinta',
  EW: 'Extinta en estado silvestre',
  CR: 'En peligro crítico',
  EN: 'En peligro',
  VU: 'Vulnerable',
  NT: 'Casi amenazada',
  LC: 'Preocupación menor',
  DD: 'Datos insuficientes',
  NE: 'No evaluada',
});

export function describeConservation(status) {
  const code = String(status?.status ?? '').toUpperCase();
  if (!STATUSES[code]) return null;
  return { code, label: STATUSES[code] };
}
