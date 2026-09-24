import js from "@eslint/js";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2020,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        __DEV__: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tsPlugin.configs.recommended.rules,
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/explicit-function-return-types": [
        "warn",
        { allowExpressions: true },
      ],
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/node_modules/axios"],
              message: "Use native fetch instead of axios",
            },
            {
              group: ["**/node_modules/undici"],
              message: "Use native fetch instead of undici",
            },
            {
              group: ["@playwright/test"],
              importNames: ["*"],
              message:
                "Playwright imports only allowed in infrastructure/drivers/",
              allowTypeImports: false,
            },
            {
              group: ["maestro"],
              message: "Maestro imports only allowed in infrastructure/drivers/",
            },
            {
              group: ["fs", "node:fs"],
              message: "File system operations only in infrastructure/",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/domain/**/*.ts", "src/domain/**/*.tsx"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/infrastructure/**"],
              message: "Domain cannot import from infrastructure",
            },
            {
              group: ["**/application/**"],
              message: "Domain cannot import from application",
            },
            {
              group: ["undici", "axios", "node-fetch", "@playwright/test", "maestro", "fs", "node:fs"],
              message: "Domain cannot perform I/O or use driver libraries",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/application/**/*.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@playwright/test", "maestro"],
              message: "Application cannot import test drivers",
            },
            {
              group: ["**/infrastructure/drivers/**"],
              message:
                "Application depends on ports, not concrete driver implementations",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/infrastructure/**/*.ts"],
    rules: {
      "no-console": "off",
    },
  },
  {
    files: ["__tests__/**/*.ts", "test/**/*.ts", "tests/**/*.ts"],
    env: {
      jest: true,
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
];
