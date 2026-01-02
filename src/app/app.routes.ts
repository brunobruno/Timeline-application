import { Routes } from '@angular/router';

export const routes: Routes = [
  {
      path: '',
      redirectTo: '/timeline',
      pathMatch: 'full'
  },
  { 
      path: 'timeline', 
      title: 'Work Orders - Timeline Application', 
      loadComponent: () => import('./components/timeline/timeline').then(m => m.Timeline) 
  },
  { 
      path: '**', 
      redirectTo: '/timeline' 
  }
];      
