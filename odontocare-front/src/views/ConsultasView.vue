<script setup>
import { onMounted } from 'vue'
import { useConsultasStore } from '../stores/consultas'
import { useAuthStore } from '../stores/auth'
import StatusBadge from '../components/StatusBadge.vue'
import { data, hora } from '../utils/format'

const store = useConsultasStore()
const auth = useAuthStore()

onMounted(() => store.carregar().catch(() => {}))

async function cancelar(c) {
  if (!confirm(`Cancelar a consulta de ${c.nomePaciente}? Ela continua no histórico.`)) return
  try { await store.cancelar(c.idConsulta) } catch { /* toast via interceptor */ }
}
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h3 class="m-0">Consultas</h3>
    <router-link v-if="auth.podeGerir" to="/consultas/nova" class="btn btn-primary">Nova consulta</router-link>
  </div>

  <div v-if="store.carregando" class="text-muted">Carregando...</div>
  <div v-else-if="!store.lista.length" class="alert alert-secondary">Nenhuma consulta cadastrada.</div>
  <div v-else class="table-responsive">
    <table class="table table-hover align-middle">
      <thead>
        <tr><th>ID</th><th>Paciente</th><th>Dentista</th><th>Procedimento</th><th>Data</th><th>Horário</th><th>Status</th><th v-if="auth.podeGerir"></th></tr>
      </thead>
      <tbody>
        <tr v-for="c in store.lista" :key="c.idConsulta">
          <td>{{ c.idConsulta }}</td><td>{{ c.nomePaciente }}</td><td>{{ c.nomeUsuario }}</td><td>{{ c.nomeProcedimento }}</td>
          <td>{{ data(c.dataConsulta) }}</td><td>{{ hora(c.horarioConsulta) }}</td>
          <td><StatusBadge :status="c.statusConsulta" /></td>
          <td v-if="auth.podeGerir" class="text-end">
            <router-link :to="`/consultas/${c.idConsulta}/editar`" class="btn btn-sm btn-outline-primary me-2">Editar</router-link>
            <button class="btn btn-sm btn-outline-danger" :disabled="c.statusConsulta === 'Cancelada'" @click="cancelar(c)">Cancelar</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
