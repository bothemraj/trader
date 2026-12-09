import { TranslatePipe } from '../core/language';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../core/orders';
import { EnquiryForm } from '../shared/enquiry-form';
@Component({
  selector: 'app-order-list',
  imports: [TranslatePipe, RouterLink, EnquiryForm],
  template: `<section class="container page">
    <p class="eyebrow">{{ 'MADE FOR YOUR KITCHEN' | t }}</p>
    <h1>{{ 'Your order list' | t }}</h1>
    <p class="page-intro">
      {{ orders.productCount() | t }} products · {{ orders.count() | t }} packs. A selection to
      discuss, with no commitment yet.
    </p>
    @if (orders.removed()) {
      <div class="undo-bar" role="status">
        <span>{{ 'Selection removed.' | t }}</span
        ><button class="text-link" (click)="orders.undo()">{{ 'Undo removal' | t }}</button>
      </div>
    }
    @if (error()) {
      <p class="error" role="alert">{{ error() | t }}</p>
    }
    @if (orders.items().length) {
      <div class="two-grid order-layout">
        <div>
          <ul class="order-items">
            @for (line of orders.items(); track line.productId + line.pack) {
              <li class="panel order-item">
                <a [routerLink]="['/products', line.product.slug]"
                  ><img
                    [src]="line.product.images[0].src"
                    [alt]="line.product.name"
                    width="100"
                    height="100"
                /></a>
                <div class="order-item-copy">
                  <h3>{{ line.product.name | t }}</h3>
                  <p>{{ line.pack | t }} × {{ line.quantity | t }}</p>
                  <label class="order-pack"
                    >{{ 'Pack size' | t
                    }}<select
                      [value]="line.pack"
                      (change)="changePack(line.productId, line.pack, line.quantity, $event)"
                    >
                      @for (pack of line.product.variants; track pack) {
                        @if (pack !== 'Bulk') {
                          <option [value]="pack">{{ pack | t }}</option>
                        }
                      }
                    </select></label
                  ><label
                    >{{ 'Quantity' | t }}
                    <div class="quantity-stepper">
                      <button
                        (click)="update(line.productId, line.pack, line.pack, line.quantity - 1)"
                        [disabled]="line.quantity <= 1"
                        [attr.aria-label]="'Decrease ' + line.product.name + ' ' + line.pack"
                      >
                        −</button
                      ><input
                        type="number"
                        min="1"
                        max="99"
                        [value]="line.quantity"
                        (change)="changeQuantity(line.productId, line.pack, $event)"
                        [attr.aria-label]="'Quantity for ' + line.product.name + ' ' + line.pack"
                      /><button
                        (click)="update(line.productId, line.pack, line.pack, line.quantity + 1)"
                        [disabled]="line.quantity >= 99"
                        [attr.aria-label]="'Increase ' + line.product.name + ' ' + line.pack"
                      >
                        +
                      </button>
                    </div></label
                  >
                </div>
                <button
                  class="text-link remove-button"
                  (click)="orders.remove(line.productId, line.pack)"
                  [attr.aria-label]="'Remove ' + line.product.name + ' ' + line.pack"
                >
                  {{ 'Remove' | t }}
                </button>
              </li>
            }
          </ul>
          <a routerLink="/products" class="button outline full">{{ 'Add more products' | t }}</a>
          <article class="price-note">
            <h3>{{ 'A quote, before you commit.' | t }}</h3>
            <p>
              {{
                'We confirm the total price and pickup or delivery before your order is agreed. No online payment needed.'
                  | t
              }}
            </p>
          </article>
        </div>
        <app-enquiry-form kind="order" />
      </div>
    } @else {
      <div class="empty panel">
        <h2>{{ 'Your list is ready for something good.' | t }}</h2>
        <p>{{ 'Choose products and pack sizes, then send us one enquiry for your order.' | t }}</p>
        <a class="button" routerLink="/products">{{ 'Shop products' | t }}</a>
      </div>
    }
  </section>`,
})
export class OrderListPage {
  orders = inject(OrderService);
  error = signal('');
  update(id: string, oldPack: string, pack: string, quantity: number) {
    const ok = this.orders.update(id, oldPack, pack, quantity);
    this.error.set(
      ok ? '' : 'Enter a whole quantity from 1 to 99. Merged selections cannot exceed 99 packs.',
    );
    return ok;
  }
  changePack(id: string, oldPack: string, quantity: number, event: Event) {
    const control = event.target as HTMLSelectElement;
    if (!this.update(id, oldPack, control.value, quantity)) control.value = oldPack;
  }
  changeQuantity(id: string, pack: string, event: Event) {
    const control = event.target as HTMLInputElement;
    if (!this.update(id, pack, pack, control.valueAsNumber))
      control.value = String(
        this.orders.lines().find((line) => line.productId === id && line.pack === pack)?.quantity ||
          1,
      );
  }
}
