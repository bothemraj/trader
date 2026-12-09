import { TranslatePipe } from '../core/language';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { siteConfig } from '../config/site.config';
import { products } from '../data/products.data';
import { WhatsAppService } from '../core/orders';
import { EnquiryForm } from '../shared/enquiry-form';
import { Promises } from '../shared/store-ui';
@Component({
  selector: 'app-wholesale',
  imports: [TranslatePipe, EnquiryForm],
  template: `<section class="page-banner">
      <div class="container">
        <h1>{{ 'Wholesale supply' | t }}</h1>
        <p class="hindi page-hindi" lang="hi">थोक आपूर्ति</p>
        <p>
          {{
            'For kirana stores, sweet shops, caterers, restaurants and resellers. Tell us what you need and we will reply with a rate.'
              | t
          }}
        </p>
      </div>
    </section>
    <section class="container section two-grid">
      <div>
        <h2>{{ 'What we supply' | t }}</h2>
        <div class="supply-list">
          @for (p of products; track p.id) {
            <article class="panel">
              <h3>
                {{ p.name | t }} · <span lang="hi">{{ p.hindi | t }}</span>
              </h3>
              <p>{{ 'Share your quantity and preferred pack size for a quotation.' | t }}</p>
            </article>
          }
        </div>
        <p class="form-help">
          {{
            'Availability, minimum quantities and delivery are confirmed with your quotation.' | t
          }}
        </p>
      </div>
      <app-enquiry-form kind="wholesale" />
    </section>`,
})
export class WholesalePage {
  products = products;
}
@Component({
  selector: 'app-about',
  imports: [TranslatePipe, RouterLink, Promises],
  template: `<section class="container page">
    <div class="two-grid about-intro">
      <div>
        <h1>{{ 'About Harsh Traders' | t }}</h1>
        <p class="hindi page-hindi" lang="hi">हमारे बारे में</p>
        <p>
          {{
            'Harsh Traders sells makhana, coconut oil, coconut powder and khopra, with wholesale and retail enquiries welcome.'
              | t
          }}
        </p>
        <p>
          {{
            'We keep a small range so you can easily choose for your kitchen, your shop or your next event.'
              | t
          }}
        </p>
        <p>
          {{
            'Have a question about the grade, a pack size or the quantity you need? Get in touch.'
              | t
          }}
        </p>
        <div class="actions">
          <a routerLink="/products" class="button">{{ 'See our products' | t }}</a><a
            routerLink="/contact"
            class="button outline"
            >{{ 'Visit the shop' | t }}</a
          >
        </div>
      </div>
      <img
        class="about-image"
        src="/assets/images/hero.webp"
        alt="Harsh Traders makhana and coconut range"
        width="750"
        height="600"
      />
    </div>
    <h2>{{ 'What we promise' | t }}</h2>
    <p class="hindi" lang="hi">हमारा वादा</p>
    <app-promises />
  </section>`,
})
export class AboutPage {}
@Component({
  selector: 'app-contact',
  imports: [TranslatePipe, EnquiryForm],
  template: `<section class="container page">
    <h1>{{ 'Contact us' | t }}</h1>
    <p class="hindi page-hindi" lang="hi">संपर्क करें</p>
    <div class="two-grid">
      <div class="contact-panels">
        <article class="panel">
          <h3>{{ 'WhatsApp / Call' | t }}</h3>
          <p>
            {{ c.contact.phone || 'Our direct contact details will be available here soon.' | t }}
          </p>
          <div class="actions">
            <button class="button small" (click)="chat()">{{ 'Chat on WhatsApp' | t }}</button>
            @if (c.contact.phone) {
              <a class="button outline small" [href]="'tel:' + c.contact.phone">{{
                'Call now' | t
              }}</a>
            }
          </div>
          @if (error()) {
            <p class="error" role="alert">{{ error() | t }}</p>
          }
        </article>
        <article class="panel">
          <h3>{{ 'Shop address ·' | t }}<span lang="hi">पता</span></h3>
          <p>
            {{
              c.contact.address || 'Please confirm our shop location before planning a visit.' | t
            }}
          </p>
          @if (c.contact.address) {
            <a
              class="button outline small"
              [href]="mapUrl"
              target="_blank"
              rel="noopener noreferrer"
              >{{ 'Get directions' | t }}</a
            >
          }
        </article>
        <article class="panel">
          <h3>{{ 'Opening hours ·' | t }}<span lang="hi">समय</span></h3>
          <p>{{ c.contact.hours || 'Please check with us before visiting.' | t }}</p>
        </article>
        <div class="panel yellow map-card">
          <h3>{{ 'Visit Harsh Traders' | t }}</h3>
          <p>
            {{
              'Contact us to confirm the location, opening hours and availability of your products.'
                | t
            }}
          </p>
        </div>
      </div>
      <app-enquiry-form kind="contact" />
    </div>
  </section>`,
})
export class ContactPage {
  c = siteConfig;
  private wa = inject(WhatsAppService);
  error = signal('');
  mapUrl =
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(siteConfig.contact.address);
  chat() {
    this.error.set(
      this.wa.open('Hello Harsh Traders, I would like to enquire about your products.'),
    );
  }
}
@Component({
  imports: [TranslatePipe],
  selector: 'app-legal',
  template: `<section class="container page legal">
    <h1>{{ (privacy ? 'Privacy policy' : 'Terms of enquiry') | t }}</h1>
    @if (privacy) {
      <h2>{{ 'Your information' | t }}</h2>
      <p>
        {{
          'Order selections are saved on your device so you can return to them. Names, phone numbers, addresses and messages are kept only in the current form until you leave or reload the page.'
            | t
        }}
      </p>
      <p>
        {{
          'When you choose to continue to WhatsApp, the details in your enquiry are passed to WhatsApp in a prefilled message. Review the message before sending. WhatsApp processes information under its own privacy policy.'
            | t
        }}
      </p>
      <p>
        {{
          'This website does not use advertising or analytics cookies. Your hosting provider may process technical request information to serve and secure the website.'
            | t
        }}
      </p>
      <p>
        {{
          'Contact Harsh Traders through the published contact options for questions about information you have sent. You can remove saved order selections from the order list or clear this website’s browser storage.'
            | t
        }}
      </p>
    } @else {
      <h2>{{ 'Prices and availability' | t }}</h2>
      <p>
        {{
          'This website is a product catalogue. Adding products to your list or opening WhatsApp does not create a confirmed order. Prices, stock, grade, pack sizes, delivery charges and timing must be confirmed by Harsh Traders before purchase.'
            | t
        }}
      </p>
      <h2>{{ 'Product information' | t }}</h2>
      <p>
        {{
          'Images show the range presented in our design and may differ from current packaging. Confirm ingredients, allergens, intended use, storage and best-before information on the current product label before purchasing.'
            | t
        }}
      </p>
      <h2>{{ 'Payments and fulfilment' | t }}</h2>
      <p>
        {{
          'No payment is collected on this website. Payment arrangements, pickup, delivery and any return or damage-reporting terms will be agreed directly before an order is confirmed.'
            | t
        }}
      </p>
    }
  </section>`,
})
export class LegalPage {
  privacy = inject(ActivatedRoute).snapshot.data['kind'] === 'privacy';
}
@Component({
  selector: 'app-not-found',
  imports: [TranslatePipe, RouterLink],
  template: `<section class="container page empty">
    <p>{{ '404 · Page not found' | t }}</p>
    <h1>{{ 'Let’s get you back to the good stuff.' | t }}</h1>
    <p>{{ 'The page you requested could not be found.' | t }}</p>
    <a class="button" routerLink="/products">{{ 'Browse products' | t }}</a>
  </section>`,
})
export class NotFoundPage {}
