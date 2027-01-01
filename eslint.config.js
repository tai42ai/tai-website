import lint, { layers, tseslint } from '@tai42/lint/eslint';
import * as astroParser from 'astro-eslint-parser';
import astro from 'eslint-plugin-astro';

const root = import.meta.dirname;

/**
 * The parser of `.astro` files as the import rules call it: for an imported file they ask for
 * neither the comments nor the tokens it cannot work without, and an importer that is not `.astro`
 * brings no TypeScript parser.
 */
const importsParser = {
  meta: astroParser.meta,
  /** @type {typeof astroParser.parseForESLint} */
  parseForESLint: (code, options) =>
    astroParser.parseForESLint(code, {
      ...options,
      comment: true,
      tokens: true,
      parser: tseslint.parser,
    }),
};

// The site's parts: its folders, and the files beside them.
const elements = ['pages', 'layouts', 'components', 'styles'].map((part) => ({
  type: part,
  pattern: `src/${part}`,
  partialMatch: false,
}));
const files = [{ category: 'root', pattern: 'src/*' }];

// A page is composed of a layout and components; the layout brings the styles and the fonts.
const policies = [
  {
    from: { element: { types: ['pages'] } },
    allow: { to: { element: { types: ['layouts', 'components'] } } },
  },
  {
    from: { element: { types: ['layouts'] } },
    allow: [
      { to: { element: { types: ['styles'] } } },
      { to: { module: { origin: 'external', source: '@fontsource-variable/*' } } },
    ],
  },
];

export default [
  ...lint(root),
  // Written by `astro check` and the build.
  { basePath: root, ignores: ['.astro/**'] },
  ...astro.configs.recommended,
  // The plugin looks the TypeScript parser up from the working folder and picks the processor of
  // client scripts by what it finds. Its own parser reads a program by `project` alone.
  {
    basePath: root,
    files: ['**/*.astro'],
    processor: 'astro/client-side-ts',
    languageOptions: {
      parserOptions: { parser: tseslint.parser, projectService: false, project: true },
    },
  },
  // A client script is a block of its page, in no program.
  {
    ...tseslint.configs.disableTypeChecked,
    basePath: root,
    files: ['**/*.astro/*.{js,ts}'],
  },
  // Given by name it would be loaded through `require`, which it refuses, and its files passed over.
  { settings: { 'import-x/parsers-next': [{ parser: importsParser, extensions: ['.astro'] }] } },
  ...layers(root, elements, files, policies),
];
