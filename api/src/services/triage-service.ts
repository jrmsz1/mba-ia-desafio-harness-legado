import type { AiClient } from '../integrations/ai-client'
import type { TriageQueue } from '../repositories/ticket-repository'

const BATCH_SIZE = 10

export class TriageService {
  constructor(
    private queue: TriageQueue,
    private ai: AiClient,
  ) {}

  async runOnce() {
    const tickets = await this.queue.findPendingTriage(BATCH_SIZE)
    for (const ticket of tickets) {
      try {
        const result = await this.ai.classifyTicket(ticket)
        await this.queue.update(ticket.id, { category: result.category, priority: result.priority, triageStatus: 'done' })
        console.log(`chamado ${ticket.id} triado: ${result.category}/${result.priority}`)
      } catch (err) {
        console.log(`falha na triagem do chamado ${ticket.id}: ${err instanceof Error ? err.message : err}`)
        await this.queue.update(ticket.id, { triageStatus: 'failed' })
      }
    }
  }
}
