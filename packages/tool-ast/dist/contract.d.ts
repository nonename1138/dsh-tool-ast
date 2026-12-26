import type { AstStrictness } from './core.ts';
export interface SearchArgs {
    pat: string;
    path?: string;
    include?: string;
    lang?: string;
    strictness?: AstStrictness;
}
export interface EditArgs extends SearchArgs {
    rewrite: string;
    apply?: boolean;
}
type Scope = {
    path: string | undefined;
    include: string | undefined;
    lang: string | undefined;
    strictness: AstStrictness | undefined;
};
export declare function scope(args: EditArgs, tool: 'ast_edit'): Scope & {
    path: string;
};
export declare function scope(args: SearchArgs, tool: 'ast_grep'): Scope;
export declare const pattern: () => {
    readonly type: "string";
    readonly required: true;
    readonly description: "AST pattern to match, in ast-grep syntax. Must be non-empty.";
};
export declare function filters(action: 'search' | 'rewrite'): {
    readonly include: {
        readonly type: "string";
        readonly description: "One glob filter for which files to search (e.g. \"*.ts\", \"*.{js,jsx}\"). Not a list; negation is not supported." | "One glob filter for which files to rewrite (e.g. \"*.ts\", \"*.{js,jsx}\"). Not a list; negation is not supported.";
    };
    readonly lang: {
        readonly type: "string";
        readonly description: "Force the language for pattern + targets (e.g. \"Python\", \"Rust\", \"TypeScript\"). Normally inferred from file extensions.";
    };
    readonly strictness: {
        readonly type: "string";
        readonly enum: readonly ["cst", "smart", "ast", "relaxed", "signature", "template"];
        readonly description: string;
    };
};
export declare const object: <const P>(properties: P) => {
    readonly type: "object";
    readonly additionalProperties: false;
    readonly properties: P;
};
export declare const list: <const I>(items: I) => {
    readonly type: "array";
    readonly required: true;
    readonly items: I;
};
export declare const field: <T extends "string" | "integer" | "boolean">(type: T) => {
    readonly type: T;
    readonly required: true;
};
export declare const nullableText: () => {
    readonly oneOf: readonly [{
        readonly type: "string";
    }, {
        readonly type: "null";
    }];
    readonly required: true;
};
export {};
//# sourceMappingURL=contract.d.ts.map