# OdontoCare Front (Vue 3)

Vue 3 + Vite + Vue Router + Pinia + Axios + Bootstrap 5. Consome a API em `OdontoCare.API`.

## Rodar
1. Suba a API (README da raiz, seção 6). Não precisa de CORS: em desenvolvimento o Vite repassa `/api` para `http://127.0.0.1:5240` (proxy em `vite.config.js`).
2. Nesta pasta: `npm install` e depois `npm run dev`.
3. Abra http://localhost:5173 e entre com o admin criado em `tools/criar_admin.php`.

Se a API estiver em outra porta (ex.: Docker 5244), copie `.env.example` para `.env` e ajuste `VITE_API_PROXY`.

## Estrutura
- `src/router` rotas e guards (login, perfil)
- `src/stores` Pinia: `auth`, `toast` (feedback), `pacientes`
- `src/api/http.js` Axios com Bearer e tratamento dos erros do ResultWrapper
- `src/views` telas: login, dashboard, pacientes, procedimentos, consultas (lista + formulário) e agenda
- `src/components/StatusBadge.vue` selo de status da consulta; `src/utils/format.js` data, hora e moeda

## Telas migradas do PHP
Login, Dashboard (cartões, gráficos Chart.js, baixo estoque, próximas consultas), Pacientes, Procedimentos, Consultas, Agenda.
Ainda no PHP: Orçamentos, Pagamentos/Recibo, Materiais e Usuários.
