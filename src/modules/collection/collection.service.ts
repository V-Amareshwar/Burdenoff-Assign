import { collectionRepository } from './collection.repository'
import { DomainError } from '../../shared/errors/domain.error'

export class CollectionService {
  async getCollections() {
    return collectionRepository.findAll()
  }

  async getCollectionById(id: string) {
    const collection = await collectionRepository.findById(id)
    if (!collection) {
      throw new DomainError('Collection not found', 'NOT_FOUND')
    }
    return collection
  }

  async createCollection(input: { name: string; slug: string }) {
    if (!input.name.trim()) {
      throw new DomainError('Collection name cannot be empty')
    }
    
    // Explicitly validate slug format
    if (!input.slug.trim() || !/^[a-z0-9-]+$/.test(input.slug)) {
      throw new DomainError('Malformed slug. Use only lowercase letters, numbers, and hyphens.')
    }

    const existing = await collectionRepository.findBySlug(input.slug)
    if (existing) {
      throw new DomainError('Collection with this slug already exists')
    }

    return collectionRepository.create(input)
  }
}

export const collectionService = new CollectionService()
