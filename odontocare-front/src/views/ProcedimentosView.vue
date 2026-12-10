<script setup>
import { onMounted } from 'vue'
import { useProcedimentosStore } from '../stores/procedimentos'
import { useAuthStore } from '../stores/auth'
import { dinheiro } from '../utils/format'

const store = useProcedimentosStore()
const auth = useAuthStore()

onMounted(() => store.carregar().catch(() => {}))

async function excluir(p) {
  if (!confirm(`Excluir o procedimento ${p.nomeProcedimento}?`)) return
  try { await store.excluir(p.idProcedimento) } catch { /* toast via interceptor */ }
}
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h3 class="m-0">Procedimentos</h3>
    <router-link v-if="auth.podeGerir" to="/procedimentos/novo" class="btn btn-primary">Novo procedimento</router-link>
  </div>

  <div v-if="store.carregando" class="text-muted">Carregando...</div>
  <div v-else-if="!store.lista.length" class="alert alert-secondary">Nenhum procedimento cadastrado.</div>
  <div v-else class="table-responsive">
    <table class="table table-hover align-middle">
      <thead><tr><th>Nome</th><th>Descrição</th><th class="text-end">Valor</th><th v-if="auth.podeGerir"></th></tr></thead>
      <tbody>
        <tr v-for="p in store.lista" :key="p.idProcedimento">
          <td>{{ p.nomeProcedimento }}</td>
          <td>{{ p.descricao }}</td>
          <td class="text-end">{{ dinheiro(p.valorProcedimento) }}</td>
          <td v-if="auth.podeGerir" class="text-end">
            <router-link :to="`/procedimentos/${p.idProcedimento}/editar`" class="btn btn-sm btn-outline-primary me-2">Editar</router-link>
            <button class="btn btn-sm btn-outline-danger" @click="excluir(p)">Excluir</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
