import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { SeoService } from './services';
import { siteConfig } from '../config/site.config';
describe('page metadata', () => {
  it('updates canonical and social metadata without duplicate links', () => {
    const seo = TestBed.inject(SeoService);
    seo.set('One', 'Description', '/about');
    seo.set('Two', 'Updated', '/contact');
    expect(TestBed.inject(Title).getTitle()).toContain('Two');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe('Updated');
    expect(document.querySelectorAll('link[rel=canonical]')).toHaveLength(1);
    expect(document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href).toBe(
      siteConfig.url + '/contact',
    );
  });
  it('clears stale product structured data', () => {
    const seo = TestBed.inject(SeoService);
    seo.json('page', { '@type': 'Product', name: 'Makhana' });
    expect(document.getElementById('json-page')).not.toBeNull();
    seo.json('page', null);
    expect(document.getElementById('json-page')).toBeNull();
  });
});
