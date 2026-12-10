<script setup>
import { ref, computed, onMounted } from 'vue'
import { useConsultasStore } from '../stores/consultas'
import StatusBadge from '../components/StatusBadge.vue'
import { data, hora, hojeISO } from '../utils/format'

const store = useConsultasStore()
const filtro = ref('Todas')
const hoje = hojeISO()

onMounted(() => store.carregar().catch(() => {}))

// Ordena por data e hora; o filtro de status é só visual (não chama a API de novo).
const agenda = computed(() =>
  [...store.lista]
    .filter(c => filtro.value === 'Todas' || c.statusConsulta === filtro.value)
    .sort((a, b) => (a.dataConsulta.slice(0, 10) + a.horarioConsulta).localeCompare(b.dataConsulta.slice(0, 10) + b.horarioConsulta))
)
const ehHoje = c => c.dataConsulta.slice(0, 10) === hoje
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h3 class="m-0">📅 Agenda de consultas</h3>
    <select v-model="filtro" class="form-select w-auto">
      <option>Todas</option><option>Agendada</option><option>Concluída</option><option>Cancelada</option>
    </select>
  </div>

  <div v-if="store.carregando" class="text-muted">Carregando...</div>
  <div v-else-if="!agenda.length" class="alert alert-secondary">Nenhuma consulta para mostrar.</div>
  <div v-else class="card shadow"><div class="card-body table-responsive">
    <table class="table table-striped table-hover align-middle mb-0">
      <thead><tr><th>Data</th><th>Horário</th><th>Paciente</th><th>Procedimento</th><th>Status</th></tr></thead>
      <tbody>
        <tr v-for="c in agenda" :key="c.idConsulta" :class="{ 'table-warning': ehHoje(c) }">
          <td>{{ data(c.dataConsulta) }} <span v-if="ehHoje(c)" class="badge text-bg-warning">hoje</span></td>
          <td>{{ hora(c.horarioConsulta) }}</td><td>{{ c.nomePaciente }}</td><td>{{ c.nomeProcedimento }}</td>
          <td><StatusBadge :status="c.statusConsulta" /></td>
        </tr>
      </tbody>
    </table>
  </div></div>
</template>
