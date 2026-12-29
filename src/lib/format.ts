export function formatCurrency(amount: number | string | null | undefined, currency = 'KES'): string {
  if (amount === null || amount === undefined || amount === '') return '';
  const num = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
  if (Number.isNaN(num)) return '';
  return `${currency} ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortDate(date: Date | string | null | undefined): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '—';
  return d.toISOString().split('T')[0];
}

export function sanitizeWhatsappNumber(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsappProductUrl(
  whatsappNumber: string,
  productName: string,
  priceText: string,
  pageUrl: string
): string {
  const cleanPhone = sanitizeWhatsappNumber(whatsappNumber);
  const msg = `Hello! I would like to order *${productName}* (${priceText}).\nProduct link: ${pageUrl}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
}
