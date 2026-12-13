const displayText = value => typeof value === 'string' ? value.trim() : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';
export function normalizeCatalogue(input) {
  if (!Array.isArray(input)) return [];
  return input.filter(record=>record && typeof record==='object' && !Array.isArray(record) && displayText(record.id)).map(record=>({
    ...record,
    id:displayText(record.id), name:displayText(record.name)||displayText(record.title)||'Product',
    category:displayText(record.category)||'others', brand:displayText(record.brand),
    description:displayText(record.description), badge:displayText(record.badge),
    image:typeof record.image==='string'?record.image.trim():'',
    images:Array.isArray(record.images)?record.images.filter(url=>typeof url==='string'&&url.trim()):Array.isArray(record.image)?record.image.filter(url=>typeof url==='string'&&url.trim()):[],
    price:typeof record.price==='number'||typeof record.price==='string'?Number(record.price):NaN
  }));
}
