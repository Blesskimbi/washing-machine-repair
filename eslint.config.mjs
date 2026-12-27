// eslint-config-next cannot be used here: it pulls in typescript-eslint, which
// refuses to load against this project's TypeScript 7. These are the same two
// plugins that preset bundles, wired up directly.
import next from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  { ignores: [".next/**", "node_modules/**", "out/**", "next-env.d.ts"] },
  next.configs["core-web-vitals"],
  reactHooks.configs.flat["recommended-latest"],
];
