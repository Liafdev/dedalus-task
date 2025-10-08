import { Routes } from '@angular/router';

export const routes: Routes = [    
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'analyze'
  },
  {
    path: 'analyze',
    loadComponent: () =>
      import('./analyze/analyze-page.component')
        .then(m => m.AnalyzePageComponent)
  }
];
