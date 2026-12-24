// P1: endereço e caminho de máquina só em config/. Foi o que impediu duas cópias de rodarem juntas.
const FIXO = /\blocalhost\b|\b127\.0\.0\.1\b|\b0\.0\.0\.0\b|\[::1?\]|\bhttps?:\/\/[^/\s]+:\d+|^\/tmp(\/|$)|^\/var\/tmp(\/|$)/i

export default {
  meta: { type: 'problem', schema: [], messages: { fixo: 'Endereço ou caminho fixo fora de config/: {{ texto }}' } },
  create(contexto) {
    const conferir = (no, texto) => {
      if (typeof texto === 'string' && FIXO.test(texto)) contexto.report({ node: no, messageId: 'fixo', data: { texto: texto.trim().slice(0, 60) } })
    }
    return {
      Literal: (no) => conferir(no, no.value),
      TemplateElement: (no) => conferir(no, no.value.cooked),
      JSXText: (no) => conferir(no, no.value),
    }
  },
}
