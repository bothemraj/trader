import { TranslatePipe } from '../core/language';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product } from '../data/product.model';
import { OrderService } from '../core/orders';
/** Shared explicit pack selection. Bulk requests require a measured quantity in the wholesale form. */
@Component({
  selector: 'app-pack-picker',
  imports: [TranslatePipe, FormsModule, RouterLink],
  template: `<div class="pack-picker">
    <fieldset>
      <legend>{{ 'Pack size' | t }}</legend>
      <div class="chips">
        @for (size of product().variants; track size) {
          <button
            type="button"
            class="chip"
            [class.active]="pack() === size"
            [attr.aria-pressed]="pack() === size"
            (click)="select(size)"
          >
            {{ size | t }}
          </button>
        }
      </div>
    </fieldset>
    @if (pack() === 'Bulk') {
      <p class="notice">
        {{ 'Tell us the weight or volume you need for a wholesale quotation.' | t }}
      </p>
      <a class="button" routerLink="/wholesale" [queryParams]="{ product: product().name }">{{
        'Request a bulk quote' | t
      }}</a>
    } @else {
      <label class="quantity"
        >{{ 'Quantity' | t }}
        <div class="quantity-stepper">
          <button
            type="button"
            (click)="adjust(-1)"
            [disabled]="quantity <= 1"
            [attr.aria-label]="'Decrease quantity' | t"
          >
            −</button
          ><input
            type="number"
            min="1"
            max="99"
            step="1"
            [(ngModel)]="quantity"
            (ngModelChange)="added.set(false)"
            [attr.aria-label]="'Quantity' | t"
          /><button
            type="button"
            (click)="adjust(1)"
            [disabled]="quantity >= 99"
            [attr.aria-label]="'Increase quantity' | t"
          >
            +
          </button>
        </div></label
      >
      @if (error()) {
        <p class="error" role="alert">{{ error() | t }}</p>
      }
      <button class="button full" type="button" (click)="add()">
        {{ 'Add to order list' | t }}
      </button>
      @if (added()) {
        <p class="added-note" role="status">
          Added {{ product().name | t }} · {{ pack() | t }} × {{ quantity | t }}.
          <a routerLink="/order-list">{{ 'View list' | t }}</a>
        </p>
      }
    }
  </div>`,
})
export class PackPicker {
  product = input.required<Product>();
  pack = signal('');
  quantity = 1;
  error = signal('');
  added = signal(false);
  private orders = inject(OrderService);
  constructor() {
    effect(() => {
      this.pack.set(this.product().variants?.[0] || '');
      this.quantity = 1;
      this.added.set(false);
    });
  }
  select(pack: string) {
    this.pack.set(pack);
    this.added.set(false);
    this.error.set('');
  }
  adjust(delta: number) {
    this.quantity = Math.min(99, Math.max(1, (Number(this.quantity) || 1) + delta));
    this.added.set(false);
  }
  add() {
    this.error.set('');
    this.added.set(false);
    if (!this.orders.add(this.product().id, this.pack(), this.quantity)) {
      this.error.set(
        'Choose a whole quantity from 1 to 99. Each pack selection can contain up to 99 items.',
      );
      return;
    }
    this.added.set(true);
  }
}
