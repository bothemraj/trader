import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Injectable, Pipe, PipeTransform, signal } from '@angular/core';
import { BrowserStore, Logger } from './services';
import { hindi } from '../config/translations';
/** Language preference is non-sensitive and restored only after hydration. */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private store = inject(BrowserStore);
  private doc = inject(DOCUMENT);
  private log = inject(Logger);
  readonly locale = signal<'en' | 'hi'>('en');
  constructor() {
    afterNextRender(() => {
      this.set(
        this.store.read<string>('harsh-traders.language', 'en') === 'hi' ? 'hi' : 'en',
        false,
      );
    });
  }
  set(locale: 'en' | 'hi', persist = true) {
    this.locale.set(locale);
    this.doc.documentElement.lang = locale;
    if (persist) {
      this.store.write('harsh-traders.language', locale);
      this.log.info('language.changed');
    }
  }
  toggle() {
    this.set(this.locale() === 'en' ? 'hi' : 'en');
  }
  text(value: unknown): string {
    const text = String(value ?? '');
    if (this.locale() === 'en') return text;
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (hindi[normalized]) return hindi[normalized];
    if (/^Choose pack for /.test(text)) return 'पैक चुनें: ' + this.text(text.slice(16));
    if (/^Order list \(/.test(text)) return text.replace('Order list', 'ऑर्डर सूची');
    if (/^Review \d+ packs$/.test(text)) return text.replace(/Review (\d+) packs/, '$1 पैक जाँचें');
    if (/^\d+ products$/.test(text)) return text.replace('products', 'उत्पाद');
    if (/^(Increase|Decrease|Quantity for|Remove) /.test(text)) {
      return text
        .replace('Increase', 'बढ़ाएँ')
        .replace('Decrease', 'घटाएँ')
        .replace('Quantity for', 'मात्रा:')
        .replace('Remove', 'हटाएँ');
    }
    return text;
  }
}
/** Impure by design: signals inside a pure pipe would not rerun for unchanged text inputs. */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private language = inject(LanguageService);
  transform(value: unknown) {
    return this.language.text(value);
  }
}
