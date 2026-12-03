import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/pacientes' },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
    { path: '/pacientes', name: 'pacientes', component: () => import('../views/PacientesView.vue'), meta: { auth: true } },
    { path: '/pacientes/novo', name: 'paciente-novo', component: () => import('../views/PacienteFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/pacientes/:id/editar', name: 'paciente-editar', component: () => import('../views/PacienteFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/:pathMatch(.*)*', redirect: '/pacientes' },
  ],
})

router.beforeEach(to => {
  const auth = useAuthStore()
  if (to.meta.auth && !auth.logado) return '/login'
  if (to.name === 'login' && auth.logado) return '/pacientes'
  if (to.meta.gerir && !auth.podeGerir) {
    useToastStore().erro('Você não tem permissão para acessar esta página.')
    return '/pacientes'
  }
})
export default router
