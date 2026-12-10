import { defineStore } from 'pinia'
import http from '../api/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    usuario: JSON.parse(localStorage.getItem('usuario') || 'null'),
  }),
  getters: {
    logado: s => !!s.token,
    perfil: s => s.usuario?.tipoUsuario || '',
    // Administrador e Secretária podem cadastrar/editar/excluir; Dentista só lê.
    podeGerir: s => ['Administrador', 'Secretária'].includes(s.usuario?.tipoUsuario),
  },
  actions: {
    async login(identificador, senha) {
      const { data } = await http.post('/api/auth/login', { identificador, senha })
      this.token = data.data.token
      this.usuario = data.data.usuario
      localStorage.setItem('token', this.token)
      localStorage.setItem('usuario', JSON.stringify(this.usuario))
    },
    logout() {
      this.token = ''
      this.usuario = null
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    },
  },
})
