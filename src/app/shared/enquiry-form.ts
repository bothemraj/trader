import { LanguageService, TranslatePipe } from '../core/language';
import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService, WhatsAppService } from '../core/orders';
import { Logger } from '../core/services';
import { products } from '../data/products.data';
import { Modal } from './ui/ui';
/** Customer details stay in form memory; only an explicit handoff shares them with WhatsApp. */
@Component({
  selector: 'app-enquiry-form',
  imports: [TranslatePipe, ReactiveFormsModule, RouterLink, Modal],
  template: `<form
      #formElement
      class="panel enquiry-form"
      [formGroup]="form"
      (ngSubmit)="prepare()"
      novalidate
    >
      <p class="eyebrow">{{ 'LET’S TALK ABOUT YOUR SELECTION' | t }}</p>
      <h2>
        {{
          (kind() === 'order'
            ? 'Your details'
            : kind() === 'wholesale'
              ? 'Ask for a rate'
              : 'Send a message'
          ) | t
        }}
      </h2>
      @if (!whatsapp.available) {
        <p class="notice">
          {{
            'WhatsApp enquiries are not available yet. You can prepare and copy your message; nothing will be sent.'
              | t
          }}
        </p>
      }
      @for (field of fields(); track field.key) {
        <div class="form-field">
          <label [for]="field.key + '-' + kind()"
            >{{ field.label | t }}{{ (field.required ? ' *' : ' (optional)') | t }}</label
          ><input
            [id]="field.key + '-' + kind()"
            [formControlName]="field.key"
            [type]="field.key === 'phone' ? 'tel' : 'text'"
            [attr.autocomplete]="field.autocomplete"
            [attr.required]="field.required ? true : null"
            maxlength="100"
            [attr.aria-invalid]="!!errors()[field.key]"
            [attr.aria-describedby]="errors()[field.key] ? field.key + '-error-' + kind() : null"
          />
          @if (errors()[field.key]) {
            <p class="error field-error" [id]="field.key + '-error-' + kind()">
              {{ errors()[field.key] | t }}
            </p>
          }
        </div>
      }
      @if (kind() === 'wholesale') {
        <label
          >{{ 'Product' | t
          }}<select formControlName="product">
            @for (p of products; track p.id) {
              <option [value]="p.name">{{ p.name | t }}</option>
            }
            <option>{{ 'Mixed products' | t }}</option>
          </select></label
        >
      }
      @if (kind() === 'order') {
        <label
          >{{ 'Receive by' | t
          }}<select formControlName="receive">
            <option>{{ 'Pickup from shop' | t }}</option>
            <option>{{ 'Delivery enquiry' | t }}</option>
          </select></label
        >
        @if (delivery()) {
          <label for="delivery-address">{{ 'Delivery address *' | t }}</label><textarea
            id="delivery-address"
            formControlName="address"
            rows="3"
            autocomplete="street-address"
            maxlength="500"
            [attr.aria-invalid]="!!errors()['address']"
            aria-describedby="address-error"
          ></textarea>
          <p id="address-error" class="error field-error">{{ errors()['address'] | t }}</p>
        }
      }
      <label [for]="'message-' + kind()">{{
        (kind() === 'contact' ? 'Message *' : 'Order note (optional)') | t
      }}</label
      ><textarea
        [id]="'message-' + kind()"
        formControlName="message"
        rows="3"
        maxlength="1000"
        [attr.aria-invalid]="!!errors()['message']"
        [attr.aria-describedby]="'message-error-' + kind()"
      ></textarea>
      <p [id]="'message-error-' + kind()" class="error field-error">
        {{ errors()['message'] | t }}
      </p>
      <div class="honeypot" aria-hidden="true">
        <label
          >{{ 'Leave empty' | t }}<input formControlName="website" tabindex="-1" autocomplete="off"
        /></label>
      </div>
      <p class="form-help">
        {{ 'Review your message before sharing it. No payment is taken here.' | t
        }}<a routerLink="/privacy-policy">{{ 'Privacy policy' | t }}</a>
      </p>
      @if (error()) {
        <p class="error" role="alert">{{ error() | t }}</p>
      }
      <button class="button" type="submit">{{ 'Review enquiry' | t }}</button>
    </form>
    <app-modal #preview label="Review your enquiry"
      ><h2>{{ 'Review your enquiry' | t }}</h2>
      <p class="form-help">
        {{
          'Check your selection and contact details. Opening WhatsApp does not confirm an order.'
            | t
        }}
      </p>
      <pre class="message-preview" tabindex="0" [attr.aria-label]="'Enquiry message' | t">{{
        message() | t
      }}</pre>
      <div class="actions">
        @if (whatsapp.available) {
          <button class="button" (click)="send()">{{ 'Open WhatsApp' | t }}</button><a
            class="text-link"
            [href]="handoffUrl()"
            target="_blank"
            rel="noopener noreferrer"
            >{{ 'Open using a link' | t }}</a
          >
        }
        <button class="button outline" (click)="copy()">{{ 'Copy enquiry' | t }}</button
        ><button class="text-link" (click)="preview.close()">{{ 'Edit details' | t }}</button>
      </div>
      <p class="notice" role="status">{{ status() | t }}</p>
      <p class="form-help">
        {{ 'Your message is sent only when you press Send in WhatsApp.' | t }}
      </p></app-modal
    >`,
})
export class EnquiryForm {
  language = inject(LanguageService);
  kind = input<'order' | 'wholesale' | 'contact'>('contact');
  products = products;
  private fb = inject(FormBuilder);
  private orders = inject(OrderService);
  whatsapp = inject(WhatsAppService);
  private log = inject(Logger);
  private route = inject(ActivatedRoute);
  error = signal('');
  errors = signal<Record<string, string>>({});
  delivery = signal(false);
  message = signal('');
  status = signal('');
  preview = viewChild.required<Modal>('preview');
  formElement = viewChild.required<ElementRef<HTMLFormElement>>('formElement');
  form = this.fb.nonNullable.group({
    name: [''],
    phone: [''],
    business: [''],
    city: [''],
    product: ['Makhana'],
    amount: [''],
    receive: ['Pickup from shop'],
    address: [''],
    message: [''],
    website: [''],
  });
  fields = computed(() => [
    ...(this.kind() === 'wholesale'
      ? [{ key: 'business', label: 'Business name', required: true, autocomplete: 'organization' }]
      : []),
    { key: 'name', label: 'Name', required: true, autocomplete: 'name' },
    { key: 'phone', label: 'Mobile number', required: true, autocomplete: 'tel' },
    ...(this.kind() === 'wholesale'
      ? [
          { key: 'city', label: 'City', required: true, autocomplete: 'address-level2' },
          {
            key: 'amount',
            label: 'Quantity needed (kg or litres)',
            required: true,
            autocomplete: 'off',
          },
        ]
      : []),
  ]);
  constructor() {
    const product = this.route.snapshot.queryParamMap.get('product');
    if (products.some((p) => p.name === product)) this.form.controls.product.setValue(product!);
    this.form.controls.receive.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((value) => this.delivery.set(value === 'Delivery enquiry'));
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.message.set('');
      this.status.set('');
    });
  }
  prepare() {
    const v = this.form.getRawValue();
    const errors: Record<string, string> = {};
    for (const f of this.fields()) {
      const value = v[f.key as keyof typeof v];
      if (f.required && !value.trim()) errors[f.key] = 'Please complete this field.';
      else if (value.length > 100) errors[f.key] = 'Please use 100 characters or fewer.';
    }
    if (
      !/^\+?[0-9 ()-]{7,20}$/.test(v.phone) ||
      v.phone.replace(/\D/g, '').length < 7 ||
      v.phone.replace(/\D/g, '').length > 15
    )
      errors['phone'] = 'Enter a valid mobile number, including country code if needed.';
    if (this.kind() === 'contact' && !v.message.trim())
      errors['message'] = 'Please tell us how we can help.';
    if (v.message.length > 1000) errors['message'] = 'Please use 1,000 characters or fewer.';
    if (this.delivery() && this.kind() === 'order' && (!v.address.trim() || v.address.length > 500))
      errors['address'] = 'Enter a delivery address of up to 500 characters.';
    this.errors.set(errors);
    this.error.set('');
    if (Object.keys(errors).length || v.website) {
      this.log.warn('enquiry.validation.failed');
      this.error.set('Please check the highlighted fields.');
      setTimeout(() =>
        this.formElement()
          .nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus(),
      );
      return;
    }
    if (this.kind() === 'order' && !this.orders.lines().length) {
      this.error.set('Add at least one product before preparing an enquiry.');
      return;
    }
    const lines = [
      'Hello Harsh Traders,',
      this.kind() === 'wholesale'
        ? 'Please share a wholesale quotation.'
        : this.kind() === 'order'
          ? 'Please quote for my selection:'
          : 'I have an enquiry.',
      `Name: ${v.name.trim()}`,
      `Mobile: ${v.phone.trim()}`,
    ];
    if (this.kind() === 'order')
      lines.push(
        this.orders.summary(),
        `Receive by: ${v.receive}`,
        ...(this.delivery() ? [`Address: ${v.address.trim()}`] : []),
      );
    if (this.kind() === 'wholesale')
      lines.push(
        `Business: ${v.business.trim()}`,
        `City: ${v.city.trim()}`,
        `Product: ${v.product}`,
        `Quantity: ${v.amount.trim()}`,
      );
    if (v.message.trim()) lines.push(`Note: ${v.message.trim()}`);
    this.message.set(
      (this.language.locale() === 'hi'
        ? lines.map((line) =>
            line
              .replace('Hello Harsh Traders,', 'नमस्ते हर्ष ट्रेडर्स,')
              .replace('Name:', 'नाम:')
              .replace('Mobile:', 'मोबाइल:')
              .replace('Business:', 'व्यवसाय:')
              .replace('City:', 'शहर:')
              .replace('Quantity:', 'मात्रा:')
              .replace('Note:', 'नोट:')
              .replace('Product:', 'उत्पाद:')
              .replace('Receive by:', 'प्राप्ति:')
              .replace('Address:', 'पता:'),
          )
        : lines
      ).join('\n'),
    );
    this.status.set('');
    this.log.info('enquiry.prepare.completed');
    this.preview().open();
  }
  handoffUrl() {
    return this.whatsapp.available ? this.whatsapp.url(this.message()) : null;
  }
  send() {
    if (!this.message()) return;
    const error = this.whatsapp.open(this.message());
    this.status.set(error || 'WhatsApp opened. Review and press Send there.');
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.message());
      this.status.set('Enquiry copied.');
      this.log.info('enquiry.copy.completed');
    } catch {
      this.status.set('Copy is unavailable. Select the message above and copy it manually.');
      this.log.warn('enquiry.copy.failed');
    }
  }
}
