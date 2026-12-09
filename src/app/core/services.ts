import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { siteConfig } from '../config/site.config';
/** Centralized, deliberately metadata-only logging. Never pass lead payloads here. */
@Injectable({ providedIn: 'root' })
export class Logger {
  info(operation: string) {
    console.info(`[harsh-traders] ${operation}`);
  }
  warn(operation: string) {
    console.warn(`[harsh-traders] ${operation}`);
  }
}
@Injectable({ providedIn: 'root' })
export class BrowserStore {
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private log = inject(Logger);
  read<T>(key: string, fallback: T): T {
    if (!this.browser) return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      this.log.warn('storage.read.failed');
      return fallback;
    }
  }
  write(key: string, value: unknown) {
    if (this.browser)
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        this.log.warn('storage.write.failed');
      }
  }
}
@Injectable({ providedIn: 'root' })
export class ToastService {
  message = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  show(message: string) {
    this.message.set(message);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.message.set(''), 5000);
  }
}
@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  set(
    title: string,
    description = siteConfig.description,
    path = '/',
    image = '/assets/images/hero.webp',
  ) {
    const full = `${title} | ${siteConfig.name}`;
    this.title.setTitle(full);
    this.meta.updateTag({ name: 'description', content: description });
    for (const [property, content] of Object.entries({
      'og:title': full,
      'og:description': description,
      'og:url': siteConfig.url + path,
      'og:image': new URL(image, siteConfig.url).href,
      'og:type': 'website',
    }))
      this.meta.updateTag({ property, content });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    let canonical = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.rel = 'canonical';
      this.doc.head.appendChild(canonical);
    }
    canonical.href = siteConfig.url + path;
  }
  json(id: string, data: unknown) {
    this.doc.getElementById(`json-${id}`)?.remove();
    if (!data) return;
    const el = this.doc.createElement('script');
    el.id = `json-${id}`;
    el.type = 'application/ld+json';
    el.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    this.doc.head.appendChild(el);
  }
}
