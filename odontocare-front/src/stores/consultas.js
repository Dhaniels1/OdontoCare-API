import { defineStore } from 'pinia'
import http from '../api/http'
import { useToastStore } from './toast'

// A API espera a hora como TimeSpan ("14:30:00"); o <input type="time"> devolve "14:30".
const hora = h => (h && h.length === 5 ? `${h}:00` : h)
const corpo = f => ({
  dataConsulta: f.dataConsulta,
  horarioConsulta: hora(f.horarioConsulta),
  statusConsulta: f.statusConsulta,
  observacoes: f.observacoes === '' ? null : f.observacoes,
  idUsuario: Number(f.idUsuario),
  idPaciente: Number(f.idPaciente),
  idProcedimento: Number(f.idProcedimento),
})

export const useConsultasStore = defineStore('consultas', {
  state: () => ({ lista: [], carregando: false, pacientes: [], dentistas: [], procedimentos: [] }),
  actions: {
    // Dentista só recebe as próprias consultas (a API filtra pelo token).
    async carregar() {
      this.carregando = true
      try { this.lista = (await http.get('/api/consultas')).data.data }
      finally { this.carregando = false }
    },
    async buscar(id) { return (await http.get(`/api/consultas/${id}`)).data.data },
    // Listas dos <select> do formulário (só Administrador/Secretária chegam nele).
    async carregarOpcoes() {
      const [pac, usu, proc] = await Promise.all([
        http.get('/api/pacientes'), http.get('/api/usuarios'), http.get('/api/procedimentos'),
      ])
      this.pacientes = pac.data.data
      this.dentistas = usu.data.data.filter(u => u.tipoUsuario === 'Dentista')
      this.procedimentos = proc.data.data
    },
    async criar(form) {
      const { data } = await http.post('/api/consultas', corpo(form))
      useToastStore().sucesso(data.message || 'Consulta cadastrada.')
    },
    async atualizar(id, form) {
      const { data } = await http.put(`/api/consultas/${id}`, corpo(form))
      useToastStore().sucesso(data.message || 'Consulta atualizada.')
    },
    async cancelar(id) {
      const { data } = await http.patch(`/api/consultas/${id}/cancelar`)
      useToastStore().sucesso(data.message || 'Consulta cancelada.')
      const c = this.lista.find(x => x.idConsulta === id)
      if (c) c.statusConsulta = 'Cancelada'
    },
  },
})
