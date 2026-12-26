/**
 * Model-facing `ast_edit`: structural rewrite via the packaged ast-grep engine. Preview mode
 * (the default) runs the engine with `--rewrite` and returns the proposed per-file hunks without
 * touching the filesystem; `apply: true` then rewrites each matched file through `ctx.fs` —
 * read-verify, compute the new text, and atomically write with the fs observation/version guard
 * and the deployment's sandbox policy.
 * Ported from @oh-my-pi/pi-coding-agent (https://github.com/can1357/oh-my-pi). MIT License. Copyright (c) 2025 Mario Zechner, Copyright (c) 2025-2026 Can Bölük.
 * @module @hy-sde-org/dsh-tool-ast/edit
 */
import type { Context } from '@deepseek-ai/cordis';
import type { SandboxExecutionPolicy } from '@deepseek-ai/dsh-sandbox';
import type { GenericCallView, DiffResultView, ToolRunContext, ToolResult } from '@deepseek-ai/dsh-tools';
import { scope } from './contract.ts';
import type { EditArgs as AstEditToolArgs } from './contract.ts';
/** Default cap on per-file rewrite hunks retained inline by one `ast_edit` call. */
export declare const AST_EDIT_MAX_FILES = 200;
/** Default cap on bytes of a single before/after hunk preview. */
export declare const AST_EDIT_MAX_HUNK_BYTES = 4000;
/** Resolved `ast_edit` caps — plugin config after defaulting (see `Config` in index.ts). */
export interface AstEditToolCaps {
    engine: {
        rawOutputMaxBytes: number;
        graceMs: number;
        stderrMaxBytes: number;
    };
    maxFiles: number;
    maxHunkBytes: number;
    maxMetaBytes: number;
    timeoutMs: number;
}
/** An edit always has an explicit path. The parser never defaults it to the workspace. */
export interface AstEditInput extends ReturnType<typeof scope> {
    pat: string;
    rewrite: string;
    path: string;
    apply: boolean;
}
export declare function parseAstEditArgs(args: AstEditToolArgs): AstEditInput;
/** One proposed or applied file rewrite. */
export interface AstEditFileValue {
    /** Workdir-relative display path. */
    path: string;
    /** Number of replacements for this file. */
    replacements: number;
    /** Previewed `before` text (first hunk, byte-capped); `null` when the file is unchanged. */
    before: string | null;
    /** Previewed `after` text (first hunk, byte-capped); `null` when the file is unchanged. */
    after: string | null;
    /** True when this file was actually written (apply mode only). */
    applied: boolean;
}
/** Model-facing `ast_edit` result value. */
export interface AstEditResultValue {
    files: AstEditFileValue[];
    /** Number of omitted matching files when a preview hits its display cap. */
    omittedFiles?: number;
    /** No-op matches included in total; the renderer never calls them writes. */
    unchangedMatches?: number;
    /** Total matched hunks in the returned files. */
    total: number;
    /** True when apply mode actually rewrote files. */
    applied: boolean;
    /** The resolved absolute target roots this run was scoped to (echoed so the caller sees the scope). */
    targets: string[];
}
/** The sandbox policy adapter (resolves a per-execution policy and maps denial markers), mirroring tool-fs mutation tools. */
export declare class MutationPolicy {
    private readonly policy;
    constructor(ctx: Context);
    /**
     * Resolve the per-execution sandbox policy.
     * @param exec - the tool-run context identifying the executing session.
     * @returns the resolved policy for this execution, or `undefined` when unobfuscated.
     */
    resolve(exec: ToolRunContext): SandboxExecutionPolicy | undefined;
    /**
     * Map a sandbox denial to the deployment's canonical denial marker.
     * @param error - the thrown filesystem error.
     * @param policy - the resolved policy this execution ran under.
     * @returns the mapped (or unchanged) error.
     */
    mapError(error: unknown, policy: SandboxExecutionPolicy | undefined): unknown;
}
/**
 * Register the `ast_edit` tool and its system-prompt guidance. Sets up the sandbox policy adapter first.
 * @param ctx - the Cordis context to register the tool and guidance on.
 * @param caps - the resolved `ast_edit` caps for this plugin instance.
 * @param policy - the sandbox policy adapter for mapping execution-time denials.
 */
export declare function applyAstEditTool(ctx: Context, caps: AstEditToolCaps, policy: MutationPolicy): void;
/**
 * Present a pending `ast_edit` call as a search-ish card carrying the intended roots.
 * @param args - the schema-validated raw tool arguments.
 * @returns the generic search call view.
 */
export declare function presentAstEditCall(args: AstEditToolArgs): GenericCallView;
/**
 * Present a completed `ast_edit` result from its persisted meta as a diff card.
 * @param _args - the raw tool arguments (unused for presentation).
 * @param result - the completed tool result carrying the persisted meta.
 * @returns the diff result view, or `undefined` when the result is an error or lacks parseable meta.
 */
export declare function presentAstEditResult(_args: AstEditToolArgs, result: ToolResult): DiffResultView | undefined;
//# sourceMappingURL=edit.d.ts.map