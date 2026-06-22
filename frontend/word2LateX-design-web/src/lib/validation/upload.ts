const DOCX_EXTENSION = '.docx'
const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
export const MAX_UPLOAD_SIZE = 20 * 1024 * 1024

export function isDocxFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return name.endsWith(DOCX_EXTENSION) || file.type === DOCX_MIME
}

export function validateUploadFile(file: File): string | null {
  if (!isDocxFile(file)) {
    return '仅支持 .docx 格式的 Word 文档'
  }
  if (file.size === 0) {
    return '文件为空，请选择有效的 Word 文档'
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    return '文件大小不能超过 20 MB'
  }
  return null
}
