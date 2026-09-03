import { collectionService } from './collection.service'
import { documentService } from '../document/document.service'

export const collectionResolvers = {
  Query: {
    collections: () => collectionService.getCollections(),
    collection: (_: unknown, args: { id: string }) => collectionService.getCollectionById(args.id),
  },
  Mutation: {
    createCollection: (_: unknown, args: { input: { name: string; slug: string } }) => 
      collectionService.createCollection(args.input),
  },
  Collection: {
    documents: async (parent: { id: string }) => {
      // Return raw array for the nested field
      const docs = await documentService.getDocuments({ collectionId: parent.id })
      return docs
    }
  }
}
