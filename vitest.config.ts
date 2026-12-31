import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: './vitest.setup.ts',
    include: ['**/__tests__/**/*.{test,spec}.{ts,tsx}', '**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        '.next/**',
        'next.config.ts',
        'node_modules/**',
        'vitest.config.ts',
        'vitest.setup.ts',
        '**/*.d.ts',
        'eslint.config.mjs',
        'prisma/seed.ts',
        'src/types/**',
        'src/lib/next-auth/credentialsProvider.ts',
        'src/lib/next-auth/provider.tsx',
        'src/lib/emotion.tsx',
        'src/styles/**',
        'src/app/api/auth/**/route.ts',
        '__tests__/vitest/__mocks__/**'
      ]
    }
  },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname || __dirname, './src')
    }
  },
  esbuild: {
    target: 'node16',
    jsx: 'automatic',
    jsxImportSource: '@emotion/react'
  }
});
