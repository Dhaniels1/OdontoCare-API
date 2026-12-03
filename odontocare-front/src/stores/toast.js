import { defineStore } from 'pinia'

// Feedback ao usuário: toda operação chama sucesso() ou erro().
export const useToastStore = defineStore('toast', {
  state: () => ({ itens: [], seq: 0 }),
  actions: {
    mostrar(texto, tipo) {
      const id = ++this.seq
      this.itens.push({ id, texto, tipo })
      setTimeout(() => this.fechar(id), 4500)
    },
    sucesso(texto) { this.mostrar(texto, 'success') },
    erro(texto) { this.mostrar(texto, 'danger') },
    fechar(id) { this.itens = this.itens.filter(t => t.id !== id) },
  },
})
