declare module 'latex.js' {
  export class HtmlGenerator {
    constructor(options?: { hyphenate?: boolean })
    stylesAndScripts(baseUrl: string): HTMLElement
    domFragment(): DocumentFragment
  }

  export function parse(
    latex: string,
    options: { generator: HtmlGenerator },
  ): HtmlGenerator
}
