import matter from 'gray-matter';
export { dirname, extname } from 'node:path';
import * as skill_family_harness_node from 'skill-family-harness-node';
import { FoundationFileSetResult, FoundationFileSetOutcome, FoundationFileSetValidation, FoundationFileSetPathResult, FoundationFileSetErrorKind, FoundationFileSetApplyRequest, FoundationFilesystemRootBinding, FoundationStateStoreRecoveryObservation } from 'skill-family-harness-node';

interface ConfigDiagnostic {
    path: string;
    message: string;
    severity: 'error' | 'warning';
}
interface ConfigDocumentDiagnosis {
    errors: ConfigDiagnostic[];
    warnings: ConfigDiagnostic[];
}
/**
 * Diagnose declared graph-config field types and unknown keys.
 * Type errors are fatal for loadConfig. Unknown keys stay compatible and only warn.
 * extraFields remains optional; absence is not an error.
 * Dynamic record keys (type names, range names, relation kinds) are not unknown-key warnings.
 */
declare function diagnoseConfigDocument(parsed: unknown): ConfigDocumentDiagnosis;
interface ProjectConfigDiagnosis extends ConfigDocumentDiagnosis {
    exists: boolean;
}
/**
 * Read a project's artifact-graph.config.yaml and diagnose declared field
 * types plus unknown keys. Missing config is not an error here;
 * doctor still reports existence separately. Parse failures become errors.
 */
declare function diagnoseProjectConfig(root: string): Promise<ProjectConfigDiagnosis>;

/**
 * packet-constants.ts
 *
 * Shared constants for packet assembly, validation, and auditing.
 * Extracted here to avoid circular imports between index.ts and packet-validator.ts.
 */
/** Always-present baseline items included in every implementation packet */
declare const ALWAYS_PRESENT_ITEMS: {
    path: string;
    reason: string;
}[];
/** Baseline items count derived from ALWAYS_PRESENT_ITEMS */
declare const BASELINE_ITEMS_COUNT: number;
/** Baseline constraints — well-known constraints derived from baseline artifacts */
declare const BASELINE_CONSTRAINTS: {
    id: string;
    description: string;
    source: string;
}[];
/** Baseline constraints count derived from BASELINE_CONSTRAINTS */
declare const BASELINE_CONSTRAINTS_COUNT: number;

/**
 * target-selector.ts
 *
 * Unified target selector for the artifact-graph CLI.
 * Parses `--target <type>:<id>` and resolves from legacy flags,
 * enforcing mutual exclusivity between the two forms.
 */

/**
 * Parse a `<type>:<id>` selector string, splitting only on the first colon.
 * Colons within the ID portion are preserved (e.g. `e2e_test:batch:TC-001` → `{ type: 'e2e_test', id: 'batch:TC-001' }`).
 */
declare function parseTargetSelector(value: string): ArtifactTarget;
/**
 * Resolve the effective target from CLI flags.
 *
 * Accepts either `--target <type>:<id>` OR one of the legacy flags (`--feature`, `--scenario`, etc.).
 * Mixing both forms is a hard error.
 *
 * @param flags  Parsed CLI flags (Record<string, string | boolean>)
 * @param schema Loaded artifact schema — used to verify target capability
 * @returns Resolved ArtifactTarget
 * @throws Error on invalid/mutually-exclusive/unsupported flags
 */
declare function resolveCliTarget(flags: Record<string, string | boolean>, schema: ArtifactSchema): ArtifactTarget;

type ChangeTriageCategory = 'structural_relation' | 'substantive_semantic' | 'cosmetic_prose';
type ChangeTriageAction = 'auto_refresh_lock' | 'sync_downstream';
interface ArtifactDiffSignals {
    frontmatterIdentityChanged: boolean;
    frontmatterRelationsChanged: boolean;
    codeAnnotationsChanged: boolean;
    headingSkeletonChanged: boolean;
    codeOrTableStructureChanged: boolean;
    gwtOrCriteriaChanged: boolean;
    normativeRulesChanged: boolean;
    structuredDataChanged: boolean;
}
interface ArtifactDiffClassification {
    filePath: string;
    classification: ChangeTriageCategory;
    recommendedAction: ChangeTriageAction;
    statusBadge: '🟢 免重审自动刷锁' | '🟠 待增量同步';
    reasons: string[];
    signals: ArtifactDiffSignals;
}
interface DownstreamSyncItem {
    uid: string;
    type: string;
    code: string;
    title: string;
    path: string;
    via: string[];
    edgeKinds: string[];
    statusBadge: '🟠 待增量同步';
}
interface FileChangeTriageEntry extends ArtifactDiffClassification {
    changeStatus: 'modified' | 'added' | 'deleted' | 'untracked';
    directNodeUids: string[];
    downstreamSyncRequired: DownstreamSyncItem[];
}
interface RepositoryChangeTriageOptions {
    root: string;
    base?: string;
    staged?: boolean;
    mode?: 'worktree' | 'staged' | 'base' | 'paths';
    paths?: string[];
    schema?: ArtifactSchema;
    graph?: ArtifactGraph;
}
interface RepositoryChangeTriageReport {
    schemaVersion: '1.0';
    root: string;
    mode: 'worktree' | 'staged' | 'base' | 'paths';
    base?: string;
    files: FileChangeTriageEntry[];
    summary: {
        totalChangedFiles: number;
        cosmeticProseCount: number;
        substantiveSemanticCount: number;
        structuralRelationCount: number;
        autoRefreshLockFiles: string[];
        downstreamSyncRequiredCount: number;
    };
    downstreamSyncRequired: DownstreamSyncItem[];
    writes: 'none';
}
declare function classifyArtifactDiff(beforeText: string | null | undefined, afterText: string | null | undefined, filePath: string): ArtifactDiffClassification;
declare function triageRepositoryChanges(options: RepositoryChangeTriageOptions): Promise<RepositoryChangeTriageReport>;
declare function renderRepositoryChangeTriageMarkdown(report: RepositoryChangeTriageReport): string;

type ImpactMode = 'worktree' | 'staged' | 'base' | 'paths';
interface ImpactOptions {
    mode?: ImpactMode;
    base?: string;
    paths?: string[];
    schema?: ArtifactSchema;
    triage?: boolean;
}
interface ImpactNodeRef {
    uid: string;
    type: string;
    code: string;
    title: string;
    path: string;
}
interface ImpactEdgeRef {
    from: string;
    to: string;
    kind: string;
    sourcePath: string;
    sourceLine?: number;
    attrs?: Record<string, unknown>;
}
interface ImpactReport {
    schemaVersion: '1.0';
    root: string;
    mode: ImpactMode;
    base?: string;
    changedPaths: string[];
    directNodes: ImpactNodeRef[];
    relatedNodes: ImpactNodeRef[];
    affectedEdges: ImpactEdgeRef[];
    scopedUnresolvedPaths: string[];
    graphControlPaths: string[];
    unmappedPaths: string[];
    triage?: RepositoryChangeTriageReport;
    writes: 'none';
}
declare function computeImpact(root: string, options?: ImpactOptions): Promise<ImpactReport>;
declare function renderImpactMarkdown(report: ImpactReport): string;

interface DeclaredVerificationReference {
    from: string;
    to: string;
    kind: string;
    sourcePath: string;
    sourceLine: number;
}
interface CoverageBoundaryReport {
    schemaVersion: '1.0';
    root: string;
    graphHealth: {
        validateIssues: number;
        errorCount: number;
        lockIssues: number;
        relationLocks: {
            declared: number;
            locked: number;
            fresh: number;
        };
        assessment: 'healthy-with-declarations' | 'healthy-no-declarations' | 'issues';
    };
    scanCoverage: {
        configuredTypes: string[];
        scannedFiles: number;
        mappedFiles: number;
        changedPathScope: 'worktree' | 'unavailable';
        scopedUnresolved: string[];
        unmapped: string[];
    };
    behaviorVerification: {
        status: 'not-evaluated';
        declaredReferences: DeclaredVerificationReference[];
        note: string;
    };
    releaseCoverage: {
        source: 'caller' | 'none';
        inputList?: string[];
        mappedPaths: string[];
        unmappedPaths: string[];
        status: 'not-requested' | 'unknown';
        evidence: [];
        note: string;
    };
}
declare function computeCoverageBoundary(root: string, opts?: {
    schema?: ArtifactSchema;
    releaseInput?: string[];
}): Promise<CoverageBoundaryReport>;
declare function renderCoverageBoundaryMarkdown(report: CoverageBoundaryReport): string;

/**
 * packet-assembler.ts
 *
 * Deterministic implementation packet assembly from context manifest.
 * No LLM involvement — pure data transformation.
 */

/** Target information for the packet */
interface PacketTarget {
    type: string;
    id: string;
    uid: string;
    title?: string;
    sourcePath?: string;
    status?: string;
}
/** Single item in a packet category */
interface PacketItem {
    path: string;
    reason: string;
    required: boolean;
    tier?: string;
    reasons?: string[];
}
/** Category section in the packet */
interface PacketCategory {
    category: string;
    total: number;
    items: PacketItem[];
}
/** Omitted item in the packet */
interface PacketOmittedItem {
    path: string;
    reason: string;
    tier?: string;
}
/** Single step in recommended review order */
interface ReviewOrderStep {
    step: number;
    category: string;
    reason: string;
}
/** Single item in risk checklist */
interface RiskChecklistItem {
    id: string;
    description: string;
    checked: boolean;
}
/** Blueprint draft: manifest-derived skeleton for implementation */
interface ImplementationBlueprintDraft {
    objective: {
        featureId: string | null;
        scenarioId: string | null;
        decisionId: string | null;
        designId: string | null;
        e2eTestId: string | null;
        description: string;
        scope: string;
        nonGoals: string[];
    };
    contextChecklist: {
        categories: {
            name: string;
            count: number;
            paths: string[];
        }[];
    };
    fileChanges: {
        path: string;
        action: string;
        description: string;
        source: string;
    }[];
    constraints: {
        id: string;
        description: string;
        source: string;
    }[];
    validationCommands: string[];
    recommendedReviewOrder: ReviewOrderStep[];
    riskChecklist: RiskChecklistItem[];
}
/** AssemblePacket options */
interface PacketOptions {
    /** Override default validation commands */
    validationCommands?: string[];
    /** Context mode used during resolution */
    mode?: ContextMode;
    /** Max per category used during resolution */
    maxPerCategory?: number;
    /** Fixed ISO 8601 timestamp for reproducible output. If omitted, uses current time. */
    generatedAt?: string;
}
/** Top-level implementation packet */
interface ImplementationPacket {
    schemaVersion: '1.0';
    generatedAt: string;
    target: PacketTarget;
    contextManifestSummary: {
        totalCategories: number;
        totalItems: number;
        totalOmitted: number;
        totalMissing: number;
        mode: string;
        maxPerCategory: number;
    };
    requiredBaseline: PacketCategory;
    contextByTier: {
        direct: PacketCategory[];
        matrix: PacketCategory[];
        transitive: PacketCategory[];
    };
    omittedItems: PacketOmittedItem[];
    missing: string[];
    missingDetails?: MissingDetail[];
    implementationBlueprintDraft: ImplementationBlueprintDraft;
    validationCommands: string[];
    /** Explicit universal baseline policy: true=enabled, false=disabled. Absent=legacy (pre-0.5) packet. */
    baselinePolicy?: boolean;
    /** Present only when context resolution used an explicit time view. */
    viewSelection?: ViewSelection;
}
/**
 * Assemble an implementation packet from a context manifest.
 *
 * This is a pure data transformation. Packet content is derived from the
 * manifest; generatedAt is variable unless a fixed value is supplied.
 * No LLM is involved.
 */
declare function assemblePacket(manifest: ContextManifest, options?: PacketOptions): ImplementationPacket;
/**
 * Render an implementation packet as Markdown.
 *
 * Output is designed to be directly usable as a pre-implementation brief
 * for Claude Code or other AI coding agents.
 */
declare function renderPacketMarkdown(packet: ImplementationPacket): string;

/**
 * packet-validator.ts
 *
 * Schema validation for implementation packets.
 * Validates both structured JSON packets and rendered Markdown packets.
 *
 * v1.12: accepts optional schema to derive valid target types dynamically.
 * Without schema, falls back to the static VALID_PACKET_TARGET_TYPES list.
 *
 * v0.5: PKT-004 no longer infers opt-out from missingDetails or total=0.
 *       baselinePolicy=true|absent → must match ALWAYS_PRESENT_ITEMS exactly.
 *       baselinePolicy=false       → must be total=0, items=[].
 */

/** Valid target types for packets (legacy static fallback) */
declare const VALID_PACKET_TARGET_TYPES: readonly ["feature", "scenario", "decision", "design", "e2e_test"];
type PacketTargetType = typeof VALID_PACKET_TARGET_TYPES[number];
declare function isPacketTargetType(type: string): type is PacketTargetType;
/**
 * Check whether a type is a valid packet target, optionally using a loaded schema.
 * When a schema is provided, uses dynamic target-capable types.
 * Without schema, uses the static VALID_PACKET_TARGET_TYPES.
 */
type PacketTargetSchema = {
    types: Record<string, {
        target?: boolean;
        role?: string;
    }>;
    idPatterns?: Record<string, string>;
};
declare function isPacketTargetTypeDynamic(type: string, schema?: PacketTargetSchema): boolean;
interface PacketValidationIssue {
    severity: 'error' | 'warning';
    code: string;
    message: string;
    path?: string;
}
interface PacketValidationResult {
    ok: boolean;
    issues: PacketValidationIssue[];
}
/**
 * Validate a structured ImplementationPacket against schema rules.
 *
 * Rules:
 * - PKT-001: schemaVersion must be '1.0'
 * - PKT-002: target.type must be a valid packet target type
 * - PKT-003: target.id must be non-empty
 * - PKT-004: requiredBaseline.total must equal baseline items count
 * - PKT-005: constraints must have exactly baseline count and include C-RULE-01
 * - PKT-006: validationCommands must have at least 4 entries
 * - PKT-007: missing.length > 0 is a warning
 */
declare function validatePacket(packet: ImplementationPacket, schema?: PacketTargetSchema): PacketValidationResult;
/**
 * Validate a rendered Markdown packet for required section structure.
 *
 * Checks that all required section headings are present.
 */
declare function validatePacketMarkdown(markdown: string): PacketValidationResult;

/**
 * packet-audit.ts
 *
 * Batch audit of implementation packets from a targets file.
 * Each target is processed independently — a single failure does not abort the batch.
 */

interface PacketAuditEntry {
    type: string;
    id: string;
    status: 'passed' | 'failed' | 'missing';
    outputPath?: string;
    missingCount: number;
    omittedCount: number;
    itemsCount: number;
    baselineCount: number;
    constraintsCount: number;
    errors: string[];
    validationIssues?: PacketValidationIssue[];
    missingDetailsSummary?: {
        ref: string;
        kind: string;
        suggestedAction: string;
    }[];
}
interface PacketAuditSummary {
    schemaVersion: '1.3';
    total: number;
    passed: number;
    failed: number;
    missing: number;
    totalOmitted: number;
    targets: PacketAuditEntry[];
    generatedAt: string;
    /** Absolute path to the targets file (--targets-file mode only) */
    sourceTargetsPath?: string;
    /** Context mode used for this audit run */
    mode?: ContextMode;
    /** Output format used for this audit run */
    format?: 'json' | 'markdown';
    /** maxPerCategory value used (undefined = default) */
    maxPerCategory?: number;
    /** How packet files were written: 'full' (all), 'summary-only' (none), 'sample' (selected) */
    packetOutputMode?: 'full' | 'summary-only' | 'sample';
    /** Targets for which packet files were written (--sample-targets mode) */
    sampleTargets?: string[];
    /** Paths to sample packet files written */
    sampleOutputPaths?: string[];
    /** Detail level: 'full' includes all targets, 'compact' omits passed targets */
    summaryDetail?: 'full' | 'compact';
    /** Per-type counts (compact mode) */
    countsByType?: Record<string, number>;
}
interface TargetRef {
    type: string;
    id: string;
}
interface AuditOptions {
    root: string;
    outDir?: string;
    format?: 'json' | 'markdown';
    mode?: ContextMode;
    maxPerCategory?: number;
    /** When true (default), check universal baseline files. When false, skip. */
    universalBaseline?: boolean;
    /** Absolute path to the targets file (--targets-file mode only) */
    sourceTargetsPath?: string;
    /** If true, do not write individual packet files — only summary */
    summaryOnly?: boolean;
    /** List of target keys (type:id) for which to write packet files */
    sampleTargets?: string[];
    /** Detail level: 'full' includes all targets, 'compact' omits passed targets */
    summaryDetail?: 'full' | 'compact';
    /** Artifact schema for dynamic target type validation in validatePacket */
    schema?: ArtifactSchema;
}
interface ParseError {
    line: number;
    raw: string;
    message: string;
}
interface ParseResult {
    targets: TargetRef[];
    errors: ParseError[];
}
/**
 * Parse a targets file where each line is `type:id`.
 * Blank lines and lines starting with `#` are skipped.
 * Returns structured result with valid targets and parse errors.
 *
 * When a schema is provided, target types are validated against the schema's
 * target-capable types (dynamic). Without a schema, falls back to the static
 * VALID_PACKET_TARGET_TYPES list for backward compatibility.
 */
declare function parseTargetsFile(content: string, schema?: ArtifactSchema): ParseResult;
/**
 * Audit a list of targets by generating packets for each.
 * Each target is processed independently — a single failure does not abort the batch.
 */
declare function auditPackets(root: string, targets: TargetRef[], options: AuditOptions, graph?: ArtifactGraph): Promise<PacketAuditSummary>;
interface DiscoverAuditOptions {
    root: string;
    outDir?: string;
    format?: 'json' | 'markdown';
    mode?: ContextMode;
    maxPerCategory?: number;
    limit?: number;
    summaryOnly?: boolean;
    sampleTargets?: string[];
    summaryDetail?: 'full' | 'compact';
    /** Artifact schema for dynamic target type validation */
    schema?: ArtifactSchema;
    /** When true (default), check universal baseline files. When false, skip. */
    universalBaseline?: boolean;
}
/**
 * Scan artifacts, discover targets, then audit packets for each.
 * Single scan is reused for both discovery and audit.
 *
 * When options.universalBaseline is undefined, falls back to config.context?.universal_baseline.
 */
declare function discoverAndAuditPackets(root: string, options: DiscoverAuditOptions): Promise<PacketAuditSummary>;

/**
 * packet-prompt.ts
 *
 * Generate a compressed Claude Code task prompt from an implementation packet.
 * Output is designed to be directly pasted into Claude Code as a task instruction.
 * Default max 4000 characters; references packet/evidence paths when content exceeds limit.
 * No LLM involvement — pure template rendering.
 */

/** Options for packet-prompt generation */
interface PacketPromptOptions {
    /** Max character count for the output prompt. Default: 4000 */
    maxChars?: number;
    /** Fixed ISO 8601 timestamp for reproducible output */
    generatedAt?: string;
    /** Root path for resolving file references */
    root?: string;
}
/** Default max character count */
declare const DEFAULT_MAX_CHARS = 4000;
/** Minimum prompt size that can still satisfy validatePacketPrompt() for supported target IDs. */
declare const MIN_PROMPT_CHARS = 320;
/** Structured error returned when prompt cannot be compressed to the requested maxChars */
interface PacketPromptError {
    ok: false;
    reason: string;
    actualLength: number;
    minRequired: number;
}
/**
 * Generate a compressed Claude Code task prompt from a packet.
 *
 * Output is ≤ maxChars characters by default.
 * When content would exceed the limit, context details are replaced with
 * references to the packet command.
 * Returns a PacketPromptError object when the prompt cannot be compressed to maxChars.
 */
declare function renderPacketPrompt(packet: ImplementationPacket, options?: PacketPromptOptions): string | PacketPromptError;

/**
 * packet-prompt-validator.ts
 *
 * Lightweight validator for packet-prompt output.
 * Validates that a generated handoff prompt contains all required sections.
 * Used by both CLI validation and evidence generation.
 */
interface PromptValidationIssue {
    code: string;
    message: string;
    severity: 'error' | 'warning';
}
interface PromptValidationResult {
    ok: boolean;
    issues: PromptValidationIssue[];
}
/**
 * Validate a packet-prompt output string.
 *
 * Checks that the prompt contains all required sections:
 * - 目标信息
 * - packet 命令或来源
 * - 验证命令
 * - 提交要求
 * - 禁止事项
 * - 不得回退规则
 * - SEC severity 规则
 * - 中文主导（warning）
 */
declare function validatePacketPrompt(prompt: string): PromptValidationResult;

declare const VERSION_LOCK_PATH = "artifacts/traceability-version-lock.json";
declare const VERSION_INDEX_SCHEMA_VERSION = "1.0";
declare const VERSION_LOCK_SCHEMA_VERSION = "1.0";
type VersionSourceKind = 'artifact' | 'code' | 'test';
type VersionEdgeKind = 'references' | 'covers' | 'depends_on' | 'implements' | 'verifies';
type VersionLockStatus = 'fresh' | 'target_not_found' | 'artifact_changed' | 'source_changed' | 'verified_by_changed' | 'missing_lock' | 'orphan_lock' | 'invalid_test_shell';
interface VersionedNode {
    uid: string;
    type: string;
    id: string;
    path: string;
    title: string;
    line: number;
    sourceKind: VersionSourceKind;
    contentHash: string;
}
interface VersionedEdge {
    from: string;
    to: string;
    kind: VersionEdgeKind | string;
    source: string;
    sourcePath: string;
    sourceLine: number;
    fromHash?: string;
    toHash?: string;
}
interface VersionIndex {
    schemaVersion: typeof VERSION_INDEX_SCHEMA_VERSION;
    root: string;
    graph: {
        nodes: number;
        edges: number;
    };
    nodes: VersionedNode[];
    edges: VersionedEdge[];
}
interface VersionLockRef {
    type: string;
    id: string;
    path: string;
    contentHash: string;
}
interface VersionLockSourceRef {
    type: 'code' | 'test';
    path: string;
    contentHash: string;
}
interface VersionLockEntry {
    edgeId: string;
    kind: 'implements' | 'verifies';
    artifact: VersionLockRef;
    source: VersionLockSourceRef;
    verifiedBy?: VersionLockSourceRef[];
}
interface ArtifactRelationEndpoint {
    type: string;
    id: string;
    path: string;
    contentHash: string;
}
interface ArtifactRelationLock {
    edgeId: string;
    kind: string;
    source: ArtifactRelationEndpoint;
    target: ArtifactRelationEndpoint;
}
interface AssetVersionLockOwner {
    type: string;
    id: string;
    path: string;
}
interface AssetVersionLock {
    edgeId: string;
    owner: AssetVersionLockOwner | null;
    path: string;
    contentHash: string;
}
interface VersionLockFile {
    schemaVersion: typeof VERSION_LOCK_SCHEMA_VERSION;
    locks: VersionLockEntry[];
    artifactRelations?: ArtifactRelationLock[];
    assetLocks?: AssetVersionLock[];
}
type VersionLockIssueSeverity = 'error' | 'warning';
interface VersionLockIssue {
    status: VersionLockStatus;
    edgeId: string;
    message: string;
    /**
     * Backward-compatible severity. `error` issues block audit/refresh exit codes;
     * `warning` issues (e.g. runner liveness hints, non-strict missing_lock) never
     * block on their own. Older producers may omit it; consumers should fall back
     * via `versionLockIssueSeverity`.
     */
    severity?: VersionLockIssueSeverity;
    /** Human-readable remediation steps (Chinese), ordered. */
    remediation?: string[];
    artifact?: VersionLockRef;
    source?: VersionLockSourceRef | VersionLockRef;
    currentArtifactHash?: string;
    currentSourceHash?: string;
    currentVerifiedByHash?: string;
    verifiedByPath?: string;
}
interface VersionLockAuditResult {
    schemaVersion: '1.0';
    root: string;
    lockPath: string;
    totalLocks: number;
    fresh: number;
    totalArtifactRelationLocks: number;
    artifactRelationFresh: number;
    totalAssetLocks?: number;
    assetFresh?: number;
    issues: VersionLockIssue[];
}
interface TraceVersionResult {
    schemaVersion: '1.0';
    root: string;
    lockPath: string;
    target: {
        uid: string;
        node?: VersionedNode;
    };
    currentEdges: VersionedEdge[];
    locks: VersionLockEntry[];
    artifactRelations: ArtifactRelationLock[];
    assetLocks?: AssetVersionLock[];
    issues: VersionLockIssue[];
}
interface VersionLockUpdateOptions {
    target: string;
    source: string;
    verifiedBy?: string[];
    lockPath?: string;
}
interface VersionLockBootstrapOptions {
    lockPath?: string;
    force?: boolean;
}
interface VersionLockRefreshOptions {
    lockPath?: string;
    changedOnly?: boolean;
    changedPaths?: string[];
    all?: boolean;
    removeOrphans?: boolean;
    removeOrphanEdges?: string[];
}
interface VersionLockRefreshResult {
    schemaVersion: '1.0';
    root: string;
    lockPath: string;
    mode: 'all' | 'changed-only';
    changedPaths: string[];
    affectedEdges: string[];
    addedLocks: string[];
    updatedLocks: string[];
    retainedOrphans: string[];
    removedOrphans: string[];
    addedArtifactRelationLocks: string[];
    updatedArtifactRelationLocks: string[];
    retainedArtifactRelationOrphans: string[];
    removedArtifactRelationLocks: string[];
    addedAssetLocks?: string[];
    updatedAssetLocks?: string[];
    retainedAssetOrphans?: string[];
    removedAssetLocks?: string[];
    postAudit: VersionLockAuditResult;
    warnings: string[];
}
declare function buildVersionIndex(root: string, graph?: ArtifactGraph): Promise<VersionIndex>;
declare function auditVersionLock(root: string, lockPath?: string, graph?: ArtifactGraph, config?: ArtifactSchema): Promise<VersionLockAuditResult>;
/**
 * Resolve the effective severity of an issue, tolerating issues produced before
 * the severity field existed. Structural orphans and stale hashes are errors;
 * runner liveness hints and missing locks are warnings (missing_lock is only
 * escalated to blocking by the --strict-missing-lock policy, not by severity).
 */
declare function versionLockIssueSeverity(issue: {
    status: string;
    message: string;
    severity?: VersionLockIssueSeverity;
}): VersionLockIssueSeverity;
/**
 * Decide whether an issue blocks the current command under the given policy.
 * This is deliberately separate from the intrinsic `severity`: missing_lock is
 * a warning by nature, but the --strict-missing-lock policy (always on for
 * `version-lock refresh`, opt-in for `audit`/`trace-version`) escalates it to
 * blocking. CLI exit codes and Markdown rendering must both go through this
 * function so they never disagree.
 */
declare function isVersionLockIssueBlocking(issue: {
    status: string;
    message: string;
    severity?: VersionLockIssueSeverity;
}, strictMissingLock: boolean): boolean;
declare function updateVersionLock(root: string, options: VersionLockUpdateOptions): Promise<VersionLockFile>;
declare function bootstrapVersionLock(root: string, options?: VersionLockBootstrapOptions): Promise<VersionLockFile>;
declare function refreshVersionLock(root: string, options?: VersionLockRefreshOptions): Promise<VersionLockRefreshResult>;
declare function traceVersion(root: string, target: string, lockPath?: string): Promise<TraceVersionResult>;
interface VersionLockAuditMarkdownOptions {
    /**
     * 当前命令的 missing_lock 阻断策略。CLI 必须传入实际的
     * --strict-missing-lock flag，否则 markdown 的“是否阻断”会与退出码不一致。
     */
    strictMissingLock?: boolean;
}
declare function renderVersionLockAuditMarkdown(result: VersionLockAuditResult, options?: VersionLockAuditMarkdownOptions): string;
declare function renderVersionLockRefreshMarkdown(result: VersionLockRefreshResult): string;
declare function renderTraceVersionMarkdown(result: TraceVersionResult): string;
declare function isKnowledgeAssetRelevantPath(root: string, candidatePath: string, schema: ArtifactSchema, lockPath?: string, cached?: {
    existingLock?: VersionLockFile;
    index?: VersionIndex;
}): Promise<boolean>;

type NativeBindingFailedStage = 'load' | 'open' | 'write' | 'read' | 'close';
type NativeBindingCause = 'MISSING' | 'ABI_MISMATCH' | 'BUILD_DISABLED' | 'LOAD_ERROR';
interface NativeBindingDiagnostic {
    selectedCli: string;
    runtime: string;
    abi: string;
    installSource: string;
    /** binding probe 实际加载 better-sqlite3 的安装锚点；与 selectedCli 绑定同一安装来源。 */
    probedFrom: string;
    failedStage: NativeBindingFailedStage;
    cause: NativeBindingCause;
    suggestion: string;
}
/**
 * F-09-P03：probe 成功时的诊断上下文。成功与失败都必须保留并渲染实际探测来源
 * （probedFrom）与安装来源（installSource），否则成功报告会隐藏选中安装，
 * 双安装/PATH/legacy 场景无法核对分类依据来自哪同一个安装。
 */
interface NativeBindingSuccessDiagnostic {
    selectedCli: string;
    runtime: string;
    installSource: string;
    probedFrom: string;
}
type BindingLoader = () => unknown;

declare const REQUIRED_NODE_VERSION: ">=22.22.2 <23";
type ArtifactGraphCliSource = 'node_modules' | 'path' | 'legacy' | 'plugin-bundled';
interface ArtifactGraphCliCandidate {
    source: ArtifactGraphCliSource;
    path: string;
    exists: boolean;
}
interface ArtifactGraphCliResolution {
    path?: string;
    source?: ArtifactGraphCliSource;
    candidates: ArtifactGraphCliCandidate[];
    warnings: string[];
}
interface ResolveArtifactGraphCliOptions {
    projectCliPath?: string;
    fallbackPath?: string;
    bindingLoader?: BindingLoader;
}
interface ArtifactChainDoctorReport {
    schemaVersion: '1.0';
    root: string;
    cli: ArtifactGraphCliResolution;
    node: {
        version: string;
        compatible: boolean;
        required: typeof REQUIRED_NODE_VERSION;
    };
    config: {
        path: string;
        exists: boolean;
    };
    lock: {
        path: string;
        exists: boolean;
    };
    nativeBinding: ({
        ok: true;
    } & NativeBindingSuccessDiagnostic) | ({
        ok: false;
    } & NativeBindingDiagnostic);
    supportedCommands: string[];
    warnings: string[];
}
declare function resolveArtifactGraphCli(root: string, options?: ResolveArtifactGraphCliOptions): Promise<ArtifactGraphCliResolution>;
declare function doctorArtifactChain(root: string, options?: ResolveArtifactGraphCliOptions): Promise<ArtifactChainDoctorReport>;
declare function renderDoctorMarkdown(report: ArtifactChainDoctorReport): string;

type GitChangeMode = 'staged' | 'worktree' | 'base';
interface CollectChangedPathsOptions {
    mode: GitChangeMode;
    base?: string;
}
interface GitChangeResult {
    root: string;
    mode: GitChangeMode;
    base?: string;
    changedPaths: string[];
    unstagedPaths: string[];
    stagedUnstagedConflictPaths: string[];
}
declare function collectChangedPaths(root: string, options: CollectChangedPathsOptions): Promise<GitChangeResult>;

type GitHookName = 'pre-commit' | 'pre-push';
declare function resolveGitHookPath(root: string, hookName: GitHookName): Promise<string>;

interface ManagedHookBlockOptions {
    hookPath: string;
    block: string;
    markerId?: string;
    uninstall?: boolean;
}
interface HookInstallResult {
    hookPath: string;
    action: 'installed' | 'replaced' | 'uninstalled' | 'unchanged';
    markerId: string;
}
type HookEntryKind = 'missing' | 'file' | 'symlink' | 'other';
interface HookSnapshot {
    kind: HookEntryKind;
    bytes: Buffer;
    dev?: bigint;
    ino?: bigint;
    size?: bigint;
    mtimeNs?: bigint;
    mode?: bigint;
    linkTarget?: string;
}
interface DesiredHookState {
    exists: boolean;
    bytes: Buffer;
    mode?: number;
}
interface PreparedManagedHookBlock {
    readonly hookPath: string;
    readonly result: HookInstallResult;
    readonly snapshot: HookSnapshot;
    readonly desired: DesiredHookState;
    readonly writeRequired: boolean;
}
declare function prepareManagedHookBlock(options: ManagedHookBlockOptions): Promise<PreparedManagedHookBlock>;
declare function applyPreparedManagedHookBlocks(prepared: readonly PreparedManagedHookBlock[]): Promise<HookInstallResult[]>;
interface UninstallManagedHookBlockOptions {
    hookPath: string;
    markerId?: string;
}
declare function installManagedHookBlock(options: ManagedHookBlockOptions): Promise<HookInstallResult>;
declare function uninstallManagedHookBlock(options: UninstallManagedHookBlockOptions): Promise<HookInstallResult>;

declare const DEFAULT_INBOX_RELATIVE_PATH = ".artifact-inbox/ideas.jsonl";
declare const INBOX_IDEA_STATUSES: readonly ["captured", "promoted", "resolved", "rejected"];
type InboxIdeaStatus = (typeof INBOX_IDEA_STATUSES)[number];
type InboxResolveTargetStatus = 'promoted' | 'resolved';
type InboxMatchKind = 'inbox-idea' | 'user-story' | 'artifact';
type InboxErrorCode = 'INBOX_NOT_FOUND' | 'INBOX_IDEA_NOT_FOUND' | 'INBOX_DUPLICATE_ID' | 'INBOX_INVALID_TRANSITION' | 'INBOX_INVALID_INPUT' | 'INBOX_SYMLINK_FORBIDDEN' | 'INBOX_LOCK_TIMEOUT' | 'INBOX_CORRUPT_JSONL';
declare class InboxError extends Error {
    readonly code: InboxErrorCode;
    constructor(code: InboxErrorCode, message: string);
}
interface InboxLockOptions {
    lockTimeoutMs?: number;
    staleLockMs?: number;
}
interface InboxIdea {
    id: string;
    text: string;
    context?: string;
    tags?: string[];
    source: string;
    createdAt: string;
    status: InboxIdeaStatus;
    promotedTo?: string;
    resolutionNote?: string;
    resolvedAt?: string;
    rejectedAt?: string;
    updatedAt?: string;
}
interface InboxMatchCandidate {
    kind: InboxMatchKind;
    id: string;
    title: string;
    path: string;
    status?: string;
    score: number;
    matchedTerms: string[];
}
interface AddInboxIdeaOptions extends InboxLockOptions {
    root?: string;
    inboxPath?: string;
    text: string;
    context?: string;
    tags?: string[];
    source?: string;
    createdAt?: string;
    limit?: number;
    minScore?: number;
}
interface ResolveInboxIdeaOptions extends InboxLockOptions {
    root?: string;
    inboxPath?: string;
    id: string;
    promotedTo?: string;
    status?: InboxResolveTargetStatus;
    note?: string;
    resolvedAt?: string;
}
interface ResolveInboxIdeaResult {
    ok: true;
    action: 'resolve';
    previousStatus: InboxIdeaStatus;
    idea: InboxIdea;
    inboxPath: string;
    scaffoldTriggered: false;
    note: string;
}
interface RejectInboxIdeaOptions extends InboxLockOptions {
    root?: string;
    inboxPath?: string;
    id: string;
    note: string;
    rejectedAt?: string;
}
interface RejectInboxIdeaResult {
    ok: true;
    action: 'reject';
    previousStatus: InboxIdeaStatus;
    idea: InboxIdea;
    inboxPath: string;
    scaffoldTriggered: false;
    note: string;
}
interface AddInboxIdeaResult {
    ok: true;
    idea: InboxIdea;
    inboxPath: string;
    related: InboxMatchCandidate[];
    scaffoldTriggered: false;
    note: string;
}
interface ListInboxIdeasOptions {
    root?: string;
    inboxPath?: string;
    status?: string;
    tag?: string;
    limit?: number;
}
interface ListInboxIdeasResult {
    ok: true;
    inboxPath: string;
    total: number;
    ideas: InboxIdea[];
}
interface MatchInboxIdeaOptions {
    root?: string;
    inboxPath?: string;
    query: string;
    context?: string;
    limit?: number;
    minScore?: number;
    excludeIdeaId?: string;
}
interface MatchInboxIdeaResult {
    ok: true;
    query: string;
    scannedSources: number;
    related: InboxMatchCandidate[];
    scaffoldTriggered: false;
    note: string;
}
declare function resolveInboxFilePath(root?: string, inboxPath?: string): string;
declare function getInboxLockFilePath(inboxFilePath: string): string;
declare function withInboxFileLock<T>(inboxFilePath: string, fn: () => Promise<T>, options?: InboxLockOptions): Promise<T>;
declare function readInboxIdeasFile(inboxFilePath: string): Promise<InboxIdea[]>;
declare function addInboxIdea(options: AddInboxIdeaOptions): Promise<AddInboxIdeaResult>;
declare function resolveInboxIdea(options: ResolveInboxIdeaOptions): Promise<ResolveInboxIdeaResult>;
declare function rejectInboxIdea(options: RejectInboxIdeaOptions): Promise<RejectInboxIdeaResult>;
declare function listInboxIdeas(options?: ListInboxIdeasOptions): Promise<ListInboxIdeasResult>;
declare function matchInboxIdea(options: MatchInboxIdeaOptions): Promise<MatchInboxIdeaResult>;
declare function extractInformativeTerms(text: string): Set<string>;
declare function renderInboxAddMarkdown(result: AddInboxIdeaResult): string;
declare function renderInboxListMarkdown(result: ListInboxIdeasResult): string;
declare function renderInboxResolveMarkdown(result: ResolveInboxIdeaResult): string;
declare function renderInboxRejectMarkdown(result: RejectInboxIdeaResult): string;
declare function renderInboxMatchMarkdown(result: MatchInboxIdeaResult): string;

declare const GRAPH_PROVIDER_ID = "artifact-graph";
declare const GRAPH_PROVIDER_ENTRY = "check-professional";
declare const PROFESSIONAL_CONCLUSION_OBJECT = "professional-conclusion";
declare const GRAPH_DOMAIN_CODES: Readonly<{
    CLEAR: "GRAPH_CLEAR";
    FINDINGS: "GRAPH_FINDINGS";
    INCOMPLETE: "GRAPH_CHECK_INCOMPLETE";
    UNAVAILABLE: "GRAPH_CHECK_UNAVAILABLE";
}>;
type GraphDomainCode = typeof GRAPH_DOMAIN_CODES.CLEAR | typeof GRAPH_DOMAIN_CODES.FINDINGS | typeof GRAPH_DOMAIN_CODES.INCOMPLETE | typeof GRAPH_DOMAIN_CODES.UNAVAILABLE;
type ProofReadStatus = 'pass' | 'not_pass' | 'unavailable';
interface ProfessionalConclusion {
    schemaVersion: 1;
    kind: 'skill-family.professional-conclusion';
    provider: {
        id: string;
        version: string;
        entry: string;
    };
    subject: {
        ref: string;
        revision?: string;
    };
    scope: {
        checked: string[];
        limitations: string[];
    };
    outcome: {
        completion: 'complete' | 'partial' | 'not-performed';
        code: string;
        summary: string;
    };
    details?: Record<string, unknown>;
}
interface ProofReadResult {
    status: ProofReadStatus;
    reason: string;
    provider: {
        id?: string;
        version?: string;
        entry?: string;
    } | null;
    conclusion: ProfessionalConclusion | null;
}
interface CheckProfessionalOptions {
    root: string;
    conclusionOutput?: string;
}
interface CheckProfessionalResult {
    conclusion: ProfessionalConclusion;
    writeError?: string;
}
interface ReadProofOptions {
    proofRoot: string;
    proof: string;
}
declare function runCheckProfessional(options: CheckProfessionalOptions): Promise<CheckProfessionalResult>;
declare function runReadProof(options: ReadProofOptions): Promise<{
    result: ProofReadResult;
    exitCode: number;
}>;

/**
 * Review Result Protocol validator.
 *
 * Validates a JSON object against the review-result.schema.json constraints.
 * Does NOT use ajv or any JSON-schema library — pure deterministic checks
 * for zero-dependency CLI use.
 */
interface ValidationError {
    path: string;
    message: string;
}
interface ValidateReviewResultOptions {
    /**
     * 被审目标路径到期望内容 SHA-256 摘要（sha256:<64位十六进制> 或 64 位十六进制）的映射。
     * 传入时强制核对审阅结果中记录的目标摘要与审阅文件范围，拦截旧快照混入与条目串单；
     * 省略时保持纯协议结构与身份独立性校验。
     */
    expectedTargetDigests?: Record<string, string>;
    /**
     * 为 true（默认）时，若审阅结果绑定了 expectedTargetDigests 之外的其他目标路径，
     * 或 review.files 未覆盖期望目标，均判定为串单阻断。
     */
    strictScopeMatch?: boolean;
}
/**
 * 校验审阅结果对象是否符合 Review Result Protocol v1.0 契约；
 * 当提供 options.expectedTargetDigests 时，同步核对目标文件摘要防止串单。
 *
 * @param input - 待校验的已解析 JSON 对象（非原始字符串）。
 * @param options - 可选的目标摘要防串单核对配置。
 * @returns 校验错误数组；空数组表示通过。
 */
declare function validateReviewResult(input: unknown, options?: ValidateReviewResultOptions): ValidationError[];
declare function normalizeSha256Digest(raw: unknown): string | undefined;

/**
 * Review Result Protocol v1.0 — TypeScript types.
 *
 * Canonical schema: schemas/review-result.schema.json
 * These types are the programmatic equivalent; keep both in sync.
 */
type ReviewStatus = 'SUCCEEDED' | 'FAILED' | 'BLOCKED' | 'NEEDS_INPUT' | 'SKIPPED';
type ReviewDecision = 'PASS' | 'FAIL' | 'PASS_WITH_RESIDUAL_MINOR' | 'BLOCKED' | 'NEEDS_INPUT' | 'NOT_APPLICABLE';
type FindingSeverity = 'block' | 'warn' | 'info';
type FindingStatus = 'open' | 'resolved' | 'accepted' | 'superseded';
type ExecutorType = 'script' | 'worker' | 'agent' | 'manual' | 'cli';
interface FindingLocation {
    file?: string;
    line?: number;
    column?: number;
}
interface Finding {
    id: string;
    severity: FindingSeverity;
    category?: string;
    message: string;
    location?: FindingLocation;
    artifact_id?: string;
    evidence?: string;
    suggested_fix?: string;
    status?: FindingStatus;
    resolved_by?: string;
}
interface EvidenceObject {
    type: string;
    path: string;
    status?: string;
    decision?: string;
    summary?: string;
    command?: string;
    result?: string;
}
type Evidence = string | EvidenceObject;
interface Producer {
    executor: ExecutorType;
    name: string;
    skill?: string;
}
interface AcceptanceSourceResult {
    run_id: string;
    stage_id?: string;
    producer: Producer;
}
interface AcceptanceData {
    reviewer: Producer;
    source_result: AcceptanceSourceResult;
}
interface BatchDefinition {
    id: string;
    files: string[];
    chars?: number;
}
interface ReviewMetrics {
    files_reviewed?: number;
    files_scanned?: number;
    findings_count?: number;
    deterministic_findings_count?: number;
    semantic_findings_count?: number;
    block_count?: number;
    warn_count?: number;
    info_count?: number;
    resolved_count?: number;
    batch_count?: number;
    scenario_count?: number;
}
interface ReviewData {
    source_files?: string[];
    files?: string[];
    target_digests?: Record<string, string>;
    batches?: BatchDefinition[];
    metrics?: ReviewMetrics;
    findings?: Finding[];
    resolved_findings?: Finding[];
    repair_worker_needed?: boolean;
}
interface RepairValidation {
    command?: string;
    exit_code?: number;
    findings_remaining?: number;
}
interface RepairData {
    source_review_run_id?: string;
    source_review_stage_id?: string;
    findings_addressed?: Finding[];
    files_modified?: string[];
    validation_after_repair?: RepairValidation;
}
interface ReviewResult {
    schema_version: '1.0';
    run_id: string;
    stage_id?: string;
    attempt?: number;
    status: ReviewStatus;
    decision: ReviewDecision;
    summary: string;
    outputs?: string[];
    warnings?: string[];
    blocking_reason?: string | null;
    degradation?: string | null;
    producer?: Producer;
    acceptance?: AcceptanceData;
    evidence?: Evidence[];
    review?: ReviewData;
    repair?: RepairData;
}

interface ContractIdentity {
    /** Major identity (e.g., "artifact.e2e-test@1") */
    major: string;
    /** Authority namespace (e.g., "artifact", "project", "io.github.org") */
    authority: string;
    /** Namespace for ID resolution */
    namespace: string;
    /** Immutable revision digest (sha256:...) */
    revisionDigest: string;
    /** Machine-readable relation rules for this contract */
    relationRules?: Record<string, RelationRule>;
    /** Machine-readable semantic markers for this contract */
    semanticMarkers?: Record<string, SemanticMarker>;
}
interface RelationRule {
    /** Allowed target types for this relation kind */
    allowedTargetTypes: string[];
    /** Minimum cardinality (0 = optional) */
    min: number;
    /** Maximum cardinality */
    max: number;
    /** Anchor policy: "required", "optional", or "forbidden" */
    anchorPolicy: 'required' | 'optional' | 'forbidden';
}
interface SemanticMarker {
    /** Canonical JSON pointer to the semantic slot */
    jsonPointer: string;
    /** Markdown marker identifier (e.g., "scope", "system-boundary") */
    markdownMarker: string;
    /** Whether this marker is required */
    required: boolean;
}
interface ContractDefinition {
    identity: ContractIdentity;
    schema: ContractSchema;
    /** Raw schema content for digest computation */
    rawContent: string;
}
interface ContractSchema {
    $id: string;
    title: string;
    version: string;
    contractIdentity: ContractIdentity;
    type: string;
    required: string[];
    properties: Record<string, unknown>;
    definitions?: Record<string, unknown>;
    additionalProperties?: boolean;
}
declare const CONTRACT_ERROR_CODES: {
    /** Contract identity not found */
    readonly CONTRACT_NOT_FOUND: "CONTRACT_NOT_FOUND";
    /** Invalid contract identity format */
    readonly INVALID_IDENTITY: "INVALID_IDENTITY";
    /** Revision digest mismatch */
    readonly DIGEST_MISMATCH: "DIGEST_MISMATCH";
    /** Duplicate contract identity */
    readonly DUPLICATE_IDENTITY: "DUPLICATE_IDENTITY";
    /** Multiple active write contracts for same type */
    readonly MULTIPLE_ACTIVE_WRITE: "MULTIPLE_ACTIVE_WRITE";
    /** Unknown authority namespace */
    readonly UNKNOWN_AUTHORITY: "UNKNOWN_AUTHORITY";
    /** Namespace authority violation */
    readonly AUTHORITY_VIOLATION: "AUTHORITY_VIOLATION";
    /** Schema validation failed */
    readonly SCHEMA_VALIDATION_FAILED: "SCHEMA_VALIDATION_FAILED";
    /** Canonical IR normalization failed */
    readonly NORMALIZATION_FAILED: "NORMALIZATION_FAILED";
    /** Policy compatibility check failed */
    readonly POLICY_INCOMPATIBLE: "POLICY_INCOMPATIBLE";
    /** Legacy revision cannot be normalized */
    readonly LEGACY_NORMALIZATION_FAILED: "LEGACY_NORMALIZATION_FAILED";
    /** Canonical and legacy conflict */
    readonly CANONICAL_LEGACY_CONFLICT: "CANONICAL_LEGACY_CONFLICT";
    /** Relation rule violation */
    readonly RELATION_RULE_VIOLATION: "RELATION_RULE_VIOLATION";
    /** Relation rules missing in contract (fail closed) */
    readonly RELATION_RULES_MISSING: "RELATION_RULES_MISSING";
    /** Ambiguous revision — multiple revisions found, no unique active write */
    readonly AMBIGUOUS_REVISION: "AMBIGUOUS_REVISION";
    /** Invalid relation kind */
    readonly RELATION_INVALID_KIND: "RELATION_INVALID_KIND";
    /** Invalid relation target type */
    readonly RELATION_INVALID_TARGET_TYPE: "RELATION_INVALID_TARGET_TYPE";
    /** Relation below minimum cardinality */
    readonly RELATION_BELOW_MIN: "RELATION_BELOW_MIN";
    /** Relation above maximum cardinality */
    readonly RELATION_ABOVE_MAX: "RELATION_ABOVE_MAX";
    /** Missing required anchor */
    readonly RELATION_MISSING_ANCHOR: "RELATION_MISSING_ANCHOR";
    /** Forbidden anchor present */
    readonly RELATION_FORBIDDEN_ANCHOR: "RELATION_FORBIDDEN_ANCHOR";
    /** Missing required semantic marker */
    readonly MARKER_MISSING: "MARKER_MISSING";
    /** Duplicate semantic marker */
    readonly MARKER_DUPLICATE: "MARKER_DUPLICATE";
    /** Unknown semantic marker */
    readonly MARKER_UNKNOWN: "MARKER_UNKNOWN";
};
type ContractErrorCode = typeof CONTRACT_ERROR_CODES[keyof typeof CONTRACT_ERROR_CODES];
declare class ContractError extends Error {
    readonly code: ContractErrorCode;
    readonly details?: Record<string, unknown> | undefined;
    constructor(code: ContractErrorCode, message: string, details?: Record<string, unknown> | undefined);
}
/**
 * Check if a namespace is official (artifact or artifact.*)
 */
declare function isOfficialNamespace(namespace: string): boolean;
/**
 * Validate namespace authority
 * - Official namespace (artifact.*) can only be used by official contracts
 * - Third-party must use their own authority (e.g., io.github.org.*)
 * - Project contracts use project.<project-id>.*
 */
declare function validateNamespaceAuthority(identity: ContractIdentity, expectedAuthority?: string): void;
/**
 * Compute immutable revision digest for contract content.
 * Uses SHA-256 on canonicalized content (revisionDigest field excluded).
 */
declare function computeRevisionDigest(content: string): string;
/**
 * Verify that content matches expected digest
 */
declare function verifyDigest(content: string, expectedDigest: string): boolean;
interface ContractRegistryEntry {
    contract: ContractDefinition;
    isActive: boolean;
    isWriteTarget: boolean;
    loadedAt: string;
}
declare class ContractRegistry {
    private contracts;
    private typeToActiveWrite;
    private majorToContracts;
    /**
     * Register a contract
     * @throws ContractError if duplicate identity or multiple active write contracts
     */
    register(contract: ContractDefinition, options?: {
        isActive?: boolean;
        isWriteTarget?: boolean;
    }): void;
    /**
     * Resolve by major identity. Multiple revisions require a unique active write
     * revision; insertion order is never a resolution policy.
     */
    get(major: string): ContractDefinition | undefined;
    /**
     * Get contract by major identity and digest
     */
    getByMajorAndDigest(major: string, digest: string): ContractDefinition | undefined;
    /**
     * Get all contracts for a major identity
     */
    getByMajor(major: string): ContractDefinition[];
    /**
     * Get active write contract for a type
     */
    getActiveWriteContract(typePrefix: string): ContractDefinition | undefined;
    /**
     * List all registered contracts
     */
    list(): ContractRegistryEntry[];
    /**
     * Check if a contract is registered by major identity
     */
    has(major: string): boolean;
    /**
     * Check if a contract is registered by major identity and digest
     */
    hasByMajorAndDigest(major: string, digest: string): boolean;
}
interface CanonicalIR {
    /** Artifact type */
    type: string;
    /** Artifact ID */
    id: string;
    /** Contract major identity used */
    contractMajor: string;
    /** Contract revision digest */
    contractDigest: string;
    /** Normalized canonical data */
    canonical: Record<string, unknown>;
    /** Source revision (legacy or canonical) */
    sourceRevision: 'canonical' | 'legacy';
    /** Normalization warnings */
    warnings: string[];
}
interface NormalizationError {
    code: string;
    path: string;
    message: string;
}
interface NormalizationResult {
    success: boolean;
    ir?: CanonicalIR;
    errors: NormalizationError[];
    warnings: string[];
}
interface LegacyFieldMapping {
    /** Legacy field name */
    legacy: string;
    /** Canonical field name */
    canonical: string;
    /** Transform function (optional) */
    transform?: (value: unknown) => unknown;
    /** Whether field is required in canonical */
    required?: boolean;
}
interface NormalizerConfig {
    /** Contract identity this normalizer targets */
    contractMajor: string;
    /** Field mappings from legacy to canonical */
    fieldMappings: LegacyFieldMapping[];
    /** Validation function for canonical form */
    validate?: (canonical: Record<string, unknown>) => string[];
}
/**
 * Normalize data to canonical IR.
 * Handles:
 * - Pure canonical input: returns sourceRevision: 'canonical'
 * - Pure legacy input: maps to canonical, returns sourceRevision: 'legacy'
 * - Mixed input: detects canonical/legacy conflicts
 */
declare function normalizeToCanonical(legacyData: Record<string, unknown>, config: NormalizerConfig, contract: ContractDefinition): NormalizationResult;
interface ProjectPolicy {
    /** Policy identity */
    id: string;
    /** Base contract this policy tightens */
    baseContractMajor: string;
    /** Additional required fields */
    additionalRequired?: string[];
    /** Restricted enum values (subset of base) */
    restrictedEnums?: Record<string, unknown[]>;
    /** Minimum cardinality overrides */
    minCardinality?: Record<string, number>;
    /** Maximum cardinality overrides */
    maxCardinality?: Record<string, number>;
    /** Additional constraints */
    constraints?: Record<string, unknown>;
}
interface PolicyCompatibilityResult {
    compatible: boolean;
    errors: string[];
    warnings: string[];
}
/**
 * Validate that project policy only tightens (never loosens) base contract.
 * - Arrays use minItems/maxItems; numbers use minimum/maximum.
 * - Enum restrictions must be subsets of base enum.
 * - Unimplemented constraints are rejected (fail-closed).
 */
declare function validatePolicyCompatibility(policy: ProjectPolicy, baseContract: ContractDefinition): PolicyCompatibilityResult;
interface LoadContractOptions {
    /** Expected authority (optional, for validation) */
    expectedAuthority?: string;
}
/**
 * Load contract from JSON file.
 * Digest verification is always on (fail-closed) — no bypass option.
 */
declare function loadContract(contractPath: string, options?: LoadContractOptions): Promise<ContractDefinition>;
/**
 * Load all contracts from a directory.
 * Fails closed: if ANY contract is invalid, the entire load fails.
 */
declare function loadContractsFromDirectory(contractsDir: string, options?: LoadContractOptions): Promise<ContractDefinition[]>;
interface SchemaValidationResult {
    valid: boolean;
    errors: string[];
}
/**
 * Validate data against a contract schema using AJV.
 * AJV is a runtime dependency — if unavailable, validation fails closed.
 */
declare function validateContractAgainstSchema(data: unknown, contract: ContractDefinition): SchemaValidationResult;
declare const E2E_NORMALIZER_CONFIG: NormalizerConfig;
/**
 * Normalize a legacy E2E artifact to canonical IR.
 * The legacy format has flat fields (id, title, status, scope as string, etc.)
 * while the canonical format uses nested objects (metadata.id, scope.business_goal, etc.)
 * Requires explicit contract — no default identity fallback.
 */
declare function normalizeE2eLegacyArtifact(legacyData: Record<string, unknown>, contract: ContractDefinition): NormalizationResult;
interface ContractCatalogEntry {
    identity: ContractIdentity;
    contract: ContractDefinition;
}
/**
 * Machine-readable contract catalog.
 * Lists, resolves and explains registered contracts.
 * Uses (major, digest) as revision key for multi-revision support.
 */
declare class ContractCatalog {
    private contracts;
    private majorToContracts;
    private majorToActiveWrite;
    /**
     * Add a contract to the catalog
     * @throws ContractError if duplicate identity
     */
    add(contract: ContractDefinition, options?: {
        isActive?: boolean;
        isWriteTarget?: boolean;
    }): void;
    /**
     * Resolve a contract by major identity.
     * - 0 entries: returns undefined
     * - 1 entry: returns it
     * - multiple: if there's a unique active write, returns it; otherwise throws AMBIGUOUS_REVISION
     */
    resolve(major: string): ContractDefinition | undefined;
    /**
     * Resolve a contract by major identity and exact digest
     */
    resolveByDigest(major: string, digest: string): ContractDefinition | undefined;
    /**
     * List all catalog entries (all revisions)
     */
    list(): ContractCatalogEntry[];
    /**
     * Get catalog as JSON-serializable object (all revisions)
     */
    toJSON(): Record<string, unknown>;
}
/**
 * Load contract catalog from a contracts directory
 */
declare function loadContractCatalog(contractsDir: string, options?: LoadContractOptions): Promise<ContractCatalog>;

/**
 * Mechanism-only boundary for the adopted `foundation.harness.file-set-recovery`
 * capability. This file builds the frozen Foundation request from a plan 1.1 and
 * projects the closed mechanism result back into domain language. It owns no
 * plan semantics: every field it sends is a value the planner already froze.
 */
/** Fixed in-root recovery directory; Foundation never creates it. */
declare const RESTRUCTURE_RECOVERY_REL_PATH = ".foundation-file-apply";
/** Journal directory the maintenance observation must describe. */
declare const RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH = ".foundation-file-apply/journal";
/** Real-directory mode Foundation requires for the mechanism root. */
declare const RESTRUCTURE_RECOVERY_ROOT_MODE = 448;
/** Runtime the qualification below is restricted to. */
declare const RESTRUCTURE_QUALIFIED_PLATFORM = "darwin";
declare const RESTRUCTURE_QUALIFIED_ARCH = "arm64";
declare const RESTRUCTURE_QUALIFIED_FILESYSTEM = "apfs";
declare const FOUNDATION_PACKAGE_NAME = "skill-family-harness-node";
/** Published contracts package; the mechanism result is judged against it. */
declare const CONTRACTS_PACKAGE_NAME = "skill-family-contracts";
/** Published result object this adapter judges every returned document with. */
declare const FILE_SET_RESULT_OBJECT = "file-set-result";
type FoundationModule = typeof skill_family_harness_node;
/**
 * Loaded through native asynchronous `import()` because the adopted package is
 * ESM-only. The module is never bundled into this project.
 */
declare function loadFoundationModule(): Promise<FoundationModule>;
/**
 * Every mechanism result is judged against the published `file-set-result`
 * schema before it is read. The local declaration file only fixes the compile
 * boundary; this runtime check is what keeps it from becoming a second contract
 * or from silently widening what counts as a usable result.
 */
declare function verifyMechanismResult(result: unknown): Promise<RestructureResult<FoundationFileSetResult>>;
/** Raw digest of a candidate's exact UTF-8 bytes; never a string substitution. */
declare function candidateByteDigest(content: string | null): string;
interface RestructureMechanismQualification {
    /** Canonical absolute real root used for both the binding and the request. */
    root: string;
    filesystem: typeof RESTRUCTURE_QUALIFIED_FILESYSTEM;
}
/** Canonical absolute real path of an existing real directory. */
declare function resolveRealRoot(root: string): Promise<RestructureResult<string>>;
/**
 * Real-apply qualification. `inspect` and `plan` never call this, so an
 * unsupported host keeps its read-only capability.
 */
declare function qualifyRestructureMechanism(root: string): Promise<RestructureResult<RestructureMechanismQualification>>;
interface RestructureMechanismRootOptions {
    /** `apply` may create the mechanism root; `recover`/`prune-recovery` only read it. */
    create: boolean;
}
/**
 * The mechanism root is a real directory with mode 0700 that Foundation never
 * creates itself. An existing symlink, non-directory or differently masked
 * entry is refused instead of repaired.
 */
declare function ensureRestructureMechanismRoot(canonicalRoot: string, options: RestructureMechanismRootOptions): Promise<RestructureResult<string>>;
declare function createRestructureRootBinding(canonicalRoot: string): Promise<RestructureResult<FoundationFilesystemRootBinding>>;
/**
 * Builds the frozen `applyFileSet` request from a plan 1.1. Fixed fields are
 * literal: the in-root recovery directory, adjacent staging, the APFS
 * filesystem, and the cooperative-writer premise.
 */
declare function buildFileSetApplyRequest(canonicalRoot: string, plan: RestructurePlan): Promise<RestructureResult<FoundationFileSetApplyRequest>>;
/** Closed validation callback input; only `root`, `operationId` and `signal` are read. */
type RestructureValidationCallback = (input: {
    root: string;
    operationId: string;
    signal: AbortSignal;
}) => Promise<{
    passed: boolean;
}> | {
    passed: boolean;
};
interface RestructureFileSetApplyOptions {
    validate: RestructureValidationCallback;
}
declare function applyRestructureFileSet(canonicalRoot: string, plan: RestructurePlan, options: RestructureFileSetApplyOptions): Promise<RestructureResult<FoundationFileSetResult>>;
/**
 * Reads the maintenance observation of the fixed in-root journal. The program
 * never assumes other participants have stopped: the operator's confirmations
 * are inputs, and this call only records what the journal currently shows.
 */
declare function observeRestructureJournal(canonicalRoot: string): Promise<RestructureResult<FoundationStateStoreRecoveryObservation>>;
interface RestructureMaintenanceOptions {
    /** Stronger than the cooperative-writer premise; both are operator statements. */
    allParticipantsStopped: boolean;
    exclusiveMaintenance: boolean;
}
declare function recoverRestructureFileSet(canonicalRoot: string, plan: RestructurePlan, options: RestructureMaintenanceOptions): Promise<RestructureResult<FoundationFileSetResult>>;
declare function pruneRestructureFileSet(canonicalRoot: string, plan: RestructurePlan, options: RestructureMaintenanceOptions): Promise<RestructureResult<FoundationFileSetResult>>;
interface RestructureMechanismProjection {
    /** The mechanism result, reproduced field for field. */
    foundation: FoundationFileSetResult;
    /** Canonical absolute path of the persisted plan document this call consumed. */
    planPath: string;
    /** Digest of the exact plan document bytes; the document is never deleted here. */
    planDigest: string;
    operation: FoundationFileSetResult['operation'];
    outcome: FoundationFileSetOutcome;
    preflight: FoundationFileSetResult['preflight'];
    businessWrite: FoundationFileSetResult['businessWrite'];
    validation: FoundationFileSetValidation;
    /** Rendered exactly as the contract names it, e.g. `validation.incomplete/invalid-result`. */
    validationState: string;
    recovery: FoundationFileSetResult['recovery'];
    paths: FoundationFileSetPathResult[];
    errors: FoundationFileSetResult['errors'];
    materialPath: string;
    errorKinds: FoundationFileSetErrorKind[];
    /** Domain reading of the mechanism facts, added next to them. */
    code: string;
    message: string;
    /** Only the unconditional success described by the migration contract is `true`. */
    ok: boolean;
    /** Whether the same plan may still be sent to `apply`. */
    rerunApplyPermitted: boolean;
}
/**
 * Adds the domain reading to an untouched mechanism result. `commit-unconfirmed`,
 * `recovery-required` and per-path `unknown` are never flattened into success.
 */
declare function projectRestructureFileSetResult(result: FoundationFileSetResult, planPath?: string, planDigest?: string): RestructureMechanismProjection;

interface RestructureFinding {
    code: string;
    message: string;
    path?: string;
    line?: number;
}
/**
 * Plan document version accepted by apply, recover, and prune-recovery.
 * An older plan document is refused before any mechanism call.
 */
declare const RESTRUCTURE_PLAN_SCHEMA_VERSION = "1.1";
/** Fixed write-then-verify budget that apply hands to the adopted mechanism. */
declare const RESTRUCTURE_VALIDATION_TIMEOUT_MS = 30000;
/** Maximum number of file operations in one plan. */
declare const RESTRUCTURE_MAX_OPERATIONS = 1024;
/** Maximum combined original and new bytes in one plan (256 MiB). */
declare const RESTRUCTURE_MAX_TOTAL_BYTES: number;
interface FileSnapshot {
    path: string;
    exists: boolean;
    sha256: string | null;
    size: number;
    /** POSIX permission bits of a regular file; null when the path does not exist. */
    mode: number | null;
}
interface RestructureRequestSource {
    type: string;
    id: string;
    path?: string;
}
interface RestructureRequest {
    schema_version: '1.0';
    operation: 'record-split' | 'identity-split' | 'move-renumber';
    sources: RestructureRequestSource[];
    allowed_output_paths: string[];
    numbering_policy?: {
        mode: 'explicit' | 'configured-next-available';
        range?: string;
    };
}
interface SourceSpan {
    path: string;
    start_byte: number;
    end_byte: number;
    sha256: string;
}
interface RelationOccurrence {
    from: string;
    to: string;
    kind: string;
    source: string;
    source_path: string;
    source_line: number;
    occurrence: number;
}
interface RestructureInspectionSource {
    type: string;
    id: string;
    uid: string;
    path: string;
    title: string;
    snapshot: FileSnapshot;
    record_span?: SourceSpan;
    content?: string;
    surrounding_spans: Array<SourceSpan & {
        content: string;
    }>;
    acceptance_criteria: string[];
    incoming_relations: RelationOccurrence[];
    outgoing_relations: RelationOccurrence[];
}
interface RestructureInspection {
    schema_version: '1.0';
    request: RestructureRequest;
    request_digest: string;
    config_snapshot: FileSnapshot;
    sources: RestructureInspectionSource[];
    affected_files: FileSnapshot[];
    relation_occurrences: RelationOccurrence[];
    blockers: RestructureFinding[];
    unresolved: RestructureFinding[];
    mapping_template: Record<string, unknown>;
}
interface MappingSource {
    type: string;
    id: string;
    path: string;
    snapshot: FileSnapshot;
    disposition: 'preserved' | 'retired';
}
interface MappingTarget {
    key: string;
    type: string;
    id: string;
    path: string;
    snapshot: FileSnapshot;
}
interface ContentMove {
    id: string;
    source: SourceSpan;
    target: {
        path: string;
        order: number;
        mode: 'move' | 'copy';
        separator?: string;
    };
}
interface IdentityMapEntry {
    source_type: string;
    source_id: string;
    target_keys: string[];
    source_disposition: 'preserved' | 'retired';
}
interface CriterionMapEntry {
    source_feature: string;
    source_criterion: string;
    targets: Array<{
        feature: string;
        criterion: string;
    }>;
}
interface RelationMapEntry {
    occurrence: RelationOccurrence;
    targets: Array<{
        from: string;
        to: string;
        kind: string;
    }>;
    basis: string;
}
interface ProseEdit {
    source: SourceSpan;
    target_path: string;
    old_text: string;
    new_text: string;
    reason: string;
}
interface FileHeader {
    path: string;
    content: string;
    affected_records: string[];
}
interface RestructureMapping {
    schema_version: '1.0';
    request: RestructureRequest;
    request_digest: string;
    config_snapshot: FileSnapshot;
    sources: MappingSource[];
    targets: MappingTarget[];
    content_moves: ContentMove[];
    identity_map: IdentityMapEntry[];
    criterion_map: CriterionMapEntry[];
    relation_map: RelationMapEntry[];
    prose_edits: ProseEdit[];
    file_headers: FileHeader[];
    unresolved: RestructureFinding[];
}
interface RestructureCandidate {
    path: string;
    action: 'create' | 'replace' | 'delete';
    content: string | null;
    sha256: string | null;
    /** replace keeps the original mode, delete is null, create uses the planning umask. */
    mode: number | null;
    original: FileSnapshot;
    diff: string;
}
interface RestructurePlan {
    schema_version: '1.1';
    /** Fresh UUID v4 for this planning run; one plan, one mechanism operation identity. */
    operation_id: string;
    /** Fixed domain validation budget forwarded by apply. */
    validation_timeout_ms: number;
    request_digest: string;
    mapping_digest: string;
    config_snapshot: FileSnapshot;
    input_snapshots: FileSnapshot[];
    candidates: RestructureCandidate[];
    graph_diff: {
        added_nodes: string[];
        removed_nodes: string[];
        added_edges: string[];
        removed_edges: string[];
    };
    validation: {
        blockers: RestructureFinding[];
        unresolved: RestructureFinding[];
        candidate_issues: ValidationIssue[];
        consumer_candidates: Array<{
            path: string;
            line: number;
            reference: string;
        }>;
    };
    applicable: boolean;
}
type RestructureResult<T> = {
    ok: true;
    data: T;
} | {
    ok: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
};
declare function digestRestructureValue(value: unknown): string;
declare function inspectRestructure(root: string, input: unknown): Promise<RestructureResult<RestructureInspection>>;
/** Mode that a create operation freezes from the planning process umask. */
declare function createModeForUmask(umask: number): number;
/** Current planning process umask, limited to the POSIX permission bits. */
declare function planningUmask(): number;
/**
 * One file operation as the adopted mechanism sees it. Every field is a fact
 * already derived by the planner; the boundary rules below are their only
 * definition.
 */
interface RestructureOperationBoundary {
    path: string;
    action: 'create' | 'replace' | 'delete';
    original_exists: boolean;
    original_mode: number | null;
    original_bytes: number;
    new_bytes: number;
    mode: number | null;
    parent_exists: boolean;
    parent_device: number | null;
    root_device: number;
}
interface RestructureBoundaryLimits {
    max_operations: number;
    max_total_bytes: number;
    umask: number;
    /**
     * `plan` (default) checks the planning rule that a create carries exactly the
     * mode derived from the planning umask. `apply` checks the runtime rule
     * instead: the mode already frozen in the plan must stay usable by the
     * applying process, so it can only be required to keep the owner-read bit,
     * carry no setuid/setgid/sticky bits, and survive the current umask.
     */
    mode_contract?: 'plan' | 'apply';
}
/**
 * Foundation preconditions that a plan must satisfy before apply/recover/prune:
 * operation count, combined capacity, parent directory presence and filesystem,
 * and the frozen POSIX modes. Zero operations is a no-op plan and is blocked.
 */
declare function restructureBoundaryFindings(operations: RestructureOperationBoundary[], limits: RestructureBoundaryLimits): RestructureFinding[];
declare function planRestructure(root: string, input: unknown): Promise<RestructureResult<RestructurePlan>>;
type RestructurePlanOperation = 'apply' | 'recover' | 'prune-recovery';
/**
 * Single acceptance gate for a persisted plan document. apply, recover, and
 * prune-recovery all consume the same plan contract, so a plan written before
 * 1.1 is refused here before any mechanism call.
 */
declare function gateRestructureOperationPlan(operation: RestructurePlanOperation, plan: unknown): Promise<RestructureResult<RestructurePlan>>;
/**
 * A plan document that already exists on disk. Apply, recover, and
 * prune-recovery all read this same document, so one plan keeps one mechanism
 * operation identity. The document is never written, copied or deleted here.
 */
interface RestructurePlanDocument {
    /** Absolute path the operator supplied. */
    path: string;
    /** Canonical absolute real path of that document. */
    realPath: string;
    /** Digest of the exact bytes read from the document. */
    digest: string;
    root: string;
    plan: RestructurePlan;
}
/**
 * Read-only revalidation of the file set that Foundation has just written. The
 * callback consumes only `{ root, operationId, signal }` and returns only the
 * closed object `{ passed: true }` or `{ passed: false }`. It re-scans the
 * graph, compares the plan's frozen identity and edge differences, refuses any
 * graph error the reviewed candidate issues did not already contain, and
 * refuses consumer candidates the plan never listed. An unexpected failure is
 * left to propagate so Foundation keeps the original incomplete/exception
 * reason instead of reporting a plain validation failure.
 *
 * `excludedConsumerPaths` carries the root-relative path of the operation's own
 * persisted plan document. That document names the candidate paths verbatim, so
 * without this exclusion it would be counted as an unplanned consumer of every
 * reference the reviewed plan already carries, and a plan persisted anywhere
 * inside the project root except a scan-skipped directory would roll its own
 * apply back. The exclusion is exact: it removes that one path and no other.
 */
declare function createRestructureValidationCallback(plan: RestructurePlan, excludedConsumerPaths?: Iterable<string>): RestructureValidationCallback;
interface RestructureApplyInput {
    root: string;
    /** Path of the plan document the operator already persisted. */
    planPath: string;
    /** Explicit cooperative-writer premise; this program never assumes it. */
    confirmCooperativeWriters: boolean;
}
declare function applyRestructure(input: RestructureApplyInput): Promise<RestructureResult<RestructureMechanismProjection>>;
interface RestructureRecoveryInput {
    root: string;
    /** Path of the same plan document that the apply call consumed. */
    planPath: string;
    /** Operator statement that every other participant has stopped. */
    allParticipantsStopped: boolean;
    /** Operator statement that an exclusive maintenance interval is in force. */
    exclusiveMaintenance: boolean;
}
declare function recoverRestructure(input: RestructureRecoveryInput): Promise<RestructureResult<RestructureMechanismProjection>>;
interface RestructurePruneInput {
    root: string;
    /** Path of the same plan document that the apply call consumed. */
    planPath: string;
    /** Explicit cooperative-writer premise for the ordinary cleanup path. */
    confirmCooperativeWriters: boolean;
    /** Required together with `exclusiveMaintenance` for a fault takeover. */
    allParticipantsStopped: boolean;
    exclusiveMaintenance: boolean;
}
declare function pruneRestructureRecovery(input: RestructurePruneInput): Promise<RestructureResult<RestructureMechanismProjection>>;

interface ByteRange {
    startByte: number;
    endByte: number;
}
interface RecordBoundaryResult {
    range?: ByteRange;
    blockers: Array<{
        code: string;
        message: string;
        path: string;
        line: number;
    }>;
}
declare function markdownRecordHeadings(raw: string, type: string): Array<{
    id: string;
    line: number;
}>;
declare function locateSoftwareRecord(raw: string, node: ArtifactNode, nodesInFile: ArtifactNode[]): RecordBoundaryResult;
declare function replaceSoftwareHeader(raw: string, header: string): string;

declare const PORTFOLIO_ALLOCATIONS_PATH = "artifacts/portfolio-allocations.json";
declare const UPSTREAM_BINDINGS_PATH = "artifacts/upstream-bindings.json";
type BidirectionalAlignmentSeverity = 'error' | 'warning' | 'info';
type PortfolioDisposition = 'allocated' | 'deferred' | 'merged' | 'abandoned';
type PortfolioSatisfactionStatus = 'not_applicable' | 'partially_allocated' | 'allocated_in_progress' | 'traceability_locked' | 'verified_satisfied';
interface PortfolioAllocationEntry {
    targetRepo: string;
    targetUid: string;
    targetPath: string;
    targetDigest: string;
    coverageRole?: string;
    readonlyTarget?: boolean;
    verifiedReceiptPath?: string;
    allocationStatus?: 'active' | 'absorbed' | string;
    absorbedBy?: string;
}
interface PortfolioAllocationItem {
    sourceUid: string;
    sourcePath: string;
    sourceDigest: string;
    title?: string;
    disposition: PortfolioDisposition | string;
    dispositionNote?: string;
    mergedInto?: string | null;
    remainingScope?: string[];
    allocations?: PortfolioAllocationEntry[];
}
interface PortfolioAllocationsFile {
    schemaVersion: '1.0';
    portfolioId?: string;
    title?: string;
    items: PortfolioAllocationItem[];
}
interface UpstreamBindingEntry {
    localUid: string;
    localPath: string;
    localDigest: string;
    upstreamUid: string;
    upstreamPath: string;
    upstreamDigest: string;
}
interface UpstreamBindingsFile {
    schemaVersion: '1.0';
    upstreamPortfolio: string;
    bindings: UpstreamBindingEntry[];
}
interface BidirectionalAlignmentIssue {
    code: string;
    layer: 'intra-repo' | 'portfolio' | 'child-upstream';
    severity: BidirectionalAlignmentSeverity;
    message: string;
    remediation: string[];
    file?: string;
    uid?: string;
    targetRepo?: string;
    targetUid?: string;
    edgeId?: string;
    expectedDigest?: string;
    actualDigest?: string;
}
interface PortfolioAllocationCheckDetail {
    targetRepo: string;
    targetUid: string;
    targetPath: string;
    readonlyTarget: boolean;
    allocationStatus?: string;
    absorbedBy?: string;
    targetRepoReachable: boolean;
    satisfied: boolean;
    traceabilityLocked?: boolean;
    hasFreshImplementsLock: boolean;
    hasFreshVerifiesLock: boolean;
    verifiedReceiptValid?: boolean;
    executionReceiptValid?: boolean;
}
interface PortfolioItemEvaluation {
    sourceUid: string;
    sourcePath: string;
    title?: string;
    disposition: string;
    computedSatisfaction: PortfolioSatisfactionStatus;
    remainingScope: string[];
    allocationsCount: number;
    verifiedAllocationsCount: number;
    traceabilityLockedAllocationsCount: number;
    issues: BidirectionalAlignmentIssue[];
    allocations: PortfolioAllocationCheckDetail[];
}
interface BidirectionalAlignmentAuditResult {
    schemaVersion: '1.0';
    root: string;
    ok: boolean;
    strict: boolean;
    modes: {
        intraRepo: boolean;
        portfolio: boolean;
        childProject: boolean;
    };
    intraRepo: {
        graphErrorCount: number;
        totalLocks: number;
        freshLocks: number;
        implementsLocksCount: number;
        verifiesLocksCount: number;
        implementationSurfaceChecked: boolean;
        matchedEntries: string[];
        unclaimedEntries: string[];
    };
    portfolio?: {
        filePath: string;
        portfolioId?: string;
        title?: string;
        totalItems: number;
        satisfactionSummary: Record<PortfolioSatisfactionStatus, number>;
        items: PortfolioItemEvaluation[];
    };
    childProject?: {
        filePath: string;
        upstreamPortfolio: string;
        resolvedPortfolioRoot?: string;
        upstreamReachable: boolean;
        totalBindings: number;
        matchedBindings: number;
    };
    issues: BidirectionalAlignmentIssue[];
    summary: {
        totalIssues: number;
        errorCount: number;
        warningCount: number;
    };
}
interface AlignmentAuditOptions {
    portfolioRoot?: string;
    strict?: boolean;
}
interface AlignmentLockOptions {
    portfolioRoot?: string;
}
interface RefreshBidirectionalAlignmentResult {
    schemaVersion: '1.0';
    root: string;
    ok: boolean;
    updatedFiles: string[];
    refreshedAllocations: number;
    refreshedBindings: number;
    skipped: Array<{
        scope: 'portfolio' | 'child-upstream';
        uid: string;
        reason: string;
    }>;
    issues: BidirectionalAlignmentIssue[];
}
declare function auditBidirectionalAlignment(root: string, opts?: AlignmentAuditOptions): Promise<BidirectionalAlignmentAuditResult>;
declare function refreshBidirectionalAlignmentLocks(root: string, opts?: AlignmentLockOptions): Promise<RefreshBidirectionalAlignmentResult>;
declare function renderBidirectionalAlignmentAuditMarkdown(result: BidirectionalAlignmentAuditResult): string;
declare function renderBidirectionalAlignmentLockMarkdown(result: RefreshBidirectionalAlignmentResult): string;

type CompletenessDimension = 'value' | 'ontology' | 'epistemology' | 'methodology';
declare const ALL_COMPLETENESS_DIMENSIONS: readonly CompletenessDimension[];
type SkillBindingSurface = 'skill' | 'skill-family' | 'web-ui' | 'api' | 'cli' | 'desktop' | 'portfolio' | 'general';
interface ProfileSelectionSignalObject {
    id: string;
    label: string;
    keywords: string[];
    recommendedTier?: string;
    weight?: number;
}
type ProfileSelectionSignal = string | ProfileSelectionSignalObject;
interface ProfileArtifactNode {
    type: string;
    displayName: string;
    dimension: CompletenessDimension;
    required: boolean;
    description?: string;
    format?: 'markdown' | 'json' | 'yaml';
    idField?: string;
    idPatterns?: string[];
    defaultPaths?: string[];
}
interface ProfileAllowedEdge {
    from: string;
    to: string;
    kind: string;
    description?: string;
}
interface SkillBindingRef {
    skillFamily: string;
    entry: string;
    surface?: SkillBindingSurface;
    condition?: string;
    purpose?: string;
}
interface ProfileSkillBindings {
    generate: SkillBindingRef[];
    deterministicCheck: SkillBindingRef[];
    independentReview: SkillBindingRef[];
    test: SkillBindingRef[];
    release: SkillBindingRef[];
    optionalAddons?: SkillBindingRef[];
}
interface ProfileConditionalNode {
    type: string;
    condition: string;
}
interface ProfileTierDefinition {
    title: string;
    summary: string;
    extendsTier?: string;
    extendsPack?: string;
    includedNodes: string[];
    manualConfirmations?: string[];
    conditionalNodes?: ProfileConditionalNode[];
    skillBindings?: Partial<ProfileSkillBindings>;
    exitGates?: string[];
}
interface ForbiddenSkillRule {
    skillFamily: string;
    surface: SkillBindingSurface;
    reason: string;
}
interface ProfileExitGate {
    id: string;
    title: string;
    check: string;
    blocking: boolean;
}
interface ProfilePack {
    schemaVersion: '1.0';
    id: string;
    version: string;
    title: string;
    summary: string;
    defaultTier?: string;
    selectionSignals: ProfileSelectionSignal[];
    tiers: Record<string, ProfileTierDefinition>;
    artifactNodes: ProfileArtifactNode[];
    allowedEdges: ProfileAllowedEdge[];
    skillBindings: ProfileSkillBindings;
    forbiddenSkills?: ForbiddenSkillRule[];
    exitGates: ProfileExitGate[];
}
interface DimensionCompletenessReport {
    complete: boolean;
    coveredDimensions: CompletenessDimension[];
    missingDimensions: CompletenessDimension[];
    byDimension: Record<CompletenessDimension, ProfileArtifactNode[]>;
    warnings: string[];
}
interface ExplainedProfilePack {
    packId: string;
    version: string;
    title: string;
    summary: string;
    tier: string;
    tierTitle: string;
    tierSummary: string;
    inheritanceChain: string[];
    manualConfirmations: string[];
    artifactNodes: ProfileArtifactNode[];
    conditionalNodes: ProfileConditionalNode[];
    allowedEdges: ProfileAllowedEdge[];
    skillBindings: ProfileSkillBindings;
    surfaceTestRouting: Record<string, SkillBindingRef[]>;
    forbiddenSkills: ForbiddenSkillRule[];
    exitGates: ProfileExitGate[];
    completeness: DimensionCompletenessReport;
}
interface ComposedProfilePack {
    schemaVersion: '1.0';
    specs: string[];
    packs: Array<{
        id: string;
        version: string;
        tier: string;
        title: string;
    }>;
    inheritanceChains: Record<string, string[]>;
    artifactNodes: ProfileArtifactNode[];
    conditionalNodes: ProfileConditionalNode[];
    allowedEdges: ProfileAllowedEdge[];
    skillBindings: ProfileSkillBindings;
    surfaceTestRouting: Record<string, SkillBindingRef[]>;
    forbiddenSkills: ForbiddenSkillRule[];
    exitGates: ProfileExitGate[];
    completeness: DimensionCompletenessReport;
}
interface ProfileWizardAnswers {
    text?: string;
    keywords?: string[];
    projectShapes?: string[];
    goals?: string[];
    hasWebUi?: boolean;
    hasApi?: boolean;
    hasCli?: boolean;
    hasDesktop?: boolean;
    hasSkill?: boolean;
    isMultiHostSkillFamily?: boolean;
    isMultiRepoPortfolio?: boolean;
    needsProcessModeling?: boolean;
    needsCostModeling?: boolean;
    complexity?: 'lightweight' | 'standard' | 'enterprise';
}
interface ProfileMatchResult {
    packId: string;
    tier: string;
    packTitle: string;
    tierTitle: string;
    score: number;
    matchedSignals: string[];
    recommendedAddons: string[];
    reason: string;
}
type ProfilePackErrorCode = 'PROFILE_SCHEMA_INVALID' | 'PROFILE_DUPLICATE_ID' | 'PROFILE_NOT_FOUND' | 'PROFILE_TIER_NOT_FOUND' | 'PROFILE_INHERITANCE_CYCLE' | 'PROFILE_NODE_UNDEFINED' | 'PROFILE_NODE_DIMENSION_CONFLICT' | 'PROFILE_NODE_CONTRACT_CONFLICT' | 'PROFILE_SKILL_CONFLICT' | 'PROFILE_SPEC_INVALID';
declare class ProfilePackError extends Error {
    readonly code: ProfilePackErrorCode;
    readonly details?: Record<string, unknown> | undefined;
    constructor(code: ProfilePackErrorCode, message: string, details?: Record<string, unknown> | undefined);
}
interface ProjectProfileCheckReport {
    schemaVersion: '1.0';
    root: string;
    configExists: boolean;
    configured: boolean;
    valid: boolean;
    declaredSpecs: string[];
    composed?: ComposedProfilePack;
    errors: Array<{
        code: string;
        path: string;
        message: string;
    }>;
    warnings: Array<{
        code: string;
        path: string;
        message: string;
    }>;
    writes: 'none';
}
declare function parseProfilePackSpec(spec: string): {
    packId: string;
    tier?: string;
};
declare function validateProfilePack(pack: unknown): {
    valid: boolean;
    errors: string[];
};
declare function checkProfileDimensionCompleteness(target: ProfilePack | ComposedProfilePack | ExplainedProfilePack, options?: {
    tier?: string;
}): DimensionCompletenessReport;
declare class ProfilePackRegistry {
    private readonly packs;
    constructor(options?: {
        loadBuiltIns?: boolean;
        extraPacks?: ProfilePack[];
    });
    private loadBuiltInPacks;
    list(): ProfilePack[];
    has(id: string): boolean;
    get(id: string): ProfilePack | undefined;
    register(rawPack: unknown, options?: {
        allowOverride?: boolean;
    }): ProfilePack;
    registerFromFile(filePath: string, options?: {
        allowOverride?: boolean;
    }): Promise<ProfilePack>;
    private resolveTierChain;
    explain(packId: string, tier?: string): ExplainedProfilePack;
    compose(packSpecs: string[]): ComposedProfilePack;
    private composeResolvedChains;
    matchByAnswers(answers: ProfileWizardAnswers): ProfileMatchResult[];
}
declare function createProfilePackRegistry(options?: {
    loadBuiltIns?: boolean;
    extraPacks?: ProfilePack[];
}): ProfilePackRegistry;
declare function getDefaultProfilePackRegistry(): ProfilePackRegistry;
declare function listBuiltInProfilePacks(): ProfilePack[];
declare function getProfilePack(id: string, registry?: ProfilePackRegistry): ProfilePack | undefined;
declare function registerProfilePack(pack: unknown, registry?: ProfilePackRegistry, options?: {
    allowOverride?: boolean;
}): ProfilePack;
declare function loadProfilePackFromFile(filePath: string): Promise<ProfilePack>;
declare function explainProfilePack(packId: string, tier?: string, registry?: ProfilePackRegistry): ExplainedProfilePack;
declare function matchProfilePacksByAnswers(answers: ProfileWizardAnswers, registry?: ProfilePackRegistry): ProfileMatchResult[];
declare function composeProfilePacks(packSpecs: string[], registry?: ProfilePackRegistry): ComposedProfilePack;
interface NormalizedProfilePacksDeclaration {
    specs: string[];
    customFilePaths: string[];
    customDirs: string[];
    errors: Array<{
        path: string;
        message: string;
    }>;
}
/**
 * Parse and statically validate top-level `profilePacks` in `artifact-graph.config.yaml`.
 * Supports either string[] (e.g. ["skill-family:L2", "software-engineering:web"])
 * or object config { packs?: Array<string | { id, tier?, path? }>, customPaths?: string[], customDirs?: string[] }.
 */
declare function normalizeProfilePacksDeclaration(value: unknown, options?: {
    validateBuiltInRefs?: boolean;
}): NormalizedProfilePacksDeclaration;
declare function checkProjectProfilePacks(root: string): Promise<ProjectProfileCheckReport>;
declare function renderProfileListMarkdown(packs: ProfilePack[]): string;
declare function renderProfileExplainMarkdown(explained: ExplainedProfilePack): string;
declare function renderProfileComposeMarkdown(composed: ComposedProfilePack): string;
declare function renderProfileCheckMarkdown(report: ProjectProfileCheckReport): string;

/** Diagnostics captured by the last successful loadConfig for this schema object. */
declare function getConfigDiagnostics(schema: ArtifactSchema): ConfigDocumentDiagnosis | undefined;
declare function parseSafeFrontmatter(raw: string): matter.GrayMatterFile<string>;
interface ArtifactNode {
    uid: string;
    type: string;
    code: string;
    title: string;
    path: string;
    line: number;
    status?: string;
    attrs?: Record<string, unknown>;
    aliases?: string[];
}
interface ArtifactEdge {
    from: string;
    to: string;
    kind: string;
    source: string;
    sourcePath: string;
    sourceLine: number;
    attrs?: Record<string, unknown>;
}
interface ValidationIssue {
    code: string;
    severity: 'error' | 'warning' | 'info';
    message: string;
    node?: string;
    edge?: ArtifactEdge;
    path: string;
    line: number;
}
interface ArtifactExtraFieldSchema {
    name: string;
    type: 'string' | 'number' | 'boolean' | 'enum';
    enum?: Array<string | number | boolean>;
}
interface ArtifactTypeSchema {
    paths: string[];
    idPattern?: string;
    displayName?: string;
    role?: ArtifactTypeRole;
    layer?: string;
    aliases?: string[];
    target?: boolean;
    extraFields?: ArtifactExtraFieldSchema[];
    /**
     * Custom types only. `json` reads one root object from the original file.
     * Omit it to keep Markdown parsing.
     */
    format?: 'json';
    /** One root own-property name when format is json. Dots stay inside that name. */
    idField?: string;
}
interface ArtifactTarget {
    type: string;
    id: string;
}
interface ArtifactEdgeRule {
    from: string;
    to: string;
    kind: string;
}
type TimeBucket = 'current' | 'planned' | 'history';
type TimeView = TimeBucket | 'all';
interface RelationSemanticsSpec {
    label: string;
    targetTypes: string[];
    fields: string[];
    partial?: {
        sectionField: string;
    };
}
/** E2E test runner configuration */
interface E2eRunnerConfig {
    /** Runner name (e.g., 'playwright', 'vitest', 'jest') */
    name: string;
    /** Test kind accepted by this runner: 'unit', 'integration', or 'e2e' */
    kind?: 'unit' | 'integration' | 'e2e';
    /** Root directory for test discovery (relative to project root) */
    root: string;
    /** Include glob patterns for test files */
    include: string[];
    /** Exclude glob patterns for test files */
    exclude?: string[];
    /** Test ignore patterns (files that should not be considered as tests) */
    testIgnore?: string[];
}
/** Waiver entry with mandatory reason */
interface E2eWaiver {
    id: string;
    reason: string;
}
/** Optional declaration of public code/skill entry surface for bidirectional alignment checks. */
interface ImplementationSurfaceConfig {
    entryGlobs?: string[];
    excludeGlobs?: string[];
    requireCodeLocks?: boolean;
}
/** Optional declaration of file-only prompts, references, schemas, and knowledge packs locked by SHA-256 (CAP-P4-01). */
interface KnowledgeAssetsConfig {
    globs?: string[];
    excludeGlobs?: string[];
}
interface ArtifactSchema {
    types: Record<string, ArtifactTypeSchema>;
    idPatterns: Record<string, string>;
    relationFields: Record<string, string[]>;
    allowedEdges: ArtifactEdgeRule[];
    forbiddenEdges: ArtifactEdgeRule[];
    statuses: string[];
    idRanges: Record<string, Record<string, {
        prefix: string;
        start: number;
        end: number;
    }>>;
    /** Optional, domain-configured relation kinds and their frontmatter fields. */
    relationSemantics?: Record<string, RelationSemanticsSpec>;
    /** Optional mapping from domain status words to time-view buckets. */
    statusViews?: Record<string, TimeBucket>;
    /** Context resolution overrides */
    context?: {
        /** When false, skip universal baseline injection. Default: true. */
        universal_baseline?: boolean;
    };
    /** Optional implementation surface globs and code-lock enforcement policy. */
    implementationSurface?: ImplementationSurfaceConfig;
    /** Optional file-only knowledge/prompt/reference asset SHA-256 lock configuration (CAP-P4-01). */
    knowledgeAssets?: KnowledgeAssetsConfig;
    /** Optional declarative workspace settings for external workbench tools (e.g. skill-family-studio). */
    studio?: Record<string, unknown>;
    /** Optional pluggable domain profile pack declarations (string[] or { packs, customPaths, customDirs }). */
    profilePacks?: unknown;
    /** E2E coverage proof configuration */
    e2e?: {
        /** Minimum executable_ref coverage rate (0-1) for warning */
        executable_ref_warning?: number;
        /** Minimum executable_ref coverage rate (0-1) for error */
        executable_ref_error?: number;
        /** Whether to report uncovered scenarios. Default true. */
        report_uncovered_scenarios?: boolean;
        /** Whether to report uncovered features. Default true. */
        report_uncovered_features?: boolean;
        /** Scenario waivers (id + reason) from coverage requirements */
        scenario_waivers?: E2eWaiver[];
        /** Feature waivers (id + reason) from coverage requirements */
        feature_waivers?: E2eWaiver[];
        /** E2E test runner configurations */
        runners?: E2eRunnerConfig[];
    };
}
declare const TARGET_ARTIFACT_TYPES: readonly ["feature", "scenario", "decision", "design", "e2e_test"];
type TargetArtifactType = typeof TARGET_ARTIFACT_TYPES[number];
type ArtifactTypeRole = TargetArtifactType | 'context' | 'candidate' | 'not-recommended';
interface ArtifactTypeMetadata {
    type: string;
    displayName: string;
    role: ArtifactTypeRole;
    layer: string;
    aliases: string[];
    targetCapable: boolean;
}
declare function isTargetArtifactType(type: string): type is TargetArtifactType;
declare function getArtifactTypeMetadata(schema: ArtifactSchema, type: string): ArtifactTypeMetadata;
declare function getTargetArtifactTypes(schema?: ArtifactSchema): string[];
/**
 * Resolve a token (which may be an exact type name or an explicit alias) to
 * the canonical artifact type name. Returns `undefined` if no match.
 *
 * Strict matching only — no automatic hyphen/underscore conversion.
 */
declare function resolveArtifactTypeName(schema: ArtifactSchema, token: string): string | undefined;
interface ArtifactGraph {
    nodes: ArtifactNode[];
    edges: ArtifactEdge[];
    generatedAt: string;
    /** Normalized absolute project root passed to scanArtifacts. Optional for backward compatibility. */
    root?: string;
    /** Scan-time diagnostics. Optional for backward compatibility with consumers that build graph literals without this field. */
    diagnostics?: ValidationIssue[];
    /** Present only for an explicit time-view query. */
    viewSelection?: ViewSelection;
}
interface QueryOptions {
    from?: string;
    to?: string;
    depth?: number;
    view?: TimeView;
    schema?: ArtifactSchema;
}
interface NodeTimeView {
    bucket: TimeBucket | 'uncategorized';
    basis: string;
}
interface ViewExcludedNode {
    uid: string;
    bucket: TimeBucket | 'uncategorized';
    basis: string;
}
interface PartialSupersedeAnnotation {
    targetUid: string;
    supersededBy: string;
    sections: string[];
    sourcePath: string;
    sourceLine: number;
}
interface ViewSelection {
    view: TimeBucket;
    excluded: ViewExcludedNode[];
    partialSupersedes: PartialSupersedeAnnotation[];
}
type ContextTier = 'baseline' | 'target' | 'direct' | 'matrix' | 'transitive';
interface ContextItem {
    path: string;
    reason: string;
    required?: boolean;
    tier?: ContextTier;
    reasons?: string[];
}
interface MissingDetail {
    ref: string;
    from: string;
    kind: 'unresolved-outgoing' | 'unresolved-incoming' | 'target-not-found' | 'multiple-targets' | 'missing-baseline';
    message: string;
    suggestedAction: string;
}
interface ContextManifest {
    schemaVersion?: string;
    target: {
        type: string;
        id: string;
        uid: string;
        title?: string;
        sourcePath?: string;
        status?: string;
    };
    context: Record<string, ContextItem[]>;
    missing: string[];
    missingDetails?: MissingDetail[];
    omitted?: ContextItem[];
    /** Explicit universal baseline policy: true=enabled, false=disabled. Used by validatePacket to prevent inferring opt-out from total=0. */
    baselinePolicy?: boolean;
    /** Present only when the caller explicitly selects a time view. */
    viewSelection?: ViewSelection;
}
type ContextMode = 'full' | 'implementation';
interface ContextOptions {
    feature?: string;
    scenario?: string;
    decision?: string;
    design?: string;
    e2e_test?: string;
    /** Unified target (type + id) resolved from `--target <type>:<id>`. Additive — old fields preserved. */
    target?: ArtifactTarget;
    mode?: ContextMode;
    maxPerCategory?: number;
    /**
     * When true (default), inject all ALWAYS_PRESENT_ITEMS as required baseline
     * and report missing ones in manifest.missing. When false, skip baseline
     * injection entirely for lightweight projects.
     */
    universalBaseline?: boolean;
    /** Project root for baseline file existence checks. Required when universalBaseline is true. */
    root?: string;
    view?: TimeView;
    schema?: ArtifactSchema;
}
declare const DEFAULT_SCHEMA: ArtifactSchema;
declare function loadConfig(root: string): Promise<ArtifactSchema>;
declare const SPECIALIZED_PARSER_TYPES: Set<string>;
declare function buildGraph(nodes: Omit<ArtifactNode, 'uid'>[], edges: ArtifactEdge[], diagnostics?: ValidationIssue[], root?: string): ArtifactGraph;
interface ScanArtifactsOptions {
    /**
     * Optional in-memory candidate contents keyed by project-relative path.
     * `null` removes a path from the candidate scan. Disk scanning remains the
     * default and is unchanged when this option is omitted.
     */
    contents?: ReadonlyMap<string, string | null> | Readonly<Record<string, string | null>>;
}
declare function scanArtifacts(root: string, schema?: ArtifactSchema, options?: ScanArtifactsOptions): Promise<ArtifactGraph>;
/**
 * Resolve traceability-matrix-v2 edges:
 * 1. Edges pointing to matrix-row targets (traceability-matrix-v2:*) are kept as-is.
 * 2. Unresolved refs (`resolve:BARE_ID`) are resolved to real artifact nodes when possible,
 *    otherwise left as `resolve:BARE_ID` (which becomes a DANGLING_REFERENCE in validateGraph).
 */
declare function resolveMatrixEdges(graph: ArtifactGraph): ArtifactGraph;
declare function validateGraph(graph: ArtifactGraph, schema?: ArtifactSchema): ValidationIssue[];
interface ExternalEntryInfo {
    external: boolean;
    targetProject?: string;
    targetRef?: string;
    targetVersion?: string;
}
declare function getExternalEntryInfo(node: ArtifactNode): ExternalEntryInfo;
declare function validateScenarioPrdLinks(graph: ArtifactGraph, schema?: ArtifactSchema): ValidationIssue[];
declare function validateScenarioPrdLinkIndex(root: string, graph: ArtifactGraph): Promise<ValidationIssue[]>;
declare function resolveNodeTimeView(node: ArtifactNode, graph: ArtifactGraph, schema?: ArtifactSchema): NodeTimeView;
declare function filterGraphByView(graph: ArtifactGraph, view: TimeView | undefined, schema?: ArtifactSchema): {
    graph: ArtifactGraph;
    excluded: ViewExcludedNode[];
    partialSupersedes: PartialSupersedeAnnotation[];
};
declare function queryGraph(graph: ArtifactGraph, options: QueryOptions): ArtifactGraph;
declare function renderMermaid(graph: ArtifactGraph): string;
declare function nextId(graph: ArtifactGraph, schema: ArtifactSchema, type: string, rangeName: string): string;
declare function writeGraphCache(root: string, graph: ArtifactGraph): Promise<void>;
declare function validateExecutableTraceability(root: string, config?: ArtifactSchema): Promise<ValidationIssue[]>;
/** O2: E2E coverage statistics and blackhole diagnostics */
interface E2eCoverageStats {
    totalTestCases: number;
    withExecutableRef: number;
    executableRefRate: string;
    /** TCs by status */
    statusBreakdown: Record<string, number>;
    /** TCs by chain_type */
    chainTypeBreakdown: Record<string, number>;
    /** Scenarios with zero E2E coverage */
    uncoveredScenarios: string[];
    /** Features with zero E2E coverage */
    uncoveredFeatures: string[];
    /** Configurable thresholds */
    thresholdWarnings: string[];
    thresholdErrors: string[];
    /** Derived ac_coverage_rate per feature */
    acCoverageRateByFeature: Record<string, {
        numerator: number;
        denominator: number;
        rate: number;
    }>;
    /** Multi-dimensional scenario coverage */
    scenarioCoverage: Record<string, {
        linked: boolean;
        acCovered: boolean;
        waived: boolean;
        verified: boolean;
    }>;
    /** Multi-dimensional feature coverage */
    featureCoverage: Record<string, {
        linked: boolean;
        acCovered: boolean;
        waived: boolean;
        verified: boolean;
    }>;
}
interface E2eCoverageThresholds {
    /** Minimum executable_ref coverage rate (0-1). Below this triggers warning. */
    executableRefWarning?: number;
    /** Minimum executable_ref coverage rate (0-1). Below this triggers error. */
    executableRefError?: number;
    /** Whether to report uncovered scenarios as warnings. Default true. */
    reportUncoveredScenarios?: boolean;
    /** Whether to report uncovered features as warnings. Default true. */
    reportUncoveredFeatures?: boolean;
    /** Explicit waivers: scenario IDs that are waived from coverage requirements */
    scenarioWaivers?: E2eWaiver[];
    /** Explicit waivers: feature IDs that are waived from coverage requirements */
    featureWaivers?: E2eWaiver[];
}
declare function computeE2eCoverageStats(graph: ArtifactGraph, root: string, thresholds?: E2eCoverageThresholds): Promise<E2eCoverageStats>;
/** O4: Deterministic, idempotent E2E registry generation from Markdown sources */
interface E2eRegistryBatch {
    batch_id: string;
    file: string;
    scope: string;
    ac_coverage: Record<string, string[]>;
    related_scenarios: string[];
    test_case_count: number;
    status_summary?: Record<string, number>;
    /** Batch-level status: 'blocked' when frontmatter fixes_block indicates blocking */
    status?: string;
    /** Blocking reasons from frontmatter fixes_block */
    blocking_reasons?: Record<string, string>;
}
interface E2eRegistry {
    registry_version: string;
    generated_at: string;
    total_batches: number;
    total_test_cases: number;
    batches: E2eRegistryBatch[];
}
/**
 * Generate E2E registry from Markdown test files.
 * Deterministic: same input always produces same output (except generated_at).
 * Use `--deterministic` to set generated_at to epoch for idempotent diff checks.
 */
declare function generateE2eRegistry(root: string, opts?: {
    deterministic?: boolean;
}): Promise<E2eRegistry>;
declare function matchConfiguredArtifactTypes(path: string, schema: ArtifactSchema): string[];
declare function matchesConfiguredArtifactPath(path: string, schema: ArtifactSchema): boolean;
interface DiscoverOptions {
    limit?: number;
    schema?: ArtifactSchema;
}
/**
 * Discover audit targets from an artifact graph.
 * Collects configured target-capable artifact nodes, sorted by id within each type.
 * When the total exceeds `limit`, uses round-robin across configured target types
 * to keep the sample balanced.
 */
declare function discoverTargets(graph: ArtifactGraph, options?: DiscoverOptions): Array<{
    type: string;
    id: string;
}>;

declare function resolveArtifactContext(graph: ArtifactGraph, opts: ContextOptions): ContextManifest;
declare function formatContextMarkdown(manifest: ContextManifest): string;

export { ALL_COMPLETENESS_DIMENSIONS, ALWAYS_PRESENT_ITEMS as ALWAYS_PRESENT, type AddInboxIdeaOptions, type AddInboxIdeaResult, type AlignmentAuditOptions, type AlignmentLockOptions, type ArtifactChainDoctorReport, type ArtifactDiffClassification, type ArtifactDiffSignals, type ArtifactEdge, type ArtifactEdgeRule, type ArtifactExtraFieldSchema, type ArtifactGraph, type ArtifactGraphCliCandidate, type ArtifactGraphCliResolution, type ArtifactGraphCliSource, type ArtifactNode, type ArtifactRelationEndpoint, type ArtifactRelationLock, type ArtifactSchema, type ArtifactTarget, type ArtifactTypeMetadata, type ArtifactTypeRole, type ArtifactTypeSchema, type AssetVersionLock, type AssetVersionLockOwner, BASELINE_CONSTRAINTS, BASELINE_CONSTRAINTS_COUNT, BASELINE_ITEMS_COUNT, type BatchDefinition, type BidirectionalAlignmentAuditResult, type BidirectionalAlignmentIssue, type BidirectionalAlignmentSeverity, type ByteRange, CONTRACTS_PACKAGE_NAME, CONTRACT_ERROR_CODES, type CanonicalIR, type ChangeTriageAction, type ChangeTriageCategory, type CheckProfessionalOptions, type CheckProfessionalResult, type CollectChangedPathsOptions, type CompletenessDimension, type ComposedProfilePack, type ConfigDiagnostic, type ConfigDocumentDiagnosis, type ContextItem, type ContextManifest, type ContextMode, type ContextOptions, type ContextTier, ContractCatalog, type ContractCatalogEntry, type ContractDefinition, ContractError, type ContractErrorCode, type ContractIdentity, ContractRegistry, type ContractRegistryEntry, type ContractSchema, type CoverageBoundaryReport, DEFAULT_INBOX_RELATIVE_PATH, DEFAULT_MAX_CHARS, DEFAULT_SCHEMA, type DeclaredVerificationReference, type DimensionCompletenessReport, type DiscoverOptions, type DownstreamSyncItem, E2E_NORMALIZER_CONFIG, type E2eCoverageStats, type E2eCoverageThresholds, type E2eRegistry, type E2eRegistryBatch, type E2eRunnerConfig, type E2eWaiver, type Evidence, type EvidenceObject, type ExecutorType, type ExplainedProfilePack, type ExternalEntryInfo, FILE_SET_RESULT_OBJECT, FOUNDATION_PACKAGE_NAME, type FileChangeTriageEntry, type FileSnapshot, type Finding, type FindingLocation, type FindingSeverity, type FindingStatus, type ForbiddenSkillRule, type FoundationModule, GRAPH_DOMAIN_CODES, GRAPH_PROVIDER_ENTRY, GRAPH_PROVIDER_ID, type GitChangeMode, type GitChangeResult, type GitHookName, type GraphDomainCode, type HookInstallResult, INBOX_IDEA_STATUSES, type ImpactEdgeRef, type ImpactMode, type ImpactNodeRef, type ImpactOptions, type ImpactReport, type ImplementationBlueprintDraft, type ImplementationPacket, type ImplementationSurfaceConfig, InboxError, type InboxErrorCode, type InboxIdea, type InboxIdeaStatus, type InboxLockOptions, type InboxMatchCandidate, type InboxMatchKind, type InboxResolveTargetStatus, type KnowledgeAssetsConfig, type LegacyFieldMapping, type ListInboxIdeasOptions, type ListInboxIdeasResult, type LoadContractOptions, MIN_PROMPT_CHARS, type ManagedHookBlockOptions, type MatchInboxIdeaOptions, type MatchInboxIdeaResult, type MissingDetail, type NodeTimeView, type NormalizationResult, type NormalizedProfilePacksDeclaration, type NormalizerConfig, PORTFOLIO_ALLOCATIONS_PATH, PROFESSIONAL_CONCLUSION_OBJECT, type PacketAuditEntry, type PacketAuditSummary, type PacketCategory, type PacketItem, type PacketOmittedItem, type PacketOptions, type PacketPromptError, type PacketPromptOptions, type PacketTarget, type PacketTargetType, type PacketValidationIssue, type PacketValidationResult, type PartialSupersedeAnnotation, type PolicyCompatibilityResult, type PortfolioAllocationCheckDetail, type PortfolioAllocationEntry, type PortfolioAllocationItem, type PortfolioAllocationsFile, type PortfolioDisposition, type PortfolioItemEvaluation, type PortfolioSatisfactionStatus, type PreparedManagedHookBlock, type Producer, type ProfessionalConclusion, type ProfileAllowedEdge, type ProfileArtifactNode, type ProfileConditionalNode, type ProfileExitGate, type ProfileMatchResult, type ProfilePack, ProfilePackError, type ProfilePackErrorCode, ProfilePackRegistry, type ProfileSelectionSignal, type ProfileSelectionSignalObject, type ProfileSkillBindings, type ProfileTierDefinition, type ProfileWizardAnswers, type ProjectConfigDiagnosis, type ProjectPolicy, type ProjectProfileCheckReport, type PromptValidationIssue, type PromptValidationResult, type ProofReadResult, type ProofReadStatus, type QueryOptions, RESTRUCTURE_MAX_OPERATIONS, RESTRUCTURE_MAX_TOTAL_BYTES, RESTRUCTURE_PLAN_SCHEMA_VERSION, RESTRUCTURE_QUALIFIED_ARCH, RESTRUCTURE_QUALIFIED_FILESYSTEM, RESTRUCTURE_QUALIFIED_PLATFORM, RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH, RESTRUCTURE_RECOVERY_REL_PATH, RESTRUCTURE_RECOVERY_ROOT_MODE, RESTRUCTURE_VALIDATION_TIMEOUT_MS, type ReadProofOptions, type RecordBoundaryResult, type RefreshBidirectionalAlignmentResult, type RejectInboxIdeaOptions, type RejectInboxIdeaResult, type RelationSemanticsSpec, type RepairData, type RepairValidation, type RepositoryChangeTriageOptions, type RepositoryChangeTriageReport, type ResolveArtifactGraphCliOptions, type ResolveInboxIdeaOptions, type ResolveInboxIdeaResult, type RestructureApplyInput, type RestructureBoundaryLimits, type RestructureCandidate, type RestructureFileSetApplyOptions, type RestructureFinding, type RestructureInspection, type RestructureMaintenanceOptions, type RestructureMapping, type RestructureMechanismProjection, type RestructureMechanismQualification, type RestructureMechanismRootOptions, type RestructureOperationBoundary, type RestructurePlan, type RestructurePlanDocument, type RestructurePlanOperation, type RestructurePruneInput, type RestructureRecoveryInput, type RestructureRequest, type RestructureResult, type RestructureValidationCallback, type ReviewData, type ReviewDecision, type ReviewMetrics, type ReviewOrderStep, type ReviewResult, type ReviewStatus, type RiskChecklistItem, SPECIALIZED_PARSER_TYPES, type ScanArtifactsOptions, type SchemaValidationResult, type SkillBindingRef, type SkillBindingSurface, TARGET_ARTIFACT_TYPES, type TargetArtifactType, type TimeBucket, type TimeView, type TraceVersionResult, UPSTREAM_BINDINGS_PATH, type UninstallManagedHookBlockOptions, type UpstreamBindingEntry, type UpstreamBindingsFile, VALID_PACKET_TARGET_TYPES, VERSION_INDEX_SCHEMA_VERSION, VERSION_LOCK_PATH, VERSION_LOCK_SCHEMA_VERSION, type ValidateReviewResultOptions, type ValidationError, type ValidationIssue, type VersionEdgeKind, type VersionIndex, type VersionLockAuditMarkdownOptions, type VersionLockAuditResult, type VersionLockBootstrapOptions, type VersionLockEntry, type VersionLockFile, type VersionLockIssue, type VersionLockIssueSeverity, type VersionLockRef, type VersionLockRefreshOptions, type VersionLockRefreshResult, type VersionLockSourceRef, type VersionLockStatus, type VersionLockUpdateOptions, type VersionSourceKind, type VersionedEdge, type VersionedNode, type ViewExcludedNode, type ViewSelection, addInboxIdea, applyPreparedManagedHookBlocks, applyRestructure, applyRestructureFileSet, assemblePacket, auditBidirectionalAlignment, auditPackets, auditVersionLock, bootstrapVersionLock, buildFileSetApplyRequest, buildGraph, buildVersionIndex, candidateByteDigest, checkProfileDimensionCompleteness, checkProjectProfilePacks, classifyArtifactDiff, collectChangedPaths, composeProfilePacks, computeCoverageBoundary, computeE2eCoverageStats, computeImpact, computeRevisionDigest, createModeForUmask, createProfilePackRegistry, createRestructureRootBinding, createRestructureValidationCallback, diagnoseConfigDocument, diagnoseProjectConfig, digestRestructureValue, discoverAndAuditPackets, discoverTargets, doctorArtifactChain, ensureRestructureMechanismRoot, explainProfilePack, extractInformativeTerms, filterGraphByView, formatContextMarkdown, gateRestructureOperationPlan, generateE2eRegistry, getArtifactTypeMetadata, getConfigDiagnostics, getDefaultProfilePackRegistry, getExternalEntryInfo, getInboxLockFilePath, getProfilePack, getTargetArtifactTypes, inspectRestructure, installManagedHookBlock, isKnowledgeAssetRelevantPath, isOfficialNamespace, isPacketTargetType, isPacketTargetTypeDynamic, isTargetArtifactType, isVersionLockIssueBlocking, listBuiltInProfilePacks, listInboxIdeas, loadConfig, loadContract, loadContractCatalog, loadContractsFromDirectory, loadFoundationModule, loadProfilePackFromFile, locateSoftwareRecord, markdownRecordHeadings, matchConfiguredArtifactTypes, matchInboxIdea, matchProfilePacksByAnswers, matchesConfiguredArtifactPath, nextId, normalizeE2eLegacyArtifact, normalizeProfilePacksDeclaration, normalizeSha256Digest, normalizeToCanonical, observeRestructureJournal, parseProfilePackSpec, parseSafeFrontmatter, parseTargetSelector, parseTargetsFile, planRestructure, planningUmask, prepareManagedHookBlock, projectRestructureFileSetResult, pruneRestructureFileSet, pruneRestructureRecovery, qualifyRestructureMechanism, queryGraph, readInboxIdeasFile, recoverRestructure, recoverRestructureFileSet, refreshBidirectionalAlignmentLocks, refreshVersionLock, registerProfilePack, rejectInboxIdea, renderBidirectionalAlignmentAuditMarkdown, renderBidirectionalAlignmentLockMarkdown, renderCoverageBoundaryMarkdown, renderDoctorMarkdown, renderImpactMarkdown, renderInboxAddMarkdown, renderInboxListMarkdown, renderInboxMatchMarkdown, renderInboxRejectMarkdown, renderInboxResolveMarkdown, renderMermaid, renderPacketMarkdown, renderPacketPrompt, renderProfileCheckMarkdown, renderProfileComposeMarkdown, renderProfileExplainMarkdown, renderProfileListMarkdown, renderRepositoryChangeTriageMarkdown, renderTraceVersionMarkdown, renderVersionLockAuditMarkdown, renderVersionLockRefreshMarkdown, replaceSoftwareHeader, resolveArtifactContext, resolveArtifactGraphCli, resolveArtifactTypeName, resolveCliTarget, resolveGitHookPath, resolveInboxFilePath, resolveInboxIdea, resolveMatrixEdges, resolveNodeTimeView, resolveRealRoot, restructureBoundaryFindings, runCheckProfessional, runReadProof, scanArtifacts, traceVersion, triageRepositoryChanges, uninstallManagedHookBlock, updateVersionLock, validateContractAgainstSchema, validateExecutableTraceability, validateGraph, validateNamespaceAuthority, validatePacket, validatePacketMarkdown, validatePacketPrompt, validatePolicyCompatibility, validateProfilePack, validateReviewResult, validateScenarioPrdLinkIndex, validateScenarioPrdLinks, verifyDigest, verifyMechanismResult, versionLockIssueSeverity, withInboxFileLock, writeGraphCache };
