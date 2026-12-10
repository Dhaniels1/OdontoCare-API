import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: () => import('../views/DashboardView.vue'), meta: { auth: true } },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
    { path: '/pacientes', name: 'pacientes', component: () => import('../views/PacientesView.vue'), meta: { auth: true } },
    { path: '/pacientes/novo', name: 'paciente-novo', component: () => import('../views/PacienteFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/pacientes/:id/editar', name: 'paciente-editar', component: () => import('../views/PacienteFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/procedimentos', name: 'procedimentos', component: () => import('../views/ProcedimentosView.vue'), meta: { auth: true } },
    { path: '/procedimentos/novo', name: 'procedimento-novo', component: () => import('../views/ProcedimentoFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/procedimentos/:id/editar', name: 'procedimento-editar', component: () => import('../views/ProcedimentoFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/consultas', name: 'consultas', component: () => import('../views/ConsultasView.vue'), meta: { auth: true } },
    { path: '/consultas/nova', name: 'consulta-nova', component: () => import('../views/ConsultaFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/consultas/:id/editar', name: 'consulta-editar', component: () => import('../views/ConsultaFormView.vue'), meta: { auth: true, gerir: true } },
    { path: '/agenda', name: 'agenda', component: () => import('../views/AgendaView.vue'), meta: { auth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(to => {
  const auth = useAuthStore()
  if (to.meta.auth && !auth.logado) return '/login'
  if (to.name === 'login' && auth.logado) return '/'
  if (to.meta.gerir && !auth.podeGerir) {
    useToastStore().erro('Você não tem permissão para acessar esta página.')
    return '/'
  }
})
export default router
