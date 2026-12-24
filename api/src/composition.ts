// Único lugar que liga serviços a repositórios e integrações. A API e o worker partem daqui.
import { env } from './config/env'
import { createAiClient } from './integrations/ai-client'
import { attachmentRepository } from './repositories/attachment-repository'
import { pingDatabase } from './repositories/prisma'
import { replyRepository } from './repositories/reply-repository'
import { statsRepository } from './repositories/stats-repository'
import { ticketRepository } from './repositories/ticket-repository'
import { userRepository } from './repositories/user-repository'
import { AttachmentService } from './services/attachment-service'
import { AuthService } from './services/auth-service'
import { StatsService } from './services/stats-service'
import { SuggestionService } from './services/suggestion-service'
import { TicketService } from './services/ticket-service'
import { TriageService } from './services/triage-service'

const ai = createAiClient({ mode: env.AI_MODE, apiKey: env.OPENAI_API_KEY })
const tickets = new TicketService(ticketRepository, replyRepository)

export const services = {
  auth: new AuthService(userRepository),
  tickets,
  attachments: new AttachmentService(attachmentRepository, tickets, env.UPLOAD_DIR),
  suggestions: new SuggestionService(tickets, userRepository, ai),
  stats: new StatsService(statsRepository),
  triage: new TriageService(ticketRepository, ai),
  checkDatabase: pingDatabase,
}
