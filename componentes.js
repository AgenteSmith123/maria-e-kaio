const drawings = {
 pin:'<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 check:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 9h18m-13 6 3 3 5-6"/>',
 gift:'<rect x="4" y="9" width="16" height="12" rx="2"/><path d="M3 13h18M12 9v12m0-12C4 9 6 1 10 5l2 4c8 0 6-8 2-4Z"/>',
 book:'<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"/>',
 qr:'<path d="M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm9-12v5m0 4H3m18 0h-5v5h5v4h-5m-4-5v5"/>',
 home:'<path d="m2 11 10-8 10 8m-3-2v12H5V9m5 12v-7h4v7"/>',
 living:'<path d="M5 17v3m14-3v3M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v3h12v-3h3v6H3z"/>',
 bedroom:'<path d="M3 20V7m18 13V11H3m0 6h18M6 11V8h6v3"/>',
 kitchen:'<path d="M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm-2 0h20M7 6h10m-7-2h4"/>',
 bathroom:'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zm3 7v2m12-2v2M5 12V6a2 2 0 0 1 4 0"/>',
 utilities:'<path d="m9 4 3-2 8 8-3 3-2-2L5 21l-2-2L13 9z"/>',
 people:'<circle cx="9" cy="7" r="3"/><circle cx="17" cy="8" r="2"/><path d="M3 20v-3a6 6 0 0 1 12 0v3m2-6a4 4 0 0 1 4 4v2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 dress:'<path d="m8 3 4 2 4-2-1 7 6 10c-6 2-12 2-18 0l6-10z"/>',
 phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 21 21 3"/>',
 rings:'<circle cx="9" cy="13" r="6"/><circle cx="16" cy="13" r="6"/>'
};
export function icon(name) {
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[name] ?? drawings.book}</svg>`;
}

export function normalize(value) {
 return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export async function copyText(value, status, fallback) {
 fallback.hidden = true;
 status.textContent = '';
 try {
  await navigator.clipboard.writeText(value);
  status.textContent = 'Copiado.';
 } catch {
  fallback.hidden = false;
  const input = fallback.querySelector('textarea');
  input.value = value;
  input.focus();
  input.select();
  status.textContent = 'Seleção pronta. Use a opção de copiar do seu dispositivo.';
 }
}
