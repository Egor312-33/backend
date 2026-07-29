import type { CodegenConfig } from '@graphql-codegen/cli'
import 'dotenv/config'

const config: CodegenConfig = {
  schema: process.env.NEXT_PUBLIC_SERVER_URL,
  documents: ['./src/**/*.graphql'],
  ignoreNoDocuments: true,
  generates: {
    './src/shared/gql/index.ts': {
      plugins: ['typescript-operations', 'typescript-graphql-request'],
    },
  },
}
export default config
