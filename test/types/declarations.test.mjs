// npm run typecheck 生成声明后，按消费方的模块解析规则检查所有入口。
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const consumer = fileURLToPath(new URL('./consumer.mts', import.meta.url))
for (const [module, moduleResolution] of [
  [ts.ModuleKind.Node16, ts.ModuleResolutionKind.Node16],
  [ts.ModuleKind.NodeNext, ts.ModuleResolutionKind.NodeNext],
  [ts.ModuleKind.ESNext, ts.ModuleResolutionKind.Bundler],
]) {
  for (const skipLibCheck of [true, false]) {
    test(`${ts.ModuleResolutionKind[moduleResolution]}: skipLibCheck=${skipLibCheck}`, () => {
      const options = {
        target: ts.ScriptTarget.ES2020,
        module,
        moduleResolution,
        skipLibCheck,
        strict: true,
        noEmit: true,
        types: [],
      }
      const host = ts.createCompilerHost(options)
      const program = ts.createProgram([consumer], options, host)
      const diagnostics = ts.getPreEmitDiagnostics(program)
      if (diagnostics.length) assert.fail(ts.formatDiagnostics(diagnostics, host))
    })
  }
}
