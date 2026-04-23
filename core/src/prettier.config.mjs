/** @type {import("prettier").Config} */
export default {
    trailingComma: "none",
    tabWidth: 4,
    useTabs: true,
    semi: false,
    singleQuote: true,
    jsxSingleQuote: true,
    arrowParens: "avoid",
    printWidth: 120,
    importOrderSeparation: true,
    importOrderSortSpecifiers: true,
    importOrderCaseInsensitive: true,
    importOrderParserPlugins: [
        "classProperties",
        "decorators-legacy",
        "typescript"
    ],
    importOrder: ["<THIRD_PARTY_MODULES>", "^@/(.*)$", "^../(.*)", "^./(.*)"],
    plugins: ["@trivago/prettier-plugin-sort-imports"]
}
