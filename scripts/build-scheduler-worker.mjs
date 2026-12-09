
import { build } from 'esbuild'

await build({

  entryPoints: [
    'lib/scheduler/server/generation-worker.ts',
  ],

  outfile:
    'generated/scheduler-worker.cjs',

  bundle: true,

  platform: 'node',

  format: 'cjs',

  target: 'node20',

  tsconfig: 'tsconfig.json',

  sourcemap: true,

  logLevel: 'info',

})

console.log(
  '[scheduler] Worker compiled successfully',
)
