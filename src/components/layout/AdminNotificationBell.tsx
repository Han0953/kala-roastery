import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  CalendarCheck,
  Check,
  Checks,
  Receipt,
  Warning,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { useAdminNotificationStore } from '@/store/useAdminNotificationStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';

type NotificationCategory = 'all' | 'order' | 'reservation' | 'stock';

interface AdminNotificationItem {
  id: string;
  category: Exclude<NotificationCategory, 'all'>;
  title: string;
  description: string;
  timestamp: string;
  to: string;
}

export function AdminNotificationBell() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const orders = useOrderStore((s) => s.orders);
  const reservations = useOperationsStore((s) => s.reservations);
  const items = useCatalogStore((s) => s.items);
  const readIds = useAdminNotificationStore((s) => s.readIds);
  const markRead = useAdminNotificationStore((s) => s.markRead);
  const markAllRead = useAdminNotificationStore((s) => s.markAllRead);

  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationCategory>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const notifications = useMemo<AdminNotificationItem[]>(() => {
    const list: AdminNotificationItem[] = [];

    for (const order of orders) {
      if (order.status === 'pending' || order.status === 'preparing') {
        const modeText =
          order.orderType === 'dine-in'
            ? `Meja ${order.tableCode ?? '-'}`
            : `Takeaway ${order.pickupTime ?? 'ASAP'}`;
        list.push({
          id: `order-${order.id}-${order.status}-${order.paymentStatus ?? 'paid'}`,
          category: 'order',
          title:
            order.paymentStatus === 'verifying'
              ? `Perlu Cek QRIS ${order.orderCode}`
              : order.status === 'pending'
                ? `Pesanan Baru ${order.orderCode}`
                : `Pesanan Diproses ${order.orderCode}`,
          description: `${order.customerName} • ${modeText} • ${formatIDR(order.totalAmount)}`,
          timestamp: order.updatedAt,
          to: '/admin/orders',
        });
      }
    }

    for (const res of reservations) {
      if (res.status === 'pending') {
        list.push({
          id: `rsv-${res.id}`,
          category: 'reservation',
          title: `Reservasi Baru ${res.bookingCode}`,
          description: `${res.guestName} • ${res.date} ${res.timeSlot} WIB (${res.area === 'indoor' ? 'Indoor' : 'Outdoor'})`,
          timestamp: res.createdAt,
          to: '/admin/reservations',
        });
      }
    }

    for (const item of items) {
      if (item.stock <= item.lowStockThreshold) {
        list.push({
          id: `stock-${item.id}-${item.stock}`,
          category: 'stock',
          title:
            item.stock === 0
              ? `Stok Habis: ${item.name}`
              : `Stok Menipis: ${item.name}`,
          description: `Sisa ${item.stock} porsi (${item.sku})`,
          timestamp: item.updatedAt,
          to: '/admin/menu',
        });
      }
    }

    return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [orders, reservations, items]);

  const readSet = useMemo(() => new Set(readIds), [readIds]);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !readSet.has(n.id)).length,
    [notifications, readSet],
  );

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? notifications
        : notifications.filter((n) => n.category === filter),
    [notifications, filter],
  );

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleOpenItem = (notif: AdminNotificationItem) => {
    markRead(notif.id);
    setOpen(false);
    navigate(notif.to);
  };

  const renderCategoryIcon = (cat: AdminNotificationItem['category']) => {
    if (cat === 'order') {
      return (
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
          <Receipt size={16} weight="bold" aria-hidden="true" />
        </span>
      );
    }
    if (cat === 'reservation') {
      return (
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-success-bg text-success">
          <CalendarCheck size={16} weight="bold" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-warning-bg text-warning">
        <Warning size={16} weight="bold" aria-hidden="true" />
      </span>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `Notifikasi admin (${unreadCount} belum dibaca)`
            : 'Notifikasi admin'
        }
        title="Notifikasi masuk"
        className={cn(
          'kala-pressable relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border transition-colors sm:h-11 sm:w-11',
          open
            ? 'border-accent bg-accent-soft text-accent'
            : 'border-line-strong bg-surface text-ink hover:border-accent',
        )}
      >
        <Bell size={18} weight={unreadCount > 0 ? 'fill' : 'bold'} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="tabular-mono absolute -top-1 -right-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-ink">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="admin-notif-popover"
            role="dialog"
            aria-label="Pusat Notifikasi Admin"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(-6px) scale(0.98)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translateY(0px) scale(1)' }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(-4px) scale(0.98)' }
            }
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ boxShadow: 'var(--shadow-float)' }}
            className="fixed inset-x-3 top-16 z-50 flex max-h-[72dvh] flex-col overflow-hidden rounded-card border border-line-strong bg-elevated text-ink sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-3 sm:px-4">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="whitespace-nowrap font-display text-sm font-semibold text-ink sm:text-base">
                  Notifikasi
                </h2>
                {unreadCount > 0 && (
                  <span className="tabular-mono shrink-0 whitespace-nowrap rounded-badge bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-ink">
                    {unreadCount} baru
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllRead(notifications.map((n) => n.id))}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-badge px-2 py-1 text-xs font-semibold text-accent hover:bg-accent-soft"
                >
                  <Checks size={15} weight="bold" aria-hidden="true" />
                  <span>Tandai dibaca</span>
                </button>
              )}
            </div>

            <div className="kala-no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-line bg-surface/50 px-3 py-2">
              {(
                [
                  { id: 'all', label: 'Semua', count: notifications.length },
                  {
                    id: 'order',
                    label: 'Pesanan',
                    count: notifications.filter((n) => n.category === 'order').length,
                  },
                  {
                    id: 'reservation',
                    label: 'Reservasi',
                    count: notifications.filter((n) => n.category === 'reservation').length,
                  },
                  {
                    id: 'stock',
                    label: 'Stok',
                    count: notifications.filter((n) => n.category === 'stock').length,
                  },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={cn(
                      'inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-badge px-2.5 py-1 text-xs font-medium transition-colors',
                      active
                        ? 'bg-accent font-semibold text-accent-ink'
                        : 'text-ink-muted hover:bg-elevated hover:text-ink',
                    )}
                  >
                    <span>{tab.label}</span>
                    <span className="tabular-mono opacity-80">{tab.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="kala-no-scrollbar flex-1 overflow-y-auto overscroll-contain p-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface text-success">
                    <Check size={18} weight="bold" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium text-ink">
                    Semua pesan sudah terpantau.
                  </p>
                  <p className="text-xs text-ink-muted">
                    Pesanan baru, permintaan reservasi, dan stok menipis akan tampil otomatis di sini.
                  </p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((notif) => {
                    const isUnread = !readSet.has(notif.id);
                    return (
                      <li key={notif.id}>
                        <button
                          type="button"
                          onClick={() => handleOpenItem(notif)}
                          className={cn(
                            'flex w-full items-start gap-3 rounded-control p-2.5 text-left transition-colors',
                            isUnread
                              ? 'bg-accent-soft/65 hover:bg-accent-soft'
                              : 'hover:bg-surface/80',
                          )}
                        >
                          {renderCategoryIcon(notif.category)}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold leading-snug text-ink sm:text-sm">
                                {notif.title}
                              </p>
                              {isUnread && (
                                <span
                                  aria-label="Belum dibaca"
                                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent"
                                />
                              )}
                            </div>
                            <p className="text-xs leading-relaxed text-ink-muted">
                              {notif.description}
                            </p>
                            <p className="tabular-mono text-[10px] text-ink-muted/85">
                              {formatDateTimeID(notif.timestamp)}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
