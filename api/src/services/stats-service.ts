import type { TicketCount } from '../domain/stats'
import type { StatsRepository } from '../repositories/stats-repository'

function fill(base: Record<string, number>, counts: TicketCount[]) {
  for (const { value, total } of counts) base[value || 'untriaged'] = total
  return base
}

export class StatsService {
  constructor(private stats: StatsRepository) {}

  async getStats() {
    const counts = await this.stats.countTickets()
    return {
      byStatus: fill({ open: 0, in_progress: 0, resolved: 0 }, counts.status),
      byCategory: fill({ billing: 0, technical: 0, account: 0, other: 0, untriaged: 0 }, counts.category),
      byPriority: fill({ low: 0, medium: 0, high: 0, urgent: 0, untriaged: 0 }, counts.priority),
    }
  }
}
