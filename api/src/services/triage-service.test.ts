import { describe, expect, it, vi } from 'vitest'
import type { Ticket } from '../domain/ticket'
import { createAiClient } from '../integrations/ai-client'
import type { TicketUpdate } from '../repositories/ticket-repository'
import { TriageService } from './triage-service'

function pending(id: string, title: string): Ticket {
  const now = new Date()
  return {
    id,
    title,
    description: 'Descrição qualquer',
    status: 'open',
    category: null,
    priority: null,
    triageStatus: 'pending',
    customerId: 'c1',
    assigneeId: null,
    createdAt: now,
    updatedAt: now,
  }
}

describe('TriageService', () => {
  it('grava a classificação e segue depois de uma falha da IA', async () => {
    const queue = [pending('t1', 'Teste [falha-ia]'), pending('t2', 'Fatura urgente')]
    const update = vi.fn(async (id: string, data: TicketUpdate) => ({ ...queue.find((t) => t.id === id)!, ...data }))
    const service = new TriageService({ findPendingTriage: async () => queue, update }, createAiClient({ mode: 'fake' }))

    await service.runOnce()

    expect(update.mock.calls).toEqual([
      ['t1', { triageStatus: 'failed' }],
      ['t2', { category: 'billing', priority: 'urgent', triageStatus: 'done' }],
    ])
  })
})
