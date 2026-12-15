import eslint from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

const frontendFiles = ["frontend/**/*.{js,mjs,ts,tsx}"];
const backendFiles = ["backend/**/*.ts", "packages/**/*.ts"];

export default [
  {
    ignores: [
      "**/.next/**",
      "**/out/**",
      "**/.wrangler/**",
      "**/dist/**",
      "**/node_modules/**",
      "**/worker-configuration.d.ts",
      "frontend/next-env.d.ts",
    ],
  },
  {
    files: frontendFiles,
    settings: {
      next: {
        rootDir: "frontend",
      },
    },
    rules: jsxA11y.configs.recommended.rules,
  },
  ...nextVitals.map((config) => ({ ...config, files: frontendFiles })),
  ...nextTs.map((config) => ({ ...config, files: frontendFiles })),
  { ...eslint.configs.recommended, files: backendFiles },
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: backendFiles,
  })),
];
