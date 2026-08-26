import { documentRepository, type DocumentSearchArgs } from './document.repository'
import { collectionRepository } from '../collection/collection.repository'
import { DomainError } from '../../shared/errors/domain.error'
import type { Prisma } from '@prisma/client'

export class DocumentService {
  async getDocuments(args: DocumentSearchArgs) {
    if (args.take !== undefined && args.take !== null && (args.take <= 0 || args.take > 100)) {
      throw new DomainError('Take must be between 1 and 100')
    }
    return documentRepository.findMany(args)
  }

  async createDocument(input: { title: string; content: string; tags?: string[] | null; collectionId: string }) {
    if (!input.title.trim()) {
      throw new DomainError('Document title cannot be empty')
    }
    if (!input.content.trim()) {
      throw new DomainError('Document content cannot be empty')
    }

    const collection = await collectionRepository.findById(input.collectionId)
    if (!collection) {
      throw new DomainError('Target collection not found', 'NOT_FOUND')
    }

    return documentRepository.create({
      title: input.title,
      content: input.content,
      tags: input.tags || [],
      collectionId: input.collectionId,
    })
  }

  async updateDocument(id: string, input: { title?: string | null; content?: string | null; tags?: string[] | null; isArchived?: boolean | null }) {
    if (input.title !== undefined && input.title !== null && !input.title.trim()) {
      throw new DomainError('Document title cannot be empty')
    }
    if (input.content !== undefined && input.content !== null && !input.content.trim()) {
      throw new DomainError('Document content cannot be empty')
    }

    const document = await documentRepository.findById(id)
    if (!document) {
      throw new DomainError('Document not found', 'NOT_FOUND')
    }

    const data: Prisma.DocumentUncheckedUpdateInput = {}
    if (input.title !== undefined && input.title !== null) data.title = input.title
    if (input.content !== undefined && input.content !== null) data.content = input.content
    if (input.tags !== undefined && input.tags !== null) data.tags = input.tags
    if (input.isArchived !== undefined && input.isArchived !== null) data.isArchived = input.isArchived

    return documentRepository.update(id, data)
  }

  async deleteDocument(id: string) {
    const document = await documentRepository.findById(id)
    if (!document) {
      throw new DomainError('Document not found', 'NOT_FOUND')
    }
    return documentRepository.delete(id)
  }

  async moveDocument(id: string, collectionId: string) {
    const document = await documentRepository.findById(id)
    if (!document) {
      throw new DomainError('Document not found', 'NOT_FOUND')
    }

    if (document.collectionId === collectionId) {
      return document // Already in target collection
    }

    const targetCollection = await collectionRepository.findById(collectionId)
    if (!targetCollection) {
      throw new DomainError('Target collection not found', 'NOT_FOUND')
    }

    return documentRepository.update(id, { collectionId })
  }
}

export const documentService = new DocumentService()
