import { defineStore } from 'pinia'
import http from '../api/http'
import { useToastStore } from './toast'

// Só campos cadastrais: a Secretária recebe 403 se enviar campos clínicos.
const CAMPOS = ['nome', 'cpf', 'telefone', 'email', 'cep', 'logradouro', 'numero', 'bairro', 'cidade', 'estado', 'dataNascimento']
const limpar = (f, incluirCpf) => {
  const corpo = {}
  CAMPOS.forEach(c => { if (c !== 'cpf' || incluirCpf) corpo[c] = f[c] === '' ? null : f[c] })
  return corpo
}

export const usePacientesStore = defineStore('pacientes', {
  state: () => ({ lista: [], carregando: false }),
  actions: {
    async carregar() {
      this.carregando = true
      try { this.lista = (await http.get('/api/pacientes')).data.data }
      finally { this.carregando = false }
    },
    async buscar(id) { return (await http.get(`/api/pacientes/${id}`)).data.data },
    async criar(form) {
      const { data } = await http.post('/api/pacientes', limpar(form, true))
      useToastStore().sucesso(data.message)
    },
    async atualizar(id, form) {
      const { data } = await http.put(`/api/pacientes/${id}`, limpar(form, false))
      useToastStore().sucesso(data.message)
    },
    async excluir(id) {
      const { data } = await http.delete(`/api/pacientes/${id}`)
      useToastStore().sucesso(data.message)
      this.lista = this.lista.filter(p => p.idPaciente !== id)
    },
  },
})
