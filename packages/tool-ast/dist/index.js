/**
 * Model-facing AST tools (`ast_grep` and `ast_edit`) over the packaged `@ast-grep/cli` native
 * binary. This package owns schemas, validation, prompt guidance, limits, and presentation; the
 * engine (binary resolution, spawn, argv, JSON parse, error vocabulary) lives in `core.ts` and
 * the two tool bodies in `search.ts`/`edit.ts`.
 * Ported from @oh-my-pi/pi-coding-agent (https://github.com/can1357/oh-my-pi). MIT License. Copyright (c) 2025 Mario Zechner, Copyright (c) 2025-2026 Can Bölük.
 * @module @hy-sde-org/dsh-tool-ast
 */
import z from '@deepseek-ai/schemastery';
import { MAX_TIMER_DELAY_MS } from '@deepseek-ai/dsh-timeout';
import { AST_GRACE_MS, AST_RAW_OUTPUT_MAX_BYTES, AST_STDERR_MAX_BYTES, AST_TIMEOUT_MS, } from "./core.js";
import { applyAstGrepTool, AST_GREP_MAX_MATCHES, AST_GREP_MAX_NODE_BYTES } from "./search.js";
import { applyAstEditTool, AST_EDIT_MAX_FILES, AST_EDIT_MAX_HUNK_BYTES, MutationPolicy } from "./edit.js";
export { AST_GRACE_MS, AST_RAW_OUTPUT_MAX_BYTES, AST_STDERR_MAX_BYTES, AST_TIMEOUT_MS, AstError, astGrepPath, buildAstGrepArgv, byteOffsetToIndex, parseAstMatches, runAstGrep, toWorkspaceTarget, } from "./core.js";
export { AST_GREP_MAX_MATCHES, AST_GREP_MAX_NODE_BYTES, applyAstGrepTool, astGrepMeta, formatAstGrepMatches, formatAstGrepOutput, parseAstGrepArgs, presentAstGrepCall, presentAstGrepResult, } from "./search.js";
export { AST_EDIT_MAX_FILES, AST_EDIT_MAX_HUNK_BYTES, MutationPolicy, applyAstEditTool, parseAstEditArgs, presentAstEditCall, presentAstEditResult, } from "./edit.js";
/** Cordis plugin name for loader diagnostics. */
export const name = 'tool-ast';
/** Services required by this plugin. */
export const inject = ['tools', 'subprocess', 'systemPrompt', 'fs'];
/** Config, defaults and validation all use this one ordered manifest. */
const defaults = {
    astGrepMaxMatches: AST_GREP_MAX_MATCHES,
    astGrepMaxNodeBytes: AST_GREP_MAX_NODE_BYTES,
    astEditMaxHunkBytes: AST_EDIT_MAX_HUNK_BYTES,
    astEditMaxFiles: AST_EDIT_MAX_FILES,
    searchMetaMaxBytes: 65_536,
    rawOutputMaxBytes: AST_RAW_OUTPUT_MAX_BYTES,
    graceMs: AST_GRACE_MS,
    stderrMaxBytes: AST_STDERR_MAX_BYTES,
    timeoutMs: AST_TIMEOUT_MS,
};
export const Config = z.object(Object.fromEntries(Object.entries(defaults).map(([name, value]) => [name, z.number().default(value)])));
/**
 * Register the `ast_grep`/`ast_edit` tool suite over the packaged ast-grep engine. The binary is
 * always available (an npm dependency), so registration is unconditional; a missing platform binary
 * fails at call time, not load time.
 * @param ctx - plugin context; registrations are effects scoped to this plugin.
 * @param config - resolved plugin configuration from schemastery.
 */
// oxlint-disable-next-line typescript/require-await -- async keeps a load-time config rejection a rejection, not a synchronous throw
export async function apply(ctx, config) {
    const resolved = config;
    for (const key of Object.keys(defaults)) {
        const value = resolved[key];
        if (!Number.isInteger(value) || value < 1)
            throw new Error(`tool-ast: ${key} must be a positive integer`);
        if (key === 'graceMs' && value > MAX_TIMER_DELAY_MS) {
            throw new Error(`tool-ast: graceMs must be no greater than ${MAX_TIMER_DELAY_MS}`);
        }
    }
    const engine = {
        rawOutputMaxBytes: resolved.rawOutputMaxBytes,
        graceMs: resolved.graceMs,
        stderrMaxBytes: resolved.stderrMaxBytes,
    };
    applyAstGrepTool(ctx, {
        engine,
        maxMatches: resolved.astGrepMaxMatches,
        maxNodeBytes: resolved.astGrepMaxNodeBytes,
        maxMetaBytes: resolved.searchMetaMaxBytes,
        timeoutMs: resolved.timeoutMs,
    });
    // The sandbox-policy adapter is shared by both tools' mutation paths (ast_edit only).
    const policy = new MutationPolicy(ctx);
    applyAstEditTool(ctx, {
        engine,
        maxFiles: resolved.astEditMaxFiles,
        maxHunkBytes: resolved.astEditMaxHunkBytes,
        maxMetaBytes: resolved.searchMetaMaxBytes,
        timeoutMs: resolved.timeoutMs,
    }, policy);
}
//# sourceMappingURL=index.js.map