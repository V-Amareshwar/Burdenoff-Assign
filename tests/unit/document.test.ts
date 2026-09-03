import { describe, it, expect, mock, beforeEach } from 'bun:test'
import { documentService } from '../../src/modules/document/document.service'
import { documentRepository } from '../../src/modules/document/document.repository'
import { collectionRepository } from '../../src/modules/collection/collection.repository'

describe('DocumentService Unit Tests', () => {
  beforeEach(() => {
    collectionRepository.findById = mock(async (id) => id === 'valid-col' ? { id: 'valid-col' } : null) as any
    documentRepository.findById = mock(async (id) => id === 'valid-doc' ? { id: 'valid-doc', collectionId: 'valid-col' } : null) as any
    documentRepository.create = mock(async (data) => ({ id: 'new-doc', ...data })) as any
    documentRepository.update = mock(async (id, data) => ({ id, ...data })) as any
    documentRepository.delete = mock(async (id) => ({ id })) as any
  })

  it('rejects empty title on create', async () => {
    await expect(documentService.createDocument({ title: '   ', content: 'content', collectionId: 'valid-col' }))
      .rejects.toThrow('title cannot be empty')
  })

  it('rejects empty content on create', async () => {
    await expect(documentService.createDocument({ title: 'Title', content: '   ', collectionId: 'valid-col' }))
      .rejects.toThrow('content cannot be empty')
  })

  it('rejects empty title on update', async () => {
    await expect(documentService.updateDocument('valid-doc', { title: '   ' }))
      .rejects.toThrow('title cannot be empty')
  })

  it('rejects invalid collection target on create', async () => {
    await expect(documentService.createDocument({ title: 'Title', content: 'Content', collectionId: 'invalid-col' }))
      .rejects.toThrow('not found')
  })

  it('rejects moving non-existent document', async () => {
    await expect(documentService.moveDocument('invalid-doc', 'valid-col'))
      .rejects.toThrow('not found')
  })

  it('rejects moving to non-existent collection', async () => {
    await expect(documentService.moveDocument('valid-doc', 'invalid-col'))
      .rejects.toThrow('collection not found')
  })

  it('allows moving to valid collection', async () => {
    collectionRepository.findById = mock(async (id) => ({ id })) as any
    const res = await documentService.moveDocument('valid-doc', 'new-col')
    // The mock returns the data passed to update
    expect((res as any).collectionId).toBe('new-col')
  })
  
  it('rejects invalid take value for pagination', async () => {
    await expect(documentService.getDocuments({ take: -5 }))
      .rejects.toThrow('Take must be between 1 and 100')
    await expect(documentService.getDocuments({ take: 0 }))
      .rejects.toThrow('Take must be between 1 and 100')
    await expect(documentService.getDocuments({ take: 200 }))
      .rejects.toThrow('Take must be between 1 and 100')
  })
})
