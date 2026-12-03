<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const identificador = ref('')
const senha = ref('')
const enviando = ref(false)

async function entrar() {
  enviando.value = true
  try {
    await auth.login(identificador.value, senha.value)
    toast.sucesso(`Bem-vindo(a), ${auth.usuario.nome}!`)
    router.push('/pacientes')
  } catch { /* o erro já aparece no toast (interceptor) */ }
  finally { enviando.value = false }
}
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-md-5 col-lg-4">
      <h2 class="mb-4 text-center">OdontoCare</h2>
      <form @submit.prevent="entrar" class="card card-body">
        <label class="form-label">Login ou e-mail</label>
        <input v-model="identificador" class="form-control mb-3" required autofocus />
        <label class="form-label">Senha</label>
        <input v-model="senha" type="password" class="form-control mb-3" required />
        <button class="btn btn-primary" :disabled="enviando">{{ enviando ? 'Entrando...' : 'Entrar' }}</button>
      </form>
    </div>
  </div>
</template>
