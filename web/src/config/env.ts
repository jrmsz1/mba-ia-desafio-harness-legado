const apiUrl = import.meta.env.VITE_API_URL

// Sem valor padrão: um endereço fixo faria esta cópia do front falar com a API de outra.
if (!apiUrl) throw new Error('VITE_API_URL não definida. Suba o ambiente com node scripts/subir.mjs')

export const API_URL: string = apiUrl
