import { describe, it, expect, mock, beforeEach } from 'bun:test'
import { collectionService } from '../../src/modules/collection/collection.service'
import { collectionRepository } from '../../src/modules/collection/collection.repository'

describe('CollectionService Unit Tests', () => {
  beforeEach(() => {
    // Mock the repository methods
    collectionRepository.findBySlug = mock(async () => null) as any
    collectionRepository.create = mock(async (data) => ({ id: '1', ...data })) as any
  })

  it('rejects empty names', async () => {
    await expect(collectionService.createCollection({ name: '   ', slug: 'valid-slug' }))
      .rejects.toThrow('Collection name cannot be empty')
  })

  it('rejects malformed slugs (invalid characters)', async () => {
    await expect(collectionService.createCollection({ name: 'Name', slug: 'Invalid_Slug!' }))
      .rejects.toThrow('Malformed slug')
  })

  it('rejects malformed slugs (empty)', async () => {
    await expect(collectionService.createCollection({ name: 'Name', slug: '   ' }))
      .rejects.toThrow('Malformed slug')
  })

  it('rejects duplicate slugs', async () => {
    collectionRepository.findBySlug = mock(async () => ({ id: '2', name: 'Existing', slug: 'test-slug' })) as any
    await expect(collectionService.createCollection({ name: 'New', slug: 'test-slug' }))
      .rejects.toThrow('already exists')
  })

  it('creates collection with valid input', async () => {
    const result = await collectionService.createCollection({ name: 'Valid', slug: 'valid-slug' })
    expect(result.slug).toBe('valid-slug')
  })
})
