import { createYoga, createSchema } from 'graphql-yoga'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { collectionResolvers } from './modules/collection/collection.resolver'
import { documentResolvers } from './modules/document/document.resolver'

const typeDefs = readFileSync(join(import.meta.dir, 'graphql', 'schema.graphql'), 'utf8')

const schema = createSchema({
  typeDefs,
  resolvers: [collectionResolvers, documentResolvers],
})

const yoga = createYoga({ schema })

const server = Bun.serve({
  fetch: yoga,
  port: 4000
})

console.log(`🚀 Server ready at http://localhost:${server.port}/graphql`)
