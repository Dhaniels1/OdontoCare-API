<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js'
import { usePainelStore } from '../stores/painel'
import { useAuthStore } from '../stores/auth'
import StatusBadge from '../components/StatusBadge.vue'
import { data as fData, hora, dinheiro } from '../utils/format'

Chart.register(DoughnutController, ArcElement, Tooltip, Legend)

const store = usePainelStore()
const auth = useAuthStore()
const canvasProc = ref(null)
const canvasFin = ref(null)
let graficos = []
const CORES = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#0dcaf0', '#6f42c1', '#fd7e14', '#20c997']

const p = computed(() => store.dados)
// Cartões do topo. "to" vazio = tela ainda não migrada para o Vue.
const cartoes = computed(() => !p.value ? [] : [
  { titulo: 'Pacientes', valor: p.value.totalPacientes, cor: 'primary', to: '/pacientes' },
  { titulo: 'Consultas', valor: p.value.totalConsultas, cor: 'success', to: '/consultas' },
  { titulo: 'Hoje', valor: p.value.consultasHoje, cor: 'warning', to: '/agenda' },
  { titulo: 'Procedimentos', valor: p.value.totalProcedimentos, cor: 'info', to: '/procedimentos' },
  { titulo: 'Pagamentos', valor: p.value.totalPagamentos, cor: 'danger' },
  { titulo: 'Materiais', valor: p.value.totalMateriais, cor: 'secondary' },
  { titulo: 'Baixo estoque', valor: p.value.materiaisBaixoEstoque.length, cor: 'warning' },
])

function desenhar() {
  graficos.forEach(g => g.destroy())
  graficos = []
  const opcoes = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
  if (canvasProc.value) {
    graficos.push(new Chart(canvasProc.value, {
      type: 'doughnut',
      data: {
        labels: p.value.dadosProcedimentos.map(x => x.nomeProcedimento),
        datasets: [{ data: p.value.dadosProcedimentos.map(x => x.total), backgroundColor: CORES }],
      },
      options: opcoes,
    }))
  }
  if (canvasFin.value) {
    graficos.push(new Chart(canvasFin.value, {
      type: 'doughnut',
      data: {
        labels: ['Recebido', 'Pendente', 'Cancelado'],
        datasets: [{
          data: [p.value.valorRecebido, p.value.valorPendente, p.value.valorCancelado],
          backgroundColor: ['#198754', '#ffc107', '#dc3545'],
        }],
      },
      options: opcoes,
    }))
  }
}

onMounted(async () => {
  try {
    await store.carregar()
    await nextTick() // espera o v-if criar os <canvas>
    desenhar()
  } catch { /* toast via interceptor */ }
})
onBeforeUnmount(() => graficos.forEach(g => g.destroy()))
</script>

<template>
  <h3 class="mb-3">🦷 Dashboard</h3>
  <div class="alert alert-success">Bem-vindo(a), <strong>{{ auth.usuario?.nome }}</strong></div>

  <div v-if="store.carregando" class="text-muted">Carregando...</div>
  <template v-else-if="p">
    <div class="row">
      <div v-for="c in cartoes" :key="c.titulo" class="col-6 col-md mb-3">
        <component :is="c.to ? 'router-link' : 'div'" :to="c.to" class="text-decoration-none text-dark">
          <div class="card shadow h-100" :class="'border-' + c.cor">
            <div class="card-body text-center">
              <h6>{{ c.titulo }}</h6>
              <h1>{{ c.valor }}</h1>
            </div>
          </div>
        </component>
      </div>
    </div>

    <div class="row mt-2">
      <div class="col-md-4 mb-3"><div class="card bg-success text-white shadow border-0"><div class="card-body text-center">
        <h5>Recebido</h5><h2>{{ dinheiro(p.valorRecebido) }}</h2></div></div></div>
      <div class="col-md-4 mb-3"><div class="card bg-warning shadow border-0"><div class="card-body text-center">
        <h5>Pendente</h5><h2>{{ dinheiro(p.valorPendente) }}</h2></div></div></div>
      <div class="col-md-4 mb-3"><div class="card bg-danger text-white shadow border-0"><div class="card-body text-center">
        <h5>Cancelado</h5><h2>{{ dinheiro(p.valorCancelado) }}</h2></div></div></div>
    </div>

    <div class="row mt-2">
      <div class="col-md-6 mb-3"><div class="card shadow h-100"><div class="card-body">
        <h5 class="text-center mb-3">Procedimentos</h5>
        <div style="height:320px"><canvas ref="canvasProc"></canvas></div>
      </div></div></div>
      <div class="col-md-6 mb-3"><div class="card shadow h-100"><div class="card-body">
        <h5 class="text-center mb-3">Financeiro</h5>
        <div style="height:320px"><canvas ref="canvasFin"></canvas></div>
      </div></div></div>
    </div>

    <div v-if="p.materiaisBaixoEstoque.length" class="card shadow mt-3 border-warning">
      <div class="card-body">
        <h5 class="mb-3">⚠️ Materiais com baixo estoque</h5>
        <table class="table table-striped align-middle mb-0">
          <thead><tr><th>Material</th><th>Quantidade atual</th><th>Estoque mínimo</th><th>Unidade</th></tr></thead>
          <tbody>
            <tr v-for="m in p.materiaisBaixoEstoque" :key="m.idMaterial">
              <td>{{ m.nomeMaterial }}</td>
              <td><span class="badge bg-danger">{{ m.quantidade }}</span></td>
              <td>{{ m.estoqueMinimo }}</td><td>{{ m.unidade }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card shadow mt-3 mb-4">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="m-0">📅 Próximas consultas</h5>
          <router-link v-if="auth.podeGerir" to="/consultas/nova" class="btn btn-primary">Nova consulta</router-link>
        </div>
        <div v-if="!p.proximasConsultas.length" class="text-muted">Nenhuma consulta agendada.</div>
        <table v-else class="table table-striped align-middle mb-0">
          <thead><tr><th>Paciente</th><th>Procedimento</th><th>Data</th><th>Horário</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="c in p.proximasConsultas" :key="c.idConsulta">
              <td>{{ c.nomePaciente }}</td><td>{{ c.nomeProcedimento }}</td>
              <td>{{ fData(c.dataConsulta) }}</td><td>{{ hora(c.horarioConsulta) }}</td>
              <td><StatusBadge :status="c.statusConsulta" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </template>
</template>
