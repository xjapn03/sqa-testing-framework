import js from "@eslint/js";
import globals from "globals";

export default [
  {
    ignores: ["node_modules/**", "reports/**", "coverage/**", "allure-results/**", "allure-report/**"],
  },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {ecmaVersion: "latest",sourceType: "module",globals: {...globals.node}},
    rules: {
      "no-unused-vars": "warn",
      "no-undef": "error",
    },
  },
];
