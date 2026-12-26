/**
 * The AST engine: packaged `@ast-grep/cli` binary resolution, process acquisition, argv building,
 * and JSON-stream parsing for `ast_grep` (structural search) and `ast_edit` (structural rewrite).
 *
 * A native ast-grep binary ships inside the `@ast-grep/cli` npm dependency (its postinstall hard-links
 * the platform binary from the matching `@ast-grep/cli-<platform>` optional package to the package
 * root), so — exactly like the ripgrep tool — the correct engine arrives with `pnpm install` on every
 * supported platform without a system `ast-grep` install. The binary is a subpath-resolvable file
 * (`@ast-grep/cli/ast-grep`), resolved by `createRequire` from this module's own location.
 *
 * All model input travels as separate argv elements — there is no shell layer — so a hostile pattern
 * stays inert. Working directory is the calling agent's session cwd via `exec.agent.session.header.cwd`;
 * `exec.signal` is forwarded so the cooperative tool timeout (`@deepseek-ai/dsh-tool-call-timeout-policy`)
 * and caller cancellation terminate the process tree.
 *
 * The JSON-stream output is one match object per line. Each match carries the matched node text, a
 * zero-based `range` (line/column/byte offsets), the containing line, and the language; a rewrite run
 * additionally carries the `replacement` text and the byte range it replaces (`replacementOffsets`).
 * Non-match processing is stream-line-based: a line that is not a JSON object is a failure
 * (`AST_RAW_OUTPUT_OVERFLOW`/`AST_FAILED`), mirroring the ripgrep tool's strict parse.
 *
 * Exit semantics: exit 0 is success with matches; exit 1 is success with zero matches (`noMatches`)
 * AND no engine diagnostic (the known Unix launcher notice is not one) — a non-empty stderr at exit 1 is failure (`AST_FIND_ERROR`, e.g. a
 * missing path is reported as `ERROR: ...`); any other exit code is failure (`AST_USAGE_ERROR` for
 * user-correctable invocation errors surfaced by the CLI, otherwise `AST_FAILED`). Abort during spawn
 * or execution is `AST_ABORTED`.
 * Ported from @oh-my-pi/pi-coding-agent (https://github.com/can1357/oh-my-pi). MIT License. Copyright (c) 2025 Mario Zechner, Copyright (c) 2025-2026 Can Bölük.
 * @module @hy-sde-org/dsh-tool-ast/core
 */
import type { Context } from '@deepseek-ai/cordis';
import { HarnessError } from '@deepseek-ai/dsh-llm';
import type { ToolExecution } from '@deepseek-ai/dsh-tools';
/** Default cooperative tool-call timeout budget (ms), enforced via `exec.signal`. */
export declare const AST_TIMEOUT_MS = 30000;
/** Default terminate grace period for the ast-grep process (ms). */
export declare const AST_GRACE_MS = 3000;
/** Default max retained stderr tail (bytes) — a diagnostic excerpt only. */
export declare const AST_STDERR_MAX_BYTES: number;
/** Default cap on raw stdout the tool will parse (bytes). */
export declare const AST_RAW_OUTPUT_MAX_BYTES: number;
/**
 * Stable, machine-routable codes for AST-tool failures. Package-owned (not `FsErrorCode`/`SearchErrorCode`)
 * because these tools are spawn-backed structural analysis, not filesystem or ripgrep operations:
 * `AST_FIND_ERROR` — ast-grep reported a find/arg error on stderr (missing path etc.); `AST_USAGE_ERROR`
 * — the CLI rejected the invocation (unsupported language, invalid strictness, malformed pattern
 * syntax); `AST_FAILED` — the engine could not run or its output could not be parsed; `AST_RAW_OUTPUT_OVERFLOW`
 * — raw output exceeded the cap or stayed truncated; `AST_ABORTED` — cooperative timeout or caller
 * cancellation cut the run short; `AST_BINARY_UNAVAILABLE` — the packaged binary could not be resolved;
 * `AST_FILE_CHANGED` — an `ast_edit` file changed between the scan and its application.
 */
export type AstErrorCode = 'AST_FIND_ERROR' | 'AST_USAGE_ERROR' | 'AST_FAILED' | 'AST_RAW_OUTPUT_OVERFLOW' | 'AST_ABORTED' | 'AST_BINARY_UNAVAILABLE' | 'AST_FILE_CHANGED';
/** Typed AST-tool failure. Extends {@link HarnessError} with a stable {@link AstErrorCode} and chains `cause`. */
export declare class AstError extends HarnessError {
    readonly code: AstErrorCode;
    constructor(message: string, code: AstErrorCode, options?: ErrorOptions);
}
/** The completed acquisition of one `ast-grep` run: the raw stdout plus resolved workdir. */
export interface AstRun {
    /** Complete raw stdout of the `--json=stream` run (a JSON object per match line). */
    stdout: string;
    /** True when ast-grep exited 1: a successful run with zero matches. */
    noMatches: boolean;
    /** The resolved working directory the command ran in (the display-relativization base). */
    workdir: string;
}
/** The minimum strictness names ast-grep accepts; used for schema enum + validation. */
export declare const AST_STRICTNESSES: readonly ["cst", "smart", "ast", "relaxed", "signature", "template"];
/** A valid `--strictness` name for `ast-grep run`; the schema enum and validation share this. */
export type AstStrictness = (typeof AST_STRICTNESSES)[number];
/**
 * Resolve the packaged `@ast-grep/cli` binary path, memoized. The binary lives at the package root
 * after the CLI's postinstall hard-links the platform optional dependency's executable there, and is
 * reachable as the subpath `@ast-grep/cli/ast-grep` (the package publishes no `exports` map, so the
 * subpath resolves to the on-disk file). `createRequire` from this module resolves it against the
 * installed tree regardless of the caller's `process.cwd()`.
 * @returns the absolute path to the native ast-grep executable.
 * @throws AstError `AST_BINARY_UNAVAILABLE` when the package (or its postinstalled binary) is missing.
 */
export declare function astGrepPath(): Promise<string>;
/**
 * Build the `ast-grep run` argv for one tool call: the literal engine flags plus the model-supplied
 * pattern, optional rewrite template, language override, strictness, and glob filter, then the resolved
 * target paths. `--color never` keeps any plaintext output deterministic; `--json=stream` selects the
 * line-delimited match stream. Only an omitted path defaults to the workdir (`.`).
 * @param opts - the resolved, validated tool inputs.
 * @returns the complete argv vector (every element a literal; no shell layer).
 */
export declare function buildAstGrepArgv(opts: {
    pat: string;
    rewrite?: string | undefined;
    path?: string | undefined;
    include?: string | undefined;
    lang?: string | undefined;
    strictness?: AstStrictness | undefined;
}): string[];
/** Split a model `path` into roots (multipart via `;`), dropping empties. */
export declare function splitRoots(path: string | undefined): string[];
/**
 * Run the packaged ast-grep binary with a plain argv vector and return its complete raw stdout.
 *
 * The working directory is the calling agent's session cwd (`exec.agent.session.header.cwd`) when
 * available, else `process.cwd()`. `exec.signal` is forwarded so the cooperative tool timeout and
 * caller cancellation terminate the process tree. The spawn is a plain `ctx.subprocess` call, so
 * relative target paths resolve against the workdir and `ast-grep` reads its per-project
 * `sgconfig.yml` for custom language configs.
 *
 * Outcome classification:
 * - exit 0 → valid result unless some requested roots could not be searched
 * - exit 1 → success with zero matches when engine diagnostics are empty; otherwise `AST_FIND_ERROR` with the
 *   stderr excerpt (a missing path is reported on stderr as `ERROR: ...` by ast-grep with exit 1)
 * - exit 2 → `AST_USAGE_ERROR` (CLI rejected the invocation; stderr carries the fixable message)
 * - anything else → `AST_FAILED`
 *
 * Aborts during the await become `AST_ABORTED` regardless of exit code; launch-time throws (the
 * binary resolution, a NUL in argv, a misbehaving seam) become `AST_FAILED` with the original as
 * `cause` unless the call was already aborted.
 *
 * @param ctx - the plugin context; execution uses its `subprocess` service.
 * @param exec - the tool-execution context; supplies the session cwd and the abort signal.
 * @param toolName - `ast_grep` or `ast_edit`, used in error messages.
 * @param argv - the ast-grep arguments (every model value an unquoted argv element).
 * @param caps - the resolved engine caps (raw output, grace, stderr) and the cooperative timeout.
 * @returns the complete stdout, the zero-result flag, and the resolved workdir.
 */
export declare function runAstGrep(ctx: Context, exec: ToolExecution, toolName: string, argv: readonly string[], caps: {
    rawOutputMaxBytes: number;
    graceMs: number;
    stderrMaxBytes: number;
}): Promise<AstRun>;
/** One parsed match from the `--json=stream` output. */
export interface AstMatchRecord {
    /** The matched node's source text. */
    text: string;
    /** The containing line's full text (may include the match). */
    lines: string;
    /** The file as the engine printed it (workdir-relative when the target was workdir-relative). */
    file: string;
    /** Zero-based start line of the match. */
    startLine: number;
    /** Zero-based start column of the match. */
    startColumn: number;
    /** Byte offsets of the match within the file (as read by the engine), when present. */
    byteStart?: number;
    byteEnd?: number;
    /** Captured metavariables: name → matched text, in declaration order (single + multi, flattened). */
    captures: ReadonlyMap<string, string> | undefined;
    /** The engine's language label for the file, when present. */
    language?: string;
    /** The rewrite replacement text and byte range, when this run carried `--rewrite`. */
    rewrite?: {
        replacement: string;
        byteStart: number;
        byteEnd: number;
    };
}
/**
 * Parse the complete `--json=stream` stdout into match records, in output order. Every non-blank
 * line must be a parseable match object rooted with the engine's `range`; anything else fails
 * `AST_FAILED` (never silently dropped) — mirroring the ripgrep tool's complete-output parse.
 * @param stdout - the complete raw `--json=stream` stdout.
 * @returns the parsed matches in engine order.
 * @throws AstError `AST_FAILED` for any malformed record.
 */
export declare function parseAstMatches(stdout: string): AstMatchRecord[];
/** Internal tool path: validate every row, but materialize only the captures a consumer reads. */
export declare function parseToolMatches(stdout: string, captureLimit: number): AstMatchRecord[];
/**
 * Convert an ast-grep byte range inside the LF-decoded text this host reads into JS string indices.
 * ast-grep reports byte offsets into the file as it read it; the tool reads the same file through
 * `ctx.fs.readText` (raw decode, no normalization beyond the backend's contract) and must splice a
 * rewrite at the same position. Byte offsets are counted over the file's UTF-8 encoding; this scans
 * the decoded string once accumulating per-code-point byte lengths.
 * @param content - the file text (same bytes the engine parsed).
 * @param startByte - inclusive byte offset of the replaced range.
 * @returns the JS string index for `startByte`, or `undefined` when the offset falls past the end.
 */
export declare function byteOffsetToIndex(content: string, startByte: number): number | undefined;
/**
 * Map a match's workdir-relative display path to its absolute target for `ctx.fs` resolution.
 * `file` is printed relative to the run workdir when the target was relative; absolute target paths
 * stay absolute. The caller joins the same workdir, so this mirrors `toWorkdirRelative`'s inverse.
 * @param file - the engine-printed path.
 * @param workdir - the resolved workdir.
 * @returns the join when `file` is relative; `file` unchanged when absolute.
 */
export declare function toWorkspaceTarget(file: string, workdir: string): string;
//# sourceMappingURL=core.d.ts.map