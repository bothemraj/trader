import { inject, Injectable } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SeoService } from './services';
import { siteConfig } from '../config/site.config';

/** Run after navigation so Angular's default title handler cannot overwrite branded SEO titles. */
@Injectable()
export class BrandTitleStrategy extends TitleStrategy {
  private seo = inject(SeoService);
  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    if (route.paramMap.has('slug')) return; // Product pages supply their own metadata.
    this.seo.set(
      this.buildTitle(snapshot) || siteConfig.name,
      siteConfig.description,
      snapshot.url.split('?')[0],
    );
  }
}
