import { defineStore } from 'pinia'
import http from '../api/http'

export const usePainelStore = defineStore('painel', {
  state: () => ({ dados: null, carregando: false }),
  actions: {
    async carregar() {
      this.carregando = true
      try { this.dados = (await http.get('/api/painel')).data.data }
      finally { this.carregando = false }
    },
  },
})
