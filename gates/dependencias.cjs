// G4, G6, G7, G8, G9 e P2. tsPreCompilationDeps faz contar também os imports só de tipo.
const PRISMA = '@prisma/client|\\.prisma/client'
const pacote = (nomes) => `(^|node_modules/)(@types/)?(${nomes})(/|$)`

module.exports = {
  forbidden: [
    {
      name: 'G4',
      severity: 'error',
      from: { path: '^api/src/http/' },
      to: { path: ['^api/src/repositories/', pacote(PRISMA)] },
    },
    {
      name: 'G6',
      severity: 'error',
      from: { path: '^api/src/services/' },
      to: { path: ['^api/src/http/', pacote('express|express-serve-static-core|multer')] },
    },
    {
      name: 'G7',
      severity: 'error',
      from: { path: '^api/src/', pathNot: '^api/src/integrations/' },
      to: { path: pacote('openai') },
    },
    {
      name: 'G8',
      severity: 'error',
      from: { path: '^web/' },
      // A segunda forma é a do import que não resolve, citado como está escrito.
      to: { path: ['^api/', '^(\\.\\./)+api/(src|prisma|test)/'] },
    },
    {
      name: 'P2',
      severity: 'error',
      from: { path: '^api/src/', pathNot: '^api/src/repositories/' },
      to: { path: pacote(PRISMA) },
    },
    { name: 'G9', severity: 'error', from: { path: '^(api|web)/src/' }, to: { circular: true } },
  ],
  options: {
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^(api|web)/dist/' },
  },
}
