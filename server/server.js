import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { connectToDatabase } from './config/db.js'

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const port = Number(process.env.PORT) || 5000

try {
  await connectToDatabase()
  createApp().listen(port, () => {
    console.log(`ApplyTrack API listening on port ${port}.`)
  })
} catch (error) {
  console.error('Could not start the ApplyTrack API:', error.message)
  process.exitCode = 1
}
