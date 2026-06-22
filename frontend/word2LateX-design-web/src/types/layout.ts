export interface DocumentLayoutSettings {
  lineHeight: number
  fontSizePt: number
  letterSpacingEm: number
  paragraphSpacingPt: number
}

export const DEFAULT_LAYOUT_SETTINGS: DocumentLayoutSettings = {
  lineHeight: 1.6,
  fontSizePt: 12,
  letterSpacingEm: 0,
  paragraphSpacingPt: 6,
}
