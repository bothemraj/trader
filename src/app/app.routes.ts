import { Routes } from '@angular/router';
export const routes: Routes = [
  {
    path: '',
    title: 'Pure. Natural. Healthy.',
    loadComponent: () => import('./features/home').then((m) => m.HomePage),
  },
  {
    path: 'products',
    title: 'All products',
    loadComponent: () => import('./features/products').then((m) => m.ProductsPage),
  },
  {
    path: 'products/:slug',
    title: 'Product',
    loadComponent: () => import('./features/product-detail').then((m) => m.ProductDetailPage),
  },
  {
    path: 'order-list',
    title: 'Your order list',
    loadComponent: () => import('./features/order-list').then((m) => m.OrderListPage),
  },
  { path: 'enquiry-list', redirectTo: 'order-list', pathMatch: 'full' },
  {
    path: 'wholesale',
    title: 'Wholesale supply',
    loadComponent: () => import('./features/pages').then((m) => m.WholesalePage),
  },
  {
    path: 'about',
    title: 'About Harsh Traders',
    loadComponent: () => import('./features/pages').then((m) => m.AboutPage),
  },
  {
    path: 'contact',
    title: 'Contact us',
    loadComponent: () => import('./features/pages').then((m) => m.ContactPage),
  },
  {
    path: 'privacy-policy',
    title: 'Privacy policy',
    data: { kind: 'privacy' },
    loadComponent: () => import('./features/pages').then((m) => m.LegalPage),
  },
  {
    path: 'terms',
    title: 'Terms of enquiry',
    loadComponent: () => import('./features/pages').then((m) => m.LegalPage),
  },
  {
    path: '404',
    title: 'Page not found',
    loadComponent: () => import('./features/pages').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    loadComponent: () => import('./features/pages').then((m) => m.NotFoundPage),
    title: 'Page not found',
  },
];
