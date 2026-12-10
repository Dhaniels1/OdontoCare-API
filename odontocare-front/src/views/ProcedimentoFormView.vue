<script setup>
import { reactive, ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProcedimentosStore } from '../stores/procedimentos'

const store = useProcedimentosStore()
const route = useRoute()
const router = useRouter()
const id = route.params.id
const editando = computed(() => !!id)
const enviando = ref(false)
const form = reactive({ nomeProcedimento: '', descricao: '', valorProcedimento: '' })

onMounted(async () => {
  if (!editando.value) return
  try {
    const p = await store.buscar(id)
    form.nomeProcedimento = p.nomeProcedimento ?? ''
    form.descricao = p.descricao ?? ''
    form.valorProcedimento = p.valorProcedimento ?? ''
  } catch { router.push('/procedimentos') }
})

async function salvar() {
  enviando.value = true
  try {
    editando.value ? await store.atualizar(id, form) : await store.criar(form)
    router.push('/procedimentos')
  } catch { /* toast via interceptor */ }
  finally { enviando.value = false }
}
</script>

<template>
  <h3 class="mb-3">{{ editando ? 'Editar procedimento' : 'Novo procedimento' }}</h3>
  <form @submit.prevent="salvar" class="row g-3">
    <div class="col-md-8"><label class="form-label">Nome *</label><input v-model="form.nomeProcedimento" class="form-control" maxlength="200" required /></div>
    <div class="col-md-4"><label class="form-label">Valor (R$) *</label><input v-model="form.valorProcedimento" type="number" min="0" step="0.01" class="form-control" required /></div>
    <div class="col-12"><label class="form-label">Descrição</label><textarea v-model="form.descricao" class="form-control" rows="3"></textarea></div>
    <div class="col-12">
      <button class="btn btn-primary me-2" :disabled="enviando">{{ enviando ? 'Salvando...' : 'Salvar' }}</button>
      <router-link to="/procedimentos" class="btn btn-outline-secondary">Cancelar</router-link>
    </div>
  </form>
</template>
