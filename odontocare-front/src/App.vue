<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { useToastStore } from './stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()

function sair() {
  auth.logout()
  toast.sucesso('Você saiu do sistema.')
  router.push('/login')
}
</script>

<template>
  <nav v-if="auth.logado" class="navbar navbar-dark bg-primary px-3">
    <span class="navbar-brand">OdontoCare</span>
    <div class="d-flex align-items-center gap-3 text-white">
      <router-link to="/pacientes" class="text-white">Pacientes</router-link>
      <small>{{ auth.usuario?.nome }} ({{ auth.perfil }})</small>
      <button class="btn btn-sm btn-light" @click="sair">Sair</button>
    </div>
  </nav>

  <main class="container py-4"><router-view /></main>

  <div class="toast-container position-fixed top-0 end-0 p-3">
    <div v-for="t in toast.itens" :key="t.id" class="toast show align-items-center" :class="'text-bg-' + t.tipo" role="alert">
      <div class="d-flex">
        <div class="toast-body">{{ t.texto }}</div>
        <button class="btn-close btn-close-white me-2 m-auto" @click="toast.fechar(t.id)"></button>
      </div>
    </div>
  </div>
</template>
