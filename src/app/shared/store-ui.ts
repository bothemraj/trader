import { TranslatePipe } from '../core/language';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../data/product.model';
import { Modal } from './ui/ui';
import { PackPicker } from './pack-picker';
@Component({
  selector: 'app-store-product-card',
  imports: [TranslatePipe, RouterLink, Modal, PackPicker],
  template: `<article class="product-card" [class.compact]="compact()">
      <a [routerLink]="['/products', product().slug]" class="product-image"
        ><img
          [src]="product().images[0].src"
          [alt]="product().name"
          width="640"
          height="480"
          loading="lazy"
      /></a>
      <div class="product-copy">
        <p class="eyebrow">
          {{ (product().category === 'makhana' ? 'LIGHT & CRUNCHY' : 'COCONUT ESSENTIALS') | t }}
        </p>
        <a [routerLink]="['/products', product().slug]"
          ><h3>{{ product().name | t }}</h3>
          <p class="hindi" lang="hi">{{ product().hindi | t }}</p></a
        >
        @if (!compact()) {
          <p class="product-description">{{ product().shortDescription | t }}</p>
        }
        <div class="product-bottom">
          <p>{{ 'Price on request' | t }}</p>
          <button
            class="button outline small"
            type="button"
            (click)="picker.open()"
            [attr.aria-label]="'Choose pack for ' + product().name"
          >
            {{ 'Choose pack' | t }}
          </button>
        </div>
      </div>
    </article>
    <app-modal #picker [label]="'Choose pack for ' + product().name"
      ><h2>{{ product().name | t }}</h2>
      <p class="hindi" lang="hi">{{ product().hindi | t }}</p>
      <app-pack-picker [product]="product()"
    /></app-modal>`,
})
export class ProductCard {
  product = input.required<Product>();
  compact = input(false);
}
@Component({
  imports: [TranslatePipe],
  selector: 'app-promises',
  template: `<div class="benefit-strip">
    <div>
      <span aria-hidden="true">◇</span>
      <h3>{{ 'A considered selection' | t }}</h3>
      <p>{{ 'Makhana and coconut essentials.' | t }}</p>
    </div>
    <div>
      <span aria-hidden="true">◉</span>
      <h3>{{ 'Know what you buy' | t }}</h3>
      <p>{{ 'Ask about grade, origin and current stock.' | t }}</p>
    </div>
    <div>
      <span aria-hidden="true">◎</span>
      <h3>{{ 'For home & business' | t }}</h3>
      <p>{{ 'Single packs and wholesale enquiries.' | t }}</p>
    </div>
  </div>`,
})
export class Promises {}
