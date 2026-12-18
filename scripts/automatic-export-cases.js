// Additional existing books plus deliberately adversarial drawings.
export const extendedCases = [
  ...[
    ['hello-book', '01-hello-book'], ['page-numbers', '02-page-numbers'],
    ['color-progression', '03-color-progression'], ['typography', '04-typography'],
    ['slow-burn', '06-slow-burn'], ['every-run-different', '07-every-run-different'],
    ['text-flow', '08-text-flow'], ['data-driven', '09-data-driven-book'],
    ['spread-layout', '10-spread-layout'], ['spine-cover', '11-spine-cover'],
    ['cover-story', '12-cover-story'], ['workshop-remix', '13-workshop-remix'],
    ['open-assembly-docs', '16-open-assembly-book'],
  ].map(([slug, file]) => ({ slug, source: `src/examples/${file}.js`, existing: true,
    ...(slug === 'text-flow' ? { offlineTextFixture: true } : {}) })),
  { slug: 'parametric-flipbook-full', source: 'test/parametric-flipbook/sketch.js', base: '/test/parametric-flipbook/', existing: true },
  ...[
    ['stress-portrait', { format: [4, 6, 'in'], dpi: 96 }],
    ['stress-landscape', { format: [6, 4, 'in'], dpi: 97.5 }],
    ['stress-tiny', { format: [0.8, 1.1, 'in'], dpi: 96 }],
    ['stress-centimeters', { format: [12, 17, 'cm'], dpi: 83.5, rtl: true, bleed: true }],
    ['stress-a5', { format: ['a5'], dpi: 72, limit: 8 }],
    ['stress-points', { format: [360, 504, 'pt'], dpi: 101.25, limit: 8 }],
  ].map(([slug, spec]) => ({ slug, source: 'scripts/fixtures/svg-pdf-stress.js', spec, stress: true })),
  { slug: 'setup-only', source: 'scripts/fixtures/svg-pdf-lifecycle.js', spec: { setupOnly: true }, stress: true },
  { slug: 'two-pages-per-frame', source: 'scripts/fixtures/svg-pdf-lifecycle.js', spec: { twoPages: true }, stress: true },
  { slug: 'resize-per-page', source: 'scripts/fixtures/svg-pdf-lifecycle.js', spec: { resize: true }, stress: true },
  { slug: 'recreate-renderer', source: 'scripts/fixtures/svg-pdf-lifecycle.js', spec: { recreate: true }, stress: true },
];
