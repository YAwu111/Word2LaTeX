import type { DocumentRecord } from '@/types/api'

export type AuthTab = 'login' | 'register'

export type ResultTab = 'original' | 'latex'

export interface ConversionSession {
  document: DocumentRecord
  originalFile: File
}
