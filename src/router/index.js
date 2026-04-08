import { createRouter, createWebHistory } from 'vue-router';

const HomeView = () => import('../pages/HomeView.vue');
const LoginView = () => import('../pages/LoginView.vue');
const StudentsListView = () => import('../pages/StudentsListView.vue');
const ApplicationFormView = () => import('../pages/ApplicationFormView.vue');
const FormsMenuView = () => import('../pages/FormsMenuView.vue');
const MilitaryRecordView = () => import('../pages/MilitaryRecordView.vue');
const MilitaryRecordsListView = () => import('../pages/MilitaryRecordsListView.vue');
const AdminUserList = () => import('../pages/AdminUserList.vue');
const FacultiesManagementView = () => import('../pages/FacultiesManagementView.vue');

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    { path: '/', name: 'home', component: HomeView },
    { path: '/students', name: 'students', component: StudentsListView },
    { path: '/forms', name: 'forms', component: FormsMenuView },
    { path: '/application', name: 'application', component: ApplicationFormView },
    { path: '/military-record', name: 'military-record', component: MilitaryRecordView },
    { path: '/military-records-list', name: 'military-records-list', component: MilitaryRecordsListView },
    {
      path: '/users',
      name: 'users',
      component: AdminUserList,
      meta: { requiresAdmin: true }
    },
    {
      path: '/faculties',
      name: 'faculties',
      component: FacultiesManagementView,
      meta: { requiresAdmin: true }
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to, from, next) => {
  const publicPages = ['/login'];
  const authRequired = !publicPages.includes(to.path) && !to.meta.public;
  const loggedIn = localStorage.getItem('user');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (authRequired && !loggedIn) {
    return next('/login');
  }

  if (to.meta.requiresAdmin && user.role !== 'admin') {
    return next('/');
  }

  next();
});

export default router;


