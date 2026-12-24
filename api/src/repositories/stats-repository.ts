import type { TicketCounts } from '../domain/stats'
import { prisma } from './prisma'

export interface StatsRepository {
  countTickets(): Promise<TicketCounts>
}

class PrismaStatsRepository implements StatsRepository {
  async countTickets() {
    const [status, category, priority] = await Promise.all([
      prisma.ticket.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.ticket.groupBy({ by: ['category'], _count: { _all: true } }),
      prisma.ticket.groupBy({ by: ['priority'], _count: { _all: true } }),
    ])
    return {
      status: status.map((row) => ({ value: row.status, total: row._count._all })),
      category: category.map((row) => ({ value: row.category, total: row._count._all })),
      priority: priority.map((row) => ({ value: row.priority, total: row._count._all })),
    }
  }
}

export const statsRepository = new PrismaStatsRepository()
