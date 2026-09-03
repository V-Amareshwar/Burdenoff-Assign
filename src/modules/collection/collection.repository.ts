import { prisma } from '../../infrastructure/prisma'
import type { Prisma } from '@prisma/client'

export class CollectionRepository {
  async findAll() {
    return prisma.collection.findMany()
  }

  async findById(id: string) {
    return prisma.collection.findUnique({
      where: { id }
    })
  }

  async findBySlug(slug: string) {
    return prisma.collection.findUnique({
      where: { slug }
    })
  }

  async create(data: Prisma.CollectionCreateInput) {
    return prisma.collection.create({ data })
  }
}

export const collectionRepository = new CollectionRepository()
