import { TranslatePipe } from '../../core/language';
import { Component, ElementRef, input, viewChild } from '@angular/core';
/** Native dialog provides focus trapping and Escape; only restore a connected opener. */
@Component({
  imports: [TranslatePipe],
  selector: 'app-modal',
  template: `<dialog #dialog [attr.aria-label]="label()" (close)="restore()">
    <button
      type="button"
      class="modal-close"
      (click)="close()"
      [attr.aria-label]="'Close dialog' | t"
    >
      {{ 'Close ×' | t }}
    </button>
    <div class="modal-body"><ng-content /></div>
  </dialog>`,
})
export class Modal {
  label = input('Dialog');
  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private opener?: HTMLElement;
  open() {
    this.opener = document.activeElement as HTMLElement;
    this.dialog().nativeElement.showModal();
  }
  close() {
    this.dialog().nativeElement.close();
  }
  restore() {
    if (this.opener?.isConnected) this.opener.focus();
  }
}
