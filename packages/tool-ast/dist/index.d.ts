/**
 * Model-facing AST tools (`ast_grep` and `ast_edit`) over the packaged `@ast-grep/cli` native
 * binary. This package owns schemas, validation, prompt guidance, limits, and presentation; the
 * engine (binary resolution, spawn, argv, JSON parse, error vocabulary) lives in `core.ts` and
 * the two tool bodies in `search.ts`/`edit.ts`.
 * Ported from @oh-my-pi/pi-coding-agent (https://github.com/can1357/oh-my-pi). MIT License. Copyright (c) 2025 Mario Zechner, Copyright (c) 2025-2026 Can Bölük.
 * @module @hy-sde-org/dsh-tool-ast
 */
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
export { AST_GRACE_MS, AST_RAW_OUTPUT_MAX_BYTES, AST_STDERR_MAX_BYTES, AST_TIMEOUT_MS, AstError, astGrepPath, buildAstGrepArgv, byteOffsetToIndex, parseAstMatches, runAstGrep, toWorkspaceTarget, } from './core.ts';
export type { AstErrorCode, AstMatchRecord, AstRun, AstStrictness } from './core.ts';
export { AST_GREP_MAX_MATCHES, AST_GREP_MAX_NODE_BYTES, applyAstGrepTool, astGrepMeta, formatAstGrepMatches, formatAstGrepOutput, parseAstGrepArgs, presentAstGrepCall, presentAstGrepResult, } from './search.ts';
export type { AstGrepMatchValue, AstGrepResultValue } from './search.ts';
export { AST_EDIT_MAX_FILES, AST_EDIT_MAX_HUNK_BYTES, MutationPolicy, applyAstEditTool, parseAstEditArgs, presentAstEditCall, presentAstEditResult, } from './edit.ts';
export type { AstEditFileValue, AstEditResultValue } from './edit.ts';
/** Cordis plugin name for loader diagnostics. */
export declare const name = "tool-ast";
/** Services required by this plugin. */
export declare const inject: string[];
/** Config, defaults and validation all use this one ordered manifest. */
declare const defaults: {
    astGrepMaxMatches: number;
    astGrepMaxNodeBytes: number;
    astEditMaxHunkBytes: number;
    astEditMaxFiles: number;
    searchMetaMaxBytes: number;
    rawOutputMaxBytes: number;
    graceMs: number;
    stderrMaxBytes: number;
    timeoutMs: number;
};
export interface Config extends Partial<typeof defaults> {
}
export declare const Config: z<Config>;
/**
 * Register the `ast_grep`/`ast_edit` tool suite over the packaged ast-grep engine. The binary is
 * always available (an npm dependency), so registration is unconditional; a missing platform binary
 * fails at call time, not load time.
 * @param ctx - plugin context; registrations are effects scoped to this plugin.
 * @param config - resolved plugin configuration from schemastery.
 */
export declare function apply(ctx: Context, config: Config): Promise<void>;
//# sourceMappingURL=index.d.ts.map