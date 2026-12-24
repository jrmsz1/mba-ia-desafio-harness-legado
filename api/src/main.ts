import { services } from './composition'
import { env } from './config/env'
import { createApp } from './http/app'

createApp(services).listen(env.PORT, () => {
  console.log(`API rodando em http://localhost:${env.PORT}`)
})
