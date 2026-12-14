// scripts/init-check.ts
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function run() {
  await getPayload({ config })
  console.log('OK: Payload initialized successfully')
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
