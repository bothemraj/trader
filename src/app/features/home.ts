import { TranslatePipe } from '../core/language';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { products } from '../data/products.data';
import { ProductCard, Promises } from '../shared/store-ui';
@Component({
  selector: 'app-home',
  imports: [TranslatePipe, RouterLink, ProductCard, Promises],
  template: `<section class="hero">
      <div class="container hero-layout">
        <div class="hero-copy">
          <p class="eyebrow">{{ 'HARSH TRADERS · WHOLESALE & RETAIL' | t }}</p>
          <h1>
            {{ 'Simple ingredients.' | t }}<br /><em>{{ 'Everyday goodness.' | t }}</em>
          </h1>
          <p class="hindi hero-hindi" lang="hi">हर रसोई के लिए, कुछ अच्छा।</p>
          <p class="hero-description">
            {{
              'Makhana and coconut essentials, thoughtfully selected for your kitchen and your business.'
                | t
            }}
          </p>
          <div class="actions">
            <a routerLink="/products" class="button">{{ 'Explore products' | t }}</a
            ><a routerLink="/wholesale" class="text-link wholesale-cta">{{
              'For your business' | t
            }}</a>
          </div>
          <p class="hero-footnote">{{ 'Choose your packs. Ask us for a quote.' | t }}</p>
        </div>
        <figure class="hero-visual">
          <img
            src="/assets/images/hero.webp"
            alt="Makhana, coconut oil, coconut powder and dried coconuts"
            width="1500"
            height="595"
            fetchpriority="high"
          />
          <figcaption>{{ 'FOUR ESSENTIALS. MANY POSSIBILITIES.' | t }}</figcaption>
        </figure>
      </div>
    </section>
    <section class="container section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">{{ 'FROM OUR COLLECTION' | t }}</p>
          <h2>{{ 'Good things, simply chosen.' | t }}</h2>
        </div>
        <a class="text-link" routerLink="/products">{{ 'View all products' | t }}</a>
      </div>
      <div class="product-grid home-products">
        @for (p of products; track p.id) {
          <app-store-product-card [product]="p" [compact]="true" />
        }
      </div>
      <app-promises />
    </section>
    <section class="how-to section">
      <div class="container how-layout">
        <div>
          <p class="eyebrow">{{ 'A PERSONAL WAY TO ORDER' | t }}</p>
          <h2>{{ 'From our shelf' | t }}<br />{{ 'to your kitchen.' | t }}</h2>
          <p>{{ 'Start with a selection. We’ll help with the details.' | t }}</p>
          <a routerLink="/wholesale" class="text-link">{{ 'Looking for wholesale supply?' | t }}</a>
        </div>
        <ol class="steps">
          <li>
            <span class="step-number">1</span>
            <div>
              <h3>{{ 'Make it your selection' | t }}</h3>
              <p>{{ 'Choose products, pack sizes and quantities.' | t }}</p>
            </div>
          </li>
          <li>
            <span class="step-number">2</span>
            <div>
              <h3>{{ 'A conversation, then a quote' | t }}</h3>
              <p>{{ 'Review your enquiry and send it on WhatsApp.' | t }}</p>
            </div>
          </li>
          <li>
            <span class="step-number">3</span>
            <div>
              <h3>{{ 'Confirm the details' | t }}</h3>
              <p>{{ 'Agree on price, availability and pickup or delivery.' | t }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>`,
})
export class HomePage {
  products = products;
}
