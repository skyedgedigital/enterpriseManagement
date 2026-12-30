import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/** Payroll settings and their allowed values (see src/lib/pfEsicConfig.ts). */
const PAYROLL_SETTINGS: Record<string, string[]> = {
  VITE_ESIC_WAGE_BASE: ['basic_da', 'gross'],
  VITE_PF_ESIC_WHOLE_RUPEES: ['true', 'false'],
};

/** A mistyped value would silently change payroll, so stop instead. */
function checkPayrollSettings(mode: string) {
  const env = loadEnv(mode, process.cwd());
  for (const [name, allowed] of Object.entries(PAYROLL_SETTINGS)) {
    const value = env[name];
    if (value && !allowed.includes(value)) {
      throw new Error(
        `${name} is "${value}". Use one of: ${allowed.join(', ')}.`,
      );
    }
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  checkPayrollSettings(mode);
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});
