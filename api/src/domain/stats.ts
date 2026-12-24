/** Total de chamados por valor de um campo; null reúne os que ainda não têm valor. */
export type TicketCount = { value: string | null; total: number }

export type TicketCounts = { status: TicketCount[]; category: TicketCount[]; priority: TicketCount[] }
