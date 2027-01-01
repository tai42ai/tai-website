import shape from '@tai42/lint/prettier';

/** @type {import('prettier').Config} */
export default {
  ...shape,
  plugins: ['prettier-plugin-astro'],
  overrides: [
    {
      files: '*.astro',
      // The blanks Astro 5 keeps by its default `compressHTML`; the plugin's own default is Astro 7's.
      options: { parser: 'astro', astroCompressHTML: 'html' },
    },
  ],
};
