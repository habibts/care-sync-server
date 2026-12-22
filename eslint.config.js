import js from "@eslint/js";
import { defineConfig } from "eslint/config";

export default defineConfig([
  js.configs.recommended,
  {
    languageOptions: { globals: { console: "readonly", process: "readonly", URL: "readonly" } },
    // Names that start with _ are there on purpose, e.g. (_req, res)
    rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_" }] },
  },
]);
