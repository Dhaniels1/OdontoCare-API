import { defineStore } from 'pinia'
import http from '../api/http'
import { useToastStore } from './toast'

const corpo = f => ({
  nomeProcedimento: f.nomeProcedimento,
  descricao: f.descricao === '' ? null : f.descricao,
  valorProcedimento: Number(f.valorProcedimento),
})

export const useProcedimentosStore = defineStore('procedimentos', {
  state: () => ({ lista: [], carregando: false }),
  actions: {
    async carregar() {
      this.carregando = true
      try { this.lista = (await http.get('/api/procedimentos')).data.data }
      finally { this.carregando = false }
    },
    async buscar(id) { return (await http.get(`/api/procedimentos/${id}`)).data.data },
    async criar(form) {
      await http.post('/api/procedimentos', corpo(form))
      useToastStore().sucesso('Procedimento cadastrado.')
    },
    async atualizar(id, form) {
      await http.put(`/api/procedimentos/${id}`, corpo(form))
      useToastStore().sucesso('Procedimento atualizado.')
    },
    async excluir(id) {
      const { data } = await http.delete(`/api/procedimentos/${id}`)
      useToastStore().sucesso(data.message || 'Registro excluído.')
      this.lista = this.lista.filter(p => p.idProcedimento !== id)
    },
  },
})
