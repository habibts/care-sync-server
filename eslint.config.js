import js from "@eslint/js";
import { defineConfig } from "eslint/config";

export default defineConfig([
  js.configs.recommended,
  {
    languageOptions: { globals: { console: "readonly", process: "readonly", URL: "readonly", FormData: "readonly", Buffer: "readonly", fetch: "readonly", AbortSignal: "readonly", setInterval: "readonly" } },
    // Names that start with _ are there on purpose, e.g. (_req, res). So is taking a field out
    // of an object, e.g. { password, ...person }
    rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }] },
  },
]);
