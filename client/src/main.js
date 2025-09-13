import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import ripple from './lib/ripple.js';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/Dashboard.vue') },
    { path: '/sparepart', component: () => import('./pages/SparepartDashboard.vue') },
    { path: '/work-order', component: () => import('./pages/WorkOrderDashboard.vue') },
    { path: '/tpm', component: () => import('./pages/TPMDashboard.vue') },
    { path: '/daily-check', component: () => import('./pages/DailyCheckDashboard.vue') },
    { path: '/login', component: () => import('./pages/Login.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
});

createApp(App)
  .use(router)
  .directive('ripple', ripple)
  .mount('#app');
