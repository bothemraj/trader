import { LanguageService, TranslatePipe } from './core/language';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  NavigationStart,
  NavigationError,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { siteConfig } from './config/site.config';
import { Logger, SeoService, ToastService } from './core/services';
import { OrderService } from './core/orders';
import { Modal } from './shared/ui/ui';
@Component({
  selector: 'app-root',
  imports: [TranslatePipe, RouterOutlet, RouterLink, RouterLinkActive, Modal],
  template: ` <a class="skip-link" href="#main">{{ 'Skip to content' | t }}</a>
    <div class="announcement">
      <div class="container">
        <span
          >{{ 'Wholesale & Retail Available ·' | t }}<span lang="hi">थोक एवं खुदरा उपलब्ध</span></span
        ><a routerLink="/contact">{{ c.contact.phone || 'Let’s talk about your order' | t }}</a>
      </div>
    </div>
    <header>
      <div class="container header-inner">
        <a routerLink="/" class="brand" [attr.aria-label]="'Harsh Traders home' | t"
          ><img src="/assets/brand-mark.svg" width="54" height="48" alt="" /><span
            >{{ 'Harsh Traders' | t }}<small lang="hi">हर्ष ट्रेडर्स</small></span
          ></a
        >
        <nav class="desktop-nav" [attr.aria-label]="'Main navigation' | t">
          @for (item of nav; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.path === '/' }"
              ariaCurrentWhenActive="page"
              >{{ item.label | t }}</a
            >
          }
        </nav>
        <div class="header-tools">
          <button
            class="language-button"
            type="button"
            (click)="language.toggle()"
            [attr.aria-label]="language.locale() === 'en' ? 'Switch to Hindi' : 'Switch to English'"
          >
            {{ language.locale() === 'en' ? 'हिन्दी' : 'English' }}</button
          ><a routerLink="/order-list" class="button desktop-list">{{
            'Order list (' + orders.count() + ')' | t
          }}</a
          ><button class="button outline menu-button" (click)="menu.open()" aria-haspopup="dialog">
            {{ 'Menu' | t }}
          </button>
        </div>
      </div>
    </header>
    <app-modal #menu label="Main navigation"
      ><nav class="mobile-nav" [attr.aria-label]="'Mobile navigation' | t">
        @for (item of nav; track item.path) {
          <a [routerLink]="item.path" (click)="menu.close()">{{ item.label | t }}</a>
        }
        <a routerLink="/order-list" (click)="menu.close()">{{
          'Order list (' + orders.count() + ')' | t
        }}</a>
      </nav></app-modal
    >
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer>
      <div class="container footer-grid">
        <div>
          <h3>{{ 'Harsh Traders ·' | t }}<span lang="hi">हर्ष ट्रेडर्स</span></h3>
          <p>{{ 'Pure. Natural. Healthy.' | t }}<br />{{ 'Wholesale & Retail' | t }}</p>
        </div>
        <nav [attr.aria-label]="'Footer navigation' | t">
          <h3>{{ 'Pages' | t }}</h3>
          @for (item of nav.slice(1); track item.path) {
            <a [routerLink]="item.path">{{ item.label | t }}</a>
          }
        </nav>
        <div>
          <h3>{{ 'Contact' | t }}</h3>
          @if (c.contact.phone) {
            <a [href]="'tel:' + c.contact.phone">{{ c.contact.phone | t }}</a>
          }
          @if (c.contact.address) {
            <p>{{ c.contact.address | t }}</p>
          }
          @if (c.contact.email) {
            <a [href]="'mailto:' + c.contact.email">{{ c.contact.email | t }}</a>
          }
          <a routerLink="/contact">{{ 'Contact & enquiries' | t }}</a>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© {{ year | t }} Harsh Traders</span
        ><a routerLink="/privacy-policy">{{ 'Privacy' | t }}</a
        ><a routerLink="/terms">{{ 'Terms' | t }}</a>
      </div>
    </footer>
    @if (showMobileList()) {
      <div class="mobile-order-bar">
        <a class="button" [routerLink]="orders.count() ? '/order-list' : '/products'">{{
          (orders.count() ? 'Review ' + orders.count() + ' packs' : 'Browse products') | t
        }}</a>
      </div>
    }
    <div class="toast" role="status" aria-live="polite" [class.visible]="toast.message()">
      {{ toast.message() | t }}
    </div>`,
})
export class App {
  language = inject(LanguageService);
  c = siteConfig;
  orders = inject(OrderService);
  toast = inject(ToastService);
  year = new Date().getFullYear();
  showMobileList = signal(true);
  nav = [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Wholesale', path: '/wholesale' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];
  constructor() {
    const seo = inject(SeoService);
    const log = inject(Logger);
    const router = inject(Router);
    seo.json('organization', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    });
    router.events.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((event) => {
      if (event instanceof NavigationStart) seo.json('page', null);
      if (event instanceof NavigationEnd) {
        this.showMobileList.set(!/^\/(products\/|order-list)/.test(event.urlAfterRedirects));
        log.info('navigation.completed');
      }
      if (event instanceof NavigationError) log.warn('navigation.failed');
    });
  }
}
