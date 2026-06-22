/**
 * RFC 5987 Content-Disposition for non-ASCII filenames.
 */
export function buildContentDisposition(
  filename: string,
  disposition: 'inline' | 'attachment' = 'inline',
): string {
  const asciiFallback = filename.replace(/[^\x20-\x7E]/g, '_') || 'download'
  const encoded = encodeURIComponent(filename)
  return `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`
}

/**
 * Multer often receives UTF-8 filenames as latin1 bytes.
 */
export function decodeUploadedFileName(name: string): string {
  if (!/[\u0080-\u00ff]/.test(name) && !/Ã|æ|å|ç|è|é/.test(name)) {
    return name
  }

  try {
    return Buffer.from(name, 'latin1').toString('utf8')
  } catch {
    return name
  }
}

export function buildLatexFileName(originalName: string): string {
  const base = originalName.replace(/\.docx$/i, '') || 'document'
  return `${base}.tex`
}
