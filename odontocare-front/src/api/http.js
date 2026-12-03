import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import router from '../router'

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5240' })

http.interceptors.request.use(config => {
  const { token } = useAuthStore()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Erros padronizados pelo ResultWrapper da API: { success, message, data, errors[] }
http.interceptors.response.use(
  r => r,
  err => {
    const toast = useToastStore()
    const auth = useAuthStore()
    const resp = err.response
    if (!resp) {
      toast.erro('Não foi possível conectar à API. Verifique se ela está rodando.')
    } else if (resp.status === 401 && auth.logado) {
      auth.logout()
      toast.erro('Sessão expirada. Faça login novamente.')
      router.push('/login')
    } else {
      const detalhes = resp.data?.errors?.length ? ` ${resp.data.errors.join(' ')}` : ''
      toast.erro((resp.data?.message || 'Erro ao processar a operação.') + detalhes)
    }
    return Promise.reject(err)
  },
)
export default http
