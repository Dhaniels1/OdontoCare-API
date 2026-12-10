// Formatadores usados nas telas. Datas vêm da API como "2026-12-10T00:00:00" e horas como "14:30:00".
// Cortamos o texto em vez de usar new Date() para não sofrer com fuso horário.
export const data = v => {
  if (!v) return ''
  const [a, m, d] = String(v).slice(0, 10).split('-')
  return `${d}/${m}/${a}`
}
export const hora = v => (v ? String(v).slice(0, 5) : '')
export const dinheiro = v =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v) || 0)
// Hoje no formato AAAA-MM-DD (data local do computador).
export const hojeISO = () => {
  const d = new Date()
  const z = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}
