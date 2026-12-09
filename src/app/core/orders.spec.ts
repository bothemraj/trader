import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { BrowserStore } from './services';
import { OrderService, WhatsAppService } from './orders';
import { siteConfig } from '../config/site.config';

describe('storefront orders', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        {
          provide: BrowserStore,
          useValue: { read: (_: string, fallback: unknown) => fallback, write: vi.fn() },
        },
      ],
    }),
  );
  afterEach(() => vi.restoreAllMocks());
  it('merges identical packs but keeps different pack sizes separate', () => {
    const orders = TestBed.inject(OrderService);
    orders.add('makhana', '500 g', 2);
    orders.add('makhana', '500 g', 3);
    orders.add('makhana', '1 kg', 1);
    expect(orders.lines()).toHaveLength(2);
    expect(orders.count()).toBe(6);
    expect(orders.summary()).toContain('Makhana — 500 g × 5');
    orders.remove('makhana', '500 g');
    expect(orders.count()).toBe(1);
  });
  it('rejects unknown products, packs and quantities without persistence', () => {
    const orders = TestBed.inject(OrderService);
    for (const qty of [0, -1, 1.5, 100, NaN])
      expect(orders.add('makhana', '500 g', qty)).toBe(false);
    expect(orders.add('missing', '500 g')).toBe(false);
    expect(orders.add('makhana', 'unknown')).toBe(false);
    expect(TestBed.inject(BrowserStore).write).not.toHaveBeenCalled();
  });
  it('does not silently truncate quantities above the limit', () => {
    const orders = TestBed.inject(OrderService);
    orders.add('makhana', '500 g', 99);
    expect(orders.add('makhana', '500 g', 1)).toBe(false);
    expect(orders.count()).toBe(99);
  });
  it('merges changed packs atomically and supports undo', () => {
    const orders = TestBed.inject(OrderService);
    orders.add('makhana', '250 g', 3);
    orders.add('makhana', '500 g', 2);
    expect(orders.update('makhana', '250 g', '500 g', 4)).toBe(true);
    expect(orders.lines()).toEqual([{ productId: 'makhana', pack: '500 g', quantity: 6 }]);
    expect(orders.update('makhana', '500 g', '500 g', 100)).toBe(false);
    expect(orders.count()).toBe(6);
    orders.remove('makhana', '500 g');
    orders.undo();
    expect(orders.count()).toBe(6);
  });
  it('requires a separate measured enquiry for bulk', () => {
    expect(TestBed.inject(OrderService).add('makhana', 'Bulk', 3)).toBe(false);
  });
  it('encodes bilingual messages and reports a blocked WhatsApp handoff', () => {
    const original = siteConfig.contact.whatsapp;
    siteConfig.contact.whatsapp = '919999999999';
    try {
      const wa = TestBed.inject(WhatsAppService);
      const message = 'मखाना & coconut\n500 g × 2';
      expect(new URL(wa.url(message)!).searchParams.get('text')).toBe(message);
      vi.spyOn(window, 'open').mockReturnValue(null);
      expect(wa.open(message)).toContain('blocked');
    } finally {
      siteConfig.contact.whatsapp = original;
    }
  });
});
