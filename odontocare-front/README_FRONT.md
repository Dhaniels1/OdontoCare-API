# OdontoCare Front (Vue 3)

Vue 3 + Vite + Vue Router + Pinia + Axios + Bootstrap 5. Consome a API em `OdontoCare.API`.

## Rodar
1. Suba a API (README da raiz, seção 6) com o CORS liberado (ver `CORS_Program.cs.txt`).
2. Nesta pasta: `npm install` e depois `npm run dev`.
3. Abra http://localhost:5173 e entre com o admin criado em `tools/criar_admin.php`.

URL da API: copie `.env.example` para `.env` e ajuste `VITE_API_URL` se não for `http://localhost:5240`.

## Estrutura
- `src/router` rotas e guards (login, perfil)
- `src/stores` Pinia: `auth`, `toast` (feedback), `pacientes`
- `src/api/http.js` Axios com Bearer e tratamento dos erros do ResultWrapper
- `src/views` telas (login, lista e formulário de pacientes)
