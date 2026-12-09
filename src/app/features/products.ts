import { TranslatePipe } from '../core/language';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { products } from '../data/products.data';
import { ProductCard } from '../shared/store-ui';
@Component({
  selector: 'app-products',
  imports: [TranslatePipe, ProductCard],
  template: `<section class="container page">
    <h1>{{ 'All products' | t }}</h1>
    <p class="hindi page-hindi" lang="hi">सभी उत्पाद</p>
    <div class="filters">
      <div class="chips" [attr.aria-label]="'Product categories' | t">
        @for (c of categories; track c.id) {
          <button
            class="chip"
            [class.active]="category() === c.id"
            [attr.aria-pressed]="category() === c.id"
            (click)="update('category', c.id)"
          >
            {{ c.name | t }}
          </button>
        }
      </div>
      <label
        >{{ 'Search products' | t
        }}<input
          type="search"
          placeholder="Makhana, तेल, khopra"
          [value]="query()"
          (input)="search($event)"
          maxlength="100"
      /></label>
    </div>
    <p class="result-count" role="status">{{ filtered().length | t }} products</p>
    <div class="product-grid catalogue">
      @for (p of filtered(); track p.id) {
        <app-store-product-card [product]="p" />
      } @empty {
        <div class="empty panel">
          <h2>{{ 'No products found' | t }}</h2>
          <p>{{ 'Try another search or browse all our products.' | t }}</p>
          <button class="button" (click)="clear()">{{ 'Clear filters' | t }}</button>
        </div>
      }
    </div>
  </section>`,
})
export class ProductsPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  categories = [
    { id: '', name: 'All' },
    { id: 'makhana', name: 'Makhana' },
    { id: 'coconut', name: 'Coconut' },
  ];
  category = computed(() => this.params().get('category') || '');
  query = computed(() => this.params().get('q') || '');
  filtered = computed(() =>
    products.filter(
      (p) =>
        (!this.category() || p.category === this.category()) &&
        `${p.name} ${p.hindi} ${p.shortDescription}`
          .toLowerCase()
          .includes(this.query().trim().toLowerCase()),
    ),
  );
  update(key: string, value: string) {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [key]: value || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
  search(event: Event) {
    this.update('q', (event.target as HTMLInputElement).value);
  }
  clear() {
    void this.router.navigate(['/products'], { replaceUrl: true });
  }
}
