// tsc -b 沿用 bundler 的无后缀路径；Node16 / NodeNext 按 ESM 规则读取发布的声明。
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import ts from 'typescript'

const files = new Set(ts.sys.readDirectory('dist', ['.d.ts']).map((file) => resolve(file)))

for (const file of files) {
  const text = readFileSync(file, 'utf8')
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest)
  let output = ''
  let cursor = 0

  function appendExtension(specifier) {
    if (!specifier || !ts.isStringLiteral(specifier)) return
    const path = specifier.text
    if (!/^\.\.?\//.test(path) || extname(path)) return

    const target = resolve(dirname(file), path)
    let suffix
    if (files.has(`${target}.d.ts`)) suffix = '.js'
    else if (files.has(join(target, 'index.d.ts'))) suffix = '/index.js'
    else throw new Error(`${file}: 找不到 ${path} 对应的声明文件`)

    // 仅在结束引号前插入后缀，保留原有注释、格式和其他字符串字面量。
    const end = specifier.end - 1
    output += text.slice(cursor, end) + suffix
    cursor = end
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      appendExtension(node.moduleSpecifier)
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      // 推断的导出类型也可能包含 import('./module').Type。
      appendExtension(node.argument.literal)
    }
    ts.forEachChild(node, visit)
  }

  visit(source)
  if (cursor) writeFileSync(file, output + text.slice(cursor))
}
