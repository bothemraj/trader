import { TestBed } from '@angular/core/testing';
import { BrowserStore } from './services';
import { LanguageService } from './language';
describe('language preference', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        {
          provide: BrowserStore,
          useValue: { read: (_: string, fallback: unknown) => fallback, write: () => undefined },
        },
      ],
    }),
  );
  it('translates labels and keeps document language consistent', () => {
    const language = TestBed.inject(LanguageService);
    language.set('hi');
    expect(language.text('Choose pack')).toBe('पैक चुनें');
    expect(document.documentElement.lang).toBe('hi');
    language.set('en');
    expect(language.text('Choose pack')).toBe('Choose pack');
  });
});
