// Verification build that cannot disturb a running dev server.
//
// `next dev` and `next build` both own `.next`, so building while the dev
// server is up deletes the dev artifacts and every route 500s until it is
// restarted. This runs the same build into `.next-check` instead (see
// `distDir` in next.config.ts), so `npm run dev` keeps serving throughout.
//
// Deploys and `npm run build` are untouched — they still use `.next`.

import { spawn } from 'node:child_process';

const child = spawn('next', ['build'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, NEXT_DIST_DIR: '.next-check' },
});

child.on('exit', (code) => process.exit(code ?? 1));
