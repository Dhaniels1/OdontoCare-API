<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConsultasStore } from '../stores/consultas'

const store = useConsultasStore()
const route = useRoute()
const router = useRouter()
const id = route.params.id
const editando = computed(() => !!id)
const enviando = ref(false)
const form = reactive({
  idPaciente: '', idUsuario: '', idProcedimento: '',
  dataConsulta: '', horarioConsulta: '', statusConsulta: 'Agendada', observacoes: '',
})

onMounted(async () => {
  try {
    await store.carregarOpcoes()
    if (!editando.value) return
    const c = await store.buscar(id)
    form.idPaciente = c.idPaciente
    form.idUsuario = c.idUsuario
    form.idProcedimento = c.idProcedimento
    form.dataConsulta = (c.dataConsulta || '').slice(0, 10)
    form.horarioConsulta = (c.horarioConsulta || '').slice(0, 5)
    form.statusConsulta = c.statusConsulta || 'Agendada'
    form.observacoes = c.observacoes ?? ''
  } catch { router.push('/consultas') }
})

async function salvar() {
  enviando.value = true
  try {
    editando.value ? await store.atualizar(id, form) : await store.criar(form)
    router.push('/consultas')
  } catch { /* toast via interceptor */ }
  finally { enviando.value = false }
}
</script>

<template>
  <h3 class="mb-3">{{ editando ? 'Editar consulta' : 'Nova consulta' }}</h3>
  <form @submit.prevent="salvar" class="row g-3">
    <div class="col-md-6">
      <label class="form-label">Paciente *</label>
      <select v-model="form.idPaciente" class="form-select" required>
        <option value="" disabled>Selecione</option>
        <option v-for="p in store.pacientes" :key="p.idPaciente" :value="p.idPaciente">{{ p.nome }}</option>
      </select>
    </div>
    <div class="col-md-6">
      <label class="form-label">Dentista *</label>
      <select v-model="form.idUsuario" class="form-select" required>
        <option value="" disabled>Selecione</option>
        <option v-for="u in store.dentistas" :key="u.idUsuario" :value="u.idUsuario">{{ u.nome }}</option>
      </select>
    </div>
    <div class="col-md-6">
      <label class="form-label">Procedimento *</label>
      <select v-model="form.idProcedimento" class="form-select" required>
        <option value="" disabled>Selecione</option>
        <option v-for="p in store.procedimentos" :key="p.idProcedimento" :value="p.idProcedimento">{{ p.nomeProcedimento }}</option>
      </select>
    </div>
    <div class="col-md-3"><label class="form-label">Data *</label><input v-model="form.dataConsulta" type="date" class="form-control" required /></div>
    <div class="col-md-3"><label class="form-label">Horário *</label><input v-model="form.horarioConsulta" type="time" class="form-control" required /></div>
    <div class="col-md-4">
      <label class="form-label">Status</label>
      <select v-model="form.statusConsulta" class="form-select">
        <option>Agendada</option><option>Concluída</option><option>Cancelada</option>
      </select>
    </div>
    <div class="col-12"><label class="form-label">Observações</label><textarea v-model="form.observacoes" class="form-control" rows="3"></textarea></div>
    <div class="col-12">
      <button class="btn btn-primary me-2" :disabled="enviando">{{ enviando ? 'Salvando...' : 'Salvar' }}</button>
      <router-link to="/consultas" class="btn btn-outline-secondary">Cancelar</router-link>
    </div>
  </form>
</template>
