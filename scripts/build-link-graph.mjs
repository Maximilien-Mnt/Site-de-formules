import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, basename, extname } from 'node:path'
import YAML from 'yaml'

const ROOT = fileURLToPath(new URL('../src/content', import.meta.url))

// Extract LaTeX commands like \sum, \int, etc.
function extractLatexCommands(latex: string): Set<string> {
  const commands = new Set<string>()
  const regex = /\\[a-zA-Z]+(?:\*?[0-9]*)?(?:{[^}]*})?/g
  let match
  while ((match = regex.exec(latex)) !== null) {
    const cmd = match[0]
    if (cmd.startsWith('\\') && cmd.length > 1) {
      commands.add(cmd)
    }
  }
  return commands
}

// Load all formulas from YAML files
function loadFormulas(): Map<string, FormulaData> {
  const formulas = new Map<string, FormulaData>()
  const formulaDir = join(ROOT, 'formulas')
  if (!existsSync(formulaDir)) return formulas

  for (const f of readdirSync(formulaDir).filter((f) => extname(f) === '.yaml')) {
    const data = YAML.parse(readFileSync(join(formulaDir, f), 'utf8')) as FormulaData
    const id = basename(f, '.yaml')
    formulas.set(id, data)
  }
  return formulas
}

// Load all exercises from YAML files
function loadExercises(): Map<string, ExerciseData> {
  const exercises = new Map<string, ExerciseData>()
  const exerciseDir = join(ROOT, 'exercises')
  if (!existsSync(exerciseDir)) return exercises

  for (const f of readdirSync(exerciseDir).filter((f) => extname(f) === '.yaml')) {
    const data = YAML.parse(readFileSync(join(exerciseDir, f), 'utf8')) as ExerciseData
    const id = basename(f, '.yaml')
    exercises.set(id, data)
  }
  return exercises
}

// Load symbols from formula variables
function loadSymbols(formulas: Map<string, FormulaData>): Map<string, SymbolData> {
  const symbols = new Map<string, SymbolData>()
  for (const [formulaId, formula] of formulas) {
    if (formula.variables) {
      for (const varDef of formula.variables) {
        const symbol = varDef.symbol
        if (!symbols.has(symbol)) {
          symbols.set(symbol, { macros: [] })
        }
      }
    }
  }
  return symbols
}

// Build the bidirectional link graph
function buildGraph(): { nodes: Node[]; edges: Edge[] } {
  const formulas = loadFormulas()
  const exercises = loadExercises()
  const allSymbols = loadSymbols(formulas)

  const nodes: Node[] = []
  const edges: Edge[] = []

  // Add nodes
  for (const id of formulas.keys()) {
    nodes.push({ type: 'formula', id })
  }
  for (const id of exercises.keys()) {
    nodes.push({ type: 'exercise', id })
  }
  for (const [symbolId, _] of allSymbols) {
    nodes.push({ type: 'symbol', id: symbolId })
  }

  // --- Derived links ---

  // 1. formule → symboles utilisés (recherche des macros LaTeX)
  for (const [formulaId, formula] of formulas) {
    const formulaCommands = extractLatexCommands(formula.latex)
    for (const [symbolId, symbolData] of allSymbols) {
      if (symbolData.macros && symbolData.macros.some(cmd => formulaCommands.has(cmd))) {
        // formula → symbol used
        edges.push({ from: formulaId, to: symbolId, relation: 'uses', derived: true })
        // symbol → formula (backlink)
        edges.push({ from: symbolId, to: formulaId, relation: 'appears-in', derived: true })
      }
    }
  }

  // 2. formule → exercices (inverse de Exercise.formulas)
  for (const [exerciseId, exercise] of exercises) {
    if (exercise.formulas) {
      for (const fmt of exercise.formulas) {
        const formulaId = fmt.id
        if (formulas.has(formulaId)) {
          // exercise → formula (with role)
          edges.push({ from: exerciseId, to: formulaId, relation: 'exercise-support', derived: true })
          // formula → exercise backlink
          edges.push({ from: formulaId, to: exerciseId, relation: 'associated-exercise', derived: true })
        }
      }
    }
  }

  // --- Declared links with reciprocal calculation ---

  // 1. formule.prerequisites ↔ reciprocal
  for (const [formulaId, formula] of formulas) {
    if (formula.prerequisites) {
      for (const prereqId of formula.prerequisites) {
        if (formulas.has(prereqId)) {
          // Declared prerequisite: formula → prereq
          edges.push({ from: formulaId, to: prereqId, relation: 'prerequisite', derived: false })
          // Reciprocal: prereq → formula with inverse relation
          edges.push({ from: prereqId, to: formulaId, relation: 'is-prerequisite-of', derived: false })
        }
      }
    }
  }

  // 2. formule.related ↔ reciprocal calculation
  const relationReciprocals: Record<RelationType, RelationType> = {
    prerequisite: 'is-prerequisite-of',
    derives-from: 'derives-to',
    'special-case-of': 'is-special-case-of',
    generalizes: 'is-generalized-by',
    inverse-of: 'is-inverse-of',
    see-also: 'see-also'
  }

  for (const [formulaId, formula] of formulas) {
    if (formula.related) {
      for (const ref of formula.related) {
        if (formulas.has(ref.id)) {
          const relation = ref.relation
          const reciprocal = relationReciprocals[relation] || relation
          // Declared link: formula → ref.id with specified relation
          edges.push({ from: formulaId, to: ref.id, relation, derived: false })
          // Reciprocal link: ref.id → formula
          edges.push({ from: ref.id, to: formulaId, relation: reciprocal, derived: false })
        }
      }
    }
  }

  // 3. Exercise.formulas ↔ formule with role
  for (const [exerciseId, exercise] of exercises) {
    if (exercise.formulas) {
      for (const fmt of exercise.formulas) {
        const formulaId = fmt.id
        if (formulas.has(formulaId)) {
          const role = fmt.role || 'support'
          // exercise → formula declaration (non-derived)
          edges.push({ from: exerciseId, to: formulaId, relation: 'exercise-' + role, derived: false })
          // formula → exercise backlink (if not already added as derived)
          if (!edges.some(
            (e: Edge) => e.from === formulaId && e.to === exerciseId && e.relation === 'associated-exercise' && !e.derived
          )) {
            edges.push({ from: formulaId, to: exerciseId, relation: 'associated-exercise', derived: false })
          }
        }
      }
    }
  }

  // --- Remove duplicate edges (keep first occurrence) ---
  const seen = new Set<string>()
  const uniqueEdges: Edge[] = []
  for (const edge of edges) {
    const key = edge.from + '→' + edge.to + ':' + edge.relation
    if (!seen.has(key)) {
      seen.add(key)
      uniqueEdges.push(edge)
    }
  }

  return { nodes, uniqueEdges }
}

// Write the graph to file
function main() {
  const { nodes, edges } = buildGraph()

  const outDir = fileURLToPath(new URL('../docs/features', import.meta.url))
  mkdirSync(outDir, { recursive: true })

  writeFileSync(join(outDir, 'link-graph.json'), JSON.stringify({ nodes, edges }, null, 2))
  console.log('Link graph built: ' + nodes.length + ' nodes, ' + edges.length + ' edges')

  // Summary
  const relationCounts: Record<RelationType, number> = { prerequisite: 0, 'derives-from': 0, 'special-case-of': 0, generalizes: 0, 'inverse-of': 0, 'see-also': 0 }
  const derivedCounts = { derived: 0, declared: 0 }
  for (const edge of edges) {
    if (edge.derived) derivedCounts.derived++
    else derivedCounts.declared++
    if (relationCounts[edge.relation]) {
      relationCounts[edge.relation]++
    }
  }
  console.log('Relations: ' + JSON.stringify(relationCounts))
  console.log('Derived: ' + derivedCounts.derived + ', Declared: ' + derivedCounts.declared)
}

main()