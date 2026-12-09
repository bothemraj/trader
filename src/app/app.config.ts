import { ApplicationConfig } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { BrandTitleStrategy } from './core/route-title';
import { routes } from './app.routes';
export const appConfig: ApplicationConfig = {
  providers: [
    { provide: TitleStrategy, useClass: BrandTitleStrategy },
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    provideClientHydration(withEventReplay()),
  ],
};
