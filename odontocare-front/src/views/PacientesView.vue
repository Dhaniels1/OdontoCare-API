<script setup>
import { onMounted } from 'vue'
import { usePacientesStore } from '../stores/pacientes'
import { useAuthStore } from '../stores/auth'

const store = usePacientesStore()
const auth = useAuthStore()

onMounted(() => store.carregar().catch(() => {}))

async function excluir(p) {
  if (!confirm(`Excluir o paciente ${p.nome}?`)) return
  try { await store.excluir(p.idPaciente) } catch { /* toast via interceptor */ }
}
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h3 class="m-0">Pacientes</h3>
    <router-link v-if="auth.podeGerir" to="/pacientes/novo" class="btn btn-primary">Novo paciente</router-link>
  </div>

  <div v-if="store.carregando" class="text-muted">Carregando...</div>
  <div v-else-if="!store.lista.length" class="alert alert-secondary">Nenhum paciente cadastrado.</div>
  <div v-else class="table-responsive">
    <table class="table table-hover align-middle">
      <thead><tr><th>Nome</th><th>CPF</th><th>Telefone</th><th>E-mail</th><th v-if="auth.podeGerir"></th></tr></thead>
      <tbody>
        <tr v-for="p in store.lista" :key="p.idPaciente">
          <td>{{ p.nome }}</td><td>{{ p.cpf }}</td><td>{{ p.telefone }}</td><td>{{ p.email }}</td>
          <td v-if="auth.podeGerir" class="text-end">
            <router-link :to="`/pacientes/${p.idPaciente}/editar`" class="btn btn-sm btn-outline-primary me-2">Editar</router-link>
            <button class="btn btn-sm btn-outline-danger" @click="excluir(p)">Excluir</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
