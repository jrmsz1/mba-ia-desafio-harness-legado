import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import ts from 'typescript-eslint'
import regraCarregamento from './regra-carregamento.mjs'
import regraEndereco from './regra-endereco.mjs'
import regraEnv from './regra-env.mjs'

const codigo = (pasta) => `${pasta}/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}`

export default defineConfig(
  { ignores: ['*/node_modules/**', 'api/dist/**', 'web/dist/**'] },
  {
    files: [codigo('api'), codigo('web')],
    extends: [js.configs.recommended, ts.configs.recommended],
    // Comentário de supressão não desliga nada e ainda vira aviso, que reprova a G2.
    linterOptions: { noInlineConfig: true },
    plugins: { balcao: { rules: { carregamento: regraCarregamento, env: regraEnv, endereco: regraEndereco } } },
    rules: {
      'balcao/carregamento': 'error',
      // O TypeScript já confere nomes não definidos.
      'no-undef': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      // O sublinhado só vale para parâmetro: o Express exige a assinatura de quatro argumentos no tratador de erros.
      '@typescript-eslint/no-unused-vars': ['error', { args: 'after-used', argsIgnorePattern: '^_', caughtErrors: 'all' }],
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': true, 'ts-nocheck': true, 'ts-check': false },
      ],
      // O knip pula export com estas etiquetas; gates.mjs publica esta regra como G10.
      'no-warning-comments': ['error', { terms: ['@public', '@lintignore', '@internal', '@alias', '@beta'], location: 'anywhere' }],
    },
  },
  { files: [codigo('api/src')], ignores: ['api/src/config/**'], rules: { 'balcao/env': ['error', 'api'] } },
  { files: [codigo('web/src')], ignores: ['web/src/config/**'], rules: { 'balcao/env': ['error', 'web'] } },
  {
    files: [codigo('api/src'), codigo('web/src')],
    ignores: ['api/src/config/**', 'web/src/config/**'],
    rules: { 'balcao/endereco': 'error' },
  },
)
