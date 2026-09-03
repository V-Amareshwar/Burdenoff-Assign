import { prisma } from '../../infrastructure/prisma'
import type { Prisma } from '@prisma/client'

export interface DocumentSearchArgs {
  collectionId?: string | null
  search?: string | null
  isArchived?: boolean | null
  take?: number | null
  cursor?: string | null
}

export class DocumentRepository {
  async findMany(args: DocumentSearchArgs) {
    const where: Prisma.DocumentWhereInput = {}

    if (args.collectionId) {
      where.collectionId = args.collectionId
    }

    if (args.isArchived !== undefined && args.isArchived !== null) {
      where.isArchived = args.isArchived
    }

    if (args.search) {
      where.OR = [
        { title: { contains: args.search, mode: 'insensitive' } },
        { content: { contains: args.search, mode: 'insensitive' } }
      ]
    }

    return prisma.document.findMany({
      where,
      take: args.take ? args.take + 1 : undefined, // +1 to check if there is a next page
      skip: args.cursor ? 1 : undefined, // Skip the cursor element itself
      cursor: args.cursor ? { id: args.cursor } : undefined,
      orderBy: [
        { createdAt: 'desc' },
        { id: 'asc' } // Deterministic tie-breaker
      ]
    })
  }

  async findById(id: string) {
    return prisma.document.findUnique({
      where: { id }
    })
  }

  async create(data: Prisma.DocumentUncheckedCreateInput) {
    return prisma.document.create({ data })
  }

  async update(id: string, data: Prisma.DocumentUncheckedUpdateInput) {
    return prisma.document.update({
      where: { id },
      data
    })
  }

  async delete(id: string) {
    return prisma.document.delete({
      where: { id }
    })
  }
}

export const documentRepository = new DocumentRepository()
