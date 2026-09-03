import { GraphQLError } from 'graphql'

export class DomainError extends GraphQLError {
  constructor(message: string, code: string = 'BAD_USER_INPUT') {
    super(message, {
      extensions: {
        code,
      },
    })
  }
}
