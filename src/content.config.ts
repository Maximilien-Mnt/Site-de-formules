// Schemas des collections de contenu (Astro Content Layer).
// NOTE : adapter les imports a la version d'Astro installee. Si `z` n'est plus exporte par 'astro:content'
// (deprecie dans les versions recentes), utiliser : import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { ALL_DOMAINS, GRAPH_PRESETS, SUBJECTS } from './data/taxonomy';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const status = z.enum(['draft', 'published']).default('draft');
const level = z.number().int().min(1).max(7);
const difficulty = z.number().int().min(1).max(5);

// Familles de symboles (F1). L'ordre = ordre de navigation (getAdjacentSymbols).
const SYMBOL_FAMILIES = [
  'operateurs',
  'relations',
  'ensembles',
  'logique',
  'analyse',
  'geometrie',
  'grec',
  'probabilites',
  'fonctions',
] as const;

const graphParam = z.object({
  name: z.string(),
  min: z.number(),
  max: z.number(),
  step: z.number().default(0.1),
  default: z.number(),
});

const graph = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('function'),
    expressions: z.array(z.string()).min(1), // evaluables par mathjs, variable x + parametres
    params: z.array(graphParam).default([]),
    viewport: z.object({
      x: z.tuple([z.number(), z.number()]),
      y: z.tuple([z.number(), z.number()]),
    }),
  }),
  z.object({ kind: z.literal('preset'), preset: z.enum(GRAPH_PRESETS) }),
]);

// --- Formules : donnees partagees (fichier = identifiant) ---
const formulas = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/formulas' }),
  schema: z.object({
    subject: z.enum(SUBJECTS),
    domain: z.enum(ALL_DOMAINS),
    topics: z.array(slug).default([]),
    level,
    difficulty,
    originYear: z.number().int().optional(), // negatif = av. J.-C. ; approximatif (plus ancienne trace connue)
    latex: z.string(),
    variants: z.array(z.object({ id: slug, latex: z.string() })).default([]),
    variables: z.array(z.object({ symbol: z.string(), unit: z.string().optional() })),
    prerequisites: z.array(slug).default([]),
    related: z.array(z.union([slug, z.object({ id: slug })])).default([]),
    confusedWith: z.array(slug).default([]),
    graph: graph.optional(),
    status,
  }),
});

// --- Formules : textes localises (id = "<lang>/<id>") ---
const formulaTexts = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/formula-texts' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(220),
    aliases: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
    variableNames: z.record(z.string(), z.string()).default({}),
    variantLabels: z.record(z.string(), z.string()).default({}),
  }),
});

// --- Exercices : donnees partagees ---
const exerciseBase = z.object({
  subject: z.enum(SUBJECTS),
  domain: z.enum(ALL_DOMAINS),
  level,
  difficulty,
  formulas: z.array(z.union([slug, z.object({ id: slug })])).min(1),
  estimatedMinutes: z.number().int().min(1).default(3),
  status,
});

const exercises = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/exercises' }),
  schema: z.discriminatedUnion('kind', [
    exerciseBase.extend({
      kind: z.literal('numeric'),
      answer: z.object({
        value: z.number(),
        tolerance: z.number().min(0).default(0),
        unit: z.string().optional(),
      }),
    }),
    exerciseBase.extend({
      kind: z.literal('qcm'),
      choices: z.array(slug).min(2), // identifiants ; libelles dans le texte localise
      correct: z.array(slug).min(1),
    }),
    exerciseBase.extend({ kind: z.literal('open') }),
  ]),
});

// --- Exercices : textes localises (champs en Markdown + LaTeX) ---
const exerciseTexts = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/exercise-texts' }),
  schema: z.object({
    title: z.string(),
    statement: z.string(),
    choices: z.record(z.string(), z.string()).optional(),
    hints: z.array(z.string()).default([]),
    solution: z.string(),
  }),
});

// --- Symboles (F1) : catalogue de symboles et notations ---
const symbolConfusion = z.object({ symbol: slug, note: z.string().default('') });
const symbols = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/symbols' }),
  schema: z.object({
    slug,
    previousSlugs: z.array(slug).default([]),
    glyph: z.string().min(1),
    latex: z.string().min(1),
    macros: z.array(z.string()).default([]),
    unicode: z.string().regex(/^U\+[0-9A-Fa-f]{4,6}$/),
    name: z.string().min(1),
    family: z.enum(SYMBOL_FAMILIES),
    reading: z.string().min(1),
    aliases: z.array(z.string()).default([]),
    usage: z.string().min(1),
    examples: z.array(z.string()).min(1).max(3).default([]),
    confusions: z.array(symbolConfusion).default([]),
    related: z.array(slug).default([]),
    status,
    reviewed: z.boolean().default(false),
    source: z.string().optional(),
  }),
});

// --- Termes du vocabulaire (F1) ---
const terms = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/terms' }),
  schema: z.object({
    slug,
    previousSlugs: z.array(slug).default([]),
    term: z.string().min(1),
    definition: z.string().min(1),
    domain: z.enum(ALL_DOMAINS),
    related: z.array(slug).default([]),
    status,
    reviewed: z.boolean().default(false),
  }),
});

export const collections = {
  formulas,
  formulaTexts,
  exercises,
  exerciseTexts,
  symbols,
  terms,
};