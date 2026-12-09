import { afterNextRender, computed, inject, Injectable, signal } from '@angular/core';
import { BrowserStore, Logger, ToastService } from './services';
import { products } from '../data/products.data';
import { siteConfig } from '../config/site.config';

export interface OrderLine {
  productId: string;
  pack: string;
  quantity: number;
}

/** Persist product choices only. Customer details deliberately never enter browser storage. */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private store = inject(BrowserStore);
  private log = inject(Logger);
  private toast = inject(ToastService);
  readonly lines = signal<OrderLine[]>([]);
  readonly removed = signal<OrderLine | null>(null);
  readonly productCount = computed(() => new Set(this.lines().map((line) => line.productId)).size);
  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly items = computed(() =>
    this.lines().map((line) => ({
      ...line,
      product: products.find((p) => p.id === line.productId)!,
    })),
  );
  constructor() {
    afterNextRender(() => {
      const saved = this.store.read<unknown>('harsh-traders.order.v1', []);
      // Stored values are untrusted and may reference an older catalogue.
      if (!Array.isArray(saved)) {
        this.log.warn('order.restore.invalid');
        return;
      }
      const valid: OrderLine[] = [];
      for (const item of saved.slice(0, 100)) {
        if (!item || typeof item !== 'object') continue;
        const p = products.find((p) => p.id === item.productId);
        if (
          !p?.variants?.includes(item.pack) ||
          item.pack === 'Bulk' ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 99
        )
          continue;
        if (!valid.some((line) => line.productId === item.productId && line.pack === item.pack))
          valid.push({ productId: item.productId, pack: item.pack, quantity: item.quantity });
      }
      this.lines.set(valid);
      this.log.info('order.restore.completed');
    });
  }
  add(productId: string, pack: string, quantity = 1): boolean {
    if (
      !products.find((p) => p.id === productId)?.variants?.includes(pack) ||
      pack === 'Bulk' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      this.log.warn('order.add.validation.failed');
      return false;
    }
    const existing = this.lines().find(
      (line) => line.productId === productId && line.pack === pack,
    );
    if (existing && existing.quantity + quantity > 99) {
      this.toast.show('Maximum 99 packs per selection. Use the wholesale form for larger orders.');
      return false;
    }
    this.lines.update((lines) =>
      existing
        ? lines.map((line) =>
            line === existing ? { ...line, quantity: line.quantity + quantity } : line,
          )
        : [...lines, { productId, pack, quantity }],
    );
    this.persist();
    this.log.info('order.add.completed');
    this.toast.show(
      `Added ${products.find((p) => p.id === productId)!.name} · ${pack} × ${quantity}`,
    );
    return true;
  }
  /** Merge a changed pack atomically; invalid edits leave the original selection intact. */
  update(productId: string, oldPack: string, pack: string, quantity: number): boolean {
    const original = this.lines().find(
      (line) => line.productId === productId && line.pack === oldPack,
    );
    const target = this.lines().find(
      (line) => line.productId === productId && line.pack === pack && line !== original,
    );
    const total = quantity + (target?.quantity || 0);
    if (
      !original ||
      pack === 'Bulk' ||
      !products.find((p) => p.id === productId)?.variants?.includes(pack) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      total > 99
    ) {
      this.log.warn('order.update.validation.failed');
      return false;
    }
    this.lines.update((lines) => [
      ...lines.filter((line) => line !== original && line !== target),
      { productId, pack, quantity: total },
    ]);
    this.persist();
    this.log.info('order.update.completed');
    return true;
  }
  remove(productId: string, pack: string) {
    this.removed.set(
      this.lines().find((line) => line.productId === productId && line.pack === pack) || null,
    );
    this.lines.update((lines) =>
      lines.filter((line) => line.productId !== productId || line.pack !== pack),
    );
    this.persist();
    this.log.info('order.remove.completed');
  }
  undo() {
    const line = this.removed();
    if (line && this.add(line.productId, line.pack, line.quantity)) this.removed.set(null);
  }
  summary() {
    return this.items()
      .map((line) => `${line.product.name} — ${line.pack} × ${line.quantity}`)
      .join('\n');
  }
  private persist() {
    this.store.write('harsh-traders.order.v1', this.lines());
  }
}

/** Handoff only: WhatsApp requires the visitor to review and send the message. */
@Injectable({ providedIn: 'root' })
export class WhatsAppService {
  private log = inject(Logger);
  readonly available = /^\+?[1-9]\d{7,14}$/.test(siteConfig.contact.whatsapp);
  url(message: string): string | null {
    if (!this.available) {
      this.log.warn('whatsapp.configuration.missing');
      return null;
    }
    return `https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
  }
  open(message: string): string {
    this.log.info('whatsapp.handoff.started');
    const url = this.url(message);
    if (!url)
      return 'WhatsApp ordering is not available yet. Please try again when our contact details are published.';
    // A new tab keeps unsent form details in memory if the visitor returns.
    const tab = window.open(url, '_blank');
    if (!tab) {
      this.log.warn('whatsapp.handoff.blocked');
      return 'Your browser blocked WhatsApp. Allow pop-ups for this site and try again.';
    }
    tab.opener = null;
    this.log.info('whatsapp.handoff.opened');
    return '';
  }
}
