import { describe, expect, it } from 'vitest'
import type { Attachment } from '../domain/attachment'
import { DomainError } from '../domain/errors'
import type { Ticket } from '../domain/ticket'
import type { CurrentUser } from '../domain/user'
import type { AttachmentRepository } from '../repositories/attachment-repository'
import { AttachmentService } from './attachment-service'

const now = new Date()
const ticket: Ticket = {
  id: 't1',
  title: 'Chamado',
  description: 'Descrição de teste',
  status: 'open',
  category: null,
  priority: null,
  triageStatus: 'pending',
  customerId: 'c1',
  assigneeId: null,
  createdAt: now,
  updatedAt: now,
}

const fakeTickets = {
  getById: async (user: CurrentUser, id: string) => {
    if (id !== ticket.id || (user.role === 'customer' && user.id !== ticket.customerId)) {
      throw new DomainError('not_found', 'Chamado não encontrado')
    }
    return ticket
  },
}

const fakeAttachments: AttachmentRepository = {
  create: async (data): Promise<Attachment> => ({ id: 'att1', createdAt: new Date(), ...data }),
  findById: async () => null,
}

const owner: CurrentUser = { id: 'c1', role: 'customer' }
const file = { size: 10, mimetype: 'text/plain', originalname: 'a.txt', buffer: Buffer.from('') }

describe('AttachmentService', () => {
  // Nenhum caso chega a gravar: todos são recusados antes.
  const service = new AttachmentService(fakeAttachments, fakeTickets, '/pasta/que/nao/existe')

  it('exige arquivo', async () => {
    await expect(service.upload(owner, 't1', undefined)).rejects.toMatchObject({ code: 'validation_error' })
  })

  it('recusa arquivo maior que 5 MB', async () => {
    const big = { ...file, size: 5 * 1024 * 1024 + 1 }
    await expect(service.upload(owner, 't1', big)).rejects.toMatchObject({ code: 'file_too_large' })
  })

  it('recusa tipo não suportado', async () => {
    const gif = { ...file, mimetype: 'image/gif', originalname: 'a.gif' }
    await expect(service.upload(owner, 't1', gif)).rejects.toMatchObject({ code: 'unsupported_type' })
  })

  it('não deixa outro cliente enviar', async () => {
    const intruder: CurrentUser = { id: 'c2', role: 'customer' }
    await expect(service.upload(intruder, 't1', undefined)).rejects.toMatchObject({ code: 'not_found' })
  })
})
