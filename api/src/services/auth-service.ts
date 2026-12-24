import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { DomainError } from '../domain/errors'
import type { User } from '../domain/user'
import type { UserRepository } from '../repositories/user-repository'
import { parseInput } from './validation'

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório'),
  email: z.string().trim().toLowerCase().email('E-mail inválido'),
  password: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres'),
})

const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string(),
})

function serializeUser(user: User) {
  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

export class AuthService {
  constructor(private users: UserRepository) {}

  async register(input: unknown) {
    const { name, email, password } = parseInput(registerSchema, input)
    const existing = await this.users.findByEmail(email)
    if (existing) throw new DomainError('email_taken', 'E-mail já cadastrado')
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await this.users.create({ name, email, passwordHash, role: 'customer' })
    return serializeUser(user)
  }

  async login(input: unknown) {
    const { email, password } = parseInput(loginSchema, input)
    const user = await this.users.findByEmail(email)
    if (!user) throw new DomainError('invalid_credentials', 'E-mail ou senha inválidos')
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) throw new DomainError('invalid_credentials', 'E-mail ou senha inválidos')
    return serializeUser(user)
  }

  async getProfile(id: string) {
    const user = await this.users.findById(id)
    if (!user) throw new DomainError('unauthorized', 'Usuário não encontrado')
    return serializeUser(user)
  }
}
