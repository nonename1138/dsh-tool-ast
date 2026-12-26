/**
 * Model-facing `ast_grep`: structural code search via the packaged ast-grep engine. One read-only
 * tool whose inputs (`pat`, optional `path` roots, `include` glob filter, `lang`/`strictness`
 * overrides) build an `ast-grep run --json=stream` argv; executed through `ctx.subprocess`; matches
 * are parsed, capped, and rendered grouped by file. No state, no writes.
 * Ported from @oh-my-pi/pi-coding-agent (https://github.com/can1357/oh-my-pi). MIT License. Copyright (c) 2025 Mario Zechner, Copyright (c) 2025-2026 Can Bölük.
 * @module @hy-sde-org/dsh-tool-ast/search
 */
import type { Context } from '@deepseek-ai/cordis';
import type { GenericCallView, SearchResultView, ToolResult } from '@deepseek-ai/dsh-tools';
import { AstError, AST_RAW_OUTPUT_MAX_BYTES } from './core.ts';
import { scope } from './contract.ts';
import type { SearchArgs as AstGrepToolArgs } from './contract.ts';
/** Default cap on flat matches retained inline by one `ast_grep` call. */
export declare const AST_GREP_MAX_MATCHES = 100;
/** Default cap in bytes on one matched node's preview text (the cut preserves a safe bound). */
export declare const AST_GREP_MAX_NODE_BYTES = 2000;
/** Resolved `ast_grep` caps — plugin config after defaulting (see `Config` in index.ts). */
export interface AstGrepToolCaps {
    engine: {
        rawOutputMaxBytes: number;
        graceMs: number;
        stderrMaxBytes: number;
    };
    maxMatches: number;
    maxNodeBytes: number;
    maxMetaBytes: number;
    timeoutMs: number;
}
/** Checked arguments, with optional keys present even when their value is undefined. */
export interface AstGrepInput extends ReturnType<typeof scope> {
    pat: string;
}
export declare function parseAstGrepArgs(args: AstGrepToolArgs): AstGrepInput;
/** One rendered match with its previewed node text and captures. */
export type AstGrepMatchValue = {
    /** Workdir-relative display path. */
    path: string;
    /** One-based line number of the match start. */
    lineNumber: number;
    /** One-based column number of the match start. */
    columnNumber: number;
    /** Previewed matched-node text (bytes capped). */
    text: string;
    /** Captures (`$NAME` → matched text) in declaration order, when the pattern bound any. */
    captures?: Array<{
        name: string;
        value: string;
    }>;
};
/** Model-facing `ast_grep` result value. */
export interface AstGrepResultValue {
    /** Retained matches after the cap. */
    matches: AstGrepMatchValue[];
    /** Total matches the engine reported before any cap. */
    total: number;
    /** True when `total` exceeds the retained `matches.length`. */
    truncated: boolean;
}
/**
 * Format the grouped model-facing body: per file, then `Line N:col: text` rows plus captures.
 * @param matches - the retained, capped matches to format.
 * @param truncatedMarker - marker appended to previews that were cut.
 * @returns the grouped, line-oriented match body.
 */
export declare function formatAstGrepMatches(matches: readonly AstGrepMatchValue[], truncatedMarker: string): string;
/**
 * Render a bounded `ast_grep` output: a count header, the grouped matches, and an omission footer.
 * @param retained - the matches kept after the cap, already previewed.
 * @param total - the total matches the engine reported before any cap.
 * @param truncatedMarker - marker appended to previews that were cut.
 * @returns the rendered model-facing output.
 */
export declare function formatAstGrepOutput(retained: AstGrepMatchValue[], total: number, truncatedMarker: string): string;
/** Structurally make separate files' matches a serializable meta body. */
export interface AstGrepMeta {
    /** The retained matches (already capped and previewed). */
    matches: AstGrepMatchValue[];
    /** Total matches the engine reported. */
    total: number;
}
/**
 * Cap the serialized `presentationMeta` by dropping trailing files until it fits `maxBytes`.
 * @param value - the completed result value to serialize into meta.
 * @param maxBytes - the upper bound on the serialized meta size.
 * @returns a meta-sized match list (a suffix may be dropped) and the unchanged total.
 */
export declare function astGrepMeta(value: AstGrepResultValue, maxBytes: number): {
    matches: AstGrepMatchValue[];
    total: number;
};
/**
 * Present a pending `ast_grep` call as a generic search card.
 * @param args - the schema-validated raw tool arguments.
 * @returns the generic search call view.
 */
export declare function presentAstGrepCall(args: AstGrepToolArgs): GenericCallView;
/**
 * Present a completed `ast_grep` result from its persisted meta as a search card.
 * @param _args - the raw tool arguments (unused for presentation).
 * @param result - the completed tool result carrying the persisted meta.
 * @returns the search result view, or `undefined` when the result is an error or lacks parseable meta.
 */
export declare function presentAstGrepResult(_args: AstGrepToolArgs, result: ToolResult): SearchResultView | undefined;
/**
 * Register the `ast_grep` tool and its system-prompt guidance.
 * @param ctx - the Cordis context to register the tool and guidance on.
 * @param caps - the resolved `ast_grep` caps for this plugin instance.
 */
export declare function applyAstGrepTool(ctx: Context, caps: AstGrepToolCaps): void;
export { AstError, AST_RAW_OUTPUT_MAX_BYTES };
//# sourceMappingURL=search.d.ts.map