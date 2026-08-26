import { describe, it, expect, beforeAll } from 'bun:test'
import { createYoga, createSchema } from 'graphql-yoga'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { collectionResolvers } from '../../src/modules/collection/collection.resolver'
import { documentResolvers } from '../../src/modules/document/document.resolver'
import { prisma } from '../../src/infrastructure/prisma'

const typeDefs = readFileSync(join(import.meta.dir, '../../src/graphql/schema.graphql'), 'utf8')
const schema = createSchema({ typeDefs, resolvers: [collectionResolvers, documentResolvers] })
const yoga = createYoga({ schema })

describe('GraphQL API Integration Tests', () => {
  beforeAll(async () => {
    // Clean database before tests
    await prisma.document.deleteMany()
    await prisma.collection.deleteMany()
  })

  it('executes full E2E flow against real PostgreSQL', async () => {
    // 1. Create Collection
    const createColRes = await yoga.fetch('http://yoga/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          mutation {
            createCollection(input: { name: "Integration Test Col", slug: "integration-col" }) { id name slug }
          }
        `
      })
    }).then(res => res.json())
    
    expect(createColRes.errors).toBeUndefined()
    const colId = createColRes.data.createCollection.id

    // 2. Create Document
    const createDocRes = await yoga.fetch('http://yoga/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          mutation($colId: ID!) {
            createDocument(input: { title: "Database Test Doc", content: "Integration Hello World", collectionId: $colId }) { id title }
          }
        `,
        variables: { colId }
      })
    }).then(res => res.json())

    expect(createDocRes.errors).toBeUndefined()

    // 3. Search Document
    const searchRes = await yoga.fetch('http://yoga/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query {
            documents(search: "world") {
              nodes { id title }
              pageInfo { hasNextPage }
            }
          }
        `
      })
    }).then(res => res.json())

    expect(searchRes.data.documents.nodes.length).toBe(1)
    expect(searchRes.data.documents.nodes[0].title).toBe("Database Test Doc")
  })
  
  it('translates domain errors into GraphQL errors correctly', async () => {
    const errorRes = await yoga.fetch('http://yoga/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          mutation {
            createCollection(input: { name: "  ", slug: "test-col-2" }) { id }
          }
        `
      })
    }).then(res => res.json())
    
    expect(errorRes.errors).toBeDefined()
    expect(errorRes.errors[0].message).toContain('cannot be empty')
  })
})
