import type { ConversionSession } from '@/types/app'

export interface AuthLocationState {
  from?: string
  hint?: string
}

export interface ResultLocationState {
  session: ConversionSession
}
