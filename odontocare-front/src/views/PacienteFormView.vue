<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePacientesStore } from '../stores/pacientes'

const store = usePacientesStore()
const route = useRoute()
const router = useRouter()
const id = route.params.id
const editando = computed(() => !!id)
const enviando = ref(false)

const form = reactive({
  nome: '', cpf: '', telefone: '', email: '', cep: '', logradouro: '',
  numero: '', bairro: '', cidade: '', estado: '', dataNascimento: '',
})

onMounted(async () => {
  if (!editando.value) return
  try {
    const p = await store.buscar(id)
    Object.keys(form).forEach(k => { form[k] = p[k] ?? '' })
    form.dataNascimento = (p.dataNascimento || '').slice(0, 10)
  } catch { router.push('/pacientes') }
})

async function salvar() {
  enviando.value = true
  try {
    editando.value ? await store.atualizar(id, form) : await store.criar(form)
    router.push('/pacientes')
  } catch { /* toast via interceptor */ }
  finally { enviando.value = false }
}
</script>

<template>
  <h3 class="mb-3">{{ editando ? 'Editar paciente' : 'Novo paciente' }}</h3>
  <form @submit.prevent="salvar" class="row g-3">
    <div class="col-md-8"><label class="form-label">Nome *</label><input v-model="form.nome" class="form-control" maxlength="200" required /></div>
    <div class="col-md-4"><label class="form-label">CPF *</label><input v-model="form.cpf" class="form-control" maxlength="14" :disabled="editando" required /></div>
    <div class="col-md-4"><label class="form-label">Telefone</label><input v-model="form.telefone" class="form-control" maxlength="20" /></div>
    <div class="col-md-5"><label class="form-label">E-mail</label><input v-model="form.email" type="email" class="form-control" /></div>
    <div class="col-md-3"><label class="form-label">Nascimento</label><input v-model="form.dataNascimento" type="date" class="form-control" /></div>
    <div class="col-md-3"><label class="form-label">CEP</label><input v-model="form.cep" class="form-control" maxlength="10" /></div>
    <div class="col-md-6"><label class="form-label">Logradouro</label><input v-model="form.logradouro" class="form-control" maxlength="100" /></div>
    <div class="col-md-3"><label class="form-label">Número</label><input v-model="form.numero" class="form-control" maxlength="10" /></div>
    <div class="col-md-4"><label class="form-label">Bairro</label><input v-model="form.bairro" class="form-control" maxlength="60" /></div>
    <div class="col-md-6"><label class="form-label">Cidade</label><input v-model="form.cidade" class="form-control" maxlength="60" /></div>
    <div class="col-md-2"><label class="form-label">UF</label><input v-model="form.estado" class="form-control" maxlength="2" /></div>
    <div class="col-12">
      <button class="btn btn-primary me-2" :disabled="enviando">{{ enviando ? 'Salvando...' : 'Salvar' }}</button>
      <router-link to="/pacientes" class="btn btn-outline-secondary">Cancelar</router-link>
    </div>
  </form>
</template>
