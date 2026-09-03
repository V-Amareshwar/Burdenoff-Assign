import { documentService } from './document.service'
import type { DocumentSearchArgs } from './document.repository'

export const documentResolvers = {
  Query: {
    documents: async (_: unknown, args: DocumentSearchArgs) => {
      // Set a default take if not provided
      const take = args.take ?? 20
      
      const docs = await documentService.getDocuments({ ...args, take })
      
      let hasNextPage = false
      if (docs.length > take) {
        hasNextPage = true
        docs.pop() // Remove the extra item that was used to peek ahead
      }
      
      const endCursor = docs.length > 0 ? docs[docs.length - 1]?.id : null
      
      return {
        nodes: docs,
        pageInfo: {
          hasNextPage,
          endCursor,
        }
      }
    }
  },
  Mutation: {
    createDocument: (_: unknown, args: { input: { title: string; content: string; tags?: string[] | null; collectionId: string } }) => documentService.createDocument(args.input),
    updateDocument: (_: unknown, args: { id: string; input: { title?: string | null; content?: string | null; tags?: string[] | null; isArchived?: boolean | null } }) => documentService.updateDocument(args.id, args.input),
    deleteDocument: (_: unknown, args: { id: string }) => documentService.deleteDocument(args.id),
    moveDocument: (_: unknown, args: { id: string; collectionId: string }) => documentService.moveDocument(args.id, args.collectionId),
  },
  Document: {
    // Ensuring date formatting if needed, though Yoga handles Dates natively usually.
    createdAt: (parent: { createdAt: Date }) => parent.createdAt.toISOString()
  }
}
