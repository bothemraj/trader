import { TranslatePipe } from '../core/language';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { products } from '../data/products.data';
import { siteConfig } from '../config/site.config';
import { OrderService, WhatsAppService } from '../core/orders';
import { Logger, SeoService, ToastService } from '../core/services';
import { ProductCard } from '../shared/store-ui';
import { PackPicker } from '../shared/pack-picker';
import { Modal } from '../shared/ui/ui';
@Component({
  selector: 'app-product-detail',
  imports: [TranslatePipe, RouterLink, ProductCard, PackPicker, Modal],
  template: `<section class="container page detail-page">
    @if (product(); as p) {
      <nav class="breadcrumb" [attr.aria-label]="'Breadcrumb' | t">
        <a routerLink="/">{{ 'Home' | t }}</a> /
        <a routerLink="/products">{{ 'Products' | t }}</a> / {{ p.name | t }}
      </nav>
      <div class="detail-grid">
        <div class="product-gallery">
          <button
            class="gallery-main"
            (click)="zoom.open()"
            [attr.aria-label]="'Enlarge product image' | t"
          >
            <img
              [src]="p.images[selected()].src"
              [alt]="p.images[selected()].alt"
              width="805"
              height="776"
              fetchpriority="high"
            /><span>{{ 'View closer' | t }}</span>
          </button>
          @if (p.images.length > 1) {
            <div class="thumbnails">
              @for (image of p.images; track image.src; let index = $index) {
                <button
                  (click)="selected.set(index)"
                  [attr.aria-pressed]="selected() === index"
                  [attr.aria-label]="'Show image ' + (index + 1)"
                >
                  <img [src]="image.src" [alt]="image.alt" width="80" height="80" />
                </button>
              }
            </div>
          }
          <p class="image-caption">
            {{
              'Collection imagery. Confirm current packaging and product details before ordering.'
                | t
            }}
          </p>
        </div>
        <div class="detail-copy">
          <p class="eyebrow">{{ 'THE HARSH TRADERS COLLECTION' | t }}</p>
          <h1>{{ p.name | t }}</h1>
          <p class="hindi page-hindi" lang="hi">{{ p.hindi | t }}</p>
          <p class="detail-description">{{ p.description | t }}</p>
          <p class="price">{{ 'Price on request' | t }}</p>
          <div #purchase class="purchase-panel"><app-pack-picker #picker [product]="p" /></div>
          <div class="actions secondary-actions">
            <button class="text-link" (click)="ask()">{{ 'Ask on WhatsApp' | t }}</button
            ><button class="text-link" (click)="share()">{{ 'Share product' | t }}</button>
          </div>
          @if (error()) {
            <p class="error" role="alert">{{ error() | t }}</p>
          }
          <p class="wholesale-note">
            {{ 'Buying for a shop or event?' | t
            }}<a routerLink="/wholesale" [queryParams]="{ product: p.name }">{{
              'Get wholesale rates' | t
            }}</a>
          </p>
          <a class="text-link" routerLink="/order-list"
            >View order list ({{ orders.count() | t }})</a
          >
        </div>
      </div>
      <section class="detail-info">
        <h2>A little more about {{ p.name | t }}</h2>
        <div class="three-grid">
          @for (entry of details(); track entry[0]) {
            <article>
              <h3>{{ entry[0] | t }}</h3>
              <p>{{ entry[1] | t }}</p>
            </article>
          }
        </div>
      </section>
      <section class="related">
        <h2>{{ 'You may also like' | t }}</h2>
        <div class="product-grid related-grid">
          @for (item of related(); track item.id) {
            <app-store-product-card [product]="item" [compact]="true" />
          }
        </div>
      </section>
      <app-modal #zoom [label]="p.name + ' image viewer'"
        ><h2>{{ p.name | t }}</h2>
        <div class="zoom-stage">
          <img
            [src]="p.images[selected()].src"
            [alt]="p.images[selected()].alt"
            [style.width.%]="zoomed() ? 150 : 100"
          />
        </div>
        <button class="button outline" (click)="zoomed.set(!zoomed())">
          {{ (zoomed() ? 'Fit image' : 'Zoom in') | t }}
        </button></app-modal
      >
      @if (sticky()) {
        <div class="mobile-product-bar">
          <span>{{ p.name | t }}</span
          ><button class="button" (click)="choose()">{{ 'Choose pack' | t }}</button>
        </div>
      }
    } @else {
      <h1>{{ 'Product not found' | t }}</h1>
      <p>{{ 'This product is not in our current catalogue.' | t }}</p>
      <a routerLink="/products" class="button">{{ 'Browse products' | t }}</a>
    }
  </section>`,
})
export class ProductDetailPage {
  private route = inject(ActivatedRoute);
  private params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  private seo = inject(SeoService);
  private whatsapp = inject(WhatsAppService);
  private toast = inject(ToastService);
  private log = inject(Logger);
  private destroy = inject(DestroyRef);
  orders = inject(OrderService);
  product = computed(() => products.find((p) => p.slug === this.params().get('slug')));
  error = signal('');
  selected = signal(0);
  zoomed = signal(false);
  sticky = signal(false);
  purchase = viewChild<ElementRef<HTMLElement>>('purchase');
  picker = viewChild<PackPicker>('picker');
  details = computed(() => Object.entries(this.product()?.specifications || {}));
  related = computed(() => products.filter((p) => p.id !== this.product()?.id));
  constructor() {
    effect(() => {
      const p = this.product();
      this.selected.set(0);
      this.error.set('');
      if (p) {
        this.seo.set(p.name, p.description, '/products/' + p.slug, p.images[0].src);
        this.seo.json('page', {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.name,
          description: p.description,
          image: p.images.map((image) => new URL(image.src, siteConfig.url).href),
        });
      } else {
        this.seo.set('Product not found');
        this.seo.json('page', null);
      }
    });
    afterNextRender(() => {
      const target = this.purchase()?.nativeElement;
      if (!target) return;
      const observer = new IntersectionObserver(
        ([entry]) => this.sticky.set(!entry.isIntersecting),
        { threshold: 0 },
      );
      observer.observe(target);
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }
  choose() {
    this.purchase()?.nativeElement.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center',
    });
    this.purchase()
      ?.nativeElement.querySelector<HTMLButtonElement>('button')
      ?.focus({ preventScroll: true });
  }
  ask() {
    const p = this.product();
    const picker = this.picker();
    if (!p || !picker) return;
    if (picker.pack() === 'Bulk') {
      this.error.set('Use the wholesale enquiry to specify the weight or volume needed.');
      return;
    }
    if (!Number.isInteger(picker.quantity) || picker.quantity < 1 || picker.quantity > 99) {
      this.error.set('Choose a whole quantity from 1 to 99.');
      return;
    }
    this.error.set(
      this.whatsapp.open(
        `Hello Harsh Traders, please share availability and pricing for ${p.name}, ${picker.pack()} × ${picker.quantity}.`,
      ),
    );
  }
  async share() {
    const url = new URL('/products/' + this.product()!.slug, location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: this.product()!.name, url });
      else {
        await navigator.clipboard.writeText(url);
        this.toast.show('Product link copied.');
      }
      this.log.info('product.share.completed');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      this.log.warn('product.share.failed');
      this.error.set('Sharing is unavailable. Copy the product link from your address bar.');
    }
  }
}
