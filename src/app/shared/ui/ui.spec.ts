import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EnquiryForm } from '../enquiry-form';
describe('enquiry form', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  it('reports specific invalid fields before preparing a message', () => {
    const fixture = TestBed.createComponent(EnquiryForm);
    fixture.detectChanges();
    fixture.componentInstance.prepare();
    expect(fixture.componentInstance.errors()['name']).toBeTruthy();
    expect(fixture.componentInstance.errors()['phone']).toContain('mobile');
    expect(fixture.componentInstance.message()).toBe('');
  });
});
