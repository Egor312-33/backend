import { getSdk } from '@/shared/gql'
import { GraphQLClient } from 'graphql-request'

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:4000/graphql'

const client = new GraphQLClient(SERVER_URL)

export const serverSdk = getSdk(client)
