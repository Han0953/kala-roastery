export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${formatted}`;
}

export function formatDateTimeID(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function generateOrderCode(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `KALA-${yy}${mm}-${suffix}`;
}

export function generateBookingCode(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const suffix = String(Math.floor(10 + Math.random() * 90));
  return `RSV-${yy}${mm}-${suffix}`;
}

export function getJakartaHour(now: Date = new Date()): number {
  try {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      hour12: false,
    }).format(now);
    const parsed = Number.parseInt(hourStr, 10);
    return Number.isNaN(parsed) ? now.getHours() : parsed;
  } catch {
    return now.getHours();
  }
}

export function isCafeOpenNow(
  openHour: number,
  closeHour: number,
  now: Date = new Date(),
): boolean {
  const hour = getJakartaHour(now);
  if (openHour <= closeHour) {
    return hour >= openHour && hour < closeHour;
  }
  return hour >= openHour || hour < closeHour;
}

export function padHour(hour: number): string {
  return `${String(Math.max(0, Math.min(23, Math.floor(hour)))).padStart(2, '0')}:00`;
}
