import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// Em desenvolvimento, o Vite repassa /api para a API em C#.
// Assim o navegador só fala com localhost:5173 e não precisa de CORS na API.
// Para a API em outra porta (ex.: Docker 5244), crie .env com VITE_API_PROXY=http://127.0.0.1:5244
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [vue()],
    server: {
      port: 5173,
      proxy: { '/api': { target: env.VITE_API_PROXY || 'http://127.0.0.1:5240', changeOrigin: true } },
    },
  }
})
