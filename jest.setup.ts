// Polyfill Web APIs used by Next.js route handlers in test environment
import { TextEncoder, TextDecoder } from 'util'
Object.assign(global, { TextEncoder, TextDecoder, Request, Response, Headers })
