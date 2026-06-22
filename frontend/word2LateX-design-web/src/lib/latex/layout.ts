import type { CSSProperties } from 'react'

import type { DocumentLayoutSettings } from '@/types/layout'

const LAYOUT_MARKER_START = '% word2latex-layout-start'
const LAYOUT_MARKER_END = '% word2latex-layout-end'

function buildLayoutBlock(settings: DocumentLayoutSettings): string {
  const baselineskip = Math.round(settings.fontSizePt * settings.lineHeight)
  const linespread = (settings.lineHeight / 1.2).toFixed(2)

  return [
    LAYOUT_MARKER_START,
    `\\linespread{${linespread}}`,
    `\\fontsize{${settings.fontSizePt}pt}{${baselineskip}pt}\\selectfont`,
    `\\setlength{\\parskip}{${settings.paragraphSpacingPt}pt}`,
    LAYOUT_MARKER_END,
  ].join('\n')
}

export function applyLayoutToLatex(
  latex: string,
  settings: DocumentLayoutSettings,
): string {
  const layoutBlock = buildLayoutBlock(settings)
  const blockPattern = new RegExp(
    `${escapeRegExp(LAYOUT_MARKER_START)}[\\s\\S]*?${escapeRegExp(LAYOUT_MARKER_END)}\\n?`,
    'g',
  )

  let source = latex.replace(blockPattern, '')

  const beginDocumentMatch = source.match(/\\begin\{document\}/i)
  if (beginDocumentMatch && beginDocumentMatch.index !== undefined) {
    const insertAt = beginDocumentMatch.index + beginDocumentMatch[0].length
    return `${source.slice(0, insertAt)}\n${layoutBlock}\n${source.slice(insertAt)}`
  }

  const documentclassMatch = source.match(/\\documentclass[^\n]*\n/)
  if (documentclassMatch && documentclassMatch.index !== undefined) {
    const insertAt = documentclassMatch.index + documentclassMatch[0].length
    return `${source.slice(0, insertAt)}${layoutBlock}\n\\begin{document}\n${source.slice(insertAt)}\n\\end{document}`
  }

  return [
    '\\documentclass{article}',
    '\\begin{document}',
    layoutBlock,
    source,
    '\\end{document}',
  ].join('\n')
}

/** 提取 document 环境内的正文 */
export function extractDocumentBody(latex: string): string {
  const match = latex.match(/\\begin\{document\}([\s\S]*?)\\end\{document\}/i)
  if (match?.[1]) {
    return match[1].replace(blockPatternFromMarkers(), '').trim()
  }
  return latex.replace(blockPatternFromMarkers(), '').trim()
}

function blockPatternFromMarkers(): RegExp {
  return new RegExp(
    `${escapeRegExp(LAYOUT_MARKER_START)}[\\s\\S]*?${escapeRegExp(LAYOUT_MARKER_END)}\\n?`,
    'g',
  )
}

/** 将 AI 输出的完整 LaTeX 简化为 latex.js 可编译的文档（排版由 CSS 控制，不注入 TeX 宏） */
export function normalizeLatexForPreview(latex: string): string {
  let body = extractDocumentBody(latex)
  body = simplifyBodyForLatexJs(body)

  return [
    '\\documentclass{article}',
    '\\usepackage[utf8]{inputenc}',
    '\\usepackage{amsmath}',
    '\\usepackage{amssymb}',
    '\\begin{document}',
    body,
    '\\end{document}',
  ].join('\n')
}

/** latex.js 预览区 CSS 排版（替代 \\linespread / \\fontsize 等 TeX 宏） */
export function layoutSettingsToPreviewStyle(
  settings: DocumentLayoutSettings,
): CSSProperties {
  return {
    fontSize: `${settings.fontSizePt}pt`,
    lineHeight: settings.lineHeight,
    letterSpacing: `${settings.letterSpacingEm}em`,
    ['--latex-paragraph-spacing' as string]: `${settings.paragraphSpacingPt}pt`,
  }
}

function simplifyBodyForLatexJs(body: string): string {
  return (
    body
      // hyperref
      .replace(/\\href\{[^}]*\}\{([^}]*)\}/g, '$1')
      // 去掉 latex.js 难以处理的 preamble 残留
      .replace(/\\pagestyle\{[^}]+\}/g, '')
      .replace(/\\titleformat\{[^}]+\}\{[^}]+\}\{[^}]+\}\{[^}]*\}\{[^}]*\}/g, '')
      .replace(/\\titlespacing\*?\{[^}]+\}\{[^}]+\}\{[^}]+\}\{[^}]+\}/g, '')
      // enumitem 可选参数
      .replace(/\\begin\{itemize\}\[[^\]]*\]/g, '\\begin{itemize}')
      .replace(/\\begin\{enumerate\}\[[^\]]*\]/g, '\\begin{enumerate}')
      // 间距与对齐 — latex.js 不支持
      .replace(/\\hfill\b/g, '\\qquad\\qquad\\qquad')
      .replace(/\\vspace\*?\{[^}]*\}/g, '\n\n')
      .replace(/\\addvspace\{[^}]*\}/g, '\n\n')
      .replace(/\\noindent\s*/g, '')
      .replace(/\\indent\s*/g, '')
      .replace(/\\newline\b/g, '\\\\')
      .replace(/\\linebreak(\[[^\]]*\])?/g, '\\\\')
      .replace(/\\bigskip\b/g, '\n\n')
      .replace(/\\medskip\b/g, '\n')
      .replace(/\\smallskip\b/g, '\n')
      .replace(/\\clearpage\b/g, '')
      .replace(/\\newpage\b/g, '')
      // 空行整理
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  )
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
