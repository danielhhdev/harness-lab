import { globSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { parse } from '@babel/parser'

export const id = 'G-LAYERS'

function* moduleSpecifiers(node) {
  if (node.type === 'ImportDeclaration' || node.type === 'ExportNamedDeclaration' ||
      node.type === 'ExportAllDeclaration' || node.type === 'ImportExpression') {
    if (node.source?.type === 'StringLiteral') yield node.source
  }

  for (const child of Object.values(node)) {
    if (Array.isArray(child)) {
      for (const item of child) {
        if (item?.type) yield* moduleSpecifiers(item)
      }
    } else if (child?.type) {
      yield* moduleSpecifiers(child)
    }
  }
}

export function checkLayers(root) {
  const violations = []
  for (const path of globSync('src/domain/**/*.ts', { cwd: root }).sort()) {
    const file = path.replaceAll('\\', '/')
    const source = readFileSync(join(root, path), 'utf8')
    const ast = parse(source, {
      sourceFilename: file,
      sourceType: 'module',
      plugins: ['typescript'],
      createImportExpressions: true,
    })

    for (const specifier of moduleSpecifiers(ast.program)) {
      const target = specifier.value
      if (!target.startsWith('./') && !target.startsWith('../')) continue

      const destination = posix.join(posix.dirname(file), target)
      if (destination === 'src/infra' || destination.startsWith('src/infra/')) {
        violations.push({ rule: id, file, line: specifier.loc.start.line, specifier: target })
      }
    }
  }
  return violations
}
