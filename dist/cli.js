#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/packet-constants.ts
var ALWAYS_PRESENT_ITEMS, BASELINE_ITEMS_COUNT, BASELINE_CONSTRAINTS, BASELINE_CONSTRAINTS_COUNT;
var init_packet_constants = __esm({
  "src/packet-constants.ts"() {
    "use strict";
    ALWAYS_PRESENT_ITEMS = [
      { path: "AGENTS.md", reason: "project agent instructions" },
      { path: "CLAUDE.md", reason: "project instructions" },
      { path: "artifacts/artifact-chain-spec.md", reason: "artifact chain specification" },
      { path: "artifacts/blueprints/generation-packet-spec.md", reason: "generation packet spec" },
      { path: "artifacts/blueprints/implementation-blueprint.md", reason: "implementation blueprint" },
      { path: "artifacts/contracts/interface-contracts.md", reason: "interface contracts" },
      { path: "artifacts/contracts/data-contracts.md", reason: "data contracts" },
      { path: "artifacts/contracts/application-state-machines.md", reason: "application state machines" },
      { path: "artifacts/contracts/error-model.md", reason: "error model" },
      { path: "artifacts/contracts/report-contracts.md", reason: "report contracts" },
      { path: "artifacts/contracts/ui-flow-contracts.md", reason: "UI flow contracts" },
      { path: "artifacts/contracts/non-functional-budgets.md", reason: "non-functional budgets" },
      { path: "artifacts/domain/domain-glossary.md", reason: "domain glossary" },
      { path: "artifacts/domain/bounded-context-map.md", reason: "bounded context map" },
      { path: "artifacts/domain/domain-invariants.md", reason: "domain invariants" },
      { path: "artifacts/tests/rule-golden-cases.md", reason: "rule golden cases" },
      { path: "artifacts/tests/verification-fixtures.md", reason: "verification fixtures" },
      { path: "artifacts/design/test-strategy.md", reason: "test strategy" },
      { path: "artifacts/traceability-matrix-v2.md", reason: "traceability matrix" }
    ];
    BASELINE_ITEMS_COUNT = ALWAYS_PRESENT_ITEMS.length;
    BASELINE_CONSTRAINTS = [
      { id: "C-ARCH-01", description: "\u6280\u672F\u6808\u5FC5\u987B\u4E3A TypeScript \u5168\u6808", source: "artifacts/decisions/D-ARCH-01.md" },
      { id: "C-ARCH-03", description: "\u4E0D\u53EF\u5728 Quick Check \u8DEF\u5F84\u5F15\u5165 LLM", source: "artifacts/decisions/D-ARCH-03.md" },
      { id: "C-ARCH-05", description: "\u4EA7\u54C1\u5F62\u6001\u4E3A Tauri v2 \u684C\u9762\u5E94\u7528\uFF0C\u4E0D\u4F7F\u7528\u5DF2\u5E9F\u5F03\u7684 Web Dashboard", source: "artifacts/decisions/D-ARCH-05.md" },
      { id: "C-RULE-01", description: "SEC severity \u4E0D\u5141\u8BB8\u964D\u7EA7", source: "artifacts/decisions/D-RULE-01.md" },
      { id: "C-GEN-01", description: "\u5B9E\u73B0\u84DD\u56FE\u4E0D\u5F97\u5F15\u5165 PRD \u4E2D\u672A\u51FA\u73B0\u7684\u65B0\u529F\u80FD", source: "artifacts/blueprints/implementation-blueprint.md" },
      { id: "C-GEN-02", description: "\u6587\u4EF6\u53D8\u66F4\u5FC5\u987B\u5148\u68C0\u67E5 interface-contracts\u3001data-contracts\u3001error-model \u662F\u5426\u9700\u8981\u540C\u6B65", source: "artifacts/blueprints/implementation-blueprint.md" },
      { id: "C-GEN-03", description: "\u4E0D\u5F97\u5C06\u5E9F\u5F03 Web Dashboard \u8BBE\u8BA1\u4F5C\u4E3A\u5B9E\u73B0\u4F9D\u636E", source: "artifacts/blueprints/implementation-blueprint.md" }
    ];
    BASELINE_CONSTRAINTS_COUNT = BASELINE_CONSTRAINTS.length;
  }
});

// src/packet-validator.ts
function isPacketTargetType(type) {
  return VALID_PACKET_TARGET_TYPES.includes(type);
}
function isPacketTargetTypeDynamic(type, schema) {
  if (schema) {
    const definition = schema.types[type];
    if (!definition) return false;
    if (definition.target === true) return true;
    return isPacketTargetType(type) && definition.role === type;
  }
  return isPacketTargetType(type);
}
function validatePacket(packet, schema) {
  const issues = [];
  if (packet.schemaVersion !== "1.0") {
    issues.push({
      severity: "error",
      code: "PKT-001",
      message: `schemaVersion must be "1.0", got "${packet.schemaVersion}"`,
      path: "schemaVersion"
    });
  }
  if (!isPacketTargetTypeDynamic(packet.target.type, schema)) {
    const validTypes = schema ? Object.keys(schema.types).filter((t) => isPacketTargetTypeDynamic(t, schema)) : VALID_TARGET_TYPES;
    issues.push({
      severity: "error",
      code: "PKT-002",
      message: `target.type must be one of [${validTypes.join(", ")}], got "${packet.target.type}"`,
      path: "target.type"
    });
  }
  if (!packet.target.id || packet.target.id.trim().length === 0) {
    issues.push({
      severity: "error",
      code: "PKT-003",
      message: "target.id must be non-empty",
      path: "target.id"
    });
  }
  const isBaselineExplicitlyDisabled = packet.baselinePolicy === false;
  const expectedPaths = new Set(ALWAYS_PRESENT_ITEMS.map((item) => item.path));
  if (isBaselineExplicitlyDisabled) {
    if (packet.requiredBaseline.total !== 0) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `baselinePolicy=false requires requiredBaseline.total=0, got ${packet.requiredBaseline.total}`,
        path: "requiredBaseline.total"
      });
    }
    if (packet.requiredBaseline.items.length !== 0) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `baselinePolicy=false requires requiredBaseline.items=[], got ${packet.requiredBaseline.items.length} item(s)`,
        path: "requiredBaseline.items"
      });
    }
  } else {
    if (packet.requiredBaseline.total !== BASELINE_ITEMS_COUNT) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `requiredBaseline.total must be ${BASELINE_ITEMS_COUNT}, got ${packet.requiredBaseline.total}`,
        path: "requiredBaseline.total"
      });
    }
    if (packet.requiredBaseline.items.length !== BASELINE_ITEMS_COUNT) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `requiredBaseline.items.length must be ${BASELINE_ITEMS_COUNT}, got ${packet.requiredBaseline.items.length}`,
        path: "requiredBaseline.items"
      });
    }
    const actualPaths = packet.requiredBaseline.items.map((item) => item.path);
    const actualPathSet = new Set(actualPaths);
    if (actualPathSet.size !== actualPaths.length) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `requiredBaseline.items contains duplicate paths (${actualPaths.length} items, ${actualPathSet.size} unique)`,
        path: "requiredBaseline.items"
      });
    }
    const missingPaths = [];
    for (const ep of expectedPaths) {
      if (!actualPathSet.has(ep)) missingPaths.push(ep);
    }
    if (missingPaths.length > 0) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `requiredBaseline.items missing expected path(s): ${missingPaths.join(", ")}`,
        path: "requiredBaseline.items"
      });
    }
    const extraPaths = [];
    for (const ap of actualPathSet) {
      if (!expectedPaths.has(ap)) extraPaths.push(ap);
    }
    if (extraPaths.length > 0) {
      issues.push({
        severity: "error",
        code: "PKT-004",
        message: `requiredBaseline.items contains unexpected path(s): ${extraPaths.join(", ")}`,
        path: "requiredBaseline.items"
      });
    }
  }
  const constraints = packet.implementationBlueprintDraft.constraints;
  if (isBaselineExplicitlyDisabled) {
    if (constraints.length !== 0) {
      issues.push({
        severity: "error",
        code: "PKT-005",
        message: `baselinePolicy=false requires constraints=[], got ${constraints.length} entry(ies)`,
        path: "implementationBlueprintDraft.constraints"
      });
    }
  } else {
    if (constraints.length !== BASELINE_CONSTRAINTS_COUNT) {
      issues.push({
        severity: "error",
        code: "PKT-005",
        message: `constraints must have exactly ${BASELINE_CONSTRAINTS_COUNT} entries, got ${constraints.length}`,
        path: "implementationBlueprintDraft.constraints"
      });
    }
    const hasCRule01 = constraints.some((c) => c.id === "C-RULE-01");
    if (!hasCRule01) {
      issues.push({
        severity: "error",
        code: "PKT-005",
        message: "constraints must include C-RULE-01 (SEC severity must not be downgraded)",
        path: "implementationBlueprintDraft.constraints"
      });
    }
  }
  if (packet.validationCommands.length < MIN_VALIDATION_COMMANDS) {
    issues.push({
      severity: "error",
      code: "PKT-006",
      message: `validationCommands must have at least ${MIN_VALIDATION_COMMANDS} entries, got ${packet.validationCommands.length}`,
      path: "validationCommands"
    });
  }
  if (packet.missing.length > 0) {
    issues.push({
      severity: "error",
      code: "PKT-007",
      message: `packet has ${packet.missing.length} missing artifact(s): ${packet.missing.join(", ")}`,
      path: "missing"
    });
  }
  const reviewOrder = packet.implementationBlueprintDraft.recommendedReviewOrder;
  if (!Array.isArray(reviewOrder) || reviewOrder.length === 0) {
    issues.push({
      severity: "error",
      code: "PKT-009",
      message: "recommendedReviewOrder must be a non-empty array",
      path: "implementationBlueprintDraft.recommendedReviewOrder"
    });
  } else {
    for (const step of reviewOrder) {
      if (typeof step.step !== "number" || !step.category || !step.reason) {
        issues.push({
          severity: "error",
          code: "PKT-009",
          message: "each recommendedReviewOrder entry must have step (number), category (string), and reason (string)",
          path: "implementationBlueprintDraft.recommendedReviewOrder"
        });
        break;
      }
    }
  }
  const riskChecklist = packet.implementationBlueprintDraft.riskChecklist;
  if (isBaselineExplicitlyDisabled) {
    if (!Array.isArray(riskChecklist) || riskChecklist.length !== 0) {
      issues.push({
        severity: "error",
        code: "PKT-010",
        message: "baselinePolicy=false requires riskChecklist=[]",
        path: "implementationBlueprintDraft.riskChecklist"
      });
    }
  } else {
    if (!Array.isArray(riskChecklist) || riskChecklist.length === 0) {
      issues.push({
        severity: "error",
        code: "PKT-010",
        message: "riskChecklist must be a non-empty array",
        path: "implementationBlueprintDraft.riskChecklist"
      });
    } else {
      for (const risk of riskChecklist) {
        if (!risk.id || !risk.description || typeof risk.checked !== "boolean") {
          issues.push({
            severity: "error",
            code: "PKT-010",
            message: "each riskChecklist entry must have id (string), description (string), and checked (boolean)",
            path: "implementationBlueprintDraft.riskChecklist"
          });
          break;
        }
      }
    }
  }
  const hasError = issues.some((i) => i.severity === "error");
  return { ok: !hasError, issues };
}
function validatePacketMarkdown(markdown) {
  const issues = [];
  for (const section of REQUIRED_SECTIONS) {
    if (!markdown.includes(section)) {
      issues.push({
        severity: "error",
        code: "PKT-008",
        message: `missing required section: "${section}"`,
        path: "markdown"
      });
    }
  }
  const hasError = issues.some((i) => i.severity === "error");
  return { ok: !hasError, issues };
}
var MIN_VALIDATION_COMMANDS, VALID_PACKET_TARGET_TYPES, VALID_TARGET_TYPES, REQUIRED_SECTIONS;
var init_packet_validator = __esm({
  "src/packet-validator.ts"() {
    "use strict";
    init_packet_constants();
    MIN_VALIDATION_COMMANDS = 4;
    VALID_PACKET_TARGET_TYPES = ["feature", "scenario", "decision", "design", "e2e_test"];
    VALID_TARGET_TYPES = [...VALID_PACKET_TARGET_TYPES];
    REQUIRED_SECTIONS = [
      "## 1. \u5B9E\u73B0\u76EE\u6807",
      "## 2. \u4E0A\u4E0B\u6587\u6E05\u5355\u6458\u8981",
      "## 3. Required Baseline\uFF08\u5FC5\u8BFB\u5236\u54C1\uFF09",
      "## 8. Implementation Blueprint Draft\uFF08\u5B9E\u73B0\u84DD\u56FE\u8349\u6848\uFF09",
      "### 8.3 \u7EA6\u675F\u4E0E\u8FB9\u754C",
      "### 8.4 \u9A8C\u8BC1\u547D\u4EE4",
      "### 8.5 \u63A8\u8350\u5BA1\u9605\u987A\u5E8F",
      "### 8.6 \u98CE\u9669\u68C0\u67E5\u6E05\u5355"
    ];
  }
});

// src/glob-matcher.ts
function matchesRunnerGlob(filePath, pattern) {
  const normalizedPath = normalizeGlobValue(filePath);
  const normalizedPattern = normalizeGlobValue(pattern);
  let expression = "^";
  for (let index = 0; index < normalizedPattern.length; index += 1) {
    const character = normalizedPattern[index];
    if (character === "*") {
      if (normalizedPattern[index + 1] === "*") {
        while (normalizedPattern[index + 1] === "*") {
          index += 1;
        }
        if (normalizedPattern[index + 1] === "/") {
          index += 1;
          expression += "(?:[^/]+/)*";
        } else {
          expression += ".*";
        }
      } else {
        expression += "[^/]*";
      }
      continue;
    }
    if (character === "?") {
      expression += "[^/]";
      continue;
    }
    expression += escapeRegexCharacter(character);
  }
  expression += "$";
  return new RegExp(expression).test(normalizedPath);
}
function normalizeGlobValue(value) {
  return value.replace(/\\/g, "/").replace(/^\.\//, "");
}
function escapeRegexCharacter(character) {
  return "\\^$+?.()|{}[]".includes(character) ? String.fromCharCode(92) + character : character;
}
var init_glob_matcher = __esm({
  "src/glob-matcher.ts"() {
    "use strict";
  }
});

// src/file-walker.ts
import { readdir } from "fs/promises";
import { join, relative } from "path";
function collectExplicitHiddenDirSegments(patterns) {
  const segments = /* @__PURE__ */ new Set();
  for (const rawPattern of patterns) {
    const parts = rawPattern.replace(/\\/g, "/").replace(/^\.\//, "").split("/");
    for (let i = 0; i < parts.length - 1; i += 1) {
      const part = parts[i];
      if (part.startsWith(".") && part !== "." && part !== "..") {
        segments.add(part);
      }
    }
  }
  return [...segments];
}
async function walkFiles(root, current = root, readDirectory = defaultReadDirectory, allowedHiddenDirSegments = []) {
  let entries;
  try {
    entries = await readDirectory(current, { withFileTypes: true });
  } catch (error) {
    if (current !== root && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    if (SKIPPED_WALK_DIRS.has(entry.name)) {
      continue;
    }
    if (entry.isSymbolicLink()) {
      continue;
    }
    const fullPath = join(current, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith(".") && !allowedHiddenDirSegments.some((segPattern) => matchesRunnerGlob(entry.name, segPattern))) {
        continue;
      }
      files.push(...await walkFiles(root, fullPath, readDirectory, allowedHiddenDirSegments));
    } else if (entry.isFile()) {
      files.push(relative(root, fullPath).split("\\").join("/"));
    }
  }
  return files;
}
var defaultReadDirectory, SKIPPED_WALK_DIRS;
var init_file_walker = __esm({
  "src/file-walker.ts"() {
    "use strict";
    init_glob_matcher();
    defaultReadDirectory = readdir;
    SKIPPED_WALK_DIRS = /* @__PURE__ */ new Set([
      "node_modules",
      "dist",
      ".git",
      ".artifact-graph",
      ".artifacts",
      ".runs",
      ".evidence",
      ".cache",
      ".release-skill",
      ".foundation",
      ".pytest_cache",
      "coverage",
      "_archives",
      "_worktrees",
      "_scratch"
    ]);
  }
});

// src/profile-pack-registry.ts
import _AjvModule from "ajv";
import yaml from "js-yaml";
import { existsSync, readdirSync, readFileSync, realpathSync } from "fs";
import { readFile } from "fs/promises";
import { dirname, isAbsolute, join as join2, relative as relative2, resolve } from "path";
import { fileURLToPath } from "url";
function getCurrentModuleDir() {
  if (typeof __dirname !== "undefined") {
    return __dirname;
  }
  return dirname(fileURLToPath(import.meta.url));
}
function resolvePackageRoot() {
  if (_cachedPackageRoot && existsSync(join2(_cachedPackageRoot, "profiles", "packs"))) {
    return _cachedPackageRoot;
  }
  let current = getCurrentModuleDir();
  for (let depth = 0; depth < 6; depth += 1) {
    if (existsSync(join2(current, "profiles", "packs")) && existsSync(join2(current, "schemas", "profile-pack.schema.json"))) {
      _cachedPackageRoot = current;
      return current;
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  throw new Error("Unable to locate artifact-graph package root for profile packs and schemas.");
}
function getProfilePackValidator() {
  if (!_cachedProfileSchemaValidator) {
    const schemaPath = join2(resolvePackageRoot(), "schemas", "profile-pack.schema.json");
    const schema = JSON.parse(readFileSync(schemaPath, "utf-8"));
    const AjvCtor = _AjvModule;
    const ajv = new AjvCtor({ allErrors: true, strict: false });
    _cachedProfileSchemaValidator = ajv.compile(schema);
  }
  return _cachedProfileSchemaValidator;
}
function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}
function parseProfilePackSpec(spec) {
  const trimmed = spec.trim();
  if (!trimmed) {
    throw new ProfilePackError("PROFILE_SPEC_INVALID", "Profile pack spec cannot be empty.");
  }
  const parts = trimmed.split(":");
  if (parts.length > 2 || !parts[0]?.trim() || parts.length === 2 && !parts[1]?.trim()) {
    throw new ProfilePackError(
      "PROFILE_SPEC_INVALID",
      `Invalid profile pack spec "${spec}": expected "<packId>" or "<packId>:<tier>".`,
      { spec }
    );
  }
  return parts.length === 2 ? { packId: parts[0].trim(), tier: parts[1].trim() } : { packId: parts[0].trim() };
}
function validateProfilePack(pack) {
  const validate = getProfilePackValidator();
  const valid = validate(pack);
  const errors = [];
  if (!valid) {
    for (const err of validate.errors ?? []) {
      const path = err.instancePath ? err.instancePath : "(root)";
      errors.push(`${path}: ${err.message ?? "schema validation failed"}`);
    }
    return { valid: false, errors };
  }
  const typed = pack;
  if (typed.defaultTier !== void 0 && !Object.prototype.hasOwnProperty.call(typed.tiers, typed.defaultTier)) {
    errors.push(`defaultTier "${typed.defaultTier}" does not exist in tiers.`);
  }
  const definedNodeTypes = new Set(typed.artifactNodes.map((n) => n.type));
  if (definedNodeTypes.size !== typed.artifactNodes.length) {
    errors.push("artifactNodes contains duplicate node type names.");
  }
  for (const node of typed.artifactNodes) {
    for (const pat of node.idPatterns ?? []) {
      try {
        new RegExp(pat);
      } catch (err) {
        errors.push(`artifactNodes[${node.type}].idPatterns contains invalid regex "${pat}": ${err.message}`);
      }
    }
  }
  const definedGateIds = new Set(typed.exitGates.map((g) => g.id));
  for (const [tierId, tierDef] of Object.entries(typed.tiers)) {
    for (const nodeType of tierDef.includedNodes) {
      if (!definedNodeTypes.has(nodeType)) {
        errors.push(`tiers.${tierId}.includedNodes references undefined node type "${nodeType}".`);
      }
    }
    for (const cond of tierDef.conditionalNodes ?? []) {
      if (!definedNodeTypes.has(cond.type)) {
        errors.push(`tiers.${tierId}.conditionalNodes references undefined node type "${cond.type}".`);
      }
    }
    for (const gateId of tierDef.exitGates ?? []) {
      if (!definedGateIds.has(gateId)) {
        errors.push(`tiers.${tierId}.exitGates references undefined exitGate "${gateId}".`);
      }
    }
    if (tierDef.extendsTier && !Object.prototype.hasOwnProperty.call(typed.tiers, tierDef.extendsTier)) {
      errors.push(`tiers.${tierId}.extendsTier references unknown tier "${tierDef.extendsTier}".`);
    }
  }
  for (const tierId of Object.keys(typed.tiers)) {
    const visited = /* @__PURE__ */ new Set();
    let cursor = tierId;
    while (cursor) {
      if (visited.has(cursor)) {
        errors.push(`Circular extendsTier inheritance detected involving "${cursor}".`);
        break;
      }
      visited.add(cursor);
      cursor = typed.tiers[cursor]?.extendsTier;
    }
  }
  const forbidden = typed.forbiddenSkills ?? [];
  if (forbidden.length > 0) {
    const checkBindings = (bindings, scope) => {
      if (!bindings) return;
      for (const phase of ["generate", "deterministicCheck", "independentReview", "test", "release", "optionalAddons"]) {
        for (const ref of bindings[phase] ?? []) {
          for (const rule of forbidden) {
            if (ref.skillFamily === rule.skillFamily && (ref.surface ?? "general") === rule.surface) {
              errors.push(`${scope}.${phase} binds forbidden skill "${ref.skillFamily}" on surface "${rule.surface}": ${rule.reason}`);
            }
          }
        }
      }
    };
    checkBindings(typed.skillBindings, "skillBindings");
    for (const [tierId, tierDef] of Object.entries(typed.tiers)) {
      checkBindings(tierDef.skillBindings, `tiers.${tierId}.skillBindings`);
    }
  }
  return { valid: errors.length === 0, errors };
}
function emptySkillBindings() {
  return {
    generate: [],
    deterministicCheck: [],
    independentReview: [],
    test: [],
    release: [],
    optionalAddons: []
  };
}
function mergeSkillBindingArrays(target, incoming) {
  if (!incoming) return;
  const seen = new Set(target.map((item) => `${item.skillFamily}::${item.entry}::${item.surface ?? "general"}`));
  for (const item of incoming) {
    const key = `${item.skillFamily}::${item.entry}::${item.surface ?? "general"}`;
    if (!seen.has(key)) {
      seen.add(key);
      target.push(cloneJson(item));
    }
  }
}
function mergeSkillBindingsInto(target, source) {
  if (!source) return;
  mergeSkillBindingArrays(target.generate, source.generate);
  mergeSkillBindingArrays(target.deterministicCheck, source.deterministicCheck);
  mergeSkillBindingArrays(target.independentReview, source.independentReview);
  mergeSkillBindingArrays(target.test, source.test);
  mergeSkillBindingArrays(target.release, source.release);
  if (source.optionalAddons) {
    if (!target.optionalAddons) target.optionalAddons = [];
    mergeSkillBindingArrays(target.optionalAddons, source.optionalAddons);
  }
}
function buildSurfaceTestRouting(testBindings) {
  const routing = {};
  for (const binding of testBindings) {
    const surface = binding.surface ?? "general";
    if (!routing[surface]) {
      routing[surface] = [];
    }
    routing[surface].push(cloneJson(binding));
  }
  return routing;
}
function checkProfileDimensionCompleteness(target, options = {}) {
  let nodes;
  if ("specs" in target) {
    nodes = target.artifactNodes;
  } else if ("inheritanceChain" in target) {
    nodes = target.artifactNodes;
  } else {
    if (options.tier) {
      const tierDef = target.tiers[options.tier];
      if (!tierDef) {
        throw new ProfilePackError(
          "PROFILE_TIER_NOT_FOUND",
          `Tier "${options.tier}" does not exist in profile pack "${target.id}".`,
          { packId: target.id, tier: options.tier }
        );
      }
      const allowed = new Set(tierDef.includedNodes);
      let parentTier = tierDef.extendsTier;
      const seenTiers = /* @__PURE__ */ new Set([options.tier]);
      while (parentTier) {
        if (seenTiers.has(parentTier)) {
          throw new ProfilePackError(
            "PROFILE_INHERITANCE_CYCLE",
            `Circular tier inheritance detected in pack "${target.id}" at tier "${parentTier}".`
          );
        }
        seenTiers.add(parentTier);
        const parentDef = target.tiers[parentTier];
        if (!parentDef) break;
        for (const n of parentDef.includedNodes) allowed.add(n);
        parentTier = parentDef.extendsTier;
      }
      nodes = target.artifactNodes.filter((node) => allowed.has(node.type));
    } else {
      nodes = target.artifactNodes;
    }
  }
  const byDimension = {
    value: [],
    ontology: [],
    epistemology: [],
    methodology: []
  };
  for (const node of nodes) {
    byDimension[node.dimension].push(cloneJson(node));
  }
  const coveredDimensions = ALL_COMPLETENESS_DIMENSIONS.filter((dim) => byDimension[dim].length > 0);
  const missingDimensions = ALL_COMPLETENESS_DIMENSIONS.filter((dim) => byDimension[dim].length === 0);
  const warnings = missingDimensions.map((dim) => {
    const labelMap = {
      value: "\u4EF7\u503C\u7EF4\u5EA6\uFF08value\uFF1A\u4E3A\u4EC0\u4E48\u505A/\u8BC9\u6C42/\u529F\u80FD\u4EF7\u503C\uFF09",
      ontology: "\u672C\u4F53\u7EF4\u5EA6\uFF08ontology\uFF1A\u4E1A\u52A1\u5BF9\u8C61/\u9886\u57DF\u8FB9\u754C/\u5951\u7EA6\uFF09",
      epistemology: "\u8BA4\u8BC6\u8BBA\u7EF4\u5EA6\uFF08epistemology\uFF1A\u573A\u666F\u5224\u636E/\u6D4B\u8BD5\u9A8C\u8BC1/\u8FFD\u8E2A\u77E9\u9635\uFF09",
      methodology: "\u65B9\u6CD5\u8BBA\u7EF4\u5EA6\uFF08methodology\uFF1A\u8BBE\u8BA1\u89C4\u683C/\u5B9E\u73B0\u8DEF\u5F84/\u5206\u914D\u6E05\u5355\uFF09"
    };
    return `\u7F3A\u5C11 ${labelMap[dim]} \u5236\u54C1\u8282\u70B9\u3002`;
  });
  return {
    complete: missingDimensions.length === 0,
    coveredDimensions,
    missingDimensions,
    byDimension,
    warnings
  };
}
function createProfilePackRegistry(options = {}) {
  return new ProfilePackRegistry(options);
}
function getDefaultProfilePackRegistry() {
  if (!_defaultRegistry) {
    _defaultRegistry = new ProfilePackRegistry();
  }
  return _defaultRegistry;
}
function listBuiltInProfilePacks() {
  return getDefaultProfilePackRegistry().list();
}
function getProfilePack(id, registry = getDefaultProfilePackRegistry()) {
  return registry.get(id);
}
function registerProfilePack(pack, registry = getDefaultProfilePackRegistry(), options = {}) {
  return registry.register(pack, options);
}
async function loadProfilePackFromFile(filePath) {
  const raw = JSON.parse(await readFile(filePath, "utf-8"));
  const validation = validateProfilePack(raw);
  if (!validation.valid) {
    throw new ProfilePackError(
      "PROFILE_SCHEMA_INVALID",
      `Invalid profile pack file "${filePath}": ${validation.errors.join("; ")}`,
      { filePath, errors: validation.errors }
    );
  }
  return raw;
}
function explainProfilePack(packId, tier, registry = getDefaultProfilePackRegistry()) {
  return registry.explain(packId, tier);
}
function matchProfilePacksByAnswers(answers, registry = getDefaultProfilePackRegistry()) {
  return registry.matchByAnswers(answers);
}
function composeProfilePacks(packSpecs, registry = getDefaultProfilePackRegistry()) {
  return registry.compose(packSpecs);
}
function normalizeProfilePacksDeclaration(value, options = {}) {
  const specs = [];
  const customFilePaths = [];
  const customDirs = [];
  const errors = [];
  if (value === void 0) {
    return { specs, customFilePaths, customDirs, errors };
  }
  const validateBuiltIn = options.validateBuiltInRefs !== false;
  const registry = validateBuiltIn ? getDefaultProfilePackRegistry() : void 0;
  const collectDeclaredCustomIds = (entries) => {
    const ids = /* @__PURE__ */ new Set();
    for (const entry of entries) {
      if (typeof entry === "object" && entry !== null && !Array.isArray(entry)) {
        const record = entry;
        if (typeof record.path === "string" && record.path.trim() && typeof record.id === "string" && record.id.trim()) {
          ids.add(record.id.trim());
        }
      }
    }
    return ids;
  };
  const pushEntry = (entry, entryPath, allowUnknownStringIds, declaredCustomIds) => {
    if (typeof entry === "string") {
      const trimmed = entry.trim();
      if (!trimmed) {
        errors.push({ path: entryPath, message: `Invalid ${entryPath}: profile pack spec must be a non-empty string.` });
        return;
      }
      try {
        const parsed = parseProfilePackSpec(trimmed);
        if (registry && !allowUnknownStringIds && !declaredCustomIds.has(parsed.packId)) {
          const pack = registry.get(parsed.packId);
          if (!pack) {
            errors.push({
              path: entryPath,
              message: `Unknown profile pack "${parsed.packId}" at ${entryPath}. Built-in packs: ${registry.list().map((p) => p.id).join(", ")}.`
            });
            return;
          }
          if (parsed.tier && !Object.prototype.hasOwnProperty.call(pack.tiers, parsed.tier)) {
            errors.push({
              path: entryPath,
              message: `Unknown tier "${parsed.tier}" for profile pack "${parsed.packId}" at ${entryPath}. Available tiers: ${Object.keys(pack.tiers).join(", ")}.`
            });
            return;
          }
        }
        specs.push(trimmed);
      } catch (err) {
        errors.push({ path: entryPath, message: err.message });
      }
      return;
    }
    if (typeof entry === "object" && entry !== null && !Array.isArray(entry)) {
      const record = entry;
      const id = record.id;
      const tier = record.tier;
      const packPath = record.path;
      if (typeof id !== "string" || !id.trim()) {
        errors.push({ path: `${entryPath}.id`, message: `Invalid ${entryPath}.id: must be a non-empty string.` });
        return;
      }
      if (tier !== void 0 && (typeof tier !== "string" || !tier.trim())) {
        errors.push({ path: `${entryPath}.tier`, message: `Invalid ${entryPath}.tier: must be a non-empty string.` });
        return;
      }
      if (packPath !== void 0) {
        if (typeof packPath !== "string" || !packPath.trim()) {
          errors.push({ path: `${entryPath}.path`, message: `Invalid ${entryPath}.path: must be a non-empty relative path.` });
          return;
        }
        const normalizedPath = packPath.trim().replace(/\\/g, "/");
        if (isAbsolute(normalizedPath) || normalizedPath.split("/").includes("..")) {
          errors.push({ path: `${entryPath}.path`, message: `Invalid ${entryPath}.path "${packPath}": must stay inside project root.` });
          return;
        }
        customFilePaths.push(normalizedPath);
      } else if (registry && !allowUnknownStringIds && !declaredCustomIds.has(id.trim())) {
        const pack = registry.get(id.trim());
        if (!pack) {
          errors.push({
            path: `${entryPath}.id`,
            message: `Unknown profile pack "${id.trim()}" at ${entryPath}.id without a custom path.`
          });
          return;
        }
        if (typeof tier === "string" && !Object.prototype.hasOwnProperty.call(pack.tiers, tier.trim())) {
          errors.push({
            path: `${entryPath}.tier`,
            message: `Unknown tier "${tier.trim()}" for profile pack "${id.trim()}" at ${entryPath}.tier.`
          });
          return;
        }
      }
      specs.push(typeof tier === "string" ? `${id.trim()}:${tier.trim()}` : id.trim());
      return;
    }
    errors.push({
      path: entryPath,
      message: `Invalid ${entryPath}: expected string spec or { id, tier?, path? } object.`
    });
  };
  if (Array.isArray(value)) {
    if (value.length === 0) {
      errors.push({ path: "profilePacks", message: "Invalid profilePacks: array must not be empty when declared." });
      return { specs, customFilePaths, customDirs, errors };
    }
    const declaredCustomIds = collectDeclaredCustomIds(value);
    value.forEach((entry, index) => pushEntry(entry, `profilePacks.${index}`, false, declaredCustomIds));
    return { specs, customFilePaths, customDirs, errors };
  }
  if (typeof value === "object" && value !== null) {
    const record = value;
    const hasCustomPathsOrDirs = Array.isArray(record.customPaths) || Array.isArray(record.customDirs);
    for (const dirField of ["customPaths", "customDirs"]) {
      const rawDirs = record[dirField];
      if (rawDirs !== void 0) {
        if (!Array.isArray(rawDirs) || rawDirs.some((item) => typeof item !== "string" || !item.trim())) {
          errors.push({ path: `profilePacks.${dirField}`, message: `Invalid profilePacks.${dirField}: must be an array of non-empty strings.` });
        } else {
          for (const item of rawDirs) {
            const normalized = item.trim().replace(/\\/g, "/");
            if (isAbsolute(normalized) || normalized.split("/").includes("..")) {
              errors.push({ path: `profilePacks.${dirField}`, message: `Invalid profilePacks.${dirField} entry "${item}": must be a relative path inside project root.` });
            } else if (dirField === "customPaths") {
              customFilePaths.push(normalized);
            } else {
              customDirs.push(normalized);
            }
          }
        }
      }
    }
    if (record.packs === void 0) {
      errors.push({ path: "profilePacks.packs", message: "Invalid profilePacks.packs: packs array is required when profilePacks is an object." });
      return { specs, customFilePaths, customDirs, errors };
    }
    if (!Array.isArray(record.packs) || record.packs.length === 0) {
      errors.push({ path: "profilePacks.packs", message: "Invalid profilePacks.packs: must be a non-empty array." });
      return { specs, customFilePaths, customDirs, errors };
    }
    const declaredCustomIds = collectDeclaredCustomIds(record.packs);
    record.packs.forEach((entry, index) => pushEntry(entry, `profilePacks.packs.${index}`, hasCustomPathsOrDirs, declaredCustomIds));
    return { specs, customFilePaths, customDirs, errors };
  }
  errors.push({ path: "profilePacks", message: "Invalid profilePacks: must be a string array or configuration object." });
  return { specs, customFilePaths, customDirs, errors };
}
async function checkProjectProfilePacks(root) {
  const absoluteRoot = resolve(root);
  const configPath = join2(absoluteRoot, "artifact-graph.config.yaml");
  const errors = [];
  const warnings = [];
  let rawConfig;
  try {
    rawConfig = await readFile(configPath, "utf-8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return {
        schemaVersion: "1.0",
        root: absoluteRoot,
        configExists: false,
        configured: false,
        valid: false,
        declaredSpecs: [],
        errors: [{ code: "CONFIG_MISSING", path: "artifact-graph.config.yaml", message: `Missing config file: ${configPath}` }],
        warnings,
        writes: "none"
      };
    }
    throw error;
  }
  let document;
  try {
    document = yaml.load(rawConfig) ?? {};
  } catch (error) {
    return {
      schemaVersion: "1.0",
      root: absoluteRoot,
      configExists: true,
      configured: false,
      valid: false,
      declaredSpecs: [],
      errors: [{ code: "CONFIG_PARSE_ERROR", path: "artifact-graph.config.yaml", message: error.message }],
      warnings,
      writes: "none"
    };
  }
  const docObj = typeof document === "object" && document !== null && !Array.isArray(document) ? document : {};
  if (docObj.profilePacks === void 0) {
    warnings.push({
      code: "PROFILE_PACKS_NOT_CONFIGURED",
      path: "profilePacks",
      message: "artifact-graph.config.yaml \u672A\u58F0\u660E profilePacks\uFF1B\u53EF\u4F7F\u7528 `artifact-graph profile list` \u67E5\u770B\u5185\u7F6E\u9886\u57DF\u753B\u50CF\u5305\u3002"
    });
    return {
      schemaVersion: "1.0",
      root: absoluteRoot,
      configExists: true,
      configured: false,
      valid: true,
      declaredSpecs: [],
      errors,
      warnings,
      writes: "none"
    };
  }
  const normalized = normalizeProfilePacksDeclaration(docObj.profilePacks, { validateBuiltInRefs: false });
  for (const errItem of normalized.errors) {
    errors.push({ code: "PROFILE_PACK_CONFIG_INVALID", path: errItem.path, message: errItem.message });
  }
  const realRoot = existsSync(absoluteRoot) ? realpathSync(absoluteRoot) : absoluteRoot;
  const isRealPathContained = (targetPath) => {
    if (!existsSync(targetPath)) return true;
    const realTarget = realpathSync(targetPath);
    const rel = relative2(realRoot, realTarget);
    return rel === "" || !rel.startsWith("..") && !isAbsolute(rel);
  };
  const registry = createProfilePackRegistry({ loadBuiltIns: true });
  for (const relPath of normalized.customFilePaths) {
    const absPath = resolve(absoluteRoot, relPath);
    if (!isRealPathContained(absPath)) {
      errors.push({
        code: "PROFILE_PATH_OUTSIDE_ROOT",
        path: relPath,
        message: `Custom profile path "${relPath}" resolves outside project root via symlink.`
      });
      continue;
    }
    try {
      await registry.registerFromFile(absPath, { allowOverride: true });
    } catch (error) {
      const code = error instanceof ProfilePackError ? error.code : "PROFILE_LOAD_ERROR";
      errors.push({ code, path: relPath, message: error.message });
    }
  }
  for (const relDir of normalized.customDirs) {
    const absDir = resolve(absoluteRoot, relDir);
    if (!existsSync(absDir)) {
      errors.push({ code: "PROFILE_DIR_MISSING", path: relDir, message: `Custom profile directory not found: ${relDir}` });
      continue;
    }
    if (!isRealPathContained(absDir)) {
      errors.push({
        code: "PROFILE_PATH_OUTSIDE_ROOT",
        path: relDir,
        message: `Custom profile directory "${relDir}" resolves outside project root via symlink.`
      });
      continue;
    }
    const files = readdirSync(absDir).filter((f) => f.endsWith(".json")).sort((a, b) => a.localeCompare(b));
    for (const file of files) {
      const fileRel = join2(relDir, file);
      const absFile = join2(absDir, file);
      if (!isRealPathContained(absFile)) {
        errors.push({
          code: "PROFILE_PATH_OUTSIDE_ROOT",
          path: fileRel,
          message: `Custom profile file "${fileRel}" resolves outside project root via symlink.`
        });
        continue;
      }
      try {
        await registry.registerFromFile(absFile, { allowOverride: true });
      } catch (error) {
        const code = error instanceof ProfilePackError ? error.code : "PROFILE_LOAD_ERROR";
        errors.push({ code, path: fileRel, message: error.message });
      }
    }
  }
  let composed;
  if (errors.length === 0 && normalized.specs.length > 0) {
    try {
      composed = registry.compose(normalized.specs);
      if (!composed.completeness.complete) {
        for (const warnMsg of composed.completeness.warnings) {
          warnings.push({ code: "DIMENSION_INCOMPLETE", path: "profilePacks", message: warnMsg });
        }
      }
    } catch (error) {
      const code = error instanceof ProfilePackError ? error.code : "PROFILE_COMPOSE_ERROR";
      errors.push({ code, path: "profilePacks", message: error.message });
    }
  }
  return {
    schemaVersion: "1.0",
    root: absoluteRoot,
    configExists: true,
    configured: true,
    valid: errors.length === 0,
    declaredSpecs: normalized.specs,
    ...composed ? { composed } : {},
    errors,
    warnings,
    writes: "none"
  };
}
function renderProfileListMarkdown(packs) {
  const lines = [
    "# Built-in & Registered Profile Packs",
    "",
    ...packs.flatMap((pack) => [
      `## ${pack.id} (v${pack.version}) \u2014 ${pack.title}`,
      `- Summary: ${pack.summary}`,
      `- Tiers: ${Object.keys(pack.tiers).join(", ")} (default: ${pack.defaultTier ?? Object.keys(pack.tiers)[0]})`,
      `- Artifact nodes: ${pack.artifactNodes.map((n) => `${n.type}[${n.dimension}]`).join(", ")}`,
      ""
    ])
  ];
  return `${lines.join("\n")}
`;
}
function renderProfileExplainMarkdown(explained) {
  const lines = [
    `# Profile Pack: ${explained.packId}:${explained.tier} \u2014 ${explained.tierTitle}`,
    "",
    `- Version: \`${explained.version}\``,
    `- Summary: ${explained.tierSummary}`,
    `- Inheritance chain: ${explained.inheritanceChain.join(" -> ")}`,
    `- 4D completeness: ${explained.completeness.complete ? "COMPLETE" : `INCOMPLETE (missing: ${explained.completeness.missingDimensions.join(", ")})`}`,
    "",
    "## Artifact Nodes",
    ...explained.artifactNodes.map(
      (n) => `- \`${n.type}\` (${n.displayName}) \u2014 dimension: \`${n.dimension}\`, required: ${n.required}`
    ),
    "",
    "## Test Surface Routing",
    ...Object.entries(explained.surfaceTestRouting).map(
      ([surface, refs]) => `- \`${surface}\`: ${refs.map((r) => `${r.skillFamily}/${r.entry}`).join(", ")}`
    ),
    ""
  ];
  return `${lines.join("\n")}
`;
}
function renderProfileComposeMarkdown(composed) {
  const lines = [
    "# Composed Profile Pack",
    "",
    `- Specs: ${composed.specs.join(" + ")}`,
    `- 4D completeness: ${composed.completeness.complete ? "COMPLETE" : `INCOMPLETE (missing: ${composed.completeness.missingDimensions.join(", ")})`}`,
    "",
    "## Merged Artifact Nodes",
    ...composed.artifactNodes.map(
      (n) => `- \`${n.type}\` (${n.displayName}) \u2014 dimension: \`${n.dimension}\`, required: ${n.required}`
    ),
    "",
    "## Test Surface Routing",
    ...Object.entries(composed.surfaceTestRouting).map(
      ([surface, refs]) => `- \`${surface}\`: ${refs.map((r) => `${r.skillFamily}/${r.entry}`).join(", ")}`
    ),
    ""
  ];
  return `${lines.join("\n")}
`;
}
function renderProfileCheckMarkdown(report) {
  const lines = [
    "# Project Profile Check",
    "",
    `- Root: \`${report.root}\``,
    `- Configured: ${report.configured}`,
    `- Valid: ${report.valid}`,
    ...report.declaredSpecs.length > 0 ? [`- Declared specs: ${report.declaredSpecs.join(", ")}`] : [],
    "",
    ...report.errors.length > 0 ? ["## Errors", ...report.errors.map((e) => `- [${e.code}] \`${e.path}\`: ${e.message}`), ""] : [],
    ...report.warnings.length > 0 ? ["## Warnings", ...report.warnings.map((w) => `- [${w.code}] \`${w.path}\`: ${w.message}`), ""] : []
  ];
  return `${lines.join("\n")}
`;
}
var ALL_COMPLETENESS_DIMENSIONS, ProfilePackError, _cachedPackageRoot, _cachedProfileSchemaValidator, _defaultRegistry, ProfilePackRegistry;
var init_profile_pack_registry = __esm({
  "src/profile-pack-registry.ts"() {
    "use strict";
    ALL_COMPLETENESS_DIMENSIONS = [
      "value",
      "ontology",
      "epistemology",
      "methodology"
    ];
    ProfilePackError = class extends Error {
      constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = "ProfilePackError";
      }
      code;
      details;
    };
    ProfilePackRegistry = class {
      packs = /* @__PURE__ */ new Map();
      constructor(options = {}) {
        if (options.loadBuiltIns !== false) {
          this.loadBuiltInPacks();
        }
        for (const pack of options.extraPacks ?? []) {
          this.register(pack, { allowOverride: true });
        }
      }
      loadBuiltInPacks() {
        const packsDir = join2(resolvePackageRoot(), "profiles", "packs");
        if (!existsSync(packsDir)) return;
        const files = readdirSync(packsDir).filter((name) => name.endsWith(".json")).sort((a, b) => a.localeCompare(b));
        for (const file of files) {
          const raw = JSON.parse(readFileSync(join2(packsDir, file), "utf-8"));
          this.register(raw, { allowOverride: true });
        }
      }
      list() {
        return [...this.packs.values()].sort((a, b) => a.id.localeCompare(b.id)).map((pack) => cloneJson(pack));
      }
      has(id) {
        return this.packs.has(id);
      }
      get(id) {
        const pack = this.packs.get(id);
        return pack ? cloneJson(pack) : void 0;
      }
      register(rawPack, options = {}) {
        const validation = validateProfilePack(rawPack);
        if (!validation.valid) {
          const hasCycle = validation.errors.some((e) => e.includes("Circular extendsTier"));
          throw new ProfilePackError(
            hasCycle ? "PROFILE_INHERITANCE_CYCLE" : "PROFILE_SCHEMA_INVALID",
            `Invalid profile pack: ${validation.errors.join("; ")}`,
            { errors: validation.errors }
          );
        }
        const pack = cloneJson(rawPack);
        if (this.packs.has(pack.id) && !options.allowOverride) {
          throw new ProfilePackError(
            "PROFILE_DUPLICATE_ID",
            `Profile pack "${pack.id}" is already registered.`,
            { packId: pack.id }
          );
        }
        this.packs.set(pack.id, pack);
        return cloneJson(pack);
      }
      async registerFromFile(filePath, options = {}) {
        const raw = JSON.parse(await readFile(filePath, "utf-8"));
        return this.register(raw, options);
      }
      resolveTierChain(packId, requestedTier, visiting) {
        const pack = this.packs.get(packId);
        if (!pack) {
          throw new ProfilePackError(
            "PROFILE_NOT_FOUND",
            `Unknown profile pack "${packId}". Available packs: ${[...this.packs.keys()].sort().join(", ")}`,
            { packId }
          );
        }
        const tierId = requestedTier ?? pack.defaultTier ?? Object.keys(pack.tiers)[0];
        if (!tierId || !Object.prototype.hasOwnProperty.call(pack.tiers, tierId)) {
          throw new ProfilePackError(
            "PROFILE_TIER_NOT_FOUND",
            `Unknown tier "${String(tierId)}" in profile pack "${packId}". Available tiers: ${Object.keys(pack.tiers).join(", ")}`,
            { packId, tier: tierId }
          );
        }
        const key = `${packId}:${tierId}`;
        if (visiting.has(key)) {
          throw new ProfilePackError(
            "PROFILE_INHERITANCE_CYCLE",
            `Circular profile inheritance detected at "${key}".`,
            { key, chain: [...visiting, key] }
          );
        }
        visiting.add(key);
        const tierDef = pack.tiers[tierId];
        const chain = [];
        if (tierDef.extendsPack) {
          const parsedParent = parseProfilePackSpec(tierDef.extendsPack);
          chain.push(...this.resolveTierChain(parsedParent.packId, parsedParent.tier, visiting));
        }
        if (tierDef.extendsTier) {
          chain.push(...this.resolveTierChain(packId, tierDef.extendsTier, visiting));
        }
        visiting.delete(key);
        chain.push({ pack, tierId, tierDef });
        return chain;
      }
      explain(packId, tier) {
        const parsed = packId.includes(":") && !tier ? parseProfilePackSpec(packId) : { packId, tier };
        const chain = this.resolveTierChain(parsed.packId, parsed.tier, /* @__PURE__ */ new Set());
        const targetEntry = chain[chain.length - 1];
        const composed = this.composeResolvedChains([chain], [`${targetEntry.pack.id}:${targetEntry.tierId}`]);
        return {
          packId: targetEntry.pack.id,
          version: targetEntry.pack.version,
          title: targetEntry.pack.title,
          summary: targetEntry.pack.summary,
          tier: targetEntry.tierId,
          tierTitle: targetEntry.tierDef.title,
          tierSummary: targetEntry.tierDef.summary,
          inheritanceChain: chain.map((item) => `${item.pack.id}:${item.tierId}`),
          manualConfirmations: cloneJson(targetEntry.tierDef.manualConfirmations ?? []),
          artifactNodes: composed.artifactNodes,
          conditionalNodes: composed.conditionalNodes,
          allowedEdges: composed.allowedEdges,
          skillBindings: composed.skillBindings,
          surfaceTestRouting: composed.surfaceTestRouting,
          forbiddenSkills: composed.forbiddenSkills,
          exitGates: composed.exitGates,
          completeness: composed.completeness
        };
      }
      compose(packSpecs) {
        if (packSpecs.length === 0) {
          throw new ProfilePackError("PROFILE_SPEC_INVALID", "At least one profile pack spec is required to compose.");
        }
        const normalizedSpecs = [];
        const chains = [];
        const seenExactSpec = /* @__PURE__ */ new Set();
        for (const rawSpec of packSpecs) {
          const { packId, tier } = parseProfilePackSpec(rawSpec);
          const chain = this.resolveTierChain(packId, tier, /* @__PURE__ */ new Set());
          const leaf = chain[chain.length - 1];
          const canonicalSpec = `${leaf.pack.id}:${leaf.tierId}`;
          if (!seenExactSpec.has(canonicalSpec)) {
            seenExactSpec.add(canonicalSpec);
            normalizedSpecs.push(canonicalSpec);
            chains.push(chain);
          }
        }
        return this.composeResolvedChains(chains, normalizedSpecs);
      }
      composeResolvedChains(chains, specs) {
        const nodeMap = /* @__PURE__ */ new Map();
        const conditionalMap = /* @__PURE__ */ new Map();
        const edgeMap = /* @__PURE__ */ new Map();
        const skillBindings = emptySkillBindings();
        const forbiddenMap = /* @__PURE__ */ new Map();
        const exitGateMap = /* @__PURE__ */ new Map();
        const packSummaries = [];
        const inheritanceChains = {};
        const contributingPacks = /* @__PURE__ */ new Map();
        for (const chain of chains) {
          const leaf = chain[chain.length - 1];
          const leafKey = `${leaf.pack.id}:${leaf.tierId}`;
          packSummaries.push({
            id: leaf.pack.id,
            version: leaf.pack.version,
            tier: leaf.tierId,
            title: leaf.pack.title
          });
          inheritanceChains[leafKey] = chain.map((item) => `${item.pack.id}:${item.tierId}`);
          const chainRequestedGateIds = /* @__PURE__ */ new Set();
          const chainPacks = /* @__PURE__ */ new Map();
          for (const step of chain) {
            contributingPacks.set(step.pack.id, step.pack);
            chainPacks.set(step.pack.id, step.pack);
            const packNodeLookup = new Map(step.pack.artifactNodes.map((node) => [node.type, node]));
            for (const nodeType of step.tierDef.includedNodes) {
              const def = packNodeLookup.get(nodeType);
              if (!def) {
                throw new ProfilePackError(
                  "PROFILE_NODE_UNDEFINED",
                  `Node "${nodeType}" in ${step.pack.id}:${step.tierId} is not defined in artifactNodes.`,
                  { packId: step.pack.id, tier: step.tierId, nodeType }
                );
              }
              const existing = nodeMap.get(nodeType);
              if (existing) {
                if (existing.dimension !== def.dimension) {
                  throw new ProfilePackError(
                    "PROFILE_NODE_DIMENSION_CONFLICT",
                    `Node "${nodeType}" has conflicting dimensions ("${existing.dimension}" vs "${def.dimension}") across composed packs.`,
                    { nodeType, leftDimension: existing.dimension, rightDimension: def.dimension }
                  );
                }
                if (existing.format !== void 0 && def.format !== void 0 && existing.format !== def.format) {
                  throw new ProfilePackError(
                    "PROFILE_NODE_CONTRACT_CONFLICT",
                    `Node "${nodeType}" has conflicting formats ("${existing.format}" vs "${def.format}") across composed packs.`,
                    { nodeType, field: "format", leftValue: existing.format, rightValue: def.format }
                  );
                }
                if (existing.format === void 0 && def.format !== void 0) {
                  existing.format = def.format;
                }
                if (existing.idField !== void 0 && def.idField !== void 0 && existing.idField !== def.idField) {
                  throw new ProfilePackError(
                    "PROFILE_NODE_CONTRACT_CONFLICT",
                    `Node "${nodeType}" has conflicting idField ("${existing.idField}" vs "${def.idField}") across composed packs.`,
                    { nodeType, field: "idField", leftValue: existing.idField, rightValue: def.idField }
                  );
                }
                if (existing.idField === void 0 && def.idField !== void 0) {
                  existing.idField = def.idField;
                }
                if (existing.idPatterns !== void 0 && def.idPatterns !== void 0) {
                  const leftPatterns = [...new Set(existing.idPatterns)].sort((a, b) => a.localeCompare(b));
                  const rightPatterns = [...new Set(def.idPatterns)].sort((a, b) => a.localeCompare(b));
                  if (JSON.stringify(leftPatterns) !== JSON.stringify(rightPatterns)) {
                    throw new ProfilePackError(
                      "PROFILE_NODE_CONTRACT_CONFLICT",
                      `Node "${nodeType}" has incompatible idPatterns (${leftPatterns.join(", ")} vs ${rightPatterns.join(", ")}) across composed packs.`,
                      { nodeType, field: "idPatterns", leftValue: leftPatterns, rightValue: rightPatterns }
                    );
                  }
                } else if (existing.idPatterns === void 0 && def.idPatterns !== void 0) {
                  existing.idPatterns = cloneJson(def.idPatterns);
                }
                existing.required = existing.required || def.required;
                if (def.defaultPaths) {
                  const mergedPaths = /* @__PURE__ */ new Set([...existing.defaultPaths ?? [], ...def.defaultPaths]);
                  existing.defaultPaths = [...mergedPaths];
                }
              } else {
                nodeMap.set(nodeType, cloneJson(def));
              }
            }
            for (const cond of step.tierDef.conditionalNodes ?? []) {
              if (!conditionalMap.has(cond.type)) {
                conditionalMap.set(cond.type, cloneJson(cond));
              }
            }
            for (const gateId of step.tierDef.exitGates ?? []) {
              chainRequestedGateIds.add(gateId);
            }
          }
          for (const pack of chainPacks.values()) {
            for (const gate of pack.exitGates) {
              if (chainRequestedGateIds.size > 0 && !chainRequestedGateIds.has(gate.id)) {
                continue;
              }
              const existing = exitGateMap.get(gate.id);
              if (existing) {
                existing.blocking = existing.blocking || gate.blocking;
              } else {
                exitGateMap.set(gate.id, cloneJson(gate));
              }
            }
          }
        }
        for (const pack of contributingPacks.values()) {
          for (const edge2 of pack.allowedEdges) {
            const key = `${edge2.from}|${edge2.to}|${edge2.kind}`;
            if (!edgeMap.has(key)) {
              edgeMap.set(key, cloneJson(edge2));
            }
          }
          mergeSkillBindingsInto(skillBindings, pack.skillBindings);
          for (const rule of pack.forbiddenSkills ?? []) {
            const key = `${rule.skillFamily}::${rule.surface}`;
            if (!forbiddenMap.has(key)) {
              forbiddenMap.set(key, cloneJson(rule));
            }
          }
        }
        for (const chain of chains) {
          for (const step of chain) {
            mergeSkillBindingsInto(skillBindings, step.tierDef.skillBindings);
          }
        }
        const forbiddenRules = [...forbiddenMap.values()];
        for (const phase of ["generate", "deterministicCheck", "independentReview", "test", "release", "optionalAddons"]) {
          for (const ref of skillBindings[phase] ?? []) {
            const surface = ref.surface ?? "general";
            const violated = forbiddenRules.find(
              (rule) => rule.skillFamily === ref.skillFamily && rule.surface === surface
            );
            if (violated) {
              throw new ProfilePackError(
                "PROFILE_SKILL_CONFLICT",
                `Skill binding conflict on surface "${surface}": "${ref.skillFamily}" is forbidden (${violated.reason}).`,
                { skillFamily: ref.skillFamily, surface, reason: violated.reason }
              );
            }
          }
        }
        if (skillBindings.optionalAddons && skillBindings.optionalAddons.length === 0) {
          delete skillBindings.optionalAddons;
        }
        const composed = {
          schemaVersion: "1.0",
          specs,
          packs: packSummaries,
          inheritanceChains,
          artifactNodes: [...nodeMap.values()],
          conditionalNodes: [...conditionalMap.values()],
          allowedEdges: [...edgeMap.values()],
          skillBindings,
          surfaceTestRouting: buildSurfaceTestRouting(skillBindings.test),
          forbiddenSkills: forbiddenRules,
          exitGates: [...exitGateMap.values()],
          completeness: {
            complete: false,
            coveredDimensions: [],
            missingDimensions: [...ALL_COMPLETENESS_DIMENSIONS],
            byDimension: { value: [], ontology: [], epistemology: [], methodology: [] },
            warnings: []
          }
        };
        composed.completeness = checkProfileDimensionCompleteness(composed);
        return composed;
      }
      matchByAnswers(answers) {
        const tokens = [
          answers.text ?? "",
          ...answers.keywords ?? [],
          ...answers.projectShapes ?? [],
          ...answers.goals ?? []
        ].join(" ").toLowerCase();
        const results = [];
        for (const pack of this.packs.values()) {
          const tierScores = /* @__PURE__ */ new Map();
          const ensureTier = (tierId) => {
            if (!tierScores.has(tierId)) {
              tierScores.set(tierId, { score: 0, signals: [] });
            }
            return tierScores.get(tierId);
          };
          for (const signal of pack.selectionSignals) {
            if (typeof signal === "string") {
              const hit = tokens.includes(signal.toLowerCase());
              if (hit) {
                const tierId = pack.defaultTier ?? Object.keys(pack.tiers)[0];
                const bucket = ensureTier(tierId);
                bucket.score += 1;
                bucket.signals.push(signal);
              }
              continue;
            }
            const matchedKeywords = signal.keywords.filter((kw) => tokens.includes(kw.toLowerCase()));
            if (matchedKeywords.length > 0) {
              const tierId = signal.recommendedTier && pack.tiers[signal.recommendedTier] ? signal.recommendedTier : pack.defaultTier ?? Object.keys(pack.tiers)[0];
              const bucket = ensureTier(tierId);
              bucket.score += (signal.weight ?? 1) * matchedKeywords.length;
              bucket.signals.push(`${signal.label}\uFF08\u547D\u4E2D\uFF1A${matchedKeywords.join(", ")}\uFF09`);
            }
          }
          if (pack.id === "skill-family") {
            if (answers.hasSkill && answers.complexity === "lightweight") {
              const b = ensureTier("L1");
              b.score += 3;
              b.signals.push("\u8F7B\u91CF\u5355\u6280\u80FD\u9700\u6C42\uFF08L1\uFF09");
            } else if (answers.isMultiHostSkillFamily || answers.hasSkill && answers.complexity !== "lightweight") {
              const b = ensureTier("L2");
              b.score += 3;
              b.signals.push("\u591A\u5BBF\u4E3B\u6280\u80FD\u65CF\u6216\u6807\u51C6\u6F14\u8FDB\u6863\uFF08L2\uFF09");
            }
          } else if (pack.id === "software-engineering") {
            if (answers.hasWebUi) {
              const b = ensureTier("web");
              b.score += 3;
              b.signals.push("\u5305\u542B Web \u6D4F\u89C8\u5668\u4EA4\u4E92\u754C\u9762");
            }
            if (answers.hasApi) {
              const b = ensureTier("api");
              b.score += 2.5;
              b.signals.push("\u5305\u542B\u540E\u7AEF API \u670D\u52A1");
            }
            if (answers.hasCli) {
              const b = ensureTier("cli");
              b.score += 2.5;
              b.signals.push("\u5305\u542B\u547D\u4EE4\u884C CLI \u5DE5\u5177");
            }
            if (answers.hasDesktop) {
              const b = ensureTier("desktop");
              b.score += 2.5;
              b.signals.push("\u5305\u542B\u684C\u9762\u5BA2\u6237\u7AEF\u5E94\u7528");
            }
          } else if (pack.id === "portfolio-governance") {
            if (answers.isMultiRepoPortfolio) {
              const b = ensureTier("standard");
              b.score += 3.5;
              b.signals.push("\u6D89\u53CA\u591A\u4ED3\u7EDF\u7B79\u5206\u914D\u4E0E\u8DE8\u4ED3\u56DE\u6307\u6CBB\u7406");
            }
          } else if (pack.id === "process-governance") {
            if (answers.needsProcessModeling) {
              if (answers.complexity === "lightweight") {
                const b = ensureTier("lightweight");
                b.score += 3;
                b.signals.push("\u8F7B\u91CF\u4E1A\u52A1\u6D41\u7A0B\u73B0\u72B6\u68B3\u7406\uFF08lightweight\uFF09");
              } else {
                const b = ensureTier("standard");
                b.score += 3;
                b.signals.push("\u4F01\u4E1A\u4E1A\u52A1\u6D41\u7A0B\u6CBB\u7406\u4E0E\u8054\u5408\u8BC4\u5BA1\u5F52\u6863\uFF08standard\uFF09");
              }
            }
          }
          const recommendedAddons = [];
          if (pack.id === "software-engineering") {
            if (answers.needsProcessModeling || /流程|bpmn|sop|flow-architect/i.test(tokens)) {
              recommendedAddons.push("flow-architect");
            }
            if (answers.needsCostModeling || /成本|造价|预算|cost-modeler/i.test(tokens)) {
              recommendedAddons.push("cost-modeler");
            }
          }
          for (const [tierId, entry] of tierScores.entries()) {
            if (entry.score <= 0) continue;
            const tierDef = pack.tiers[tierId];
            if (!tierDef) continue;
            results.push({
              packId: pack.id,
              tier: tierId,
              packTitle: pack.title,
              tierTitle: tierDef.title,
              score: Number(entry.score.toFixed(2)),
              matchedSignals: [...new Set(entry.signals)],
              recommendedAddons,
              reason: `\u5339\u914D\u7279\u5F81\uFF1A${[...new Set(entry.signals)].join("\uFF1B")}`
            });
          }
        }
        return results.sort((a, b) => b.score - a.score || a.packId.localeCompare(b.packId) || a.tier.localeCompare(b.tier));
      }
    };
  }
});

// src/doctor.ts
import yaml2 from "js-yaml";
import _AjvModule2 from "ajv";
import { readFile as readFile2 } from "fs/promises";
import { isAbsolute as isAbsolute2, join as join3 } from "path";
function getShapeValidator() {
  if (!_validateConfigShape) {
    const AjvCtor = _AjvModule2;
    const ajv = new AjvCtor({ allErrors: true, strict: false });
    _validateConfigShape = ajv.compile(CONFIG_SHAPE_SCHEMA);
  }
  return _validateConfigShape;
}
function instancePathToField(instancePath, params) {
  const missing = typeof params?.missingProperty === "string" ? params.missingProperty : void 0;
  if (!instancePath || instancePath === "") {
    return missing && missing.length > 0 ? missing : "(root)";
  }
  const path = instancePath.replace(/^\//, "").replace(/\//g, ".");
  return missing && missing.length > 0 ? `${path}.${missing}` : path;
}
function pushError(errors, path, message) {
  errors.push({ path, message, severity: "error" });
}
function warnUnknownObjectKeys(value, path, knownKeys, warnings) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return;
  for (const key of Object.keys(value)) {
    if (knownKeys.has(key)) continue;
    const field = path ? `${path}.${key}` : key;
    warnings.push({
      path: field,
      message: `Unknown config key ${key} at ${field}: kept for compatibility and not treated as a declared field.`,
      severity: "warning"
    });
  }
}
function warnUnknownArrayObjectKeys(value, path, knownKeys, warnings) {
  if (!Array.isArray(value)) return;
  value.forEach((entry, index) => {
    warnUnknownObjectKeys(entry, `${path}.${index}`, knownKeys, warnings);
  });
}
function collectNestedUnknownKeyWarnings(document, warnings) {
  warnUnknownObjectKeys(document, "", KNOWN_TOP_LEVEL_KEYS, warnings);
  const types = document.types;
  if (types && typeof types === "object" && !Array.isArray(types)) {
    for (const [typeName, definition] of Object.entries(types)) {
      const typePath = `types.${typeName}`;
      warnUnknownObjectKeys(definition, typePath, TYPE_OBJECT_KEYS, warnings);
      if (definition && typeof definition === "object" && !Array.isArray(definition)) {
        warnUnknownArrayObjectKeys(
          definition.extraFields,
          `${typePath}.extraFields`,
          EXTRA_FIELD_KEYS,
          warnings
        );
      }
    }
  }
  warnUnknownArrayObjectKeys(document.allowedEdges, "allowedEdges", EDGE_RULE_KEYS, warnings);
  warnUnknownArrayObjectKeys(document.forbiddenEdges, "forbiddenEdges", EDGE_RULE_KEYS, warnings);
  warnUnknownObjectKeys(document.context, "context", CONTEXT_KEYS, warnings);
  const idRanges = document.idRanges;
  if (idRanges && typeof idRanges === "object" && !Array.isArray(idRanges)) {
    for (const [layer, ranges] of Object.entries(idRanges)) {
      if (!ranges || typeof ranges !== "object" || Array.isArray(ranges)) continue;
      for (const [rangeName, entry] of Object.entries(ranges)) {
        warnUnknownObjectKeys(entry, `idRanges.${layer}.${rangeName}`, ID_RANGE_ENTRY_KEYS, warnings);
      }
    }
  }
  const relationSemantics = document.relationSemantics;
  if (relationSemantics && typeof relationSemantics === "object" && !Array.isArray(relationSemantics)) {
    for (const [kind, spec] of Object.entries(relationSemantics)) {
      const specPath = `relationSemantics.${kind}`;
      warnUnknownObjectKeys(spec, specPath, RELATION_SEMANTICS_KEYS, warnings);
      if (spec && typeof spec === "object" && !Array.isArray(spec)) {
        warnUnknownObjectKeys(
          spec.partial,
          `${specPath}.partial`,
          RELATION_PARTIAL_KEYS,
          warnings
        );
      }
    }
  }
  const e2e = document.e2e;
  if (e2e && typeof e2e === "object" && !Array.isArray(e2e)) {
    const e2eRecord = e2e;
    warnUnknownObjectKeys(e2eRecord, "e2e", E2E_KEYS, warnings);
    warnUnknownArrayObjectKeys(e2eRecord.scenario_waivers, "e2e.scenario_waivers", WAIVER_KEYS, warnings);
    warnUnknownArrayObjectKeys(e2eRecord.feature_waivers, "e2e.feature_waivers", WAIVER_KEYS, warnings);
    warnUnknownArrayObjectKeys(e2eRecord.runners, "e2e.runners", RUNNER_KEYS, warnings);
  }
  warnUnknownObjectKeys(document.implementationSurface, "implementationSurface", IMPLEMENTATION_SURFACE_KEYS, warnings);
  warnUnknownObjectKeys(document.knowledgeAssets, "knowledgeAssets", KNOWLEDGE_ASSETS_KEYS, warnings);
  if (document.profilePacks && typeof document.profilePacks === "object" && !Array.isArray(document.profilePacks)) {
    warnUnknownObjectKeys(document.profilePacks, "profilePacks", PROFILE_PACKS_OBJECT_KEYS, warnings);
  }
}
function typeHasDefaultPaths(typeName) {
  const base = DEFAULT_SCHEMA.types[typeName];
  return Array.isArray(base?.paths);
}
function collectCustomTypePathErrors(types, errors) {
  if (types === void 0) return;
  if (typeof types !== "object" || types === null || Array.isArray(types)) return;
  for (const [typeName, definition] of Object.entries(types)) {
    if (definition === void 0 || definition === null) {
      if (!typeHasDefaultPaths(typeName)) {
        pushError(errors, `types.${typeName}.paths`, `Invalid types.${typeName}.paths: must be array`);
      }
      continue;
    }
    if (typeof definition !== "object" || Array.isArray(definition)) continue;
    const paths = definition.paths;
    if (paths === void 0 && !typeHasDefaultPaths(typeName)) {
      pushError(errors, `types.${typeName}.paths`, `Invalid types.${typeName}.paths: must be array`);
    }
  }
}
function collectRelationSemanticsErrors(value, errors) {
  if (value === void 0) return;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    pushError(errors, "relationSemantics", "Invalid relationSemantics: must be an object keyed by relation kind.");
    return;
  }
  for (const [kind, spec] of Object.entries(value)) {
    const path = `relationSemantics.${kind}`;
    if (!kind.trim() || typeof spec !== "object" || spec === null || Array.isArray(spec)) {
      pushError(errors, path, `Invalid relationSemantics.${kind}: must be an object.`);
      continue;
    }
    const record = spec;
    if (typeof record.label !== "string" || !record.label.trim()) {
      pushError(errors, `${path}.label`, `Invalid relationSemantics.${kind}.label: must be a non-empty string.`);
    }
    if (!Array.isArray(record.targetTypes) || record.targetTypes.some((item) => typeof item !== "string" || !item.trim())) {
      pushError(errors, `${path}.targetTypes`, `Invalid relationSemantics.${kind}.targetTypes: must be an array of non-empty strings.`);
    }
    if (!Array.isArray(record.fields) || record.fields.length === 0 || record.fields.some((item) => typeof item !== "string" || !item.trim())) {
      pushError(errors, `${path}.fields`, `Invalid relationSemantics.${kind}.fields: must be a non-empty array of strings.`);
    }
    if (record.partial !== void 0 && (typeof record.partial !== "object" || record.partial === null || Array.isArray(record.partial) || typeof record.partial.sectionField !== "string" || !record.partial.sectionField.trim())) {
      pushError(
        errors,
        `${path}.partial.sectionField`,
        `Invalid relationSemantics.${kind}.partial.sectionField: must be a non-empty string.`
      );
    }
  }
}
function collectStatusViewsErrors(value, errors) {
  if (value === void 0) return;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    pushError(errors, "statusViews", "Invalid statusViews: must be an object keyed by status.");
    return;
  }
  for (const [status, bucket] of Object.entries(value)) {
    if (!status.trim() || !["current", "planned", "history"].includes(bucket)) {
      pushError(errors, `statusViews.${status}`, `Invalid statusViews.${status}: expected current, planned, or history.`);
    }
  }
}
function collectWaiverErrors(waivers, field, errors) {
  if (waivers === void 0) return;
  if (!Array.isArray(waivers)) {
    pushError(errors, field, `Invalid ${field}: must be an array of {id, reason} objects.`);
    return;
  }
  waivers.forEach((entry, index) => {
    const path = `${field}.${index}`;
    if (typeof entry !== "object" || entry === null || !("id" in entry) || !("reason" in entry)) {
      pushError(errors, path, `Invalid ${field} entry: ${JSON.stringify(entry)}. Must be {id, reason} object.`);
      return;
    }
    const record = entry;
    if (typeof record.id !== "string" || !record.id.trim()) {
      pushError(errors, `${path}.id`, `Invalid ${field} entry: id must be a non-empty string. Got: ${JSON.stringify(record.id)}`);
    }
    if (typeof record.reason !== "string" || !record.reason.trim()) {
      pushError(errors, `${path}.reason`, `Invalid ${field} entry: reason must be a non-empty string. Got: ${JSON.stringify(record.reason)}`);
    }
  });
}
function collectE2eConfigErrors(e2e, errors) {
  if (e2e === void 0) return;
  if (typeof e2e !== "object" || e2e === null || Array.isArray(e2e)) {
    pushError(errors, "e2e", "Invalid e2e: must be an object.");
    return;
  }
  const record = e2e;
  for (const field of ["report_uncovered_scenarios", "report_uncovered_features"]) {
    if (record[field] !== void 0 && typeof record[field] !== "boolean") {
      pushError(errors, `e2e.${field}`, `Invalid e2e.${field}: must be boolean.`);
    }
  }
  if (record.executable_ref_warning !== void 0) {
    if (typeof record.executable_ref_warning !== "number" || record.executable_ref_warning < 0 || record.executable_ref_warning > 1) {
      pushError(
        errors,
        "e2e.executable_ref_warning",
        `Invalid e2e.executable_ref_warning: ${JSON.stringify(record.executable_ref_warning)}. Must be a number between 0 and 1.`
      );
    }
  }
  if (record.executable_ref_error !== void 0) {
    if (typeof record.executable_ref_error !== "number" || record.executable_ref_error < 0 || record.executable_ref_error > 1) {
      pushError(
        errors,
        "e2e.executable_ref_error",
        `Invalid e2e.executable_ref_error: ${JSON.stringify(record.executable_ref_error)}. Must be a number between 0 and 1.`
      );
    }
  }
  collectWaiverErrors(record.scenario_waivers, "e2e.scenario_waivers", errors);
  collectWaiverErrors(record.feature_waivers, "e2e.feature_waivers", errors);
  if (record.runners === void 0) return;
  if (!Array.isArray(record.runners)) {
    pushError(errors, "e2e.runners", "Invalid e2e.runners: must be an array.");
    return;
  }
  record.runners.forEach((runner, index) => {
    const runnerPath = `e2e.runners.${index}`;
    if (typeof runner !== "object" || runner === null) {
      pushError(errors, runnerPath, "Invalid e2e.runners entry: must be an object.");
      return;
    }
    const runnerRecord = runner;
    const name = runnerRecord.name;
    if (typeof name !== "string" || !name.trim()) {
      pushError(errors, `${runnerPath}.name`, "Invalid e2e.runners entry: name must be a non-empty string.");
      return;
    }
    if (typeof runnerRecord.root !== "string" || !runnerRecord.root.trim()) {
      pushError(errors, `${runnerPath}.root`, `Invalid e2e.runners[${name}].root: must be a non-empty string.`);
    } else {
      if (isAbsolute2(runnerRecord.root)) {
        pushError(errors, `${runnerPath}.root`, `Invalid e2e.runners[${name}].root: "${runnerRecord.root}" must not be an absolute path.`);
      }
      if (runnerRecord.root.replace(/\\/g, "/").split("/").includes("..")) {
        pushError(errors, `${runnerPath}.root`, `Invalid e2e.runners[${name}].root: "${runnerRecord.root}" must not contain ".." segments.`);
      }
    }
    if (!Array.isArray(runnerRecord.include) || runnerRecord.include.length === 0) {
      pushError(errors, `${runnerPath}.include`, `Invalid e2e.runners[${name}].include: must be a non-empty array of glob patterns.`);
    } else {
      for (const pattern of runnerRecord.include) {
        if (typeof pattern !== "string" || !pattern.trim()) {
          pushError(errors, `${runnerPath}.include`, `Invalid e2e.runners[${name}].include: pattern must be a non-empty string.`);
        }
      }
    }
    if (runnerRecord.exclude !== void 0) {
      if (!Array.isArray(runnerRecord.exclude)) {
        pushError(errors, `${runnerPath}.exclude`, `Invalid e2e.runners[${name}].exclude: must be an array.`);
      } else {
        for (const pattern of runnerRecord.exclude) {
          if (typeof pattern !== "string" || !pattern.trim()) {
            pushError(errors, `${runnerPath}.exclude`, `Invalid e2e.runners[${name}].exclude: pattern must be a non-empty string.`);
          }
        }
      }
    }
    if (runnerRecord.testIgnore !== void 0) {
      if (!Array.isArray(runnerRecord.testIgnore)) {
        pushError(errors, `${runnerPath}.testIgnore`, `Invalid e2e.runners[${name}].testIgnore: must be an array.`);
      } else {
        for (const pattern of runnerRecord.testIgnore) {
          if (typeof pattern !== "string" || !pattern.trim()) {
            pushError(errors, `${runnerPath}.testIgnore`, `Invalid e2e.runners[${name}].testIgnore: pattern must be a non-empty string.`);
          }
        }
      }
    }
    if (runnerRecord.kind !== void 0) {
      if (!["unit", "integration", "e2e"].includes(runnerRecord.kind)) {
        pushError(errors, `${runnerPath}.kind`, `Invalid e2e.runners[${name}].kind: "${runnerRecord.kind}". Must be unit, integration, or e2e.`);
      }
    }
  });
}
function collectAllowedEdgesPresenceError(document, errors) {
  if (!Object.prototype.hasOwnProperty.call(document, "allowedEdges")) {
    pushError(errors, "allowedEdges", ALLOWED_EDGES_REQUIRED_MESSAGE);
  }
}
function collectJsonArtifactTypeErrors(types, errors) {
  if (types === void 0 || typeof types !== "object" || types === null || Array.isArray(types)) return;
  for (const [typeName, definition] of Object.entries(types)) {
    if (!definition || typeof definition !== "object" || Array.isArray(definition)) continue;
    const raw = definition;
    if (raw.format === void 0) {
      if (raw.idField !== void 0) {
        pushError(errors, `types.${typeName}.idField`, `Invalid types.${typeName}.idField: idField requires format json.`);
      }
      continue;
    }
    if (raw.format !== "json") {
      pushError(errors, `types.${typeName}.format`, `Invalid types.${typeName}.format: only json is supported. Omit format to keep Markdown parsing.`);
      continue;
    }
    if (SPECIALIZED_PARSER_TYPES.has(typeName)) {
      pushError(errors, `types.${typeName}.format`, `Invalid types.${typeName}.format: JSON format applies only to custom types. ${typeName} keeps its dedicated parser.`);
      continue;
    }
    if (typeof raw.idField !== "string" || raw.idField.length === 0 || raw.idField.trim() !== raw.idField) {
      pushError(errors, `types.${typeName}.idField`, `Invalid types.${typeName}.idField: format json requires the name of one root property.`);
    }
  }
}
function collectImplementationSurfaceErrors(value, errors) {
  if (value === void 0) return;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    pushError(errors, "implementationSurface", "implementationSurface \u914D\u7F6E\u65E0\u6548\uFF1A\u5FC5\u987B\u4E3A\u5305\u542B entryGlobs\u3001excludeGlobs \u6216 requireCodeLocks \u7684\u5BF9\u8C61\u3002");
    return;
  }
  const record = value;
  for (const field of ["entryGlobs", "excludeGlobs"]) {
    if (record[field] !== void 0) {
      if (!Array.isArray(record[field]) || record[field].some((item) => typeof item !== "string" || !item.trim())) {
        pushError(errors, `implementationSurface.${field}`, `implementationSurface.${field} \u914D\u7F6E\u65E0\u6548\uFF1A\u5FC5\u987B\u7531\u975E\u7A7A glob \u5B57\u7B26\u4E32\u7EC4\u6210\u7684\u6570\u7EC4\u6784\u6210\u3002`);
      }
    }
  }
  if (record.requireCodeLocks !== void 0 && typeof record.requireCodeLocks !== "boolean") {
    pushError(errors, "implementationSurface.requireCodeLocks", "implementationSurface.requireCodeLocks \u914D\u7F6E\u65E0\u6548\uFF1A\u5FC5\u987B\u4E3A\u5E03\u5C14\u503C\uFF08true \u6216 false\uFF09\u3002");
  }
}
function collectKnowledgeAssetsErrors(value, errors) {
  if (value === void 0) return;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    pushError(errors, "knowledgeAssets", "knowledgeAssets \u914D\u7F6E\u65E0\u6548\uFF1A\u5FC5\u987B\u4E3A\u5305\u542B globs \u6216 excludeGlobs \u7684\u5BF9\u8C61\u3002");
    return;
  }
  const record = value;
  for (const field of ["globs", "excludeGlobs"]) {
    if (record[field] !== void 0) {
      if (!Array.isArray(record[field]) || record[field].some((item) => typeof item !== "string" || !item.trim())) {
        pushError(errors, `knowledgeAssets.${field}`, `knowledgeAssets.${field} \u914D\u7F6E\u65E0\u6548\uFF1A\u5FC5\u987B\u7531\u975E\u7A7A glob \u5B57\u7B26\u4E32\u7EC4\u6210\u7684\u6570\u7EC4\u6784\u6210\u3002`);
        continue;
      }
      for (const pat of record[field]) {
        const norm = pat.trim().replace(/\\/g, "/");
        if (norm.startsWith("/") || /^[A-Za-z]:/.test(norm) || /(?:^|\/)\.\.(?:\/|$)/.test(norm)) {
          pushError(
            errors,
            `knowledgeAssets.${field}`,
            `knowledgeAssets.${field} \u5305\u542B\u8D8A\u754C\u6216\u7EDD\u5BF9\u8DEF\u5F84\u6A21\u5F0F "${pat}"\uFF1A\u4EC5\u5141\u8BB8\u5DE5\u4F5C\u533A\u5185\u7684\u76F8\u5BF9\u8DEF\u5F84\u6A21\u5F0F\u3002`
          );
        }
      }
    }
  }
}
function collectStudioConfigErrors(value, errors) {
  if (value === void 0) return;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    pushError(errors, "studio", "studio \u914D\u7F6E\u65E0\u6548\uFF1A\u5FC5\u987B\u4E3A\u952E\u503C\u5BF9\u8C61\uFF0C\u4F9B\u5DE5\u4F5C\u53F0\u58F0\u660E\u626B\u63CF\u76EE\u5F55\u4E0E\u5C55\u793A\u5206\u7EC4\u3002");
  }
}
function collectProfilePacksErrors(value, errors) {
  if (value === void 0) return;
  const normalized = normalizeProfilePacksDeclaration(value, { validateBuiltInRefs: true });
  for (const errItem of normalized.errors) {
    pushError(errors, errItem.path, errItem.message);
  }
}
function collectExistingLoaderErrors(document, errors) {
  collectCustomTypePathErrors(document.types, errors);
  collectJsonArtifactTypeErrors(document.types, errors);
  collectE2eConfigErrors(document.e2e, errors);
  collectRelationSemanticsErrors(document.relationSemantics, errors);
  collectStatusViewsErrors(document.statusViews, errors);
  collectImplementationSurfaceErrors(document.implementationSurface, errors);
  collectKnowledgeAssetsErrors(document.knowledgeAssets, errors);
  collectStudioConfigErrors(document.studio, errors);
  collectProfilePacksErrors(document.profilePacks, errors);
  collectAllowedEdgesPresenceError(document, errors);
}
function diagnoseConfigDocument(parsed) {
  const errors = [];
  const warnings = [];
  if (parsed === void 0 || parsed === null) {
    return { errors, warnings };
  }
  if (typeof parsed !== "object" || Array.isArray(parsed)) {
    errors.push({
      path: "(root)",
      message: `Invalid artifact-graph.config.yaml: expected an object, got ${Array.isArray(parsed) ? "array" : typeof parsed}.`,
      severity: "error"
    });
    return { errors, warnings };
  }
  const document = parsed;
  const validate = getShapeValidator();
  const valid = validate(document);
  if (!valid) {
    for (const err of validate.errors ?? []) {
      const path = instancePathToField(err.instancePath, err.params);
      errors.push({
        path,
        message: `Invalid ${path}: ${err.message ?? "validation error"}`,
        severity: "error"
      });
    }
  }
  collectExistingLoaderErrors(document, errors);
  collectNestedUnknownKeyWarnings(document, warnings);
  return { errors, warnings };
}
async function diagnoseProjectConfig(root) {
  const configPath = join3(root, "artifact-graph.config.yaml");
  let raw;
  try {
    raw = await readFile2(configPath, "utf-8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return { exists: false, errors: [], warnings: [] };
    }
    return {
      exists: true,
      errors: [{
        path: "artifact-graph.config.yaml",
        message: `Unable to read artifact-graph.config.yaml: ${error.message}`,
        severity: "error"
      }],
      warnings: []
    };
  }
  let document;
  try {
    document = yaml2.load(raw) ?? {};
  } catch (error) {
    return {
      exists: true,
      errors: [{
        path: "artifact-graph.config.yaml",
        message: `Invalid artifact-graph.config.yaml: ${error.message}`,
        severity: "error"
      }],
      warnings: []
    };
  }
  const diagnosis = diagnoseConfigDocument(document);
  return { exists: true, errors: diagnosis.errors, warnings: diagnosis.warnings };
}
var KNOWN_TOP_LEVEL_KEYS, PROFILE_PACKS_OBJECT_KEYS, IMPLEMENTATION_SURFACE_KEYS, KNOWLEDGE_ASSETS_KEYS, TYPE_OBJECT_KEYS, EXTRA_FIELD_KEYS, EDGE_RULE_KEYS, CONTEXT_KEYS, ID_RANGE_ENTRY_KEYS, RELATION_SEMANTICS_KEYS, RELATION_PARTIAL_KEYS, E2E_KEYS, WAIVER_KEYS, RUNNER_KEYS, EDGE_RULE_SCHEMA, EXTRA_FIELD_SCHEMA, ID_RANGE_ENTRY_SCHEMA, CONFIG_SHAPE_SCHEMA, _validateConfigShape, ALLOWED_EDGES_REQUIRED_MESSAGE;
var init_doctor = __esm({
  "src/doctor.ts"() {
    "use strict";
    init_index();
    init_profile_pack_registry();
    KNOWN_TOP_LEVEL_KEYS = /* @__PURE__ */ new Set([
      "types",
      "idPatterns",
      "relationFields",
      "allowedEdges",
      "forbiddenEdges",
      "statuses",
      "idRanges",
      "relationSemantics",
      "statusViews",
      "context",
      "e2e",
      "implementationSurface",
      "knowledgeAssets",
      "studio",
      "profilePacks"
    ]);
    PROFILE_PACKS_OBJECT_KEYS = /* @__PURE__ */ new Set(["packs", "customPaths", "customDirs"]);
    IMPLEMENTATION_SURFACE_KEYS = /* @__PURE__ */ new Set([
      "entryGlobs",
      "excludeGlobs",
      "requireCodeLocks"
    ]);
    KNOWLEDGE_ASSETS_KEYS = /* @__PURE__ */ new Set([
      "globs",
      "excludeGlobs"
    ]);
    TYPE_OBJECT_KEYS = /* @__PURE__ */ new Set([
      "paths",
      "idPattern",
      "displayName",
      "role",
      "layer",
      "aliases",
      "target",
      "extraFields",
      "format",
      "idField"
    ]);
    EXTRA_FIELD_KEYS = /* @__PURE__ */ new Set(["name", "type", "enum"]);
    EDGE_RULE_KEYS = /* @__PURE__ */ new Set(["from", "to", "kind"]);
    CONTEXT_KEYS = /* @__PURE__ */ new Set(["universal_baseline"]);
    ID_RANGE_ENTRY_KEYS = /* @__PURE__ */ new Set(["prefix", "start", "end"]);
    RELATION_SEMANTICS_KEYS = /* @__PURE__ */ new Set(["label", "targetTypes", "fields", "partial"]);
    RELATION_PARTIAL_KEYS = /* @__PURE__ */ new Set(["sectionField"]);
    E2E_KEYS = /* @__PURE__ */ new Set([
      "executable_ref_warning",
      "executable_ref_error",
      "report_uncovered_scenarios",
      "report_uncovered_features",
      "scenario_waivers",
      "feature_waivers",
      "runners"
    ]);
    WAIVER_KEYS = /* @__PURE__ */ new Set(["id", "reason"]);
    RUNNER_KEYS = /* @__PURE__ */ new Set(["name", "kind", "root", "include", "exclude", "testIgnore"]);
    EDGE_RULE_SCHEMA = {
      type: "object",
      additionalProperties: true,
      required: ["from", "to", "kind"],
      properties: {
        from: { type: "string", minLength: 1 },
        to: { type: "string", minLength: 1 },
        kind: { type: "string", minLength: 1 }
      }
    };
    EXTRA_FIELD_SCHEMA = {
      type: "object",
      additionalProperties: true,
      required: ["name", "type"],
      properties: {
        name: { type: "string", minLength: 1 },
        type: { type: "string", enum: ["string", "number", "boolean", "enum"] },
        enum: {
          type: "array",
          items: {
            anyOf: [
              { type: "string" },
              { type: "number" },
              { type: "boolean" }
            ]
          }
        }
      }
    };
    ID_RANGE_ENTRY_SCHEMA = {
      type: "object",
      additionalProperties: true,
      required: ["prefix", "start", "end"],
      properties: {
        prefix: { type: "string" },
        start: { type: "number" },
        end: { type: "number" }
      }
    };
    CONFIG_SHAPE_SCHEMA = {
      type: "object",
      additionalProperties: true,
      properties: {
        statuses: { type: "array", items: { type: "string" } },
        allowedEdges: {
          anyOf: [
            { type: "null" },
            { type: "array", items: EDGE_RULE_SCHEMA }
          ]
        },
        forbiddenEdges: { type: "array", items: EDGE_RULE_SCHEMA },
        idPatterns: {
          type: "object",
          additionalProperties: { type: "string" }
        },
        relationFields: {
          type: "object",
          additionalProperties: { type: "array", items: { type: "string" } }
        },
        context: {
          type: "object",
          additionalProperties: true,
          properties: {
            universal_baseline: { type: "boolean" }
          }
        },
        idRanges: {
          type: "object",
          additionalProperties: {
            type: "object",
            additionalProperties: ID_RANGE_ENTRY_SCHEMA
          }
        },
        types: {
          type: "object",
          additionalProperties: {
            type: "object",
            additionalProperties: true,
            properties: {
              paths: { type: "array", items: { type: "string" } },
              idPattern: { type: "string" },
              displayName: { type: "string" },
              role: { type: "string" },
              layer: { type: "string" },
              aliases: { type: "array", items: { type: "string" } },
              target: { type: "boolean" },
              extraFields: { type: "array", items: EXTRA_FIELD_SCHEMA }
            }
          }
        }
      }
    };
    ALLOWED_EDGES_REQUIRED_MESSAGE = "Invalid allowedEdges: field is required. Use allowedEdges: [] or allowedEdges: null to adopt the built-in DEFAULT_SCHEMA.allowedEdges, or list explicit {from, to, kind} triples as a strict whitelist that replaces the default table.";
  }
});

// src/target-selector.ts
function parseTargetSelector(value) {
  const separator = value.indexOf(":");
  if (separator <= 0 || separator === value.length - 1) {
    throw new Error("target must use <type>:<id>");
  }
  return { type: value.slice(0, separator), id: value.slice(separator + 1) };
}
function resolveCliTarget(flags, schema) {
  const hasTarget = typeof flags.target === "string";
  const legacyEntries = LEGACY_FLAGS.filter((flag) => typeof flags[flag] === "string").map((flag) => flag);
  if (hasTarget && legacyEntries.length > 0) {
    throw new Error(
      `\u4E92\u65A5\uFF1A--target \u4E0E --${legacyEntries[0]} \u4E0D\u80FD\u540C\u65F6\u4F7F\u7528`
    );
  }
  if (hasTarget) {
    const target = parseTargetSelector(flags.target);
    const targetTypes = getTargetArtifactTypes(schema);
    if (!targetTypes.includes(target.type)) {
      throw new Error(
        `\u7C7B\u578B "${target.type}" \u4E0D\u662F\u5408\u6CD5\u7684 target \u7C7B\u578B\u6216\u672A\u542F\u7528 target: true\u3002\u5408\u6CD5\u7C7B\u578B: ${targetTypes.join(", ")}`
      );
    }
    return target;
  }
  if (legacyEntries.length > 1) {
    throw new Error(
      `\u4E92\u65A5\uFF1A--${legacyEntries[0]} \u4E0E --${legacyEntries[1]} \u4E0D\u80FD\u540C\u65F6\u4F7F\u7528`
    );
  }
  if (legacyEntries.length === 1) {
    const flag = legacyEntries[0];
    const type = LEGACY_FLAG_TO_TYPE[flag];
    return { type, id: flags[flag] };
  }
  throw new Error(
    "\u672A\u6307\u5B9A target\uFF1A\u8BF7\u4F7F\u7528 --target <type>:<id> \u6216 --feature/--scenario/--decision/--design/--e2e-test <id>"
  );
}
var LEGACY_FLAGS, LEGACY_FLAG_TO_TYPE;
var init_target_selector = __esm({
  "src/target-selector.ts"() {
    "use strict";
    init_index();
    LEGACY_FLAGS = ["feature", "scenario", "decision", "design", "e2e-test"];
    LEGACY_FLAG_TO_TYPE = {
      feature: "feature",
      scenario: "scenario",
      decision: "decision",
      design: "design",
      "e2e-test": "e2e_test"
    };
  }
});

// src/git-changes.ts
import { execFile } from "child_process";
import { promisify } from "util";
async function collectChangedPaths(root, options) {
  const args = gitDiffArgs(options);
  let stdout;
  try {
    ({ stdout } = await execFileAsync("git", args, { cwd: root }));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Unable to collect git changed paths (${options.mode}): ${message}`);
  }
  const trackedChangedPaths = normalizeGitPathList(stdout);
  const untrackedPaths = options.mode === "worktree" || options.mode === "staged" ? await collectUntrackedPaths(root) : [];
  const changedPaths = options.mode === "worktree" ? sortUnique([...trackedChangedPaths, ...untrackedPaths]) : trackedChangedPaths;
  const unstagedPaths = options.mode === "staged" ? sortUnique([...await collectUnstagedPaths(root), ...untrackedPaths]) : [];
  const stagedUnstagedConflictPaths = options.mode === "staged" ? intersect(changedPaths, unstagedPaths) : [];
  return {
    root,
    mode: options.mode,
    base: options.base,
    changedPaths,
    unstagedPaths,
    stagedUnstagedConflictPaths
  };
}
function gitDiffArgs(options) {
  const common = ["diff", "--name-only", "-z", "--diff-filter=ACDMRT"];
  if (options.mode === "staged") {
    return [...common, "--cached", "--"];
  }
  if (options.mode === "worktree") {
    return [...common, "--"];
  }
  const base = options.base?.trim();
  if (!base) {
    throw new Error("--base requires a ref when collecting base changed paths");
  }
  if (base.startsWith("-") || /[\x00-\x1f\x7f\s]/.test(base)) {
    throw new Error(`Invalid git base ref: ${options.base}`);
  }
  return [...common, `${base}...HEAD`, "--"];
}
async function collectUnstagedPaths(root) {
  try {
    const { stdout } = await execFileAsync("git", ["diff", "--name-only", "-z", "--diff-filter=ACDMRT"], { cwd: root });
    return normalizeGitPathList(stdout);
  } catch {
    return [];
  }
}
async function collectUntrackedPaths(root) {
  try {
    const { stdout } = await execFileAsync("git", ["ls-files", "--others", "--exclude-standard", "-z"], { cwd: root });
    return normalizeGitPathList(stdout);
  } catch {
    return [];
  }
}
function normalizeGitPathList(stdout) {
  return sortUnique(stdout.split("\0").filter((path) => path.length > 0));
}
function intersect(left, right) {
  const rightSet = new Set(right);
  return left.filter((item) => rightSet.has(item));
}
function sortUnique(items) {
  return [...new Set(items)].sort((left, right) => left.localeCompare(right));
}
var execFileAsync;
var init_git_changes = __esm({
  "src/git-changes.ts"() {
    "use strict";
    execFileAsync = promisify(execFile);
  }
});

// src/versioned-traceability.ts
import { createHash } from "crypto";
import { existsSync as existsSync2, lstatSync, realpathSync as realpathSync2 } from "fs";
import { mkdir, readFile as readFile3, writeFile } from "fs/promises";
import { dirname as dirname2, isAbsolute as isAbsolute3, join as join4, relative as relative3, resolve as resolve2 } from "path";
async function buildVersionIndex(root, graph) {
  const scannedGraph = graph ?? await scanArtifacts(root);
  const hashCache = /* @__PURE__ */ new Map();
  const nodes = await Promise.all(scannedGraph.nodes.map(async (node) => ({
    uid: node.uid,
    type: node.type,
    id: node.code,
    path: node.path,
    title: node.title,
    line: node.line,
    sourceKind: classifyNode(node),
    contentHash: await hashRelativePath(root, node.path, hashCache)
  })));
  const hashByUid = new Map(nodes.map((node) => [node.uid, node.contentHash]));
  const edges = scannedGraph.edges.map((edge2) => ({
    from: edge2.from,
    to: edge2.to,
    kind: normalizeVersionEdgeKind(edge2),
    source: edge2.source,
    sourcePath: edge2.sourcePath,
    sourceLine: edge2.sourceLine,
    fromHash: hashByUid.get(edge2.from),
    toHash: hashByUid.get(edge2.to)
  }));
  return {
    schemaVersion: VERSION_INDEX_SCHEMA_VERSION,
    root,
    graph: {
      nodes: scannedGraph.nodes.length,
      edges: scannedGraph.edges.length
    },
    nodes: sortBy(nodes, (node) => node.uid),
    edges: sortBy(edges, (edge2) => `${edge2.from}	${edge2.to}	${edge2.kind}	${edge2.sourcePath}	${edge2.sourceLine}`)
  };
}
async function auditVersionLock(root, lockPath = VERSION_LOCK_PATH, graph, config) {
  const index = await buildVersionIndex(root, graph);
  const schema = config ?? await loadConfig(root);
  const safeLockPath = normalizeRelativePath(root, lockPath);
  const lock = await readVersionLock(root, safeLockPath);
  const nodeByArtifact = new Map(index.nodes.map((node) => [`${node.type}:${node.id}`, node]));
  const nodeByPath = new Map(index.nodes.map((node) => [node.path, node]));
  const nodeByUid = new Map(index.nodes.map((node) => [node.uid, node]));
  const emptyShellCache = /* @__PURE__ */ new Map();
  const currentEdges = implementationEdges(index);
  const lockableEdges = await lockableImplementationEdges(root, index, schema, emptyShellCache);
  const currentEdgeIds = new Set(currentEdges.map((edge2) => edge2.edgeId));
  const issues = [];
  const reportedShellEdgeIds = /* @__PURE__ */ new Set();
  let fresh = 0;
  for (const entry of lock.locks) {
    const artifactNode = nodeByArtifact.get(`${entry.artifact.type}:${entry.artifact.id}`);
    const sourceNode = nodeByPath.get(entry.source.path);
    if (!artifactNode || !sourceNode) {
      issues.push({
        status: "orphan_lock",
        edgeId: entry.edgeId,
        message: `Lock references missing ${!artifactNode ? "artifact" : "source"} node`,
        artifact: entry.artifact,
        source: entry.source
      });
      continue;
    }
    const entryIssues = [];
    if (entry.kind === "verifies" && await isEmptyShellTestFile(root, entry.source.path, emptyShellCache)) {
      reportedShellEdgeIds.add(entry.edgeId);
      entryIssues.push({
        status: "invalid_test_shell",
        edgeId: entry.edgeId,
        message: `Empty-shell test file ${entry.source.path} lacks real test or assertion statements and cannot satisfy verifies lock`,
        artifact: entry.artifact,
        source: entry.source
      });
    }
    if (!currentEdgeIds.has(entry.edgeId)) {
      entryIssues.push({
        status: "orphan_lock",
        edgeId: entry.edgeId,
        message: `Locked traceability edge no longer exists in the current graph`,
        artifact: entry.artifact,
        source: entry.source
      });
    }
    if (artifactNode.contentHash !== entry.artifact.contentHash) {
      entryIssues.push({
        status: "artifact_changed",
        edgeId: entry.edgeId,
        message: `${entry.artifact.type}:${entry.artifact.id} changed since the lock was written`,
        artifact: entry.artifact,
        source: entry.source,
        currentArtifactHash: artifactNode.contentHash
      });
    }
    if (sourceNode.contentHash !== entry.source.contentHash) {
      entryIssues.push({
        status: "source_changed",
        edgeId: entry.edgeId,
        message: `${entry.source.path} changed since the lock was written`,
        artifact: entry.artifact,
        source: entry.source,
        currentSourceHash: sourceNode.contentHash
      });
    }
    for (const verifiedBy of entry.verifiedBy ?? []) {
      const verifierNode = nodeByPath.get(verifiedBy.path);
      if (!verifierNode) {
        entryIssues.push({
          status: "orphan_lock",
          edgeId: entry.edgeId,
          message: `Verifier ${verifiedBy.path} is missing`,
          artifact: entry.artifact,
          source: entry.source,
          verifiedByPath: verifiedBy.path
        });
        continue;
      }
      if (verifierNode.contentHash !== verifiedBy.contentHash) {
        entryIssues.push({
          status: "verified_by_changed",
          edgeId: entry.edgeId,
          message: `Verifier ${verifiedBy.path} changed since the lock was written`,
          artifact: entry.artifact,
          source: entry.source,
          currentVerifiedByHash: verifierNode.contentHash,
          verifiedByPath: verifiedBy.path
        });
      }
      if (artifactNode && !currentEdges.some((edge2) => edge2.from === verifierNode.uid && edge2.to === artifactNode.uid)) {
        entryIssues.push({
          status: "orphan_lock",
          edgeId: entry.edgeId,
          message: `Verifier ${verifiedBy.path} no longer declares a traceability link to ${entry.artifact.type}:${entry.artifact.id}`,
          artifact: entry.artifact,
          source: entry.source,
          verifiedByPath: verifiedBy.path
        });
      }
      if (verifierNode.sourceKind === "test" && await isEmptyShellTestFile(root, verifiedBy.path, emptyShellCache)) {
        entryIssues.push({
          status: "invalid_test_shell",
          edgeId: entry.edgeId,
          message: `Verifier empty-shell test file ${verifiedBy.path} lacks real test or assertion statements`,
          artifact: entry.artifact,
          source: entry.source,
          verifiedByPath: verifiedBy.path
        });
      }
    }
    if (entryIssues.length === 0) {
      fresh += 1;
    } else {
      issues.push(...entryIssues);
    }
  }
  const livenessCache = /* @__PURE__ */ new Map();
  for (const entry of lock.locks) {
    if (entry.kind !== "verifies") continue;
    const sourcePath = entry.source.path;
    const fullSourcePath = join4(root, sourcePath);
    if (!existsSync2(fullSourcePath)) continue;
    let liveness = livenessCache.get(sourcePath);
    if (liveness === void 0) {
      liveness = await getTestFileRunnerLiveness(root, sourcePath, schema);
      livenessCache.set(sourcePath, liveness);
    }
    if (liveness === "inactive") {
      issues.push({
        status: "orphan_lock",
        edgeId: entry.edgeId,
        message: `Liveness: ${sourcePath} is not active in any configured runner \u2014 locked verifies edges may reference dead tests`,
        severity: "warning",
        artifact: entry.artifact,
        source: entry.source
      });
    }
  }
  const reportedMissingLocks = /* @__PURE__ */ new Set();
  for (const edge2 of currentEdges) {
    if (edge2.kind !== "verifies" || reportedShellEdgeIds.has(edge2.edgeId)) {
      continue;
    }
    const source = nodeByUid.get(edge2.from);
    if (!source || source.sourceKind !== "test") {
      continue;
    }
    if (await isEmptyShellTestFile(root, source.path, emptyShellCache)) {
      reportedShellEdgeIds.add(edge2.edgeId);
      const artifact = nodeByUid.get(edge2.to);
      issues.push({
        status: "invalid_test_shell",
        edgeId: edge2.edgeId,
        message: `Empty-shell test file ${source.path} lacks real test or assertion statements and cannot be locked`,
        artifact: artifact ? lockRefFromNode(artifact) : void 0,
        source: sourceRefFromNode(source)
      });
    }
  }
  for (const edge2 of lockableEdges) {
    const edgeId = edge2.edgeId;
    if (!lock.locks.some((entry) => entry.edgeId === edgeId)) {
      if (reportedMissingLocks.has(edgeId)) {
        continue;
      }
      reportedMissingLocks.add(edgeId);
      const source = index.nodes.find((node) => node.uid === edge2.from);
      const artifact = index.nodes.find((node) => node.uid === edge2.to);
      issues.push({
        status: "missing_lock",
        edgeId,
        message: `${edge2.from} ${edge2.kind} ${edge2.to} has no version lock`,
        artifact: artifact ? lockRefFromNode(artifact) : void 0,
        source: source ? sourceRefFromNode(source) : void 0
      });
    }
  }
  const currentArtifactRelationEdges = artifactRelationEdges(index);
  const currentArtifactRelationEdgeIds = new Set(currentArtifactRelationEdges.map((edge2) => edge2.edgeId));
  const artifactRelationLocks = lock.artifactRelations ?? [];
  let artifactRelationFresh = 0;
  for (const relLock of artifactRelationLocks) {
    const relEdgeId = relLock.edgeId;
    const sourceKey = `${relLock.source.type}:${relLock.source.id}`;
    const targetKey = `${relLock.target.type}:${relLock.target.id}`;
    const sourceNode = nodeByArtifact.get(sourceKey);
    const targetNode = nodeByArtifact.get(targetKey);
    if (!sourceNode || !targetNode) {
      issues.push({
        status: "orphan_lock",
        edgeId: relEdgeId,
        message: `Artifact relation lock references missing ${!sourceNode ? "source" : "target"} node: ${!sourceNode ? sourceKey : targetKey}`
      });
      continue;
    }
    const entryIssues = [];
    if (!currentArtifactRelationEdgeIds.has(relEdgeId)) {
      entryIssues.push({
        status: "orphan_lock",
        edgeId: relEdgeId,
        message: `Artifact relation ${relLock.source.type}:${relLock.source.id} --[${relLock.kind}]--> ${relLock.target.type}:${relLock.target.id} no longer exists in the current graph`
      });
    }
    if (sourceNode.path !== relLock.source.path) {
      entryIssues.push({
        status: "source_changed",
        edgeId: relEdgeId,
        message: `Artifact relation source ${sourceKey} moved from ${relLock.source.path} to ${sourceNode.path}`,
        currentSourceHash: sourceNode.contentHash
      });
    }
    if (targetNode.path !== relLock.target.path) {
      entryIssues.push({
        status: "artifact_changed",
        edgeId: relEdgeId,
        message: `Artifact relation target ${targetKey} moved from ${relLock.target.path} to ${targetNode.path}`,
        currentArtifactHash: targetNode.contentHash
      });
    }
    if (sourceNode.contentHash !== relLock.source.contentHash) {
      entryIssues.push({
        status: "source_changed",
        edgeId: relEdgeId,
        message: `Artifact relation source ${sourceKey} changed since the lock was written`,
        currentSourceHash: sourceNode.contentHash
      });
    }
    if (targetNode.contentHash !== relLock.target.contentHash) {
      entryIssues.push({
        status: "artifact_changed",
        edgeId: relEdgeId,
        message: `Artifact relation target ${targetKey} changed since the lock was written`,
        currentArtifactHash: targetNode.contentHash
      });
    }
    if (!existsSync2(join4(root, sourceNode.path))) {
      entryIssues.push({
        status: "orphan_lock",
        edgeId: relEdgeId,
        message: `Artifact relation source file ${sourceNode.path} no longer exists`
      });
    }
    if (!existsSync2(join4(root, targetNode.path))) {
      entryIssues.push({
        status: "orphan_lock",
        edgeId: relEdgeId,
        message: `Artifact relation target file ${targetNode.path} no longer exists`
      });
    }
    if (entryIssues.length === 0) {
      artifactRelationFresh += 1;
    } else {
      issues.push(...entryIssues);
    }
  }
  const reportedMissingRelationLocks = /* @__PURE__ */ new Set();
  for (const edge2 of currentArtifactRelationEdges) {
    const edgeId = edge2.edgeId;
    if (!artifactRelationLocks.some((lock2) => lock2.edgeId === edgeId)) {
      if (reportedMissingRelationLocks.has(edgeId)) {
        continue;
      }
      reportedMissingRelationLocks.add(edgeId);
      const source = index.nodes.find((node) => node.uid === edge2.from);
      const target = index.nodes.find((node) => node.uid === edge2.to);
      issues.push({
        status: "missing_lock",
        edgeId,
        message: `Artifact relation ${edge2.from} --[${edge2.kind}]--> ${edge2.to} has no version lock`,
        artifact: target ? lockRefFromNode(target) : void 0,
        source: source ? lockRefFromNode(source) : void 0
      });
    }
  }
  const hashCacheForAssets = /* @__PURE__ */ new Map();
  const discoveredAssets = await discoverDeclaredKnowledgeAssets(root, index, schema, hashCacheForAssets, safeLockPath);
  const discoveredAssetByEdgeId = new Map(discoveredAssets.map((item) => [item.edgeId, item]));
  const assetLocks = lock.assetLocks ?? [];
  let assetFresh = 0;
  for (const assetLock of assetLocks) {
    const entryIssues = [];
    if (assetLock.owner) {
      const ownerKey = `${assetLock.owner.type}:${assetLock.owner.id}`;
      const ownerNode = nodeByArtifact.get(ownerKey);
      if (!ownerNode) {
        issues.push({
          status: "orphan_lock",
          edgeId: assetLock.edgeId,
          message: `Knowledge asset lock references missing owner artifact ${ownerKey}`
        });
        continue;
      }
      if (ownerNode.path !== assetLock.owner.path) {
        entryIssues.push({
          status: "artifact_changed",
          edgeId: assetLock.edgeId,
          message: `Knowledge asset owner ${ownerKey} moved from ${assetLock.owner.path} to ${ownerNode.path}`,
          currentArtifactHash: ownerNode.contentHash
        });
      }
    }
    if (!discoveredAssetByEdgeId.has(assetLock.edgeId)) {
      entryIssues.push({
        status: "orphan_lock",
        edgeId: assetLock.edgeId,
        message: `Knowledge asset ${assetLock.path} is no longer declared or no longer exists in the workspace`
      });
    } else {
      const liveAsset = discoveredAssetByEdgeId.get(assetLock.edgeId);
      if (liveAsset.path !== assetLock.path) {
        entryIssues.push({
          status: "source_changed",
          edgeId: assetLock.edgeId,
          message: `Knowledge asset path drifted from ${assetLock.path} to ${liveAsset.path}`,
          currentSourceHash: liveAsset.contentHash
        });
      } else if (liveAsset.contentHash !== assetLock.contentHash) {
        entryIssues.push({
          status: "source_changed",
          edgeId: assetLock.edgeId,
          message: `Knowledge asset ${assetLock.path} changed since the lock was written`,
          currentSourceHash: liveAsset.contentHash
        });
      }
    }
    if (entryIssues.length === 0) {
      assetFresh += 1;
    } else {
      issues.push(...entryIssues);
    }
  }
  for (const liveAsset of discoveredAssets) {
    if (!assetLocks.some((item) => item.edgeId === liveAsset.edgeId)) {
      issues.push({
        status: "missing_lock",
        edgeId: liveAsset.edgeId,
        message: `Declared knowledge asset ${liveAsset.path} has no version lock`
      });
    }
  }
  const hasAnyAssets = discoveredAssets.length > 0 || assetLocks.length > 0;
  return {
    schemaVersion: "1.0",
    root,
    lockPath: safeLockPath,
    totalLocks: lock.locks.length,
    fresh,
    totalArtifactRelationLocks: artifactRelationLocks.length,
    artifactRelationFresh,
    ...hasAnyAssets ? { totalAssetLocks: assetLocks.length, assetFresh } : {},
    issues: sortBy(issues.map(enrichVersionLockIssue), (issue2) => `${issue2.status}	${issue2.edgeId}	${issue2.verifiedByPath ?? ""}`)
  };
}
function isLivenessIssue(issue2) {
  return issue2.status === "orphan_lock" && issue2.message.startsWith(LIVENESS_MESSAGE_PREFIX);
}
function versionLockIssueSeverity(issue2) {
  if (issue2.severity) {
    return issue2.severity;
  }
  if (issue2.status === "missing_lock") {
    return "warning";
  }
  if (issue2.status === "orphan_lock" && issue2.message.startsWith(LIVENESS_MESSAGE_PREFIX)) {
    return "warning";
  }
  return "error";
}
function isVersionLockIssueBlocking(issue2, strictMissingLock) {
  if (issue2.status === "missing_lock") {
    return strictMissingLock;
  }
  return versionLockIssueSeverity(issue2) === "error";
}
function versionLockIssueRemediation(issue2) {
  switch (issue2.status) {
    case "artifact_changed":
      return [
        "\u786E\u8BA4\u8FD9\u6B21\u5236\u54C1\u53D8\u66F4\uFF08\u5185\u5BB9\u6216\u8DEF\u5F84\uFF09\u662F\u6709\u610F\u7684\u3002",
        "\u8FD0\u884C `artifact-graph version-lock refresh --changed-only --worktree --format markdown`\uFF08\u65E5\u5E38\u5F00\u53D1\uFF09\u6216 `artifact-graph version-lock refresh --changed-only --staged --format markdown`\uFF08\u63D0\u4EA4\u524D\uFF09\u5237\u65B0\u53D7\u5F71\u54CD\u7684\u9501\u3002",
        "\u8FD0\u884C `git diff artifacts/traceability-version-lock.json` \u5BA1\u67E5\u9501\u53D8\u66F4\uFF0C\u786E\u8BA4\u540E `git add artifacts/traceability-version-lock.json` \u5E76\u91CD\u65B0\u63D0\u4EA4\u3002"
      ];
    case "source_changed":
      return [
        "\u786E\u8BA4\u8FD9\u6B21\u6E90\u7801/\u6D4B\u8BD5\u53D8\u66F4\uFF08\u5185\u5BB9\u6216\u8DEF\u5F84\uFF09\u662F\u6709\u610F\u7684\u3002",
        "\u8FD0\u884C `artifact-graph version-lock refresh --changed-only --worktree --format markdown`\uFF08\u65E5\u5E38\u5F00\u53D1\uFF09\u6216 `artifact-graph version-lock refresh --changed-only --staged --format markdown`\uFF08\u63D0\u4EA4\u524D\uFF09\u5237\u65B0\u53D7\u5F71\u54CD\u7684\u9501\u3002",
        "\u8FD0\u884C `git diff artifacts/traceability-version-lock.json` \u5BA1\u67E5\u9501\u53D8\u66F4\uFF0C\u786E\u8BA4\u540E `git add artifacts/traceability-version-lock.json` \u5E76\u91CD\u65B0\u63D0\u4EA4\u3002"
      ];
    case "verified_by_changed":
      return [
        "\u786E\u8BA4\u8FD9\u6B21\u9A8C\u8BC1\u6587\u4EF6\u53D8\u66F4\u662F\u6709\u610F\u7684\u3002",
        "\u8FD0\u884C `artifact-graph version-lock refresh --changed-only --worktree --format markdown`\uFF08\u65E5\u5E38\u5F00\u53D1\uFF09\u6216 `artifact-graph version-lock refresh --changed-only --staged --format markdown`\uFF08\u63D0\u4EA4\u524D\uFF09\u5237\u65B0\u53D7\u5F71\u54CD\u7684\u9501\u3002",
        "\u8FD0\u884C `git diff artifacts/traceability-version-lock.json` \u5BA1\u67E5\u9501\u53D8\u66F4\uFF0C\u786E\u8BA4\u540E `git add artifacts/traceability-version-lock.json` \u5E76\u91CD\u65B0\u63D0\u4EA4\u3002"
      ];
    case "missing_lock":
      return [
        "\u65B0\u589E\u8FFD\u6EAF\u8FB9\u8FD8\u6CA1\u6709\u5BF9\u5E94\u7248\u672C\u9501\uFF1B\u9ED8\u8BA4\u4E0D\u963B\u65AD\uFF0C`--strict-missing-lock` \u4E0B\u4F1A\u963B\u65AD\u3002",
        "\u8FD0\u884C `artifact-graph version-lock refresh --changed-only --worktree --format markdown` \u4E3A\u53D7\u5F71\u54CD\u8FB9\u8865\u9501\uFF1B\u9996\u6B21\u5EFA\u7ACB\u57FA\u7EBF\u6216\u914D\u7F6E\u53D8\u66F4\u65F6\u7528 `artifact-graph version-lock refresh --all --format markdown`\u3002",
        "\u8FD0\u884C `git diff artifacts/traceability-version-lock.json` \u5BA1\u67E5\u540E `git add artifacts/traceability-version-lock.json` \u6682\u5B58\u3002"
      ];
    case "orphan_lock":
      if (isLivenessIssue(issue2)) {
        return [
          "\u8FD9\u662F liveness \u8B66\u544A\uFF0C\u4E0D\u662F\u6821\u9A8C\u5931\u8D25\uFF1A\u9501\u4ECD\u7136\u4FDD\u7559\uFF0C\u9ED8\u8BA4\u4E0D\u963B\u65AD\u3002",
          "\u5982\u679C\u6D4B\u8BD5\u5DF2\u5E9F\u5F03\uFF1A\u5220\u9664\u8BE5\u6587\u4EF6\u6216\u79FB\u9664\u5176\u4E2D\u7684\u8FFD\u6EAF\u6CE8\u91CA\uFF0C\u7136\u540E\u8FD0\u884C `artifact-graph version-lock refresh --all --remove-orphans --format markdown` \u6E05\u7406\u5BF9\u5E94\u7684\u9501\u3002",
          "\u5982\u679C\u6D4B\u8BD5\u4ECD\u7136\u6709\u6548\uFF1A\u628A\u5B83\u52A0\u5165 artifact-graph.config.yaml \u4E2D\u67D0\u4E2A e2e runner \u7684 include\uFF0C\u6216\u68C0\u67E5 exclude/testIgnore \u662F\u5426\u8BEF\u4F24\u3002"
        ];
      }
      return [
        "\u9501\u5F15\u7528\u7684\u5236\u54C1\u3001\u6E90\u7801\u6216\u8FFD\u6EAF\u8FB9\u5728\u5F53\u524D\u56FE\u4E2D\u5DF2\u4E0D\u5B58\u5728\uFF0C\u5E38\u89C1\u4E8E\u5236\u54C1\u5220\u9664\u6216\u62C6\u5206\u4E4B\u540E\u3002",
        "\u786E\u8BA4\u5220\u9664\u662F\u6709\u610F\u7684\u540E\uFF0C\u8FD0\u884C `artifact-graph version-lock refresh --all --remove-orphans --format markdown` \u6E05\u7406\u5B64\u7ACB\u9501\u3002",
        "\u8FD0\u884C `git diff artifacts/traceability-version-lock.json` \u5BA1\u67E5\u88AB\u79FB\u9664\u7684\u9501\u6761\u76EE\uFF0C\u786E\u8BA4\u540E `git add artifacts/traceability-version-lock.json` \u6682\u5B58\u3002",
        "\u5982\u679C\u5220\u9664\u662F\u8BEF\u64CD\u4F5C\uFF0C\u5148\u6062\u590D\u5BF9\u5E94\u5236\u54C1\u6216\u6E90\u7801\u6587\u4EF6\uFF0C\u518D\u8FD0\u884C\u4E0D\u5E26 `--remove-orphans` \u7684 refresh \u5237\u65B0\u54C8\u5E0C\u3002"
      ];
    case "target_not_found":
      return [
        "\u68C0\u67E5 `--target` \u7684 `type:id` \u662F\u5426\u62FC\u5199\u6B63\u786E\u3002",
        "\u5982\u679C\u8BE5\u5236\u54C1\u5DF2\u88AB\u5220\u9664\u6216\u6539\u540D\uFF0C\u6539\u7528\u5F53\u524D\u5B58\u5728\u7684\u5236\u54C1\u6807\u8BC6\u91CD\u8BD5\u3002"
      ];
    case "invalid_test_shell":
      return [
        "\u88AB\u8FFD\u6EAF\u6CE8\u91CA\u6807\u8BB0\u7684\u6D4B\u8BD5\u6587\u4EF6\u5265\u79BB\u6CE8\u91CA\u540E\u7F3A\u5C11\u771F\u5B9E\u6D4B\u8BD5\u6216\u65AD\u8A00\u8BED\u53E5\uFF08\u5982 test/it/describe/expect/assert/def test_\uFF09\u3002",
        "\u8BF7\u8865\u5145\u771F\u5B9E\u53EF\u6267\u884C\u7684\u6D4B\u8BD5\u4E0E\u65AD\u8A00\u4EE3\u7801\u540E\u518D\u8FD0\u884C `artifact-graph version-lock refresh --all` \u5EFA\u9501\u3002"
      ];
    default:
      return [];
  }
}
function enrichVersionLockIssue(issue2) {
  return {
    ...issue2,
    severity: versionLockIssueSeverity(issue2),
    remediation: issue2.remediation ?? versionLockIssueRemediation(issue2)
  };
}
async function updateVersionLock(root, options) {
  const index = await buildVersionIndex(root);
  const currentEdges = implementationEdges(index);
  const targetUid = parseTarget(options.target);
  const sourcePath = normalizeRelativePath(root, options.source);
  const source = index.nodes.find((node) => node.path === sourcePath);
  const artifact = index.nodes.find((node) => node.uid === targetUid);
  if (!artifact) {
    throw new Error(`Target artifact not found: ${options.target}`);
  }
  if (!source) {
    throw new Error(`Source node not found or has no traceability comment: ${sourcePath}`);
  }
  if (source.sourceKind !== "code" && source.sourceKind !== "test") {
    throw new Error(`Source must be code or test, got ${source.sourceKind}: ${sourcePath}`);
  }
  const matchingEdge = currentEdges.find((edge2) => edge2.from === source.uid && edge2.to === artifact.uid);
  if (!matchingEdge) {
    throw new Error(`Source ${sourcePath} does not declare a traceability link to ${options.target}`);
  }
  const emptyShellCache = /* @__PURE__ */ new Map();
  if (source.sourceKind === "test" && await isEmptyShellTestFile(root, sourcePath, emptyShellCache)) {
    throw new Error(`Empty-shell test file ${sourcePath} lacks real test or assertion statements and cannot be locked`);
  }
  const verifiedBy = [];
  for (const path of options.verifiedBy ?? []) {
    const verifierPath = normalizeRelativePath(root, path);
    const verifier = index.nodes.find((node) => node.path === verifierPath);
    if (!verifier) {
      throw new Error(`Verifier node not found or has no traceability comment: ${verifierPath}`);
    }
    if (verifier.sourceKind !== "code" && verifier.sourceKind !== "test") {
      throw new Error(`Verifier must be code or test, got ${verifier.sourceKind}: ${verifierPath}`);
    }
    const verifierEdge = currentEdges.find((edge2) => edge2.from === verifier.uid && edge2.to === artifact.uid);
    if (!verifierEdge) {
      throw new Error(`Verifier ${verifierPath} does not declare a traceability link to ${options.target}`);
    }
    if (verifier.sourceKind === "test" && await isEmptyShellTestFile(root, verifierPath, emptyShellCache)) {
      throw new Error(`Empty-shell test file ${verifierPath} lacks real test or assertion statements and cannot be used as verifiedBy`);
    }
    verifiedBy.push(sourceRefFromNode(verifier));
  }
  const kind = source.sourceKind === "test" ? "verifies" : "implements";
  const entry = {
    edgeId: lockEdgeIdFor(source, artifact, kind),
    kind,
    artifact: lockRefFromNode(artifact),
    source: sourceRefFromNode(source),
    verifiedBy: verifiedBy.length > 0 ? sortBy(verifiedBy, (item) => item.path) : void 0
  };
  const lockPath = normalizeRelativePath(root, options.lockPath ?? VERSION_LOCK_PATH);
  const lock = await readVersionLock(root, lockPath);
  const filtered = lock.locks.filter((item) => item.edgeId !== entry.edgeId);
  const next = {
    schemaVersion: VERSION_LOCK_SCHEMA_VERSION,
    locks: sortBy([...filtered, entry], (item) => item.edgeId),
    artifactRelations: lock.artifactRelations,
    ...lock.assetLocks && lock.assetLocks.length > 0 ? { assetLocks: lock.assetLocks } : {}
  };
  await writeVersionLock(root, lockPath, next);
  return next;
}
async function bootstrapVersionLock(root, options = {}) {
  const index = await buildVersionIndex(root);
  const config = await loadConfig(root);
  const lockPath = normalizeRelativePath(root, options.lockPath ?? VERSION_LOCK_PATH);
  if (!options.force) {
    const existing = await readVersionLock(root, lockPath);
    if (existing.locks.length > 0) {
      throw new Error(`Version lock already contains ${existing.locks.length} locks. Use --force to overwrite.`);
    }
  }
  const nodeByUid = new Map(index.nodes.map((node) => [node.uid, node]));
  const entries = /* @__PURE__ */ new Map();
  for (const edge2 of await lockableImplementationEdges(root, index, config)) {
    const source = nodeByUid.get(edge2.from);
    const artifact = nodeByUid.get(edge2.to);
    if (!source || !artifact) {
      continue;
    }
    const kind = source.sourceKind === "test" ? "verifies" : "implements";
    const edgeId = edge2.edgeId;
    if (entries.has(edgeId)) {
      continue;
    }
    entries.set(edgeId, {
      edgeId,
      kind,
      artifact: lockRefFromNode(artifact),
      source: sourceRefFromNode(source)
    });
  }
  const artifactRelationEntries = /* @__PURE__ */ new Map();
  for (const edge2 of artifactRelationEdges(index)) {
    const source = nodeByUid.get(edge2.from);
    const target = nodeByUid.get(edge2.to);
    if (!source || !target) continue;
    const relationLock = artifactRelationLockFromEdge(edge2, source, target);
    const identity = artifactRelationLockSortKey(relationLock);
    if (artifactRelationEntries.has(identity)) {
      continue;
    }
    artifactRelationEntries.set(identity, relationLock);
  }
  const discoveredAssets = await discoverDeclaredKnowledgeAssets(root, index, config, /* @__PURE__ */ new Map(), lockPath);
  const next = {
    schemaVersion: VERSION_LOCK_SCHEMA_VERSION,
    locks: sortBy([...entries.values()], (item) => item.edgeId),
    artifactRelations: sortBy([...artifactRelationEntries.values()], artifactRelationLockSortKey),
    ...discoveredAssets.length > 0 ? { assetLocks: sortBy(discoveredAssets, (item) => item.edgeId) } : {}
  };
  await writeVersionLock(root, lockPath, next);
  return next;
}
async function refreshVersionLock(root, options = {}) {
  const lockPath = normalizeRelativePath(root, options.lockPath ?? VERSION_LOCK_PATH);
  const changedPaths = sortUnique2((options.changedPaths ?? []).map((path) => normalizeRelativePath(root, path)));
  const removeOrphanEdges = new Set(sortUnique2(options.removeOrphanEdges ?? []));
  const all = options.all === true || options.changedOnly !== true;
  const mode = all ? "all" : "changed-only";
  const warnings = [];
  if (options.removeOrphans === true && removeOrphanEdges.size > 0) {
    throw new Error("--remove-orphans and --remove-orphan-edge are mutually exclusive");
  }
  if (!all && changedPaths.includes("artifact-graph.config.yaml")) {
    throw new Error("Changed-only version-lock refresh includes artifact-graph.config.yaml and requires --all");
  }
  const index = await buildVersionIndex(root);
  const config = await loadConfig(root);
  const lock = await readVersionLock(root, lockPath);
  const nodeByUid = new Map(index.nodes.map((node) => [node.uid, node]));
  const nodeByPath = new Map(index.nodes.map((node) => [node.path, node]));
  const currentImplementationEdges = await lockableImplementationEdges(root, index, config);
  const currentArtifactRelationEdgeList = artifactRelationEdges(index);
  const discoveredAssets = await discoverDeclaredKnowledgeAssets(root, index, config, /* @__PURE__ */ new Map(), lockPath);
  const currentEdgePairs = new Set(currentImplementationEdges.map((edge2) => `${edge2.from}	${edge2.to}`));
  const currentEntries = /* @__PURE__ */ new Map();
  const changedPathSet = new Set(changedPaths);
  validatePreciseOrphanRemoval(
    removeOrphanEdges,
    lock,
    new Set(currentImplementationEdges.map((edge2) => edge2.edgeId)),
    new Set(currentArtifactRelationEdgeList.map((edge2) => edge2.edgeId)),
    new Set(discoveredAssets.map((asset) => asset.edgeId))
  );
  const affectedEdges = /* @__PURE__ */ new Set();
  const addedLocks = [];
  const updatedLocks = [];
  const retainedOrphans = [];
  const removedOrphans = [];
  const nextLocks = /* @__PURE__ */ new Map();
  for (const edge2 of currentImplementationEdges) {
    const source = nodeByUid.get(edge2.from);
    const artifact = nodeByUid.get(edge2.to);
    if (!source || !artifact || currentEntries.has(edge2.edgeId)) {
      continue;
    }
    const existing = lock.locks.find((entry) => entry.edgeId === edge2.edgeId);
    currentEntries.set(edge2.edgeId, lockEntryFromCurrentEdge(
      edge2.edgeId,
      source,
      artifact,
      existing,
      nodeByPath,
      currentEdgePairs,
      options.removeOrphans === true,
      removedOrphans
    ));
  }
  for (const existing of lock.locks) {
    const current = currentEntries.get(existing.edgeId);
    const removePrecisely = removeOrphanEdges.has(existing.edgeId);
    const affected = removePrecisely || all || lockEntryTouchesAnyPath(existing, changedPathSet);
    if (affected) {
      affectedEdges.add(existing.edgeId);
    }
    if (!current) {
      if (removePrecisely || affected && options.removeOrphans === true) {
        removedOrphans.push(existing.edgeId);
      } else {
        if (affected) {
          retainedOrphans.push(existing.edgeId);
        }
        nextLocks.set(existing.edgeId, existing);
      }
      continue;
    }
    if (affected || currentEdgeTouchesAnyPath(current, changedPathSet)) {
      affectedEdges.add(existing.edgeId);
      if (stableEntryJson(existing) !== stableEntryJson(current)) {
        updatedLocks.push(existing.edgeId);
      }
      nextLocks.set(existing.edgeId, current);
    } else {
      nextLocks.set(existing.edgeId, existing);
    }
  }
  for (const [edgeId, current] of currentEntries) {
    if (nextLocks.has(edgeId)) {
      continue;
    }
    const affected = all || currentEdgeTouchesAnyPath(current, changedPathSet);
    if (!affected) {
      continue;
    }
    affectedEdges.add(edgeId);
    addedLocks.push(edgeId);
    nextLocks.set(edgeId, current);
  }
  if (mode === "changed-only" && changedPaths.length === 0) {
    warnings.push("No changed paths were provided; no locks were refreshed.");
  }
  const existingArtifactRelationLocks = lock.artifactRelations ?? [];
  const addedArtifactRelationLocks = [];
  const updatedArtifactRelationLocks = [];
  const retainedArtifactRelationOrphans = [];
  const removedArtifactRelationLocks = [];
  const nextArtifactRelationLocks = [];
  const processedRelationEdgeIds = /* @__PURE__ */ new Set();
  for (const edge2 of currentArtifactRelationEdgeList) {
    const source = nodeByUid.get(edge2.from);
    const target = nodeByUid.get(edge2.to);
    if (!source || !target || processedRelationEdgeIds.has(edge2.edgeId)) {
      continue;
    }
    processedRelationEdgeIds.add(edge2.edgeId);
    const existingLock = existingArtifactRelationLocks.find(
      (lock2) => lock2.edgeId === edge2.edgeId
    );
    const affected = all || existingLock && artifactRelationLockTouchesPaths(existingLock, changedPathSet) || changedPathSet.has(source.path) || changedPathSet.has(target.path);
    if (!affected) {
      if (existingLock) {
        nextArtifactRelationLocks.push(existingLock);
      }
      continue;
    }
    affectedEdges.add(edge2.edgeId);
    const newLock = artifactRelationLockFromEdge(edge2, source, target);
    if (existingLock) {
      if (stableArtifactRelationLockJson(existingLock) === stableArtifactRelationLockJson(newLock)) {
        nextArtifactRelationLocks.push(existingLock);
      } else {
        updatedArtifactRelationLocks.push(edge2.edgeId);
        nextArtifactRelationLocks.push(newLock);
      }
    } else {
      addedArtifactRelationLocks.push(edge2.edgeId);
      nextArtifactRelationLocks.push(newLock);
    }
  }
  for (const existingLock of existingArtifactRelationLocks) {
    const relEdgeId = existingLock.edgeId;
    if (processedRelationEdgeIds.has(relEdgeId)) {
      continue;
    }
    const removePrecisely = removeOrphanEdges.has(relEdgeId);
    const affected = removePrecisely || all || artifactRelationLockTouchesPaths(existingLock, changedPathSet);
    if (affected) {
      affectedEdges.add(relEdgeId);
      if (removePrecisely || options.removeOrphans === true) {
        removedArtifactRelationLocks.push(relEdgeId);
      } else {
        retainedArtifactRelationOrphans.push(relEdgeId);
        nextArtifactRelationLocks.push(existingLock);
      }
    } else {
      nextArtifactRelationLocks.push(existingLock);
    }
  }
  const existingAssetLocks = lock.assetLocks ?? [];
  const addedAssetLocks = [];
  const updatedAssetLocks = [];
  const retainedAssetOrphans = [];
  const removedAssetLocks = [];
  const nextAssetLocks = [];
  const processedAssetEdgeIds = /* @__PURE__ */ new Set();
  for (const liveAsset of discoveredAssets) {
    if (processedAssetEdgeIds.has(liveAsset.edgeId)) continue;
    processedAssetEdgeIds.add(liveAsset.edgeId);
    const existingAsset = existingAssetLocks.find((item) => item.edgeId === liveAsset.edgeId);
    const affected = all || existingAsset && assetLockTouchesPaths(existingAsset, changedPathSet) || assetLockTouchesPaths(liveAsset, changedPathSet);
    if (!affected) {
      if (existingAsset) {
        nextAssetLocks.push(existingAsset);
      }
      continue;
    }
    affectedEdges.add(liveAsset.edgeId);
    if (existingAsset) {
      if (stableAssetLockJson(existingAsset) === stableAssetLockJson(liveAsset)) {
        nextAssetLocks.push(existingAsset);
      } else {
        updatedAssetLocks.push(liveAsset.edgeId);
        nextAssetLocks.push(liveAsset);
      }
    } else {
      addedAssetLocks.push(liveAsset.edgeId);
      nextAssetLocks.push(liveAsset);
    }
  }
  for (const existingAsset of existingAssetLocks) {
    if (processedAssetEdgeIds.has(existingAsset.edgeId)) continue;
    const removePrecisely = removeOrphanEdges.has(existingAsset.edgeId);
    const affected = removePrecisely || all || assetLockTouchesPaths(existingAsset, changedPathSet);
    if (affected) {
      affectedEdges.add(existingAsset.edgeId);
      if (removePrecisely || options.removeOrphans === true) {
        removedAssetLocks.push(existingAsset.edgeId);
      } else {
        retainedAssetOrphans.push(existingAsset.edgeId);
        nextAssetLocks.push(existingAsset);
      }
    } else {
      nextAssetLocks.push(existingAsset);
    }
  }
  const hasAssetSection = nextAssetLocks.length > 0;
  const next = {
    schemaVersion: VERSION_LOCK_SCHEMA_VERSION,
    locks: sortBy([...nextLocks.values()], (item) => item.edgeId),
    artifactRelations: sortBy(nextArtifactRelationLocks, artifactRelationLockSortKey),
    ...hasAssetSection ? { assetLocks: sortBy(nextAssetLocks, (item) => item.edgeId) } : {}
  };
  await writeVersionLock(root, lockPath, next);
  const postAudit = await auditVersionLock(root, lockPath, void 0, config);
  const includeAssetDiffs = hasAssetSection || existingAssetLocks.length > 0 || discoveredAssets.length > 0;
  return {
    schemaVersion: "1.0",
    root,
    lockPath,
    mode,
    changedPaths,
    affectedEdges: sortUnique2([...affectedEdges]),
    addedLocks: sortUnique2(addedLocks),
    updatedLocks: sortUnique2(updatedLocks),
    retainedOrphans: sortUnique2(retainedOrphans),
    removedOrphans: sortUnique2(removedOrphans),
    addedArtifactRelationLocks: sortUnique2(addedArtifactRelationLocks),
    updatedArtifactRelationLocks: sortUnique2(updatedArtifactRelationLocks),
    retainedArtifactRelationOrphans: sortUnique2(retainedArtifactRelationOrphans),
    removedArtifactRelationLocks: sortUnique2(removedArtifactRelationLocks),
    ...includeAssetDiffs ? {
      addedAssetLocks: sortUnique2(addedAssetLocks),
      updatedAssetLocks: sortUnique2(updatedAssetLocks),
      retainedAssetOrphans: sortUnique2(retainedAssetOrphans),
      removedAssetLocks: sortUnique2(removedAssetLocks)
    } : {},
    postAudit,
    warnings
  };
}
function validatePreciseOrphanRemoval(requestedEdgeIds, lock, currentImplementationEdgeIds, currentArtifactRelationEdgeIds, currentAssetEdgeIds = /* @__PURE__ */ new Set()) {
  for (const edgeId of requestedEdgeIds) {
    const matches = lock.locks.filter((entry) => entry.edgeId === edgeId).length + (lock.artifactRelations ?? []).filter((entry) => entry.edgeId === edgeId).length + (lock.assetLocks ?? []).filter((entry) => entry.edgeId === edgeId).length;
    if (matches === 0) {
      throw new Error(`Cannot remove orphan edge ${edgeId}: edgeId does not exist in the version lock`);
    }
    if (matches !== 1) {
      throw new Error(`Cannot remove orphan edge ${edgeId}: edgeId does not match exactly one version lock entry`);
    }
    if (currentImplementationEdgeIds.has(edgeId) || currentArtifactRelationEdgeIds.has(edgeId) || currentAssetEdgeIds.has(edgeId)) {
      throw new Error(`Cannot remove orphan edge ${edgeId}: edge is currently active`);
    }
  }
}
async function traceVersion(root, target, lockPath = VERSION_LOCK_PATH) {
  const index = await buildVersionIndex(root);
  const safeLockPath = normalizeRelativePath(root, lockPath);
  const config = await loadConfig(root);
  const audit = await auditVersionLock(root, safeLockPath, void 0, config);
  const targetUid = parseTarget(target);
  const lock = await readVersionLock(root, safeLockPath);
  const targetNode = index.nodes.find((node) => node.uid === targetUid);
  const targetIssues = targetNode ? [] : [{
    status: "target_not_found",
    edgeId: targetUid,
    message: `Target artifact not found: ${target}`
  }];
  const targetArtifactRelations = (lock.artifactRelations ?? []).filter((rel) => {
    const sourceKey = `${rel.source.type}:${rel.source.id}`;
    const targetKey = `${rel.target.type}:${rel.target.id}`;
    return sourceKey === targetUid || targetKey === targetUid;
  });
  const targetAssetLocks = (lock.assetLocks ?? []).filter((asset) => asset.owner !== null && `${asset.owner.type}:${asset.owner.id}` === targetUid);
  return {
    schemaVersion: "1.0",
    root,
    lockPath: safeLockPath,
    target: {
      uid: targetUid,
      node: targetNode
    },
    currentEdges: index.edges.filter((edge2) => edge2.from === targetUid || edge2.to === targetUid),
    locks: lock.locks.filter((entry) => `${entry.artifact.type}:${entry.artifact.id}` === targetUid),
    artifactRelations: targetArtifactRelations,
    ...targetAssetLocks.length > 0 ? { assetLocks: targetAssetLocks } : {},
    issues: [...targetIssues.map(enrichVersionLockIssue), ...audit.issues.filter((issue2) => `${issue2.artifact?.type}:${issue2.artifact?.id}` === targetUid || issue2.edgeId.includes(`#${targetUid}`) || issue2.edgeId.startsWith(`asset:${targetUid}#`))]
  };
}
function renderIssueBlockingTag(issue2, strictMissingLock) {
  return isVersionLockIssueBlocking(issue2, strictMissingLock) ? "\u963B\u65AD" : "\u8B66\u544A";
}
function renderIssueBlockingExplanation(issue2, strictMissingLock) {
  if (!isVersionLockIssueBlocking(issue2, strictMissingLock)) {
    return "\u5426\uFF08\u4EC5\u63D0\u9192\uFF0C\u4E0D\u963B\u65AD\uFF09";
  }
  if (issue2.status === "missing_lock" && versionLockIssueSeverity(issue2) !== "error") {
    return "\u662F\uFF08\u5DF2\u7531 --strict-missing-lock \u5347\u7EA7\u4E3A\u963B\u65AD\uFF09";
  }
  return "\u662F\uFF08\u4F1A\u4F7F\u547D\u4EE4\u4EE5\u975E\u96F6\u9000\u51FA\u7801\u7ED3\u675F\uFF09";
}
function appendIssueDetails(lines, issues, strictMissingLock) {
  issues.forEach((issue2, index) => {
    const label = VERSION_LOCK_STATUS_LABELS[issue2.status] ?? issue2.status;
    lines.push(`### ${index + 1}. [${renderIssueBlockingTag(issue2, strictMissingLock)}] ${label}\uFF08\`${issue2.status}\`\uFF09`);
    lines.push("");
    lines.push(`- \u8FB9: \`${issue2.edgeId}\``);
    lines.push(`- \u8BE6\u60C5: ${issue2.message}`);
    lines.push(`- \u662F\u5426\u963B\u65AD: ${renderIssueBlockingExplanation(issue2, strictMissingLock)}`);
    const remediation = issue2.remediation ?? [];
    if (remediation.length > 0) {
      lines.push("- \u89E3\u51B3\u6B65\u9AA4:");
      remediation.forEach((step, stepIndex) => {
        lines.push(`  ${stepIndex + 1}. ${step}`);
      });
    }
    lines.push("");
  });
}
function renderVersionLockAuditMarkdown(result, options = {}) {
  const strictMissingLock = options.strictMissingLock === true;
  const blockingCount = result.issues.filter((issue2) => isVersionLockIssueBlocking(issue2, strictMissingLock)).length;
  const nonBlockingCount = result.issues.length - blockingCount;
  const lines = [
    "# \u7248\u672C\u9501\u5BA1\u8BA1\uFF08version-lock audit\uFF09",
    "",
    `- \u6839\u76EE\u5F55: \`${result.root}\``,
    `- \u9501\u6587\u4EF6: \`${result.lockPath}\``,
    `- \u5B9E\u73B0/\u9A8C\u8BC1\u9501: ${result.totalLocks}\uFF08\u65B0\u9C9C ${result.fresh}\uFF09`,
    `- \u5236\u54C1\u5173\u7CFB\u9501: ${result.totalArtifactRelationLocks}\uFF08\u65B0\u9C9C ${result.artifactRelationFresh}\uFF09`,
    ...result.totalAssetLocks !== void 0 ? [`- \u77E5\u8BC6\u8D44\u4EA7\u9501: ${result.totalAssetLocks}\uFF08\u65B0\u9C9C ${result.assetFresh ?? 0}\uFF09`] : [],
    `- \u963B\u65AD\u7B56\u7565: ${strictMissingLock ? "--strict-missing-lock\uFF08missing_lock \u5347\u7EA7\u4E3A\u963B\u65AD\uFF09" : "\u9ED8\u8BA4\uFF08missing_lock \u4E0D\u963B\u65AD\uFF09"}`,
    `- \u95EE\u9898: ${result.issues.length}\uFF08\u963B\u65AD ${blockingCount}\uFF0C\u4E0D\u963B\u65AD ${nonBlockingCount}\uFF09`,
    "",
    "> \u5BA1\u8BA1\u8303\u56F4\uFF1A\u5DF2\u53D1\u73B0\u7684\u8FFD\u6EAF\u5173\u7CFB\u53CA\u5DF2\u6709\u7248\u672C\u9501\u3002\u901A\u8FC7\u4E0D\u4EE3\u8868\u6240\u6709\u53D1\u5E03\u6587\u4EF6\u6216\u5236\u54C1\u5747\u6709\u5B9E\u73B0\u8986\u76D6\uFF1B\u96F6\u9501\u4E5F\u53EF\u80FD\u901A\u8FC7\u3002",
    "> \u6CE8\u91CA\u8BED\u6CD5\u3001\u626B\u63CF\u8DEF\u5F84\u4E0E\u8986\u76D6\u8FB9\u754C\u89C1 INSTALL.md \u7684 Code Traceability And Coverage Boundaries\u3002",
    ""
  ];
  if (result.issues.length === 0) {
    lines.push("\u672A\u53D1\u73B0\u7248\u672C\u9501\u95EE\u9898\u3002");
    return `${lines.join("\n")}
`;
  }
  if (blockingCount > 0) {
    lines.push(`\u5F53\u524D\u7B56\u7565\u4E0B\u5B58\u5728 ${blockingCount} \u4E2A\u963B\u65AD\u95EE\u9898\uFF0C\u547D\u4EE4\u5C06\u4EE5\u975E\u96F6\u9000\u51FA\u7801\u7ED3\u675F\uFF1B\u8BF7\u6309\u4E0B\u65B9\u6B65\u9AA4\u9010\u9879\u5904\u7406\u3002`);
  } else {
    lines.push("\u5F53\u524D\u7B56\u7565\u4E0B\u6CA1\u6709\u963B\u65AD\u95EE\u9898\uFF0C\u4EE5\u4E0B\u4EC5\u4E3A\u63D0\u9192\uFF0C\u547D\u4EE4\u4EE5\u96F6\u9000\u51FA\u7801\u7ED3\u675F\u3002");
  }
  lines.push("");
  lines.push("## \u95EE\u9898\u6E05\u5355");
  lines.push("");
  appendIssueDetails(lines, result.issues, strictMissingLock);
  return `${lines.join("\n")}
`;
}
function renderVersionLockRefreshMarkdown(result) {
  const strictMissingLock = true;
  const blockingCount = result.postAudit.issues.filter((issue2) => isVersionLockIssueBlocking(issue2, strictMissingLock)).length;
  const nonBlockingCount = result.postAudit.issues.length - blockingCount;
  const lines = [
    "# \u7248\u672C\u9501\u5237\u65B0\uFF08version-lock refresh\uFF09",
    "",
    `- \u6839\u76EE\u5F55: \`${result.root}\``,
    `- \u9501\u6587\u4EF6: \`${result.lockPath}\``,
    `- \u6A21\u5F0F: \`${result.mode}\`\uFF08\u53D8\u66F4\u8DEF\u5F84 ${result.changedPaths.length} \u4E2A\uFF0C\u53D7\u5F71\u54CD\u8FB9 ${result.affectedEdges.length} \u6761\uFF09`,
    `- \u5B9E\u73B0/\u9A8C\u8BC1\u9501: \u65B0\u589E ${result.addedLocks.length} | \u66F4\u65B0 ${result.updatedLocks.length} | \u4FDD\u7559\u5B64\u7ACB ${result.retainedOrphans.length} | \u5220\u9664\u5B64\u7ACB ${result.removedOrphans.length}`,
    `- \u5236\u54C1\u5173\u7CFB\u9501: \u65B0\u589E ${result.addedArtifactRelationLocks.length} | \u66F4\u65B0 ${result.updatedArtifactRelationLocks.length} | \u4FDD\u7559\u5B64\u7ACB ${result.retainedArtifactRelationOrphans.length} | \u5220\u9664 ${result.removedArtifactRelationLocks.length}`,
    ...result.addedAssetLocks !== void 0 ? [`- \u77E5\u8BC6\u8D44\u4EA7\u9501: \u65B0\u589E ${result.addedAssetLocks.length} | \u66F4\u65B0 ${(result.updatedAssetLocks ?? []).length} | \u4FDD\u7559\u5B64\u7ACB ${(result.retainedAssetOrphans ?? []).length} | \u5220\u9664 ${(result.removedAssetLocks ?? []).length}`] : [],
    `- \u963B\u65AD\u7B56\u7565: refresh \u56FA\u5B9A\u6309 --strict-missing-lock \u5224\u5B9A\uFF0Cmissing_lock \u4E5F\u4F1A\u963B\u65AD`,
    `- \u5237\u65B0\u540E\u5BA1\u8BA1\u95EE\u9898: ${result.postAudit.issues.length}\uFF08\u963B\u65AD ${blockingCount}\uFF0C\u4E0D\u963B\u65AD ${nonBlockingCount}\uFF09`,
    "",
    "\u9501\u6587\u4EF6\u5DF2\u5199\u5165\u3002\u82E5\u9501\u6587\u4EF6\u76F8\u5BF9\u6682\u5B58\u533A\u6709\u53D8\u5316\uFF08\u4F8B\u5982 pre-commit \u573A\u666F\uFF09\uFF0C\u8BF7\u5148\u5BA1\u67E5\u5E76\u6682\u5B58\uFF1A",
    "",
    "1. `git diff artifacts/traceability-version-lock.json`",
    "2. `git add artifacts/traceability-version-lock.json`",
    "3. \u91CD\u65B0\u6267\u884C `git commit`",
    ""
  ];
  appendList(lines, "\u65B0\u589E\u7684\u9501", result.addedLocks);
  appendList(lines, "\u66F4\u65B0\u7684\u9501", result.updatedLocks);
  appendList(lines, "\u4FDD\u7559\u7684\u5B64\u7ACB\u9501", result.retainedOrphans);
  if (result.retainedOrphans.length > 0) {
    lines.push("> \u4EE5\u4E0A\u662F\u5DF2\u5220\u9664/\u62C6\u5206\u5236\u54C1\u6216\u5931\u6548\u8FFD\u6EAF\u8FB9\u9057\u7559\u7684\u9501\u3002\u786E\u8BA4\u4E0D\u518D\u9700\u8981\u540E\u8FD0\u884C `artifact-graph version-lock refresh --all --remove-orphans --format markdown` \u6E05\u7406\uFF0C\u5BA1\u67E5 `git diff artifacts/traceability-version-lock.json` \u540E\u518D\u6682\u5B58\u3002");
    lines.push("");
  }
  appendList(lines, "\u5220\u9664\u7684\u5B64\u7ACB\u9501", result.removedOrphans);
  appendList(lines, "\u65B0\u589E\u7684\u5236\u54C1\u5173\u7CFB\u9501", result.addedArtifactRelationLocks);
  appendList(lines, "\u66F4\u65B0\u7684\u5236\u54C1\u5173\u7CFB\u9501", result.updatedArtifactRelationLocks);
  appendList(lines, "\u4FDD\u7559\u7684\u5B64\u7ACB\u5236\u54C1\u5173\u7CFB\u9501", result.retainedArtifactRelationOrphans);
  if (result.retainedArtifactRelationOrphans.length > 0) {
    lines.push("> \u4EE5\u4E0A\u662F\u5931\u6548\u5236\u54C1\u5173\u7CFB\u9057\u7559\u7684\u9501\u3002\u786E\u8BA4\u540E\u8FD0\u884C `artifact-graph version-lock refresh --all --remove-orphans --format markdown` \u6E05\u7406\uFF0C\u5BA1\u67E5\u9501 diff \u540E\u518D\u6682\u5B58\u3002");
    lines.push("");
  }
  appendList(lines, "\u5220\u9664\u7684\u5236\u54C1\u5173\u7CFB\u9501", result.removedArtifactRelationLocks);
  appendList(lines, "\u65B0\u589E\u7684\u77E5\u8BC6\u8D44\u4EA7\u9501", result.addedAssetLocks ?? []);
  appendList(lines, "\u66F4\u65B0\u7684\u77E5\u8BC6\u8D44\u4EA7\u9501", result.updatedAssetLocks ?? []);
  appendList(lines, "\u4FDD\u7559\u7684\u5B64\u7ACB\u77E5\u8BC6\u8D44\u4EA7\u9501", result.retainedAssetOrphans ?? []);
  appendList(lines, "\u5220\u9664\u7684\u77E5\u8BC6\u8D44\u4EA7\u9501", result.removedAssetLocks ?? []);
  appendList(lines, "\u63D0\u9192", result.warnings);
  if (result.postAudit.issues.length > 0) {
    if (blockingCount > 0) {
      lines.push(`## \u5237\u65B0\u540E\u5BA1\u8BA1\u95EE\u9898\uFF08\u963B\u65AD ${blockingCount}\uFF0C\u4E0D\u963B\u65AD ${nonBlockingCount}\uFF09`);
    } else {
      lines.push(`## \u5237\u65B0\u540E\u5BA1\u8BA1\u95EE\u9898\uFF08\u5F53\u524D\u7B56\u7565\u4E0B\u5168\u90E8\u4E0D\u963B\u65AD\uFF09`);
    }
    lines.push("");
    appendIssueDetails(lines, result.postAudit.issues, strictMissingLock);
  }
  return `${lines.join("\n")}
`;
}
function renderTraceVersionMarkdown(result) {
  const lines = [
    "# Trace Version",
    "",
    `Target: \`${result.target.uid}\``,
    result.target.node ? `Current hash: \`${result.target.node.contentHash}\`` : "Current hash: target not found",
    `Edges: ${result.currentEdges.length} | Locks: ${result.locks.length} | Artifact Relations: ${result.artifactRelations.length} | Issues: ${result.issues.length}`,
    ""
  ];
  if (result.locks.length > 0) {
    lines.push("## Locks");
    for (const lock of result.locks) {
      lines.push(`- \`${lock.edgeId}\` source=\`${lock.source.path}\` sourceHash=\`${lock.source.contentHash}\` artifactHash=\`${lock.artifact.contentHash}\``);
    }
    lines.push("");
  }
  if (result.artifactRelations.length > 0) {
    lines.push("## Artifact Relations");
    for (const rel of result.artifactRelations) {
      lines.push(`- \`${rel.edgeId}\` kind=\`${rel.kind}\` source=\`${rel.source.type}:${rel.source.id}\` target=\`${rel.target.type}:${rel.target.id}\``);
    }
    lines.push("");
  }
  if ((result.assetLocks ?? []).length > 0) {
    lines.push("## Knowledge Asset Locks");
    for (const asset of result.assetLocks ?? []) {
      lines.push(`- \`${asset.edgeId}\` path=\`${asset.path}\` contentHash=\`${asset.contentHash}\``);
    }
    lines.push("");
  }
  if (result.currentEdges.length > 0) {
    lines.push("## Current Edges");
    for (const edge2 of result.currentEdges) {
      lines.push(`- \`${edge2.from}\` ${edge2.kind} \`${edge2.to}\` fromHash=\`${edge2.fromHash ?? "unknown"}\` toHash=\`${edge2.toHash ?? "unknown"}\``);
    }
    lines.push("");
  }
  if (result.issues.length > 0) {
    lines.push("## Issues");
    for (const issue2 of result.issues) {
      lines.push(`- [${issue2.status}] \`${issue2.edgeId}\` \u2014 ${issue2.message}`);
    }
  }
  return `${lines.join("\n")}
`;
}
async function readVersionLock(root, lockPath) {
  const safeLockPath = normalizeRelativePath(root, lockPath);
  try {
    const raw = await readFile3(join4(root, safeLockPath), "utf-8");
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      throw new Error(`Version lock ${safeLockPath} is not valid JSON: ${error.message}`);
    }
    return validateVersionLockFile(parsed, safeLockPath);
  } catch (error) {
    if (error.code === "ENOENT") {
      return { schemaVersion: VERSION_LOCK_SCHEMA_VERSION, locks: [], artifactRelations: [] };
    }
    throw error;
  }
}
function validateVersionLockFile(value, lockPath) {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid version lock schema in ${lockPath}: root must be an object`);
  }
  const record = value;
  if (record.schemaVersion !== VERSION_LOCK_SCHEMA_VERSION || !Array.isArray(record.locks)) {
    throw new Error(`Invalid version lock schema in ${lockPath}`);
  }
  const seen = /* @__PURE__ */ new Set();
  const locks = record.locks.map((entry, index) => validateVersionLockEntry(entry, index, seen));
  const artifactRelations = record.artifactRelations !== void 0 ? validateArtifactRelationLocks(record.artifactRelations, lockPath) : [];
  const assetLocks = record.assetLocks !== void 0 ? validateAssetVersionLocks(record.assetLocks, lockPath) : void 0;
  return {
    schemaVersion: VERSION_LOCK_SCHEMA_VERSION,
    locks,
    artifactRelations,
    ...assetLocks !== void 0 ? { assetLocks } : {}
  };
}
function validateVersionLockEntry(value, index, seen) {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid version lock entry at locks[${index}]: entry must be an object`);
  }
  const entry = value;
  const edgeId = requireString(entry.edgeId, `locks[${index}].edgeId`);
  if (seen.has(edgeId)) {
    throw new Error(`Invalid version lock entry at locks[${index}]: duplicate edgeId ${edgeId}`);
  }
  seen.add(edgeId);
  const kind = requireString(entry.kind, `locks[${index}].kind`);
  if (kind !== "implements" && kind !== "verifies") {
    throw new Error(`Invalid version lock entry at locks[${index}]: kind must be implements or verifies`);
  }
  const artifact = validateVersionLockRef(entry.artifact, `locks[${index}].artifact`);
  const source = validateVersionLockSourceRef(entry.source, `locks[${index}].source`);
  const verifiedBy = entry.verifiedBy === void 0 ? void 0 : validateVerifiedBy(entry.verifiedBy, `locks[${index}].verifiedBy`);
  return {
    edgeId,
    kind,
    artifact,
    source,
    verifiedBy
  };
}
function validateVersionLockRef(value, path) {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid version lock entry at ${path}: ref must be an object`);
  }
  const record = value;
  return {
    type: requireString(record.type, `${path}.type`),
    id: requireString(record.id, `${path}.id`),
    path: requireSafeRelativePath(requireString(record.path, `${path}.path`), `${path}.path`),
    contentHash: requireHash(record.contentHash, `${path}.contentHash`)
  };
}
function validateVersionLockSourceRef(value, path) {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid version lock entry at ${path}: source must be an object`);
  }
  const record = value;
  const type = requireString(record.type, `${path}.type`);
  if (type !== "code" && type !== "test") {
    throw new Error(`Invalid version lock entry at ${path}.type: source type must be code or test`);
  }
  return {
    type,
    path: requireSafeRelativePath(requireString(record.path, `${path}.path`), `${path}.path`),
    contentHash: requireHash(record.contentHash, `${path}.contentHash`)
  };
}
function validateVerifiedBy(value, path) {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid version lock entry at ${path}: verifiedBy must be an array`);
  }
  return value.map((item, index) => validateVersionLockSourceRef(item, `${path}[${index}]`));
}
function validateArtifactRelationLocks(value, lockPath) {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid version lock schema in ${lockPath}: artifactRelations must be an array`);
  }
  const seen = /* @__PURE__ */ new Set();
  const result = value.map((entry, index) => {
    const lock = validateArtifactRelationLockEntry(entry, index, lockPath);
    const key = artifactRelationLockSortKey(lock);
    if (seen.has(key)) {
      throw new Error(`Invalid artifactRelations[${index}] in ${lockPath}: duplicate relation ${key}`);
    }
    seen.add(key);
    return lock;
  });
  return sortBy(result, artifactRelationLockSortKey);
}
function validateArtifactRelationLockEntry(value, index, lockPath) {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid artifactRelations[${index}] in ${lockPath}: entry must be an object`);
  }
  const entry = value;
  const kind = requireString(entry.kind, `artifactRelations[${index}].kind`);
  const source = validateArtifactRelationEndpoint(entry.source, `artifactRelations[${index}].source`);
  const target = validateArtifactRelationEndpoint(entry.target, `artifactRelations[${index}].target`);
  const edgeId = requireString(entry.edgeId, `artifactRelations[${index}].edgeId`);
  return { edgeId, kind, source, target };
}
function validateArtifactRelationEndpoint(value, path) {
  if (!value || typeof value !== "object") {
    throw new Error(`Invalid ${path}: endpoint must be an object`);
  }
  const record = value;
  const type = requireString(record.type, `${path}.type`);
  const id = requireString(record.id, `${path}.id`);
  return {
    type,
    id,
    path: requireSafeRelativePath(requireString(record.path, `${path}.path`), `${path}.path`),
    contentHash: requireHash(record.contentHash, `${path}.contentHash`)
  };
}
function artifactRelationLockSortKey(lock) {
  return `${lock.kind}	${lock.source.type}	${lock.source.id}	${lock.target.type}	${lock.target.id}`;
}
function validateAssetVersionLocks(value, lockPath) {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid version lock schema in ${lockPath}: assetLocks must be an array`);
  }
  const seen = /* @__PURE__ */ new Set();
  const result = value.map((entry, index) => {
    if (!entry || typeof entry !== "object") {
      throw new Error(`Invalid assetLocks[${index}] in ${lockPath}: entry must be an object`);
    }
    const rec = entry;
    const edgeId = requireString(rec.edgeId, `assetLocks[${index}].edgeId`);
    if (seen.has(edgeId)) {
      throw new Error(`Invalid assetLocks[${index}] in ${lockPath}: duplicate edgeId ${edgeId}`);
    }
    seen.add(edgeId);
    let owner = null;
    if (rec.owner !== null && rec.owner !== void 0) {
      if (typeof rec.owner !== "object" || Array.isArray(rec.owner)) {
        throw new Error(`Invalid assetLocks[${index}].owner in ${lockPath}: expected object or null`);
      }
      const ow = rec.owner;
      owner = {
        type: requireString(ow.type, `assetLocks[${index}].owner.type`),
        id: requireString(ow.id, `assetLocks[${index}].owner.id`),
        path: requireSafeRelativePath(requireString(ow.path, `assetLocks[${index}].owner.path`), `assetLocks[${index}].owner.path`)
      };
    }
    const path = requireSafeRelativePath(requireString(rec.path, `assetLocks[${index}].path`), `assetLocks[${index}].path`);
    const expectedEdgeId = owner === null ? `asset:workspace#locks_asset#${path}` : `asset:${owner.type}:${owner.id}#locks_asset#${path}`;
    if (edgeId !== expectedEdgeId) {
      throw new Error(
        `Invalid assetLocks[${index}].edgeId in ${lockPath}: expected "${expectedEdgeId}", got "${edgeId}"`
      );
    }
    const contentHash = requireHash(rec.contentHash, `assetLocks[${index}].contentHash`);
    return { edgeId, owner, path, contentHash };
  });
  return sortBy(result, (item) => item.edgeId);
}
function assetLockTouchesPaths(lock, paths) {
  return paths.has(lock.path) || lock.owner !== null && paths.has(lock.owner.path);
}
function stableAssetLockJson(lock) {
  return JSON.stringify({
    edgeId: lock.edgeId,
    owner: lock.owner,
    path: lock.path,
    contentHash: lock.contentHash
  });
}
function assertSafeAssetGlobPattern(rawPat, fieldName) {
  const norm = String(rawPat ?? "").trim().replace(/\\/g, "/");
  if (!norm || norm.startsWith("/") || /^[A-Za-z]:/.test(norm) || /(?:^|\/)\.\.(?:\/|$)/.test(norm)) {
    throw new Error(`Invalid ${fieldName} pattern "${rawPat}": must be a contained workspace-relative glob`);
  }
}
function globMayTraverseDirectory(rawPat, dirRel) {
  const cleanPat = rawPat.trim().replace(/\\/g, "/").replace(/^\.\//, "");
  if (cleanPat === "**" || cleanPat.startsWith("**/")) return true;
  if (matchesRunnerGlob(dirRel, cleanPat) || matchesRunnerGlob(`${dirRel}/placeholder.md`, cleanPat)) return true;
  const patSegs = cleanPat.split("/").filter(Boolean);
  const dirSegs = dirRel.split("/").filter(Boolean);
  for (let i = 0; i < dirSegs.length && i < patSegs.length; i += 1) {
    if (patSegs[i] === "**") return true;
    if (!matchesRunnerGlob(dirSegs[i], patSegs[i])) return false;
  }
  return dirSegs.length <= patSegs.length;
}
function resolveRegularAssetRelativePath(root, inputPath) {
  if (typeof inputPath !== "string" || inputPath.trim().length === 0 || inputPath.includes("\0")) {
    throw new Error(`Invalid knowledge asset path: ${String(inputPath)}`);
  }
  const trimmed = inputPath.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("\\") || /^[A-Za-z]:/.test(trimmed) || isAbsolute3(trimmed)) {
    throw new Error(`Knowledge asset path must be a repository-relative path (got absolute path "${inputPath}")`);
  }
  const slashNorm = trimmed.replace(/\\/g, "/");
  const rawSegments = slashNorm.split("/");
  if (rawSegments.some((seg) => seg === "..")) {
    throw new Error(`Knowledge asset path cannot contain ".." parent traversal segments: "${inputPath}"`);
  }
  const segments = rawSegments.filter((seg) => seg.length > 0 && seg !== ".");
  if (segments.length === 0) {
    throw new Error(`Invalid knowledge asset path: "${inputPath}"`);
  }
  const rel = segments.join("/");
  const resolvedRoot = resolve2(root);
  const realRoot = existsSync2(resolvedRoot) ? realpathSync2(resolvedRoot) : resolvedRoot;
  let cursor = realRoot;
  for (let idx = 0; idx < segments.length; idx += 1) {
    cursor = join4(cursor, segments[idx]);
    let st;
    try {
      st = lstatSync(cursor);
    } catch (err) {
      if (err.code === "ENOENT") {
        throw new Error(`Declared knowledge asset "${inputPath}" does not exist at ${rel}`);
      }
      throw err;
    }
    if (st.isSymbolicLink()) {
      throw new Error(`Symlink path is outside allowed policy: ${inputPath}`);
    }
    if (idx === segments.length - 1 && !st.isFile()) {
      throw new Error(`Knowledge asset "${inputPath}" must be a regular file (got non-file at ${rel})`);
    }
    if (idx < segments.length - 1 && !st.isDirectory()) {
      throw new Error(`Knowledge asset ancestor "${segments[idx]}" is not a directory in ${rel}`);
    }
  }
  return rel;
}
async function isKnowledgeAssetRelevantPath(root, candidatePath, schema, lockPath = VERSION_LOCK_PATH, cached) {
  const normalized = candidatePath.replace(/\\/g, "/").replace(/^\.\//, "");
  const globs = schema.knowledgeAssets?.globs ?? [];
  const excludeGlobs = schema.knowledgeAssets?.excludeGlobs ?? [];
  if (globs.some((pat) => matchesRunnerGlob(normalized, pat)) && !excludeGlobs.some((pat) => matchesRunnerGlob(normalized, pat))) {
    return true;
  }
  const existingLock = cached ? cached.existingLock ??= await readVersionLock(root, lockPath) : await readVersionLock(root, lockPath);
  if ((existingLock.assetLocks ?? []).some((item) => item.path === normalized)) {
    return true;
  }
  const index = cached ? cached.index ??= await buildVersionIndex(root) : await buildVersionIndex(root);
  for (const node of index.nodes) {
    if (node.sourceKind !== "artifact" || !node.path.toLowerCase().endsWith(".md")) continue;
    try {
      const raw = await readFile3(join4(root, node.path), "utf-8");
      const fm = parseSafeFrontmatter(raw).data?.knowledge_assets;
      if (Array.isArray(fm) && fm.some((p) => typeof p === "string" && p.trim().replace(/\\/g, "/").replace(/^\.\//, "") === normalized)) {
        return true;
      }
    } catch {
    }
  }
  return false;
}
async function discoverDeclaredKnowledgeAssets(root, index, schema, hashCache, safeLockPath = VERSION_LOCK_PATH) {
  const results = /* @__PURE__ */ new Map();
  const globs = schema.knowledgeAssets?.globs ?? [];
  const excludeGlobs = schema.knowledgeAssets?.excludeGlobs ?? [];
  for (const pat of globs) assertSafeAssetGlobPattern(pat, "knowledgeAssets.globs");
  for (const pat of excludeGlobs) assertSafeAssetGlobPattern(pat, "knowledgeAssets.excludeGlobs");
  const resolvedRoot = resolve2(root);
  const realRoot = existsSync2(resolvedRoot) ? realpathSync2(resolvedRoot) : resolvedRoot;
  if (globs.length > 0) {
    const explicitHidden = collectExplicitHiddenDirSegments(globs);
    const { readdir: readdir7 } = await import("fs/promises");
    const checkSymlinks = async (dirAbs) => {
      let entries;
      try {
        entries = await readdir7(dirAbs, { withFileTypes: true });
      } catch {
        return;
      }
      for (const ent of entries) {
        if (SKIPPED_WALK_DIRS.has(ent.name)) continue;
        if (ent.name.startsWith(".") && !explicitHidden.some((seg) => matchesRunnerGlob(ent.name, seg))) continue;
        const full = join4(dirAbs, ent.name);
        const rel = relative3(realRoot, full).replace(/\\/g, "/");
        if (ent.isSymbolicLink()) {
          if (globs.some((pat) => globMayTraverseDirectory(pat, rel)) && !excludeGlobs.some((pat) => matchesRunnerGlob(rel, pat) || matchesRunnerGlob(`${rel}/x`, pat))) {
            throw new Error(`Symlink path is outside allowed policy: ${rel}`);
          }
          continue;
        }
        if (ent.isDirectory()) {
          await checkSymlinks(full);
        }
      }
    };
    await checkSymlinks(realRoot);
    const allFiles = await walkFiles(realRoot, realRoot, void 0, explicitHidden);
    for (const rel of allFiles) {
      const normalized = rel.replace(/\\/g, "/");
      if (normalized === safeLockPath || normalized === VERSION_LOCK_PATH) continue;
      if (!globs.some((pat) => matchesRunnerGlob(normalized, pat))) continue;
      if (excludeGlobs.some((pat) => matchesRunnerGlob(normalized, pat))) continue;
      const safeRel = resolveRegularAssetRelativePath(root, normalized);
      const contentHash = await hashRelativePath(root, safeRel, hashCache);
      const edgeId = `asset:workspace#locks_asset#${safeRel}`;
      results.set(edgeId, {
        edgeId,
        owner: null,
        path: safeRel,
        contentHash
      });
    }
  }
  for (const node of index.nodes) {
    if (node.sourceKind !== "artifact" || !node.path.toLowerCase().endsWith(".md")) continue;
    let raw;
    try {
      raw = await readFile3(join4(root, node.path), "utf-8");
    } catch {
      continue;
    }
    let fmAssets;
    try {
      fmAssets = parseSafeFrontmatter(raw).data?.knowledge_assets;
    } catch {
      continue;
    }
    if (fmAssets === void 0) continue;
    if (!Array.isArray(fmAssets) || fmAssets.length === 0 || fmAssets.some((item) => typeof item !== "string" || item.trim().length === 0)) {
      throw new Error(
        `Invalid knowledge_assets in ${node.path}: expected a non-empty array of relative file paths`
      );
    }
    for (const rawAssetPath of fmAssets) {
      const preClean = rawAssetPath.trim().replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
      if (preClean === safeLockPath || preClean === VERSION_LOCK_PATH) {
        throw new Error(`knowledge_assets in ${node.path} cannot reference the version lock file itself (${preClean})`);
      }
      const safeRel = resolveRegularAssetRelativePath(root, rawAssetPath.trim());
      if (safeRel === safeLockPath || safeRel === VERSION_LOCK_PATH) {
        throw new Error(`knowledge_assets in ${node.path} cannot reference the version lock file itself (${safeRel})`);
      }
      const contentHash = await hashRelativePath(root, safeRel, hashCache);
      const edgeId = `asset:${node.type}:${node.id}#locks_asset#${safeRel}`;
      results.set(edgeId, {
        edgeId,
        owner: { type: node.type, id: node.id, path: node.path },
        path: safeRel,
        contentHash
      });
    }
  }
  return sortBy([...results.values()], (item) => item.edgeId);
}
function artifactRelationLockTouchesPaths(lock, paths) {
  return paths.has(lock.source.path) || paths.has(lock.target.path);
}
function requireString(value, path) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Invalid version lock entry at ${path}: expected non-empty string`);
  }
  return value;
}
function requireHash(value, path) {
  const hash = requireString(value, path);
  if (!/^sha256:[a-f0-9]{64}$/.test(hash)) {
    throw new Error(`Invalid version lock entry at ${path}: expected sha256 hash`);
  }
  return hash;
}
function requireSafeRelativePath(value, path) {
  if (value.includes("\0")) {
    throw new Error(`Invalid version lock entry at ${path}: path must not contain null byte`);
  }
  const normalized = value.replace(/\\/g, "/").replace(/^\.\//, "");
  const segments = normalized.split("/").filter((seg) => seg.length > 0 && seg !== ".");
  if (normalized.startsWith("/") || segments.length === 0 || segments.includes("..")) {
    throw new Error(`Invalid version lock entry at ${path}: path must stay within root`);
  }
  return segments.join("/");
}
async function writeVersionLock(root, lockPath, lock) {
  const safeLockPath = normalizeRelativePath(root, lockPath);
  const fullPath = join4(root, safeLockPath);
  await mkdir(dirname2(fullPath), { recursive: true });
  await writeFile(fullPath, `${JSON.stringify(lock, null, 2)}
`);
}
function implementationEdges(index) {
  const nodesByUid = new Map(index.nodes.map((node) => [node.uid, node]));
  return index.edges.filter((edge2) => {
    const source = nodesByUid.get(edge2.from);
    return source?.sourceKind === "code" || source?.sourceKind === "test";
  }).map((edge2) => {
    const source = nodesByUid.get(edge2.from);
    const artifact = nodesByUid.get(edge2.to);
    const kind = source.sourceKind === "test" ? "verifies" : "implements";
    return {
      ...edge2,
      kind,
      edgeId: artifact ? lockEdgeIdFor(source, artifact, kind) : `${source.sourceKind}:${source.path}#${kind}#${edge2.to}`
    };
  });
}
async function lockableImplementationEdges(root, index, config, emptyShellCache = /* @__PURE__ */ new Map()) {
  const edges = implementationEdges(index);
  const nodesByUid = new Map(index.nodes.map((node) => [node.uid, node]));
  const livenessByPath = /* @__PURE__ */ new Map();
  const result = [];
  for (const edge2 of edges) {
    const source = nodesByUid.get(edge2.from);
    if (source?.sourceKind !== "test") {
      result.push(edge2);
      continue;
    }
    if (await isEmptyShellTestFile(root, source.path, emptyShellCache)) {
      continue;
    }
    let liveness = livenessByPath.get(source.path);
    if (liveness === void 0) {
      liveness = await getTestFileRunnerLiveness(root, source.path, config);
      livenessByPath.set(source.path, liveness);
    }
    if (liveness !== "inactive") {
      result.push(edge2);
    }
  }
  return result;
}
function lockRefFromNode(node) {
  return {
    type: node.type,
    id: node.id,
    path: node.path,
    contentHash: node.contentHash
  };
}
function artifactRelationEdges(index) {
  const nodesByUid = new Map(index.nodes.map((node) => [node.uid, node]));
  return index.edges.filter((edge2) => {
    const source = nodesByUid.get(edge2.from);
    const target = nodesByUid.get(edge2.to);
    return source?.sourceKind === "artifact" && target?.sourceKind === "artifact";
  }).map((edge2) => {
    const source = nodesByUid.get(edge2.from);
    const target = nodesByUid.get(edge2.to);
    return {
      ...edge2,
      edgeId: artifactRelationEdgeId(source, target, edge2.kind)
    };
  });
}
function artifactRelationEdgeId(source, target, kind) {
  return `relation:${source.type}:${source.id}#${kind}#${target.type}:${target.id}`;
}
function artifactRelationLockFromEdge(edge2, source, target) {
  return {
    edgeId: edge2.edgeId,
    kind: edge2.kind,
    source: {
      type: source.type,
      id: source.id,
      path: source.path,
      contentHash: source.contentHash
    },
    target: {
      type: target.type,
      id: target.id,
      path: target.path,
      contentHash: target.contentHash
    }
  };
}
function sourceRefFromNode(node) {
  return {
    type: node.sourceKind === "test" ? "test" : "code",
    path: node.path,
    contentHash: node.contentHash
  };
}
function appendList(lines, title, items) {
  if (items.length === 0) {
    return;
  }
  lines.push(`## ${title}`);
  for (const item of items) {
    lines.push(`- \`${item}\``);
  }
  lines.push("");
}
function lockEntryFromCurrentEdge(edgeId, source, artifact, existing, nodeByPath, currentEdgePairs, removeOrphans, removedOrphans) {
  const verifiedBy = (existing?.verifiedBy ?? []).flatMap((item) => {
    const verifier = nodeByPath.get(item.path);
    if (!verifier || verifier.sourceKind !== "code" && verifier.sourceKind !== "test") {
      if (removeOrphans) {
        removedOrphans.push(`${edgeId}#verifiedBy:${item.path}`);
        return [];
      }
      return [item];
    }
    if (!currentEdgePairs.has(`${verifier.uid}	${artifact.uid}`)) {
      if (removeOrphans) {
        removedOrphans.push(`${edgeId}#verifiedBy:${item.path}`);
        return [];
      }
      return [sourceRefFromNode(verifier)];
    }
    return [sourceRefFromNode(verifier)];
  });
  return {
    edgeId,
    kind: source.sourceKind === "test" ? "verifies" : "implements",
    artifact: lockRefFromNode(artifact),
    source: sourceRefFromNode(source),
    verifiedBy: verifiedBy.length > 0 ? sortBy(verifiedBy, (item) => item.path) : void 0
  };
}
function currentEdgeTouchesAnyPath(entry, paths) {
  return paths.has(entry.artifact.path) || paths.has(entry.source.path) || (entry.verifiedBy ?? []).some((item) => paths.has(item.path));
}
function lockEntryTouchesAnyPath(entry, paths) {
  return currentEdgeTouchesAnyPath(entry, paths);
}
function stableEntryJson(entry) {
  return JSON.stringify({
    edgeId: entry.edgeId,
    kind: entry.kind,
    artifact: entry.artifact,
    source: entry.source,
    verifiedBy: entry.verifiedBy ?? []
  });
}
function stableArtifactRelationLockJson(lock) {
  return JSON.stringify({
    edgeId: lock.edgeId,
    kind: lock.kind,
    source: lock.source,
    target: lock.target
  });
}
function normalizeVersionEdgeKind(edge2) {
  if (edge2.source === "test-comment") {
    return edge2.kind === "verifies" ? "verifies" : "implements";
  }
  return edge2.kind;
}
function classifyNode(node) {
  if (node.type === "implementation") {
    return "code";
  }
  if (node.type === "test") {
    return "test";
  }
  return "artifact";
}
function parseTarget(target) {
  const separator = target.indexOf(":");
  if (separator < 1 || separator === target.length - 1) {
    throw new Error(`Invalid target "${target}". Expected type:id`);
  }
  return `${target.slice(0, separator)}:${target.slice(separator + 1)}`;
}
function lockEdgeIdFor(source, artifact, kind) {
  return `${source.sourceKind}:${source.path}#${kind}#${artifact.type}:${artifact.id}`;
}
async function hashRelativePath(root, path, cache) {
  const normalized = normalizeRelativePath(root, path);
  const cached = cache.get(normalized);
  if (cached) return cached;
  const content = await readFile3(join4(root, normalized));
  const hash = `sha256:${createHash("sha256").update(content).digest("hex")}`;
  cache.set(normalized, hash);
  return hash;
}
function stripCodeComments(raw, isPython) {
  if (isPython) {
    let out2 = "";
    let i2 = 0;
    let quote2;
    while (i2 < raw.length) {
      if (quote2) {
        if (quote2.length === 3) {
          if (raw.startsWith(quote2, i2)) {
            i2 += 3;
            quote2 = void 0;
            continue;
          }
          if (raw[i2] === "\\") {
            i2 += 2;
            continue;
          }
          i2 += 1;
          continue;
        }
        const ch2 = raw[i2];
        out2 += ch2;
        if (ch2 === "\\") {
          out2 += raw[i2 + 1] ?? "";
          i2 += 2;
          continue;
        }
        if (ch2 === quote2) {
          quote2 = void 0;
        }
        i2 += 1;
        continue;
      }
      if (raw.startsWith("'''", i2) || raw.startsWith('"""', i2)) {
        quote2 = raw.slice(i2, i2 + 3);
        i2 += 3;
        continue;
      }
      const ch = raw[i2];
      if (ch === "'" || ch === '"') {
        quote2 = ch;
        out2 += ch;
        i2 += 1;
        continue;
      }
      if (ch === "#") {
        while (i2 < raw.length && raw[i2] !== "\n") i2 += 1;
        continue;
      }
      out2 += ch;
      i2 += 1;
    }
    return out2;
  }
  let out = "";
  let i = 0;
  let quote;
  while (i < raw.length) {
    const ch = raw[i];
    if (quote) {
      out += ch;
      if (ch === "\\") {
        out += raw[i + 1] ?? "";
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = void 0;
      }
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === "/" && raw[i + 1] === "/") {
      while (i < raw.length && raw[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && raw[i + 1] === "*") {
      i += 2;
      while (i < raw.length && !(raw[i] === "*" && raw[i + 1] === "/")) i += 1;
      i += 2;
      out += " ";
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}
async function isEmptyShellTestFile(root, relPath, cache) {
  const cached = cache.get(relPath);
  if (cached !== void 0) return cached;
  if (!CODE_TEST_FILE_EXT_RE.test(relPath)) {
    cache.set(relPath, false);
    return false;
  }
  try {
    const safePath = normalizeRelativePath(root, relPath);
    const raw = await readFile3(join4(root, safePath), "utf-8");
    const stripped = stripCodeComments(raw, relPath.toLowerCase().endsWith(".py"));
    const isEmpty = !REAL_TEST_OR_ASSERT_RE.test(stripped);
    cache.set(relPath, isEmpty);
    return isEmpty;
  } catch {
    cache.set(relPath, false);
    return false;
  }
}
function nearestExistingAncestorSync(absPath) {
  let cursor = absPath;
  while (!existsSync2(cursor)) {
    const parent = dirname2(cursor);
    if (parent === cursor) break;
    cursor = parent;
  }
  return cursor;
}
function normalizeRelativePath(root, inputPath) {
  if (typeof inputPath !== "string" || inputPath.trim().length === 0 || inputPath.includes("\0")) {
    throw new Error(`Invalid path: ${inputPath}`);
  }
  const normalizedInput = inputPath.replace(/\\/g, "/");
  const resolvedRoot = resolve2(root);
  const realRoot = existsSync2(resolvedRoot) ? realpathSync2(resolvedRoot) : resolvedRoot;
  const resolvedTarget = isAbsolute3(normalizedInput) ? (() => {
    const abs = resolve2(normalizedInput);
    const anc = nearestExistingAncestorSync(abs);
    if (!existsSync2(anc)) return abs;
    const tail = relative3(anc, abs);
    return tail ? join4(realpathSync2(anc), tail) : realpathSync2(anc);
  })() : resolve2(realRoot, normalizedInput);
  const rel = relative3(realRoot, resolvedTarget).replace(/\\/g, "/");
  if (rel === "" || rel === ".." || rel.startsWith("../") || isAbsolute3(rel)) {
    throw new Error(`Path is outside root: ${inputPath}`);
  }
  const ancestor = nearestExistingAncestorSync(resolvedTarget);
  if (existsSync2(ancestor)) {
    const realAncestor = realpathSync2(ancestor);
    const relAncestor = relative3(realRoot, realAncestor).replace(/\\/g, "/");
    if (relAncestor === ".." || relAncestor.startsWith("../") || isAbsolute3(relAncestor)) {
      throw new Error(`Path escapes root via symlink: ${inputPath}`);
    }
  }
  try {
    if (lstatSync(resolvedTarget).isSymbolicLink()) {
      throw new Error(`Symlink path is outside allowed policy: ${inputPath}`);
    }
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
  return rel;
}
function sortBy(items, keyFn) {
  return [...items].sort((left, right) => keyFn(left).localeCompare(keyFn(right)));
}
async function getTestFileRunnerLiveness(root, filePath, config) {
  const schema = config ?? await loadConfig(root);
  const runners = schema.e2e?.runners ?? [];
  if (runners.length === 0) {
    if (!/e2e/i.test(filePath) && !/\.e2e\./i.test(filePath)) {
      return "active";
    }
    const fullSourcePath = join4(root, filePath);
    if (!existsSync2(fullSourcePath)) return "inactive";
    try {
      const content = await readFile3(fullSourcePath, "utf-8");
      return /\/\/!?\s*@(?:e2e_test|tc)\s+/.test(content) ? "active" : "inactive";
    } catch {
      return "inactive";
    }
  }
  let inRunnerScope = false;
  for (const runner of runners) {
    if (!isFileIncludedByRunner(filePath, runner)) continue;
    inRunnerScope = true;
    const isActive = await isFileActiveInRunner(root, filePath, runner);
    if (isActive) return "active";
  }
  return inRunnerScope ? "inactive" : "unscoped";
}
function isFileIncludedByRunner(filePath, runner) {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const runnerRoot = runner.root.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "") || ".";
  if (runnerRoot !== "." && !normalizedPath.startsWith(`${runnerRoot}/`)) return false;
  const relativePath = runnerRoot === "." ? normalizedPath : normalizedPath.slice(runnerRoot.length + 1);
  return runner.include.some((pattern) => matchesRunnerGlob(relativePath, pattern));
}
async function isFileActiveInRunner(root, filePath, runner) {
  if (!isFileIncludedByRunner(filePath, runner)) return false;
  const normalizedPath = filePath.replace(/\\/g, "/");
  const runnerRoot = runner.root.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "") || ".";
  const relativePath = runnerRoot === "." ? normalizedPath : normalizedPath.slice(runnerRoot.length).replace(/^\//, "");
  const matchesExclude = (runner.exclude ?? []).some(
    (pattern) => matchesRunnerGlob(relativePath, pattern)
  );
  if (matchesExclude) return false;
  const matchesTestIgnore = (runner.testIgnore ?? []).some(
    (pattern) => matchesRunnerGlob(relativePath, pattern)
  );
  if (matchesTestIgnore) return false;
  return true;
}
function sortUnique2(items) {
  return [...new Set(items)].sort((left, right) => left.localeCompare(right));
}
var VERSION_LOCK_PATH, VERSION_INDEX_SCHEMA_VERSION, VERSION_LOCK_SCHEMA_VERSION, LIVENESS_MESSAGE_PREFIX, VERSION_LOCK_STATUS_LABELS, CODE_TEST_FILE_EXT_RE, REAL_TEST_OR_ASSERT_RE;
var init_versioned_traceability = __esm({
  "src/versioned-traceability.ts"() {
    "use strict";
    init_index();
    init_glob_matcher();
    init_file_walker();
    VERSION_LOCK_PATH = "artifacts/traceability-version-lock.json";
    VERSION_INDEX_SCHEMA_VERSION = "1.0";
    VERSION_LOCK_SCHEMA_VERSION = "1.0";
    LIVENESS_MESSAGE_PREFIX = "Liveness:";
    VERSION_LOCK_STATUS_LABELS = {
      fresh: "\u65B0\u9C9C",
      target_not_found: "\u76EE\u6807\u5236\u54C1\u4E0D\u5B58\u5728",
      artifact_changed: "\u5236\u54C1\u5DF2\u53D8\u5316",
      source_changed: "\u6E90\u7801/\u6D4B\u8BD5\u5DF2\u53D8\u5316",
      verified_by_changed: "\u9A8C\u8BC1\u6587\u4EF6\u5DF2\u53D8\u5316",
      missing_lock: "\u7F3A\u5C11\u7248\u672C\u9501",
      orphan_lock: "\u5B64\u7ACB\u9501",
      invalid_test_shell: "\u65E0\u6548\u7A7A\u58F3\u6D4B\u8BD5"
    };
    CODE_TEST_FILE_EXT_RE = /\.(?:ts|tsx|js|jsx|mjs|cjs|py)$/i;
    REAL_TEST_OR_ASSERT_RE = /(?:^|[^A-Za-z0-9_$])(?:test|it|describe|expect)\s*\(|(?:^|[^A-Za-z0-9_$])assert(?:[A-Za-z0-9_]*\s*\(|\.[A-Za-z_][A-Za-z0-9_]*|\s+(?![:=]))|(?:^|[^A-Za-z0-9_$])def\s+test_[A-Za-z0-9_]*\s*\(/m;
  }
});

// src/semantic-change-triage.ts
import yaml3 from "js-yaml";
import { execFile as execFile2 } from "child_process";
import { readFile as readFile4 } from "fs/promises";
import { extname, isAbsolute as isAbsolute4, join as join5, normalize, relative as relative4, resolve as resolve3 } from "path";
import { promisify as promisify2 } from "util";
function isRelationField(key) {
  return key.startsWith("related_") || RELATION_FIELDS.has(key);
}
function canonicalizeValue(value) {
  if (value === null || value === void 0) return null;
  if (Array.isArray(value)) {
    const mapped = value.map(canonicalizeValue);
    return mapped.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  if (typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value).sort((a, b) => a.localeCompare(b))) {
      const val = value[key];
      if (val !== void 0) {
        out[key] = canonicalizeValue(val);
      }
    }
    return out;
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return value;
}
function stableStringify(value) {
  return JSON.stringify(canonicalizeValue(value));
}
function normalizeEol(text) {
  return (text ?? "").replace(/\r\n/g, "\n");
}
function extractTraceabilityAnnotations(text) {
  const found = /* @__PURE__ */ new Set();
  const lines = text.split("\n");
  let inFence = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^```|^~~~/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    ANNOTATION_RE.lastIndex = 0;
    let match;
    while ((match = ANNOTATION_RE.exec(line)) !== null) {
      found.add(`@${match[1]}:${match[2]}`);
    }
  }
  return [...found].sort((a, b) => a.localeCompare(b));
}
function parseMarkdownParts(raw) {
  if (!raw.trim()) {
    return { data: {}, body: "", parseFailed: false };
  }
  try {
    const parsed = parseSafeFrontmatter(raw);
    const data = parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data) ? parsed.data : {};
    return { data, body: parsed.content ?? "", parseFailed: false };
  } catch {
    return { data: {}, body: raw, parseFailed: true };
  }
}
function isSkillDefinitionPath(filePath, data) {
  const normalized = filePath.replace(/\\/g, "/");
  return normalized === "SKILL.md" || normalized.endsWith("/SKILL.md") || data.type === "agent_skill";
}
function extractFrontmatterSubsets(data, filePath) {
  const identity = {};
  const relations = {};
  const otherStructured = {};
  const preserveSkillDescription = isSkillDefinitionPath(filePath, data);
  for (const [key, value] of Object.entries(data)) {
    if (IDENTITY_FIELDS.has(key)) {
      identity[key] = value;
    } else if (isRelationField(key)) {
      relations[key] = value;
    } else if (key !== "title" && key !== "summary" && key !== "date" && (key !== "description" || preserveSkillDescription)) {
      otherStructured[key] = value;
    }
  }
  return { identity, relations, otherStructured };
}
function extractBodyRelations(body) {
  const result = {};
  let inFence = false;
  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    if (/^```|^~~~/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = BODY_RELATION_LINE_RE.exec(trimmed);
    if (match) {
      const label = match[1];
      const targets = match[2].split(/[,，、\s]+/).map((item) => item.trim()).filter(Boolean).sort((a, b) => a.localeCompare(b));
      result[label] = [.../* @__PURE__ */ new Set([...result[label] ?? [], ...targets])].sort((a, b) => a.localeCompare(b));
    }
  }
  return result;
}
function isTableSeparatorLine(line) {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = trimmed.replace(/^\|/, "").replace(/\|$/, "").split("|");
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}
function splitTableCells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim().replace(/\s+/g, " "));
}
function normalizeCriticalContent(lines) {
  return lines.join("").replace(/[\s\p{P}]/gu, "");
}
function analyzeMarkdownBody(body) {
  const lines = body.split("\n");
  const headings = [];
  const codeBlocks = [];
  const tables = [];
  const gwtBlockCounts = {};
  let gwtListItemTotal = 0;
  let acListItemTotal = 0;
  const proseLines = [];
  const criticalSections = [];
  let inFence = false;
  let fenceMarker = "";
  let fenceLang = "";
  let fenceLines = [];
  let activeSectionKind = "none";
  let activeGwtKey = "";
  let activeCritical = null;
  const flushCritical = () => {
    if (activeCritical) {
      criticalSections.push({
        heading: activeCritical.heading,
        fingerprint: normalizeCriticalContent(activeCritical.lines)
      });
      activeCritical = null;
    }
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!inFence) {
      const fenceStart = /^(```+|~~~+)(.*)$/.exec(trimmed);
      if (fenceStart) {
        inFence = true;
        fenceMarker = fenceStart[1][0];
        fenceLang = fenceStart[2].trim().toLowerCase();
        fenceLines = [];
        continue;
      }
    } else {
      if (fenceMarker === "`" && /^`{3,}$/.test(trimmed) || fenceMarker === "~" && /^~{3,}$/.test(trimmed)) {
        const blockContent = fenceLines.map((l) => l.trimEnd()).join("\n").trim();
        codeBlocks.push({
          lang: fenceLang,
          content: blockContent
        });
        if (activeCritical && blockContent) {
          activeCritical.lines.push(blockContent);
        }
        inFence = false;
        fenceLang = "";
        fenceLines = [];
        continue;
      }
      fenceLines.push(line);
      continue;
    }
    const headingMatch = /^(#{1,6})\s+(.+?)\s*#*$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim().replace(/\s+/g, " ");
      headings.push({ level, text });
      if (CRITICAL_SECTION_HEADING_RE.test(text)) {
        flushCritical();
        activeCritical = { heading: text, level, lines: [] };
      } else if (activeCritical && level <= activeCritical.level) {
        flushCritical();
      } else if (activeCritical) {
        activeCritical.lines.push(text);
      }
      if (/验收标准|验收条件|acceptance\s+criteria/i.test(text)) {
        activeSectionKind = "ac";
        activeGwtKey = "acceptance_criteria";
      } else if (/前提条件|前置条件|触发动作|触发条件|预期结果|given|when|then|场景验收|场景步骤/i.test(text)) {
        activeSectionKind = "gwt";
        activeGwtKey = text.toLowerCase();
      } else if (!activeCritical) {
        activeSectionKind = "none";
        activeGwtKey = "";
      }
      continue;
    }
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const headers = splitTableCells(line);
      const rows = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim().includes("|") && !/^(#{1,6})\s/.test(lines[j].trim())) {
        rows.push(splitTableCells(lines[j]));
        j += 1;
      }
      tables.push({ headers, rows });
      if (activeCritical) {
        activeCritical.lines.push(headers.join(""), ...rows.map((r) => r.join("")));
      }
      i = j - 1;
      continue;
    }
    const gwtMatch = GWT_MARKER_RE.exec(trimmed);
    if (gwtMatch) {
      const keyword = gwtMatch[1].toLowerCase();
      gwtBlockCounts[keyword] = (gwtBlockCounts[keyword] ?? 0) + 1;
      activeGwtKey = keyword;
      if (keyword === "\u9A8C\u6536\u6807\u51C6" || keyword === "\u9A8C\u6536\u6761\u4EF6" || keyword === "acceptance criteria") {
        activeSectionKind = "ac";
      } else {
        activeSectionKind = "gwt";
      }
    }
    if (/^(?:[-*+]|\d+\.)\s+\S/.test(trimmed)) {
      if (activeSectionKind === "ac") {
        acListItemTotal += 1;
      } else if (activeSectionKind === "gwt" || gwtMatch) {
        gwtListItemTotal += 1;
        if (activeGwtKey) {
          gwtBlockCounts[`${activeGwtKey}:items`] = (gwtBlockCounts[`${activeGwtKey}:items`] ?? 0) + 1;
        }
      }
    }
    if (activeCritical && trimmed) {
      activeCritical.lines.push(trimmed);
    }
    proseLines.push(trimmed);
  }
  if (inFence && fenceLines.length > 0) {
    const blockContent = fenceLines.map((l) => l.trimEnd()).join("\n").trim();
    codeBlocks.push({
      lang: fenceLang,
      content: blockContent
    });
    if (activeCritical && blockContent) {
      activeCritical.lines.push(blockContent);
    }
  }
  flushCritical();
  const proseText = proseLines.join("\n");
  const inlineCodeTokens = [];
  const inlineCodeRe = /`([^`\n]+)`/g;
  let inlineMatch;
  while ((inlineMatch = inlineCodeRe.exec(proseText)) !== null) {
    inlineCodeTokens.push(inlineMatch[1].trim());
  }
  inlineCodeTokens.sort((a, b) => a.localeCompare(b));
  const normativeCounts = {};
  const proseWithoutInlineCode = proseText.replace(/`[^`\n]+`/g, " ");
  for (const term of NORMATIVE_ZH_TERMS) {
    const count = proseWithoutInlineCode.split(term).length - 1;
    if (count > 0) normativeCounts[term] = count;
  }
  for (const term of NORMATIVE_EN_TERMS) {
    const escaped = term.replace(/\s+/g, "\\s+");
    const re = new RegExp(`\\b${escaped}\\b`, "gi");
    const matches = proseWithoutInlineCode.match(re);
    if (matches && matches.length > 0) {
      normativeCounts[term] = matches.length;
    }
  }
  const numericTokens = [];
  for (const line of proseLines) {
    const stripped = line.replace(/`[^`\n]+`/g, " ").replace(/^\d+\.\s+/, "");
    const nums = stripped.match(/\b\d+(?:\.\d+)?\b/g);
    if (nums) {
      numericTokens.push(...nums);
    }
  }
  numericTokens.sort((a, b) => a.localeCompare(b));
  return {
    headings,
    codeBlocks,
    tables,
    gwtBlockCounts,
    gwtListItemTotal,
    acListItemTotal,
    criticalSections,
    normativeCounts,
    numericTokens,
    inlineCodeTokens
  };
}
function stripCodeCommentsAndWhitespace(code, ext) {
  const hashComments = HASH_COMMENT_EXTS.has(ext);
  let out = "";
  let state = "normal";
  let lastWasSpace = true;
  const pushNormalSpace = () => {
    if (!lastWasSpace) {
      out += " ";
      lastWasSpace = true;
    }
  };
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    const next = code[i + 1];
    if (state === "line_comment") {
      if (ch === "\n") {
        state = "normal";
        pushNormalSpace();
      }
      continue;
    }
    if (state === "block_comment") {
      if (ch === "*" && next === "/") {
        state = "normal";
        pushNormalSpace();
        i += 1;
      }
      continue;
    }
    if (state === "single" || state === "double" || state === "template") {
      out += ch;
      lastWasSpace = false;
      if (ch === "\\" && i + 1 < code.length) {
        out += code[i + 1];
        i += 1;
        continue;
      }
      if (state === "single" && ch === "'" || state === "double" && ch === '"' || state === "template" && ch === "`") {
        state = "normal";
      }
      continue;
    }
    if (ch === "/" && next === "/") {
      state = "line_comment";
      pushNormalSpace();
      i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      state = "block_comment";
      pushNormalSpace();
      i += 1;
      continue;
    }
    if (hashComments && ch === "#") {
      state = "line_comment";
      pushNormalSpace();
      continue;
    }
    if (ch === "'") {
      state = "single";
      out += ch;
      lastWasSpace = false;
      continue;
    }
    if (ch === '"') {
      state = "double";
      out += ch;
      lastWasSpace = false;
      continue;
    }
    if (ch === "`") {
      state = "template";
      out += ch;
      lastWasSpace = false;
      continue;
    }
    if (/\s/.test(ch)) {
      pushNormalSpace();
      continue;
    }
    out += ch;
    lastWasSpace = false;
  }
  return out.trim();
}
function parseStructuredDoc(raw, ext) {
  if (!raw.trim()) return { ok: true, value: null };
  try {
    if (JSON_EXTS.has(ext)) {
      return { ok: true, value: JSON.parse(raw) };
    }
    return { ok: true, value: yaml3.load(raw) ?? null };
  } catch {
    return { ok: false, value: null };
  }
}
function extractStructuredRelationSubset(doc) {
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    return {};
  }
  const out = {};
  for (const [key, val] of Object.entries(doc)) {
    if (IDENTITY_FIELDS.has(key) || isRelationField(key) || STRUCTURAL_CONFIG_OR_MATRIX_KEYS.has(key)) {
      out[key] = val;
    }
  }
  return out;
}
function classifyArtifactDiff(beforeText, afterText, filePath) {
  const before = normalizeEol(beforeText);
  const after = normalizeEol(afterText);
  const ext = extname(filePath).toLowerCase();
  const signals = {
    frontmatterIdentityChanged: false,
    frontmatterRelationsChanged: false,
    codeAnnotationsChanged: false,
    headingSkeletonChanged: false,
    codeOrTableStructureChanged: false,
    gwtOrCriteriaChanged: false,
    normativeRulesChanged: false,
    structuredDataChanged: false
  };
  const reasons = [];
  if (before === after) {
    return {
      filePath,
      classification: "cosmetic_prose",
      recommendedAction: "auto_refresh_lock",
      statusBadge: "\u{1F7E2} \u514D\u91CD\u5BA1\u81EA\u52A8\u5237\u9501",
      reasons: ["\u6587\u4EF6\u5185\u5BB9\u672A\u53D1\u751F\u53D8\u5316"],
      signals
    };
  }
  const beforeAnnotations = extractTraceabilityAnnotations(before);
  const afterAnnotations = extractTraceabilityAnnotations(after);
  if (stableStringify(beforeAnnotations) !== stableStringify(afterAnnotations)) {
    signals.codeAnnotationsChanged = true;
    reasons.push("\u8FFD\u6EAF\u6807\u8BB0\uFF08@feature / @scenario / @decision / @entity\uFF09\u53D1\u751F\u53D8\u5316");
  }
  if (MARKDOWN_EXTS.has(ext)) {
    const beforeMd = parseMarkdownParts(before);
    const afterMd = parseMarkdownParts(after);
    if (beforeMd.parseFailed || afterMd.parseFailed) {
      signals.structuredDataChanged = true;
      reasons.push("Markdown Frontmatter \u89E3\u6790\u5931\u8D25\uFF08\u4FDD\u5B88\u5F52\u4E3A\u5B9E\u8D28\u53D8\u66F4\uFF09");
      return {
        filePath,
        classification: signals.codeAnnotationsChanged ? "structural_relation" : "substantive_semantic",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    const beforeFm = extractFrontmatterSubsets(beforeMd.data, filePath);
    const afterFm = extractFrontmatterSubsets(afterMd.data, filePath);
    if (stableStringify(beforeFm.identity) !== stableStringify(afterFm.identity)) {
      signals.frontmatterIdentityChanged = true;
      reasons.push("Frontmatter \u8EAB\u4EFD\u6216\u72B6\u6001\u5B57\u6BB5\uFF08id/status \u7B49\uFF09\u53D1\u751F\u53D8\u5316");
    }
    const beforeBodyRel = extractBodyRelations(beforeMd.body);
    const afterBodyRel = extractBodyRelations(afterMd.body);
    if (stableStringify(beforeFm.relations) !== stableStringify(afterFm.relations) || stableStringify(beforeBodyRel) !== stableStringify(afterBodyRel)) {
      signals.frontmatterRelationsChanged = true;
      reasons.push("\u4E0A\u4E0B\u6E38\u5173\u8054\u5B57\u6BB5\uFF08related_* / scenarios / depends_on / carried_into \u7B49\uFF09\u53D1\u751F\u53D8\u5316");
    }
    if (signals.frontmatterIdentityChanged || signals.frontmatterRelationsChanged || signals.codeAnnotationsChanged) {
      return {
        filePath,
        classification: "structural_relation",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    if (stableStringify(beforeFm.otherStructured) !== stableStringify(afterFm.otherStructured)) {
      signals.structuredDataChanged = true;
      if ((isSkillDefinitionPath(filePath, beforeMd.data) || isSkillDefinitionPath(filePath, afterMd.data)) && stableStringify(beforeFm.otherStructured.description) !== stableStringify(afterFm.otherStructured.description)) {
        reasons.push("SKILL.md / agent_skill \u7684 description \u89E6\u53D1\u8DEF\u7531\u5B57\u6BB5\u53D1\u751F\u53D8\u5316");
      } else {
        reasons.push("Frontmatter \u7ED3\u6784\u5316\u5B57\u6BB5\u53D1\u751F\u53D8\u5316");
      }
    }
    const beforeStruct = analyzeMarkdownBody(beforeMd.body);
    const afterStruct = analyzeMarkdownBody(afterMd.body);
    if (stableStringify(beforeStruct.headings) !== stableStringify(afterStruct.headings)) {
      signals.headingSkeletonChanged = true;
      reasons.push("Markdown \u6807\u9898\u5C42\u7EA7\u9AA8\u67B6\u53D1\u751F\u53D8\u5316");
    }
    if (stableStringify(beforeStruct.codeBlocks) !== stableStringify(afterStruct.codeBlocks) || stableStringify(beforeStruct.tables) !== stableStringify(afterStruct.tables)) {
      signals.codeOrTableStructureChanged = true;
      reasons.push("\u4EE3\u7801\u5757\u6216\u5951\u7EA6\u8868\u683C\u7ED3\u6784\u53D1\u751F\u53D8\u5316");
    }
    if (stableStringify(beforeStruct.gwtBlockCounts) !== stableStringify(afterStruct.gwtBlockCounts) || beforeStruct.gwtListItemTotal !== afterStruct.gwtListItemTotal || beforeStruct.acListItemTotal !== afterStruct.acListItemTotal || stableStringify(beforeStruct.criticalSections) !== stableStringify(afterStruct.criticalSections)) {
      signals.gwtOrCriteriaChanged = true;
      reasons.push("Given/When/Then\u3001\u9A8C\u6536\u6807\u51C6\u6216\u5173\u952E\u5951\u7EA6\u7AE0\u8282\u5185\u5BB9\u53D1\u751F\u53D8\u5316");
    }
    if (stableStringify(beforeStruct.normativeCounts) !== stableStringify(afterStruct.normativeCounts) || stableStringify(beforeStruct.numericTokens) !== stableStringify(afterStruct.numericTokens) || stableStringify(beforeStruct.inlineCodeTokens) !== stableStringify(afterStruct.inlineCodeTokens)) {
      signals.normativeRulesChanged = true;
      reasons.push("\u7EA6\u675F\u89C4\u5219\u8BCD\uFF08\u5FC5\u987B/\u7981\u6B62/\u4E0D\u5F97\u7B49\uFF09\u3001\u6570\u503C\u5224\u636E\u6216\u884C\u5185\u5951\u7EA6\u6807\u8BC6\u7B26\u53D1\u751F\u53D8\u5316");
    }
    if (signals.headingSkeletonChanged || signals.codeOrTableStructureChanged || signals.gwtOrCriteriaChanged || signals.normativeRulesChanged || signals.structuredDataChanged) {
      return {
        filePath,
        classification: "substantive_semantic",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    return {
      filePath,
      classification: "cosmetic_prose",
      recommendedAction: "auto_refresh_lock",
      statusBadge: "\u{1F7E2} \u514D\u91CD\u5BA1\u81EA\u52A8\u5237\u9501",
      reasons: ["\u4EC5\u6B63\u6587\u63AA\u8F9E\u6DA6\u8272\u3001\u6807\u70B9\u6216\u6392\u7248\u7A7A\u767D\u8C03\u6574\uFF0C\u8EAB\u4EFD\u3001\u5173\u7CFB\u3001\u9AA8\u67B6\u4E0E\u89C4\u5219\u5224\u636E\u5747\u672A\u6539\u53D8"],
      signals
    };
  }
  if (YAML_EXTS.has(ext) || JSON_EXTS.has(ext)) {
    const beforeParsed = parseStructuredDoc(before, ext);
    const afterParsed = parseStructuredDoc(after, ext);
    if (!beforeParsed.ok || !afterParsed.ok) {
      signals.structuredDataChanged = true;
      reasons.push("\u7ED3\u6784\u5316\u6587\u6863\u8BED\u6CD5\u53D1\u751F\u53D8\u5316\u6216\u89E3\u6790\u5931\u8D25");
      return {
        filePath,
        classification: signals.codeAnnotationsChanged ? "structural_relation" : "substantive_semantic",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    const beforeRel = extractStructuredRelationSubset(beforeParsed.value);
    const afterRel = extractStructuredRelationSubset(afterParsed.value);
    if (stableStringify(beforeRel) !== stableStringify(afterRel) || signals.codeAnnotationsChanged) {
      if (stableStringify(beforeRel) !== stableStringify(afterRel)) {
        signals.frontmatterRelationsChanged = true;
        reasons.push("\u7ED3\u6784\u5316\u5236\u54C1\u7684\u8EAB\u4EFD\u3001\u72B6\u6001\u3001\u8FB9\u7EA6\u675F\u6216\u5206\u914D\u7ED1\u5B9A\u5B57\u6BB5\u53D1\u751F\u53D8\u5316");
      }
      return {
        filePath,
        classification: "structural_relation",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    if (stableStringify(beforeParsed.value) !== stableStringify(afterParsed.value)) {
      signals.structuredDataChanged = true;
      reasons.push("\u7ED3\u6784\u5316\u6570\u636E\u503C\u53D1\u751F\u5B9E\u8D28\u53D8\u66F4");
      return {
        filePath,
        classification: "substantive_semantic",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    return {
      filePath,
      classification: "cosmetic_prose",
      recommendedAction: "auto_refresh_lock",
      statusBadge: "\u{1F7E2} \u514D\u91CD\u5BA1\u81EA\u52A8\u5237\u9501",
      reasons: ["\u4EC5\u7A7A\u767D\u3001\u7F29\u8FDB\u3001\u6CE8\u91CA\u6216\u5B57\u6BB5\u987A\u5E8F\u8C03\u6574\uFF0C\u89E3\u6790\u540E\u7ED3\u6784\u5B8C\u5168\u4E00\u81F4"],
      signals
    };
  }
  if (CODE_EXTS.has(ext)) {
    if (signals.codeAnnotationsChanged) {
      return {
        filePath,
        classification: "structural_relation",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    if (stripCodeCommentsAndWhitespace(before, ext) !== stripCodeCommentsAndWhitespace(after, ext)) {
      signals.structuredDataChanged = true;
      reasons.push("\u4EE3\u7801\u903B\u8F91\u6216\u53EF\u6267\u884C\u7B26\u53F7\u53D1\u751F\u53D8\u5316");
      return {
        filePath,
        classification: "substantive_semantic",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons,
        signals
      };
    }
    return {
      filePath,
      classification: "cosmetic_prose",
      recommendedAction: "auto_refresh_lock",
      statusBadge: "\u{1F7E2} \u514D\u91CD\u5BA1\u81EA\u52A8\u5237\u9501",
      reasons: ["\u4EC5\u4EE3\u7801\u6CE8\u91CA\u6587\u5B57\u6216\u7A7A\u767D\u683C\u5F0F\u8C03\u6574\uFF0C\u53EF\u6267\u884C\u7B26\u53F7\u672A\u53D8"],
      signals
    };
  }
  if (signals.codeAnnotationsChanged) {
    return {
      filePath,
      classification: "structural_relation",
      recommendedAction: "sync_downstream",
      statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
      reasons,
      signals
    };
  }
  signals.structuredDataChanged = true;
  reasons.push(`\u672A\u77E5\u6216\u672A\u5EFA\u6A21\u6269\u5C55\u540D\uFF08${ext || "(\u65E0\u6269\u5C55\u540D)"}\uFF09\u53D1\u751F\u5185\u5BB9\u53D8\u66F4\uFF0C\u6309\u4FDD\u5B88\u539F\u5219\u5F52\u4E3A\u5B9E\u8D28\u53D8\u66F4`);
  return {
    filePath,
    classification: "substantive_semantic",
    recommendedAction: "sync_downstream",
    statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
    reasons,
    signals
  };
}
function getLayerRank(type) {
  return LAYER_RANK[type] ?? 3;
}
function isDownstreamTransition(currentUid, edge2) {
  const fromType = edge2.from.split(":")[0] ?? "";
  const toType = edge2.to.split(":")[0] ?? "";
  if (edge2.to === currentUid) {
    if (edge2.kind === "verifies" || edge2.kind === "implements" || edge2.kind === "depends_on" || edge2.kind === "derives-from" || edge2.kind === "decomposes" || edge2.kind === "supersedes" || edge2.kind === "partial-supersedes") {
      return edge2.from;
    }
    if (edge2.kind === "covers") {
      if (fromType.includes("matrix")) return edge2.from;
      return void 0;
    }
    if (edge2.kind === "references") {
      if (getLayerRank(fromType) >= getLayerRank(toType)) {
        return edge2.from;
      }
      return void 0;
    }
  }
  if (edge2.from === currentUid) {
    if (edge2.kind === "covers") {
      if (!fromType.includes("matrix")) return edge2.to;
      return void 0;
    }
    if (edge2.kind === "references") {
      if (getLayerRank(toType) > getLayerRank(fromType)) {
        return edge2.to;
      }
      return void 0;
    }
  }
  return void 0;
}
function collectDownstreamNodes(seedUids, graph, includeDirectStructuralNeighbors) {
  if (seedUids.length === 0) return [];
  const nodeByUid = new Map(graph.nodes.map((node) => [node.uid, node]));
  const seedSet = new Set(seedUids);
  const visited = new Set(seedUids);
  const queue = seedUids.map((uid) => ({
    uid,
    rootVia: uid
  }));
  const downstreamMap = /* @__PURE__ */ new Map();
  const recordDownstream = (targetUid, viaUid, edgeKind) => {
    if (seedSet.has(targetUid)) return;
    const targetNode = nodeByUid.get(targetUid);
    if (!targetNode) return;
    let entry = downstreamMap.get(targetUid);
    if (!entry) {
      entry = { node: targetNode, via: /* @__PURE__ */ new Set(), edgeKinds: /* @__PURE__ */ new Set() };
      downstreamMap.set(targetUid, entry);
    }
    entry.via.add(viaUid);
    entry.edgeKinds.add(edgeKind);
  };
  while (queue.length > 0) {
    const current = queue.shift();
    for (const edge2 of graph.edges) {
      const nextUid = isDownstreamTransition(current.uid, edge2);
      if (nextUid && !seedSet.has(nextUid)) {
        recordDownstream(nextUid, current.rootVia, edge2.kind);
        if (!visited.has(nextUid)) {
          visited.add(nextUid);
          queue.push({ uid: nextUid, rootVia: current.rootVia, viaEdgeKind: edge2.kind });
        }
      }
    }
  }
  if (includeDirectStructuralNeighbors) {
    for (const seedUid of seedUids) {
      for (const edge2 of graph.edges) {
        if (edge2.from === seedUid && !seedSet.has(edge2.to)) {
          recordDownstream(edge2.to, seedUid, edge2.kind);
        } else if (edge2.to === seedUid && !seedSet.has(edge2.from)) {
          recordDownstream(edge2.from, seedUid, edge2.kind);
        }
      }
    }
  }
  return [...downstreamMap.values()].sort((a, b) => a.node.uid.localeCompare(b.node.uid)).map((entry) => ({
    uid: entry.node.uid,
    type: entry.node.type,
    code: entry.node.code,
    title: entry.node.title,
    path: entry.node.path,
    via: [...entry.via].sort((a, b) => a.localeCompare(b)),
    edgeKinds: [...entry.edgeKinds].sort((a, b) => a.localeCompare(b)),
    statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65"
  }));
}
async function tryGitShow(root, refSpec) {
  try {
    const { stdout } = await execFileAsync2("git", ["show", refSpec], {
      cwd: root,
      maxBuffer: 16 * 1024 * 1024
    });
    return stdout;
  } catch {
    return null;
  }
}
async function tryReadDiskFile(root, relPath) {
  try {
    return await readFile4(join5(root, relPath), "utf-8");
  } catch {
    return null;
  }
}
async function resolveGitMergeBase(root, base) {
  try {
    const { stdout } = await execFileAsync2("git", ["merge-base", base, "HEAD"], { cwd: root });
    const trimmed = stdout.trim();
    return trimmed || base;
  } catch {
    return base;
  }
}
function validateGitBaseRef(base) {
  const trimmed = base.trim();
  if (!trimmed) {
    throw new Error("--base requires a non-empty git ref.");
  }
  if (trimmed.startsWith("-") || /[\x00-\x1f\x7f\s]/.test(trimmed)) {
    throw new Error(`Invalid git base ref: ${base}`);
  }
  return trimmed;
}
async function loadSchemaOrDefault(root, provided) {
  if (provided) return provided;
  try {
    return await loadConfig(root);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("required configuration is missing")) {
      return DEFAULT_SCHEMA;
    }
    throw error;
  }
}
function normalizeExplicitTriagePaths(root, paths) {
  const normalized = paths.map((input) => {
    const value = input.trim();
    if (!value) return "";
    const absolutePath = isAbsolute4(value) ? normalize(value) : resolve3(root, value);
    const projectRelative = relative4(root, absolutePath);
    const result = projectRelative.replace(/\\/g, "/").replace(/^\.\//, "");
    if (result === ".." || result.startsWith("../") || result.startsWith("/")) {
      throw new Error(`Triage path is outside project root: ${input}`);
    }
    return result;
  }).filter(Boolean);
  return [...new Set(normalized)].sort((left, right) => left.localeCompare(right));
}
function extractDeletedArtifactSeedUids(relPath, beforeText, schema, graph) {
  const seeds = /* @__PURE__ */ new Set();
  const ext = extname(relPath).toLowerCase();
  const matchedTypes = matchConfiguredArtifactTypes(relPath, schema);
  const candidateIds = /* @__PURE__ */ new Set();
  if (MARKDOWN_EXTS.has(ext)) {
    const parsed = parseMarkdownParts(beforeText);
    for (const idKey of ["id", "uid", "code"]) {
      const val = parsed.data[idKey];
      if (typeof val === "string" && val.trim()) {
        candidateIds.add(val.trim());
      }
    }
    const headingIdMatch = /^#{1,3}\s+([A-Za-z0-9._-]+)\s*[:：]/m.exec(parsed.body);
    if (headingIdMatch?.[1]) {
      candidateIds.add(headingIdMatch[1].trim());
    }
  } else if (JSON_EXTS.has(ext) || YAML_EXTS.has(ext)) {
    const parsed = parseStructuredDoc(beforeText, ext);
    if (parsed.ok && parsed.value && typeof parsed.value === "object" && !Array.isArray(parsed.value)) {
      const record = parsed.value;
      for (const typeName of matchedTypes) {
        const idField = schema.types[typeName]?.idField;
        if (idField && typeof record[idField] === "string" && record[idField].trim()) {
          candidateIds.add(record[idField].trim());
        }
      }
      if (typeof record.id === "string" && record.id.trim()) {
        candidateIds.add(record.id.trim());
      }
    }
  }
  for (const typeName of matchedTypes) {
    if (typeName === "test") {
      seeds.add(`test:${relPath}`);
      seeds.add(`implementation:${relPath}`);
    }
    for (const id of candidateIds) {
      if (id.includes(":")) {
        seeds.add(id);
      } else {
        seeds.add(`${typeName}:${id}`);
      }
    }
  }
  for (const edge2 of graph.edges) {
    if (edge2.sourcePath === relPath) {
      seeds.add(edge2.from);
    }
    for (const id of candidateIds) {
      if (edge2.to === id || edge2.to.endsWith(`:${id}`)) {
        seeds.add(edge2.to);
      }
      if (edge2.from === id || edge2.from.endsWith(`:${id}`)) {
        seeds.add(edge2.from);
      }
    }
  }
  return [...seeds].sort((a, b) => a.localeCompare(b));
}
async function triageRepositoryChanges(options) {
  const absoluteRoot = resolve3(options.root);
  const mode = options.mode ?? (options.staged ? "staged" : options.base ? "base" : options.paths ? "paths" : "worktree");
  if (options.staged && options.base) {
    throw new Error("Choose either staged or base mode, not both.");
  }
  let baseRef;
  let changedPaths;
  let untrackedSet = /* @__PURE__ */ new Set();
  if (mode === "paths") {
    changedPaths = normalizeExplicitTriagePaths(absoluteRoot, options.paths ?? []);
  } else if (mode === "base") {
    baseRef = validateGitBaseRef(options.base ?? "");
    const gitRes = await collectChangedPaths(absoluteRoot, { mode: "base", base: baseRef });
    changedPaths = gitRes.changedPaths;
  } else if (mode === "staged") {
    const gitRes = await collectChangedPaths(absoluteRoot, { mode: "staged" });
    changedPaths = gitRes.changedPaths;
  } else {
    const gitRes = await collectChangedPaths(absoluteRoot, { mode: "worktree" });
    changedPaths = gitRes.changedPaths;
    try {
      const { stdout } = await execFileAsync2(
        "git",
        ["ls-files", "--others", "--exclude-standard", "-z"],
        { cwd: absoluteRoot }
      );
      untrackedSet = new Set(stdout.split("\0").filter(Boolean));
    } catch {
      untrackedSet = /* @__PURE__ */ new Set();
    }
  }
  const schema = await loadSchemaOrDefault(absoluteRoot, options.schema);
  const graph = options.graph ?? await scanArtifacts(absoluteRoot, schema);
  const mergeBase = mode === "base" && baseRef ? await resolveGitMergeBase(absoluteRoot, baseRef) : void 0;
  const files = [];
  const aggregatedDownstream = /* @__PURE__ */ new Map();
  for (const relPath of changedPaths) {
    let beforeText = null;
    let afterText = null;
    if (mode === "staged") {
      beforeText = await tryGitShow(absoluteRoot, `HEAD:${relPath}`);
      afterText = await tryGitShow(absoluteRoot, `:${relPath}`);
    } else if (mode === "base") {
      beforeText = await tryGitShow(absoluteRoot, `${mergeBase}:${relPath}`);
      afterText = await tryGitShow(absoluteRoot, `HEAD:${relPath}`);
    } else if (mode === "paths") {
      beforeText = await tryGitShow(absoluteRoot, `HEAD:${relPath}`);
      afterText = await tryReadDiskFile(absoluteRoot, relPath);
    } else {
      if (!untrackedSet.has(relPath)) {
        beforeText = await tryGitShow(absoluteRoot, `:0:${relPath}`) ?? await tryGitShow(absoluteRoot, `HEAD:${relPath}`);
      }
      afterText = await tryReadDiskFile(absoluteRoot, relPath);
    }
    const changeStatus = untrackedSet.has(relPath) ? "untracked" : beforeText === null && afterText !== null ? "added" : beforeText !== null && afterText === null ? "deleted" : "modified";
    let classification = classifyArtifactDiff(beforeText, afterText, relPath);
    if (changeStatus === "deleted" && classification.classification === "cosmetic_prose" && beforeText && beforeText.trim().length > 0) {
      classification = {
        ...classification,
        classification: "substantive_semantic",
        recommendedAction: "sync_downstream",
        statusBadge: "\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65",
        reasons: [...classification.reasons, "\u6587\u4EF6\u5DF2\u88AB\u5220\u9664\uFF0C\u4E0B\u6E38\u4F9D\u8D56\u9700\u540C\u6B65\u590D\u6838"]
      };
    }
    const directNodeUids = [
      ...new Set(
        graph.nodes.filter((node) => node.path === relPath).map((node) => node.uid)
      )
    ].sort((a, b) => a.localeCompare(b));
    const seedUids = [...directNodeUids];
    if (seedUids.length === 0) {
      if (changeStatus === "deleted" && beforeText !== null) {
        seedUids.push(...extractDeletedArtifactSeedUids(relPath, beforeText, schema, graph));
      } else {
        for (const edge2 of graph.edges) {
          if (edge2.sourcePath === relPath) {
            seedUids.push(edge2.from);
          }
        }
      }
    }
    const downstreamSyncRequired = classification.classification === "cosmetic_prose" ? [] : collectDownstreamNodes(
      [...new Set(seedUids)],
      graph,
      classification.classification === "structural_relation" || changeStatus === "deleted"
    );
    for (const item of downstreamSyncRequired) {
      const existing = aggregatedDownstream.get(item.uid);
      if (existing) {
        existing.via = [.../* @__PURE__ */ new Set([...existing.via, ...item.via])].sort((a, b) => a.localeCompare(b));
        existing.edgeKinds = [.../* @__PURE__ */ new Set([...existing.edgeKinds, ...item.edgeKinds])].sort((a, b) => a.localeCompare(b));
      } else {
        aggregatedDownstream.set(item.uid, { ...item, via: [...item.via], edgeKinds: [...item.edgeKinds] });
      }
    }
    files.push({
      ...classification,
      changeStatus,
      directNodeUids,
      downstreamSyncRequired
    });
  }
  const cosmeticProseFiles = files.filter((f) => f.classification === "cosmetic_prose");
  const substantiveFiles = files.filter((f) => f.classification === "substantive_semantic");
  const structuralFiles = files.filter((f) => f.classification === "structural_relation");
  const downstreamList = [...aggregatedDownstream.values()].sort((a, b) => a.uid.localeCompare(b.uid));
  return {
    schemaVersion: "1.0",
    root: absoluteRoot,
    mode,
    ...baseRef ? { base: baseRef } : {},
    files,
    summary: {
      totalChangedFiles: files.length,
      cosmeticProseCount: cosmeticProseFiles.length,
      substantiveSemanticCount: substantiveFiles.length,
      structuralRelationCount: structuralFiles.length,
      autoRefreshLockFiles: cosmeticProseFiles.map((f) => f.filePath),
      downstreamSyncRequiredCount: downstreamList.length
    },
    downstreamSyncRequired: downstreamList,
    writes: "none"
  };
}
function renderRepositoryChangeTriageMarkdown(report) {
  const lines = [
    "# Semantic Change Triage",
    "",
    `- Root: \`${report.root}\``,
    `- Mode: \`${report.mode}\`${report.base ? ` (base \`${report.base}\`)` : ""}`,
    `- Total changed files: ${report.summary.totalChangedFiles}`,
    `- cosmetic_prose (\u{1F7E2} \u514D\u91CD\u5BA1\u81EA\u52A8\u5237\u9501): ${report.summary.cosmeticProseCount}`,
    `- substantive_semantic (\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65): ${report.summary.substantiveSemanticCount}`,
    `- structural_relation (\u{1F7E0} \u5F85\u589E\u91CF\u540C\u6B65): ${report.summary.structuralRelationCount}`,
    `- Downstream sync required nodes: ${report.summary.downstreamSyncRequiredCount}`,
    ""
  ];
  if (report.files.length > 0) {
    lines.push("## File Classifications");
    for (const file of report.files) {
      lines.push(
        `- \`${file.filePath}\` [${file.changeStatus}] \u2192 \`${file.classification}\` (${file.statusBadge}; action: \`${file.recommendedAction}\`) \u2014 ${file.reasons.join("\uFF1B")}`
      );
    }
    lines.push("");
  }
  if (report.downstreamSyncRequired.length > 0) {
    lines.push("## Downstream Sync Required");
    for (const item of report.downstreamSyncRequired) {
      lines.push(
        `- ${item.statusBadge} \`${item.uid}\` (\`${item.path}\`) \u2190 via ${item.via.map((v) => `\`${v}\``).join(", ")} [${item.edgeKinds.join(", ")}]`
      );
    }
    lines.push("");
  }
  return `${lines.join("\n")}
`;
}
var execFileAsync2, IDENTITY_FIELDS, RELATION_FIELDS, STRUCTURAL_CONFIG_OR_MATRIX_KEYS, NORMATIVE_ZH_TERMS, NORMATIVE_EN_TERMS, GWT_MARKER_RE, BODY_RELATION_LINE_RE, ANNOTATION_RE, MARKDOWN_EXTS, YAML_EXTS, JSON_EXTS, CODE_EXTS, HASH_COMMENT_EXTS, CRITICAL_SECTION_HEADING_RE, LAYER_RANK;
var init_semantic_change_triage = __esm({
  "src/semantic-change-triage.ts"() {
    "use strict";
    init_index();
    init_git_changes();
    execFileAsync2 = promisify2(execFile2);
    IDENTITY_FIELDS = /* @__PURE__ */ new Set([
      "id",
      "uid",
      "code",
      "status",
      "type",
      "requirement_level",
      "demand_kind",
      "disposition",
      "mergedInto",
      "scope",
      "test_batch"
    ]);
    RELATION_FIELDS = /* @__PURE__ */ new Set([
      "scenarios",
      "features",
      "decisions",
      "design_docs",
      "depends_on",
      "parent_requirement",
      "derived_from",
      "carried_into",
      "supersedes",
      "partial-supersedes",
      "supersedes_sections",
      "evidence",
      "change-target",
      "allocations",
      "bindings",
      "upstreamPortfolio",
      "target_project",
      "target_ref",
      "target_version",
      "ac_coverage",
      "batches",
      "\u8986\u76D6\u573A\u666F",
      "\u8986\u76D6\u529F\u80FD",
      "\u5173\u8054\u529F\u80FD",
      "\u5173\u8054\u573A\u666F",
      "\u5173\u8054\u51B3\u7B56",
      "\u5173\u8054\u5B9E\u4F53"
    ]);
    STRUCTURAL_CONFIG_OR_MATRIX_KEYS = /* @__PURE__ */ new Set([
      "types",
      "allowedEdges",
      "forbiddenEdges",
      "idPatterns",
      "relationFields",
      "relationSemantics",
      "statuses",
      "profilePacks",
      "items",
      "allocations",
      "bindings",
      "locks",
      "artifactRelations",
      "assetLocks",
      "sourceUid",
      "targetUid",
      "localUid",
      "upstreamUid"
    ]);
    NORMATIVE_ZH_TERMS = [
      "\u5931\u8D25\u5173\u95ED",
      "\u4EC5\u5141\u8BB8",
      "\u4E0D\u8D85\u8FC7",
      "\u4E0D\u5C11\u4E8E",
      "\u4E0D\u4F4E\u4E8E",
      "\u5FC5\u987B",
      "\u7981\u6B62",
      "\u4E0D\u5F97",
      "\u4E0D\u53EF",
      "\u4E25\u7981",
      "\u5E94\u5F53",
      "\u4E0D\u80FD",
      "\u53EA\u80FD",
      "\u81F3\u5C11",
      "\u81F3\u591A",
      "\u62D2\u7EDD",
      "\u963B\u65AD",
      "\u975E\u96F6",
      "\u4EC5\u9650",
      "\u53EA\u8BFB",
      "\u53EF\u5199",
      "\u5141\u8BB8",
      "\u5FC5\u586B",
      "\u53EF\u9009",
      "\u9ED8\u8BA4",
      "\u4EC5"
    ];
    NORMATIVE_EN_TERMS = [
      "must not",
      "shall not",
      "fail closed",
      "non-zero",
      "must",
      "shall",
      "forbidden",
      "prohibited",
      "required",
      "never",
      "reject"
    ];
    GWT_MARKER_RE = /^(?:[-*+]\s+|\d+\.\s+)?(?:\*{1,2})?(前提条件|前置条件|触发动作|触发条件|预期结果|验收标准|验收条件|Given|When|Then|And|Acceptance Criteria)(?:\*{1,2})?(?:\s*[:：]|$)/i;
    BODY_RELATION_LINE_RE = /^(?:\*{1,2})?(关联功能|关联场景|关联决策|关联实体|覆盖场景|覆盖功能)(?:\*{1,2})?\s*[:：]\s*(.+)$/;
    ANNOTATION_RE = /@(feature|scenario|decision|entity|api_contract)\s+([A-Za-z0-9_.:-]+)/g;
    MARKDOWN_EXTS = /* @__PURE__ */ new Set([".md", ".markdown", ".mdx"]);
    YAML_EXTS = /* @__PURE__ */ new Set([".yaml", ".yml"]);
    JSON_EXTS = /* @__PURE__ */ new Set([".json"]);
    CODE_EXTS = /* @__PURE__ */ new Set([
      ".ts",
      ".tsx",
      ".js",
      ".jsx",
      ".mjs",
      ".cjs",
      ".py",
      ".java",
      ".go",
      ".rs",
      ".sh",
      ".bash",
      ".zsh",
      ".rb",
      ".css"
    ]);
    HASH_COMMENT_EXTS = /* @__PURE__ */ new Set([".py", ".sh", ".bash", ".zsh", ".rb"]);
    CRITICAL_SECTION_HEADING_RE = /^(?:(?:\d+(?:\.\d+)*[.\s、]+)|(?:[一二三四五六七八九十]+[、.\s]+))?(?:验收标准|验收条件|直接验收场景|完成判据|遵守什么确定性边界|怎样算验收通过|输入契约|输出契约|权限边界|范围边界|门禁规则|不变量|acceptance\s+criteria|前提条件|前置条件|触发动作|触发条件|预期结果|given|when|then|适用场景与不做边界|核心对象与输入输出契约|AI\s*首轮自审清单与完成判据)(?:\s*[:：]|$)/i;
    LAYER_RANK = {
      requirement: 0,
      user_story: 1,
      domain_model: 1,
      entity: 1,
      business_process: 1,
      cost_model: 1,
      feature: 2,
      scenario: 3,
      spec: 3,
      decision: 3,
      design: 4,
      api_contract: 4,
      ui_contract: 4,
      cli_contract: 4,
      ipc_contract: 4,
      data_contract: 4,
      hook_policy: 4,
      prompt_packet: 4,
      implementation: 5,
      agent_skill: 5,
      test: 6,
      skill_test_plan: 6,
      e2e_test: 6,
      e2e_registry: 6,
      traceability_matrix: 6,
      "traceability-matrix-v2": 6,
      "rule-golden-cases": 6,
      "test-strategy": 6
    };
  }
});

// src/impact.ts
import { isAbsolute as isAbsolute5, normalize as normalize2, relative as relative5, resolve as resolve4 } from "path";
async function computeImpact(root, options = {}) {
  const absoluteRoot = resolve4(root);
  const mode = options.mode ?? "worktree";
  if (mode === "base" && !options.base) throw new Error("Impact mode base requires a base ref.");
  if (mode === "paths" && !options.paths) throw new Error("Impact mode paths requires paths.");
  const schema = options.schema ?? await loadConfig(absoluteRoot);
  const changedPaths = mode === "paths" ? normalizeExplicitPaths(absoluteRoot, options.paths ?? []) : (await collectChangedPaths(absoluteRoot, {
    mode,
    ...mode === "base" ? { base: options.base } : {}
  })).changedPaths;
  const graph = await scanArtifacts(absoluteRoot, schema);
  const changed = new Set(changedPaths);
  const directNodes = graph.nodes.filter((node) => changed.has(node.path));
  const directUids = new Set(directNodes.map((node) => node.uid));
  const relatedUids = /* @__PURE__ */ new Set();
  for (const candidate of graph.edges) {
    if (directUids.has(candidate.from) && !directUids.has(candidate.to)) relatedUids.add(candidate.to);
    if (directUids.has(candidate.to) && !directUids.has(candidate.from)) relatedUids.add(candidate.from);
  }
  const relatedNodes = graph.nodes.filter((node) => relatedUids.has(node.uid));
  const affectedEdges = graph.edges.filter((candidate) => changed.has(candidate.sourcePath) || directUids.has(candidate.from) || directUids.has(candidate.to));
  const mappedPaths = /* @__PURE__ */ new Set([
    ...graph.nodes.map((node) => node.path),
    ...graph.edges.map((candidate) => candidate.sourcePath)
  ]);
  const graphControlPaths = changedPaths.filter(isGraphControlPath);
  const scopedUnresolvedPaths = changedPaths.filter((path) => !isGraphControlPath(path) && matchesConfiguredArtifactPath(path, schema) && !mappedPaths.has(path));
  const unmappedPaths = changedPaths.filter((path) => !isGraphControlPath(path) && !matchesConfiguredArtifactPath(path, schema));
  const triage = options.triage ? await triageRepositoryChanges({
    root: absoluteRoot,
    mode,
    ...mode === "base" && options.base ? { base: options.base } : {},
    ...mode === "paths" ? { paths: changedPaths } : {},
    schema,
    graph
  }) : void 0;
  return {
    schemaVersion: "1.0",
    root: absoluteRoot,
    mode,
    ...mode === "base" && options.base ? { base: options.base } : {},
    changedPaths,
    directNodes: directNodes.map(toNodeRef),
    relatedNodes: relatedNodes.map(toNodeRef),
    affectedEdges: affectedEdges.map(toEdgeRef),
    scopedUnresolvedPaths,
    graphControlPaths,
    unmappedPaths,
    ...triage ? { triage } : {},
    writes: "none"
  };
}
function renderImpactMarkdown(report) {
  const lines = [
    "# Artifact Impact",
    "",
    `- Root: \`${report.root}\``,
    `- Mode: \`${report.mode}\`${report.base ? ` (base \`${report.base}\`)` : ""}`,
    `- Changed paths: ${report.changedPaths.length}`,
    `- Direct artifacts: ${report.directNodes.length}`,
    `- Related artifacts: ${report.relatedNodes.length}`,
    `- Affected relations: ${report.affectedEdges.length}`,
    "",
    "## Direct artifacts",
    ...report.directNodes.map((node) => `- \`${node.uid}\` \u2014 \`${node.path}\``),
    "",
    "## Related artifacts",
    ...report.relatedNodes.map((node) => `- \`${node.uid}\` \u2014 \`${node.path}\``),
    "",
    "## Path coverage boundary",
    ...report.graphControlPaths.map((path) => `- graph control: \`${path}\``),
    ...report.scopedUnresolvedPaths.map((path) => `- scanned scope without graph mapping: \`${path}\``),
    ...report.unmappedPaths.map((path) => `- outside configured scan scope: \`${path}\``),
    ""
  ];
  const baseMarkdown = `${lines.join("\n")}
`;
  if (!report.triage) {
    return baseMarkdown;
  }
  return `${baseMarkdown}${renderRepositoryChangeTriageMarkdown(report.triage)}`;
}
function normalizeExplicitPaths(root, paths) {
  const normalized = paths.map((input) => {
    const value = input.trim();
    if (!value) return "";
    const absolutePath = isAbsolute5(value) ? normalize2(value) : resolve4(root, value);
    const projectRelative = relative5(root, absolutePath);
    const result = projectRelative.replace(/\\/g, "/").replace(/^\.\//, "");
    if (result === ".." || result.startsWith("../") || result.startsWith("/")) {
      throw new Error(`Impact path is outside project root: ${input}`);
    }
    return result;
  }).filter(Boolean);
  return [...new Set(normalized)].sort((left, right) => left.localeCompare(right));
}
function isGraphControlPath(path) {
  return path === "artifact-graph.config.yaml" || path === VERSION_LOCK_PATH;
}
function toNodeRef(node) {
  return { uid: node.uid, type: node.type, code: node.code, title: node.title, path: node.path };
}
function toEdgeRef(candidate) {
  return {
    from: candidate.from,
    to: candidate.to,
    kind: candidate.kind,
    sourcePath: candidate.sourcePath,
    sourceLine: candidate.sourceLine,
    ...candidate.attrs ? { attrs: candidate.attrs } : {}
  };
}
var init_impact = __esm({
  "src/impact.ts"() {
    "use strict";
    init_index();
    init_git_changes();
    init_versioned_traceability();
    init_semantic_change_triage();
  }
});

// src/coverage.ts
import { resolve as resolve5 } from "path";
async function computeCoverageBoundary(root, opts = {}) {
  const absoluteRoot = resolve5(root);
  const schema = opts.schema ?? await loadConfig(absoluteRoot);
  const graph = await scanArtifacts(absoluteRoot, schema);
  const issues = validateGraph(graph, schema);
  const lockAudit = await auditVersionLock(absoluteRoot, void 0, graph, schema);
  let impact;
  let changedPathScope = "worktree";
  try {
    impact = await computeImpact(absoluteRoot, { mode: "worktree", schema });
  } catch {
    impact = await computeImpact(absoluteRoot, { mode: "paths", paths: [], schema });
    changedPathScope = "unavailable";
  }
  const declared = graph.edges.length;
  const locked = lockAudit.totalLocks + lockAudit.totalArtifactRelationLocks;
  const fresh = lockAudit.fresh + lockAudit.artifactRelationFresh;
  const errorCount = issues.filter((candidate) => candidate.severity === "error").length;
  const mappedScanPaths = /* @__PURE__ */ new Set([
    ...graph.nodes.map((node) => node.path),
    ...graph.edges.map((candidate) => candidate.sourcePath)
  ]);
  const configuredTypes = Object.keys(schema.types).sort((left, right) => left.localeCompare(right));
  const allTypePatterns = Object.values(schema.types).flatMap((def) => def.paths);
  const scannedFiles = (await walkFiles(absoluteRoot, absoluteRoot, void 0, collectExplicitHiddenDirSegments(allTypePatterns))).filter((path) => matchesConfiguredArtifactPath(path, schema));
  const declaredReferences = graph.edges.filter((candidate) => ["implements", "verifies", "evidence"].includes(candidate.kind)).map((candidate) => ({
    from: candidate.from,
    to: candidate.to,
    kind: candidate.kind,
    sourcePath: candidate.sourcePath,
    sourceLine: candidate.sourceLine
  })).sort((left, right) => `${left.from}	${left.to}	${left.kind}`.localeCompare(`${right.from}	${right.to}	${right.kind}`));
  const inputList = normalizeInputList(opts.releaseInput ?? []);
  const mappedReleasePaths = inputList.filter((path) => mappedScanPaths.has(path));
  const unmappedReleasePaths = inputList.filter((path) => !mappedScanPaths.has(path));
  return {
    schemaVersion: "1.0",
    root: absoluteRoot,
    graphHealth: {
      validateIssues: issues.length,
      errorCount,
      lockIssues: lockAudit.issues.length,
      relationLocks: { declared, locked, fresh },
      assessment: errorCount > 0 || lockAudit.issues.length > 0 ? "issues" : declared === 0 ? "healthy-no-declarations" : "healthy-with-declarations"
    },
    scanCoverage: {
      configuredTypes,
      scannedFiles: scannedFiles.length,
      mappedFiles: mappedScanPaths.size,
      changedPathScope,
      scopedUnresolved: impact.scopedUnresolvedPaths,
      unmapped: impact.unmappedPaths
    },
    behaviorVerification: {
      status: "not-evaluated",
      declaredReferences,
      note: "Relationship declarations, source annotations, files, and locks do not prove that behavior was executed successfully."
    },
    releaseCoverage: {
      source: opts.releaseInput === void 0 ? "none" : "caller",
      ...opts.releaseInput === void 0 ? {} : { inputList },
      mappedPaths: mappedReleasePaths,
      unmappedPaths: unmappedReleasePaths,
      status: opts.releaseInput === void 0 ? "not-requested" : "unknown",
      evidence: [],
      note: opts.releaseInput === void 0 ? "No caller-provided release file list was evaluated." : "The caller-provided list was compared with scanned graph paths; no release result evidence was evaluated."
    }
  };
}
function renderCoverageBoundaryMarkdown(report) {
  const lines = [
    "# Artifact Coverage Boundary",
    "",
    `- Graph assessment: \`${report.graphHealth.assessment}\``,
    `- Validation issues: ${report.graphHealth.validateIssues} (${report.graphHealth.errorCount} errors)`,
    `- Lock audit issues: ${report.graphHealth.lockIssues}`,
    `- Declared relations: ${report.graphHealth.relationLocks.declared}`,
    `- Relation locks: ${report.graphHealth.relationLocks.locked} (${report.graphHealth.relationLocks.fresh} fresh)`,
    `- Configured types: ${report.scanCoverage.configuredTypes.length}`,
    `- Files in configured scan scope: ${report.scanCoverage.scannedFiles}`,
    `- Files mapped into the graph: ${report.scanCoverage.mappedFiles}`,
    `- Changed-path classification scope: \`${report.scanCoverage.changedPathScope}\``,
    "",
    "## Behavior verification boundary",
    "",
    `- Status: \`${report.behaviorVerification.status}\``,
    `- Declaration references: ${report.behaviorVerification.declaredReferences.length}`,
    `- ${report.behaviorVerification.note}`,
    "",
    "## Release coverage boundary",
    "",
    `- Source: \`${report.releaseCoverage.source}\``,
    `- Status: \`${report.releaseCoverage.status}\``,
    `- Mapped input paths: ${report.releaseCoverage.mappedPaths.length}`,
    `- Unmapped input paths: ${report.releaseCoverage.unmappedPaths.length}`,
    `- ${report.releaseCoverage.note}`,
    ""
  ];
  return `${lines.join("\n")}
`;
}
function normalizeInputList(input) {
  return [...new Set(input.map((item) => item.trim().replace(/\\/g, "/").replace(/^\.\//, "")).filter(Boolean))].sort((left, right) => left.localeCompare(right));
}
var init_coverage = __esm({
  "src/coverage.ts"() {
    "use strict";
    init_index();
    init_impact();
    init_versioned_traceability();
    init_file_walker();
  }
});

// src/packet-assembler.ts
function toPacketItem(item) {
  const pi = {
    path: item.path,
    reason: item.reason,
    required: item.required ?? false
  };
  if (item.tier !== void 0) pi.tier = item.tier;
  if (item.reasons !== void 0) pi.reasons = item.reasons;
  return pi;
}
function toOmittedItem(item) {
  const oi = {
    path: item.path,
    reason: item.reason
  };
  if (item.tier !== void 0) oi.tier = item.tier;
  return oi;
}
function deriveConstraints(baselinePolicy) {
  if (baselinePolicy === false) return [];
  return [...BASELINE_CONSTRAINTS];
}
function deriveObjectiveDescription(type, id, title) {
  const titleSuffix = title ? `\uFF1A${title}` : "";
  switch (type) {
    case "feature":
      return `\u529F\u80FD ${id}${titleSuffix} \u7684\u5B9E\u73B0\u4E0E\u96C6\u6210`;
    case "scenario":
      return `\u573A\u666F ${id}${titleSuffix} \u7684\u9A8C\u8BC1\u4E0E\u6D4B\u8BD5`;
    case "decision":
      return `\u51B3\u7B56 ${id}${titleSuffix} \u7684\u843D\u5730\u4E0E\u5408\u89C4\u68C0\u67E5`;
    case "design":
      return `\u8BBE\u8BA1\u89C4\u683C ${id}${titleSuffix} \u7684\u5B9E\u73B0\u4E0E\u9A8C\u8BC1`;
    case "e2e_test":
      return `E2E \u6D4B\u8BD5 ${id}${titleSuffix} \u7684\u8865\u5168\u4E0E\u9A8C\u8BC1`;
    default:
      return `${type} ${id}${titleSuffix} \u5B9E\u73B0\u76EE\u6807`;
  }
}
function deriveRecommendedReviewOrder(hasBaseline, hasTarget, hasDirect, hasMatrix, hasTransitive) {
  const steps = [];
  let step = 1;
  if (hasBaseline) {
    steps.push({ step: step++, category: "baseline", reason: "\u5FC5\u8BFB\u57FA\u7840\u5236\u54C1\uFF0C\u5EFA\u7ACB\u9879\u76EE\u89C4\u8303\u548C\u7EA6\u675F\u7684\u57FA\u7EBF\u8BA4\u77E5" });
  }
  if (hasTarget) {
    steps.push({ step: step++, category: "target", reason: "\u76EE\u6807\u672C\u8EAB\uFF0C\u7406\u89E3\u672C\u6B21\u5B9E\u73B0\u8981\u4EA4\u4ED8\u7684\u5177\u4F53\u5185\u5BB9" });
  }
  if (hasDirect) {
    steps.push({ step: step++, category: "direct", reason: "\u76F4\u63A5\u5173\u8054\u5236\u54C1\uFF0C\u5F71\u54CD\u5B9E\u73B0\u65B9\u6848\u7684\u5173\u952E\u8F93\u5165" });
  }
  if (hasMatrix) {
    steps.push({ step: step++, category: "matrix", reason: "\u77E9\u9635\u4EA4\u53C9\u5F15\u7528\uFF0C\u8BC6\u522B\u8DE8\u7EF4\u5EA6\u4F9D\u8D56\u548C\u4E00\u81F4\u6027\u8981\u6C42" });
  }
  if (hasTransitive) {
    steps.push({ step: step++, category: "transitive", reason: "\u4F20\u9012\u5173\u8054\u5236\u54C1\uFF0C\u8865\u5145\u80CC\u666F\u77E5\u8BC6\u548C\u9886\u57DF\u672F\u8BED" });
  }
  return steps;
}
function deriveRiskChecklist(context, missingCount, categories, baselinePolicy) {
  if (baselinePolicy === false) return [];
  const allPaths = Object.values(context).flat().map((i) => i.path).join("\n");
  const items = [
    {
      id: "RISK-001",
      description: "\u662F\u5426\u89E6\u78B0 artifacts/ \u4E0B\u7684\u5236\u54C1\u6587\u4EF6\uFF08\u573A\u666F\u3001PRD\u3001\u51B3\u7B56\u3001\u8BBE\u8BA1\u89C4\u683C\u3001\u5B9E\u4F53\u6CE8\u518C\u8868\uFF09",
      checked: allPaths.includes("artifacts/")
    },
    {
      id: "RISK-002",
      description: "\u662F\u5426\u6D89\u53CA desktop E2E \u94FE\u8DEF\uFF08React UI -> Tauri IPC -> Node sidecar -> core/engine\uFF09",
      checked: categories.some((c) => c.name === "e2e_test")
    },
    {
      id: "RISK-003",
      description: "\u662F\u5426\u4FEE\u6539 Quick Check \u89C4\u5219\uFF08\u786E\u5B9A\u6027 TypeScript \u5F15\u64CE\uFF0C0 LLM\uFF0C<30s\uFF09",
      checked: allPaths.includes("rules/") || allPaths.includes("rule-")
    },
    {
      id: "RISK-004",
      description: "\u662F\u5426\u5F71\u54CD security severity\uFF08SEC severity \u4E0D\u5141\u8BB8\u964D\u7EA7\uFF09",
      checked: allPaths.includes("security") || allPaths.includes("SEC-")
    },
    {
      id: "RISK-005",
      description: "\u662F\u5426\u5F15\u7528\u5DF2\u5E9F\u5F03\u7684 Web Dashboard \u4F5C\u4E3A\u5B9E\u73B0\u4F9D\u636E",
      checked: false
    }
  ];
  if (categories.some((c) => c.name === "e2e_test")) {
    items.push({
      id: "RISK-006",
      description: "\u9700\u66F4\u65B0\u6216\u590D\u8DD1\u76F8\u5173 E2E \u6D4B\u8BD5",
      checked: true
    });
  }
  if (missingCount > 0) {
    items.push({
      id: "RISK-007",
      description: "\u8FFD\u6EAF\u7F3A\u5931\u9700\u5148\u4FEE\u590D",
      checked: false
    });
  }
  return items;
}
function countRequired(cat) {
  let required = 0;
  let optional = 0;
  for (const item of cat.items) {
    if (item.required) required++;
    else optional++;
  }
  return { required, optional };
}
function categorySummaryLine(cat) {
  const { required, optional } = countRequired(cat);
  const total = cat.total;
  if (optional > 0) {
    return `\u5171 ${total} \u9879\uFF08\u5FC5\u8BFB: ${required} | \u9009\u8BFB: ${optional}\uFF09`;
  }
  if (required > 0) {
    return `\u5171 ${total} \u9879\uFF08\u5168\u90E8\u5FC5\u8BFB\uFF09`;
  }
  return `\u5171 ${total} \u9879`;
}
function renderContextCategory(cat, opts) {
  const lines = [];
  lines.push(`### ${cat.category}\uFF08${cat.total} \u9879\uFF09`);
  lines.push("");
  lines.push(`> ${categorySummaryLine(cat)}`);
  lines.push("");
  for (const item of cat.items) {
    const req = opts?.includeRequiredMark && item.required ? "[\u5FC5\u8BFB]" : "";
    const tier = item.tier ? ` [${item.tier}]` : "";
    lines.push(`- \`${item.path}\` \u2014 ${req}${item.reason}${tier}`);
  }
  return lines;
}
function classifyCategories(manifest) {
  let baseline = { category: "baseline", total: 0, items: [] };
  const direct = [];
  const matrix = [];
  const transitive = [];
  for (const [category, items] of Object.entries(manifest.context)) {
    if (category === "baseline") {
      baseline = { category, total: items.length, items: items.map(toPacketItem) };
      continue;
    }
    if (category === "target") {
      direct.push({ category, total: items.length, items: items.map(toPacketItem) });
      continue;
    }
    const tierCounts = /* @__PURE__ */ new Map();
    for (const item of items) {
      const tier = item.tier ?? "direct";
      tierCounts.set(tier, (tierCounts.get(tier) ?? 0) + 1);
    }
    let predominantTier = "direct";
    let maxCount = 0;
    for (const [tier, count] of tierCounts) {
      if (count > maxCount) {
        maxCount = count;
        predominantTier = tier;
      }
    }
    const pc = { category, total: items.length, items: items.map(toPacketItem) };
    if (predominantTier === "matrix") {
      matrix.push(pc);
    } else if (predominantTier === "transitive") {
      transitive.push(pc);
    } else {
      direct.push(pc);
    }
  }
  if (baseline.items.length >= ALWAYS_PRESENT_ITEMS.length - 1) {
    const baselineByPath = new Map(baseline.items.map((item) => [item.path, item]));
    const itemsByPath = /* @__PURE__ */ new Map();
    for (const items of Object.values(manifest.context)) {
      for (const item of items) {
        itemsByPath.set(item.path, toPacketItem(item));
      }
    }
    for (const item of ALWAYS_PRESENT_ITEMS) {
      if (baselineByPath.has(item.path)) continue;
      const existing = itemsByPath.get(item.path);
      if (!existing) continue;
      const baselineItem = { ...existing, reason: item.reason, required: true, tier: "baseline" };
      baseline.items.push(baselineItem);
      baselineByPath.set(baselineItem.path, baselineItem);
    }
    baseline.total = baseline.items.length;
  }
  return { baseline, direct, matrix, transitive };
}
function assemblePacket(manifest, options) {
  const validationCommands = options?.validationCommands ?? DEFAULT_VALIDATION_COMMANDS;
  const mode = options?.mode ?? "implementation";
  const maxPerCategory = options?.maxPerCategory ?? 20;
  const isBaselineDisabled = manifest.baselinePolicy === false;
  const constraints = deriveConstraints(manifest.baselinePolicy);
  const { baseline, direct, matrix, transitive } = classifyCategories(manifest);
  let totalItems = 0;
  for (const items of Object.values(manifest.context)) {
    totalItems += items.length;
  }
  const omittedItems = (manifest.omitted ?? []).map(toOmittedItem);
  const categories = [];
  for (const [category, items] of Object.entries(manifest.context)) {
    categories.push({ name: category, count: items.length, paths: items.map((i) => i.path) });
  }
  const recommendedReviewOrder = deriveRecommendedReviewOrder(
    "baseline" in manifest.context,
    "target" in manifest.context,
    direct.length > 0,
    matrix.length > 0,
    transitive.length > 0
  );
  const riskChecklist = deriveRiskChecklist(manifest.context, manifest.missing.length, categories, manifest.baselinePolicy);
  const blueprintDraft = {
    objective: {
      featureId: manifest.target.type === "feature" ? manifest.target.id : null,
      scenarioId: manifest.target.type === "scenario" ? manifest.target.id : null,
      decisionId: manifest.target.type === "decision" ? manifest.target.id : null,
      designId: manifest.target.type === "design" ? manifest.target.id : null,
      e2eTestId: manifest.target.type === "e2e_test" ? manifest.target.id : null,
      description: deriveObjectiveDescription(manifest.target.type, manifest.target.id, manifest.target.title),
      scope: "\uFF08\u7531\u5B9E\u73B0\u4EFB\u52A1\u586B\u5199\uFF09",
      nonGoals: isBaselineDisabled ? [] : ["\u4E0D\u5F97\u5F15\u5165 PRD \u4E2D\u672A\u51FA\u73B0\u7684\u65B0\u529F\u80FD", "\u4E0D\u5F97\u4FEE\u6539\u4E0E\u76EE\u6807\u65E0\u5173\u7684\u5B9E\u73B0\u4EE3\u7801"]
    },
    contextChecklist: { categories },
    fileChanges: [],
    constraints,
    validationCommands,
    recommendedReviewOrder,
    riskChecklist
  };
  const packet = {
    schemaVersion: "1.0",
    generatedAt: options?.generatedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
    target: {
      type: manifest.target.type,
      id: manifest.target.id,
      uid: manifest.target.uid,
      title: manifest.target.title,
      sourcePath: manifest.target.sourcePath,
      status: manifest.target.status
    },
    contextManifestSummary: {
      totalCategories: Object.keys(manifest.context).length,
      totalItems,
      totalOmitted: omittedItems.length,
      totalMissing: manifest.missing.length,
      mode,
      maxPerCategory
    },
    requiredBaseline: baseline,
    contextByTier: { direct, matrix, transitive },
    omittedItems,
    missing: [...manifest.missing],
    missingDetails: manifest.missingDetails ? [...manifest.missingDetails] : void 0,
    implementationBlueprintDraft: blueprintDraft,
    validationCommands,
    // @feature ACA17
    // @decision D-ACA-17
    baselinePolicy: manifest.baselinePolicy,
    ...manifest.viewSelection ? { viewSelection: manifest.viewSelection } : {}
  };
  return packet;
}
function renderPacketMarkdown(packet) {
  const lines = [];
  const b = packet.implementationBlueprintDraft;
  const s = packet.contextManifestSummary;
  lines.push(`# Implementation Packet \u2014 ${packet.target.type.toUpperCase()} ${packet.target.id}`);
  lines.push("");
  lines.push(`> schemaVersion: ${packet.schemaVersion} | generatedAt: ${packet.generatedAt}`);
  lines.push(`> mode: ${s.mode} | maxPerCategory: ${s.maxPerCategory}`);
  lines.push("");
  lines.push("## 1. \u5B9E\u73B0\u76EE\u6807");
  lines.push("");
  lines.push("| Field | Value |");
  lines.push("|---|---|");
  lines.push(`| Type | ${packet.target.type} |`);
  lines.push(`| ID | ${packet.target.id} |`);
  lines.push(`| UID | \`${packet.target.uid}\` |`);
  lines.push(`| Description | ${b.objective.description} |`);
  lines.push(`| Scope | ${b.objective.scope} |`);
  lines.push(`| Non-goals | ${b.objective.nonGoals.join("; ")} |`);
  lines.push("");
  lines.push(`> **Context items: ${s.totalItems}** | **Missing: ${s.totalMissing}** | **Omitted: ${s.totalOmitted}**`);
  lines.push("");
  if (packet.viewSelection) {
    lines.push(`> **Time view:** ${packet.viewSelection.view}`);
    for (const item of packet.viewSelection.partialSupersedes) {
      lines.push(`> \`${item.targetUid}\` keeps its remaining content; sections ${item.sections.map((section) => `\`${section}\``).join(", ")} are superseded by \`${item.supersededBy}\` (${item.sourcePath}:${item.sourceLine}).`);
    }
    for (const item of packet.viewSelection.excluded) {
      lines.push(`> Excluded \`${item.uid}\` (${item.bucket}; ${item.basis}).`);
    }
    lines.push("");
  }
  lines.push("## 2. \u4E0A\u4E0B\u6587\u6E05\u5355\u6458\u8981");
  lines.push("");
  lines.push("| \u7C7B\u522B | \u6570\u91CF |");
  lines.push("|---|---|");
  lines.push(`| Categories\uFF08\u7C7B\u522B\uFF09 | ${s.totalCategories} |`);
  lines.push(`| Total items\uFF08\u6761\u76EE\uFF09 | ${s.totalItems} |`);
  lines.push(`| Omitted\uFF08\u622A\u65AD\uFF09 | ${s.totalOmitted} |`);
  lines.push(`| Missing\uFF08\u7F3A\u5931\uFF09 | ${s.totalMissing} |`);
  lines.push("");
  lines.push("> **\u6267\u884C\u6307\u4EE4\uFF1A**");
  lines.push("> 1. \u5148\u9605\u8BFB Required Baseline \u4E2D\u6807\u8BB0 `[\u5FC5\u8BFB]` \u7684\u5236\u54C1");
  lines.push("> 2. \u82E5 Missing \u975E\u7A7A\uFF0C\u5148\u4FEE\u590D\u8FFD\u6EAF\u518D\u5B9E\u73B0");
  lines.push("> 3. \u82E5 Omitted \u975E\u7A7A\uFF0C\u5224\u65AD\u662F\u5426\u9700\u8981 `--mode full` \u83B7\u53D6\u5B8C\u6574\u4E0A\u4E0B\u6587");
  lines.push("> 4. \u4FEE\u6539 artifacts \u540E\u5FC5\u987B\u8FD0\u884C artifact-graph validate \u548C version-lock audit");
  lines.push("");
  const baselineSummary = categorySummaryLine(packet.requiredBaseline);
  const { required: baselineRequired, optional: baselineOptional } = countRequired(packet.requiredBaseline);
  lines.push("## 3. Required Baseline\uFF08\u5FC5\u8BFB\u5236\u54C1\uFF09");
  lines.push("");
  lines.push(`> \u5FC5\u8BFB: ${baselineRequired} \u9879 | \u9009\u8BFB: ${baselineOptional} \u9879`);
  lines.push("");
  lines.push(baselineSummary);
  lines.push("");
  for (const item of packet.requiredBaseline.items) {
    const req = item.required ? "[\u5FC5\u8BFB]" : "[\u9009\u8BFB]";
    lines.push(`- ${req} \`${item.path}\` \u2014 ${item.reason}`);
  }
  lines.push("");
  if (packet.contextByTier.direct.length > 0) {
    lines.push("## 4. Direct Context\uFF08\u76F4\u63A5\u5173\u8054\uFF09");
    lines.push("");
    for (const cat of packet.contextByTier.direct) {
      lines.push(...renderContextCategory(cat, { includeRequiredMark: true }));
      lines.push("");
    }
  }
  if (packet.contextByTier.matrix.length > 0) {
    lines.push("## 5. Matrix Context\uFF08\u77E9\u9635\u5173\u8054\uFF09");
    lines.push("");
    for (const cat of packet.contextByTier.matrix) {
      lines.push(...renderContextCategory(cat));
      lines.push("");
    }
  }
  if (packet.contextByTier.transitive.length > 0) {
    lines.push("## 6. Transitive Context\uFF08\u4F20\u9012\u5173\u8054\uFF09");
    lines.push("");
    for (const cat of packet.contextByTier.transitive) {
      lines.push(...renderContextCategory(cat));
      lines.push("");
    }
  }
  if (packet.omittedItems.length > 0) {
    lines.push("## 7. Omitted Items\uFF08\u622A\u65AD\u6761\u76EE\uFF09");
    lines.push("");
    lines.push(`> \u5171 ${packet.omittedItems.length} \u9879\u88AB\u622A\u65AD\u3002\u53EF\u7528 \`--mode full\` \u67E5\u770B\u5B8C\u6574\u4E0A\u4E0B\u6587\uFF0C\u6216\u589E\u5927 \`--max-per-category\` \u4E0A\u9650\u3002`);
    lines.push("");
    for (const item of packet.omittedItems) {
      const tier = item.tier ? ` [${item.tier}]` : "";
      lines.push(`- \`${item.path}\` \u2014 ${item.reason}${tier}`);
    }
    lines.push("");
  }
  if (packet.missing.length > 0) {
    lines.push("## \u26A0\uFE0F Missing Artifacts\uFF08\u7F3A\u5931\u5236\u54C1\uFF09");
    lines.push("");
    lines.push(`> \u5171 ${packet.missing.length} \u9879\u7F3A\u5931\u3002\u5FC5\u987B\u5148\u4FEE\u590D\u8FFD\u6EAF\u518D\u5B9E\u73B0\u3002`);
    lines.push("");
    for (const m of packet.missing) {
      lines.push(`- ${m}`);
    }
    lines.push("");
  }
  if (packet.missingDetails && packet.missingDetails.length > 0) {
    lines.push("### Missing Details\uFF08\u7F3A\u5931\u8BCA\u65AD\uFF09");
    lines.push("");
    lines.push("| ref | kind | suggestedAction |");
    lines.push("|---|---|---|");
    for (const d of packet.missingDetails) {
      lines.push(`| \`${d.ref}\` | ${d.kind} | ${d.suggestedAction} |`);
    }
    lines.push("");
  }
  lines.push("## 8. Implementation Blueprint Draft\uFF08\u5B9E\u73B0\u84DD\u56FE\u8349\u6848\uFF09");
  lines.push("");
  lines.push("### 8.1 \u4E0A\u4E0B\u6587\u6E05\u5355");
  lines.push("");
  for (const cat of b.contextChecklist.categories) {
    lines.push(`- **${cat.name}**\uFF08${cat.count} \u9879\uFF09`);
    for (const p of cat.paths) {
      lines.push(`  - \`${p}\``);
    }
  }
  lines.push("");
  lines.push("### 8.2 \u6587\u4EF6\u53D8\u66F4\u6E05\u5355");
  lines.push("");
  if (b.fileChanges.length === 0) {
    lines.push("> \uFF08\u7A7A\uFF09\u7531\u5B9E\u73B0\u4EFB\u52A1\u586B\u5199\u3002\u6BCF\u4E2A\u53D8\u66F4\u5FC5\u987B\u80FD\u8FFD\u6EAF\u5230\u4E0A\u65B9\u67D0\u4E2A context \u6761\u76EE\u3002");
  } else {
    lines.push("| File path | Action | Description | Source |");
    lines.push("|---|---|---|---|");
    for (const fc of b.fileChanges) {
      lines.push(`| \`${fc.path}\` | ${fc.action} | ${fc.description} | ${fc.source} |`);
    }
  }
  lines.push("");
  lines.push("### 8.3 \u7EA6\u675F\u4E0E\u8FB9\u754C");
  lines.push("");
  lines.push("| ID | Description | Source |");
  lines.push("|---|---|---|");
  for (const c of b.constraints) {
    lines.push(`| ${c.id} | ${c.description} | \`${c.source}\` |`);
  }
  lines.push("");
  lines.push("### 8.4 \u9A8C\u8BC1\u547D\u4EE4");
  lines.push("");
  lines.push("```bash");
  for (const cmd of b.validationCommands) {
    const comment = COMMAND_COMMENTS[cmd];
    lines.push(comment ? `${cmd} # ${comment}` : cmd);
  }
  lines.push("```");
  lines.push("");
  lines.push("### 8.5 \u63A8\u8350\u5BA1\u9605\u987A\u5E8F");
  lines.push("");
  lines.push("| \u6B65\u9AA4 | \u7C7B\u522B | \u7406\u7531 |");
  lines.push("|---|---|---|");
  for (const step of b.recommendedReviewOrder) {
    lines.push(`| ${step.step} | ${step.category} | ${step.reason} |`);
  }
  lines.push("");
  lines.push("### 8.6 \u98CE\u9669\u68C0\u67E5\u6E05\u5355");
  lines.push("");
  for (const risk of b.riskChecklist) {
    const mark = risk.checked ? "[x]" : "[ ]";
    lines.push(`- ${mark} **${risk.id}**: ${risk.description}`);
  }
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("> \u672C packet \u7531 `artifact-graph packet` \u547D\u4EE4\u81EA\u52A8\u751F\u6210\u3002\u9664 `generatedAt` \u65F6\u95F4\u6233\u5916\uFF0C\u5185\u5BB9\u7531 manifest \u786E\u5B9A\uFF1B\u9700\u8981\u5B8C\u5168\u53EF\u590D\u73B0\u65F6\u53EF\u4F20\u5165\u56FA\u5B9A `generatedAt`\uFF08\u5185\u90E8 API\uFF09\u3002\u4E0D\u6D89\u53CA LLM\u3002");
  lines.push("");
  lines.push("> \u63D0\u793A\uFF1A\u4F7F\u7528 Ctrl+F \u641C\u7D22 `[\u5FC5\u8BFB]` \u5FEB\u901F\u5B9A\u4F4D\u5FC5\u8BFB\u5236\u54C1\u3002");
  return lines.join("\n");
}
var DEFAULT_VALIDATION_COMMANDS, COMMAND_COMMENTS;
var init_packet_assembler = __esm({
  "src/packet-assembler.ts"() {
    "use strict";
    init_packet_constants();
    DEFAULT_VALIDATION_COMMANDS = [
      "pnpm build",
      "pnpm test",
      "artifact-graph validate --root . --warning-only",
      "artifact-graph version-lock audit --root . --strict-missing-lock"
    ];
    COMMAND_COMMENTS = {
      "pnpm build": "\u6784\u5EFA\u9879\u76EE",
      "pnpm test": "\u8FD0\u884C\u9879\u76EE\u6D4B\u8BD5",
      "artifact-graph validate --root . --warning-only": "\u5236\u54C1\u94FE\u4E00\u81F4\u6027\u6821\u9A8C\uFF08warning-only\uFF09",
      "artifact-graph version-lock audit --root . --strict-missing-lock": "\u5236\u54C1\u94FE\u7248\u672C\u9501\u4E25\u683C\u5BA1\u8BA1"
    };
  }
});

// src/packet-audit.ts
import { mkdir as mkdir2, writeFile as writeFile2 } from "fs/promises";
import { join as join6 } from "path";
function parseTargetsFile(content, schema) {
  const validTypes = schema ? new Set(getTargetArtifactTypes(schema)) : VALID_TYPES;
  const validTypesLabel = [...validTypes].join(", ");
  const targets = [];
  const errors = [];
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith("#")) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx < 0) {
      errors.push({ line: i + 1, raw: lines[i], message: `\u7F3A\u5C11\u5192\u53F7\u5206\u9694\u7B26\uFF0C\u671F\u671B\u683C\u5F0F "type:id"` });
      continue;
    }
    const type = line.slice(0, colonIdx).trim();
    const id = line.slice(colonIdx + 1).trim();
    if (!validTypes.has(type)) {
      errors.push({ line: i + 1, raw: lines[i], message: `\u975E\u6CD5\u7C7B\u578B "${type}"\uFF0C\u5141\u8BB8\u503C: ${validTypesLabel}` });
      continue;
    }
    if (!id) {
      errors.push({ line: i + 1, raw: lines[i], message: `ID \u4E3A\u7A7A\uFF0C\u671F\u671B\u683C\u5F0F "type:id"` });
      continue;
    }
    targets.push({ type, id });
  }
  return { targets, errors };
}
async function auditSingleTarget(target, graph, options) {
  const entry = {
    type: target.type,
    id: target.id,
    status: "passed",
    missingCount: 0,
    omittedCount: 0,
    itemsCount: 0,
    baselineCount: 0,
    constraintsCount: 0,
    errors: []
  };
  try {
    const manifest = resolveArtifactContext(graph, {
      target: { type: target.type, id: target.id },
      mode: options.mode,
      maxPerCategory: options.maxPerCategory,
      universalBaseline: options.universalBaseline,
      root: options.root
    });
    const packet = assemblePacket(manifest, {
      mode: options.mode,
      maxPerCategory: options.maxPerCategory
    });
    entry.missingCount = manifest.missing.length;
    entry.omittedCount = packet.omittedItems.length;
    entry.baselineCount = packet.requiredBaseline.total;
    entry.constraintsCount = packet.implementationBlueprintDraft.constraints.length;
    let totalItems = 0;
    for (const items of Object.values(manifest.context)) {
      totalItems += items.length;
    }
    entry.itemsCount = totalItems;
    const validationResult = validatePacket(packet, options.schema);
    if (validationResult.issues.length > 0) {
      entry.validationIssues = validationResult.issues;
    }
    if (!validationResult.ok) {
      entry.status = "failed";
      for (const issue2 of validationResult.issues) {
        if (issue2.severity === "error") {
          entry.errors.push(`validation ${issue2.code}: ${issue2.message}`);
        }
      }
    }
    if (manifest.missing.length > 0) {
      entry.status = "failed";
      for (const m of manifest.missing) {
        entry.errors.push(`missing: ${m}`);
      }
      if (manifest.missingDetails && manifest.missingDetails.length > 0) {
        entry.missingDetailsSummary = manifest.missingDetails.map((d) => ({
          ref: d.ref,
          kind: d.kind,
          suggestedAction: d.suggestedAction
        }));
      }
    }
    if (options.outDir && !options.summaryOnly) {
      const fmt = options.format ?? "markdown";
      const ext = fmt === "json" ? "json" : "md";
      const filename = `${target.type}-${target.id}.packet.${ext}`;
      const outPath = join6(options.outDir, filename);
      let content;
      if (fmt === "json") {
        content = JSON.stringify(packet, null, 2) + "\n";
      } else {
        content = renderPacketMarkdown(packet);
      }
      await writeFile2(outPath, content, "utf-8");
      entry.outputPath = outPath;
    }
  } catch (error) {
    entry.status = "failed";
    entry.errors.push(error.message);
  }
  return entry;
}
async function auditPackets(root, targets, options, graph) {
  const resolvedGraph = graph ?? await scanArtifacts(root);
  if (options.sampleTargets && options.sampleTargets.length > 0) {
    const targetSet = new Set(targets.map((t) => `${t.type}:${t.id}`));
    const missingSamples = options.sampleTargets.filter((st) => !targetSet.has(st));
    if (missingSamples.length > 0) {
      throw new Error(
        `Sample target(s) not found in audit target set: ${missingSamples.join(", ")}`
      );
    }
  }
  if (options.outDir) {
    await mkdir2(options.outDir, { recursive: true });
  }
  const sampleSet = options.sampleTargets ? new Set(options.sampleTargets) : null;
  const sampleOutputPaths = [];
  const entries = [];
  for (const target of targets) {
    const targetKey = `${target.type}:${target.id}`;
    const effectiveOptions = { ...options };
    if (sampleSet) {
      effectiveOptions.summaryOnly = !sampleSet.has(targetKey);
    }
    const entry = await auditSingleTarget(target, resolvedGraph, effectiveOptions);
    if (entry.outputPath) {
      sampleOutputPaths.push(entry.outputPath);
    }
    entries.push(entry);
  }
  const passed = entries.filter((e) => e.status === "passed").length;
  const failed = entries.filter((e) => e.status === "failed").length;
  const missing = entries.filter((e) => e.status === "missing").length;
  const totalOmitted = entries.reduce((sum, e) => sum + e.omittedCount, 0);
  let packetOutputMode = "full";
  if (options.summaryOnly && !sampleSet) {
    packetOutputMode = "summary-only";
  } else if (sampleSet) {
    packetOutputMode = "sample";
  }
  const countsByType = {};
  for (const e of entries) {
    countsByType[e.type] = (countsByType[e.type] ?? 0) + 1;
  }
  const isCompact = options.summaryDetail === "compact";
  const summaryTargets = isCompact ? entries.filter((e) => e.status !== "passed") : entries;
  const summary = {
    schemaVersion: "1.3",
    total: entries.length,
    passed,
    failed,
    missing,
    totalOmitted,
    targets: summaryTargets,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sourceTargetsPath: options.sourceTargetsPath,
    mode: options.mode,
    format: options.format,
    maxPerCategory: options.maxPerCategory,
    packetOutputMode,
    ...sampleSet ? { sampleTargets: options.sampleTargets } : {},
    ...sampleOutputPaths.length > 0 ? { sampleOutputPaths } : {},
    ...isCompact ? { summaryDetail: "compact", countsByType } : {}
  };
  if (options.outDir) {
    const summaryPath = join6(options.outDir, "summary.json");
    await writeFile2(summaryPath, JSON.stringify(summary, null, 2) + "\n", "utf-8");
  }
  return summary;
}
async function discoverAndAuditPackets(root, options) {
  const config = await loadConfig(root);
  const graph = await scanArtifacts(root, config);
  const discovered = discoverTargets(graph, { limit: options.limit, schema: config });
  const targets = discovered.map((d) => ({
    type: d.type,
    id: d.id
  }));
  const effectiveBaseline = options.universalBaseline ?? config.context?.universal_baseline;
  return auditPackets(root, targets, {
    root,
    outDir: options.outDir,
    format: options.format,
    mode: options.mode,
    maxPerCategory: options.maxPerCategory,
    summaryOnly: options.summaryOnly,
    sampleTargets: options.sampleTargets,
    summaryDetail: options.summaryDetail,
    schema: config,
    universalBaseline: effectiveBaseline
  }, graph);
}
var VALID_TYPES, VALID_TYPES_LABEL;
var init_packet_audit = __esm({
  "src/packet-audit.ts"() {
    "use strict";
    init_index();
    init_packet_validator();
    VALID_TYPES = new Set(VALID_PACKET_TARGET_TYPES);
    VALID_TYPES_LABEL = VALID_PACKET_TARGET_TYPES.join(", ");
  }
});

// src/packet-prompt.ts
function cliFlag(type) {
  return TYPE_CLI_FLAG[type] ?? type;
}
function renderPromptHeader(packet) {
  const t = packet.target;
  const typeLabelMap = { feature: "\u529F\u80FD", scenario: "\u573A\u666F", decision: "\u51B3\u7B56", design: "\u8BBE\u8BA1\u89C4\u683C", e2e_test: "E2E \u6D4B\u8BD5" };
  const typeLabel = typeLabelMap[t.type] ?? t.type;
  const lines = [
    `# \u5B9E\u73B0\u4EFB\u52A1\uFF1A${typeLabel} ${t.id}`,
    "",
    `**\u76EE\u6807**: ${packet.implementationBlueprintDraft.objective.description}`
  ];
  if (t.title) {
    lines.push(`**\u6807\u9898**: ${t.title}`);
  }
  if (t.sourcePath) {
    lines.push(`**\u6E90\u6587\u4EF6**: \`${t.sourcePath}\``);
  }
  if (t.status) {
    lines.push(`**\u72B6\u6001**: ${t.status}`);
  }
  lines.push(
    `**\u4E0A\u4E0B\u6587\u5B8C\u6574\u6027**: Missing=${packet.contextManifestSummary.totalMissing} | Omitted=${packet.contextManifestSummary.totalOmitted}`,
    ""
  );
  return lines;
}
function renderReviewOrder(packet) {
  const steps = packet.implementationBlueprintDraft.recommendedReviewOrder;
  if (steps.length === 0) {
    return [];
  }
  const lines = [
    "## \u63A8\u8350\u5BA1\u9605\u6B65\u9AA4",
    ""
  ];
  for (const step of steps) {
    lines.push(`${step.step}. **${step.category}**: ${step.reason}`);
  }
  lines.push("");
  return lines;
}
function renderRequiredReading(packet) {
  const lines = [
    "## \u5FC5\u8BFB\u5236\u54C1",
    "",
    `\u5171 ${BASELINE_ITEMS_COUNT} \u4E2A baseline \u5236\u54C1 + \u76EE\u6807\u76F4\u63A5\u5173\u8054\u5236\u54C1\u3002`,
    "\u6267\u884C\u8005\u5FC5\u987B\u5148\u9605\u8BFB\u6240\u6709\u6807\u8BB0\u4E3A\u5FC5\u8BFB\u7684 baseline \u6587\u4EF6\uFF0C\u518D\u7ED3\u5408\u76EE\u6807\u6E90\u6587\u4EF6\u548C\u76F4\u63A5\u5173\u8054\u5236\u54C1\u5B9E\u73B0\uFF1B\u82E5 Missing \u6216 Omitted \u975E\u96F6\uFF0C\u5148\u505C\u6B62\u5E76\u8BF4\u660E\u963B\u585E\u3002",
    "\u8FD0\u884C\u4EE5\u4E0B\u547D\u4EE4\u83B7\u53D6\u5B8C\u6574\u4E0A\u4E0B\u6587\uFF1A",
    "",
    "```bash",
    `artifact-graph packet --root <root> --${cliFlag(packet.target.type)} ${packet.target.id} --format markdown`,
    "```",
    ""
  ];
  return lines;
}
function renderConstraints() {
  const lines = [
    "## \u7EA6\u675F\u4E0E\u8FB9\u754C",
    ""
  ];
  for (const c of BASELINE_CONSTRAINTS) {
    lines.push(`- **${c.id}**: ${c.description}`);
  }
  lines.push("");
  return lines;
}
function renderValidationCommands(packet) {
  const lines = [
    "## \u9A8C\u8BC1\u547D\u4EE4",
    "",
    "\u5B9E\u73B0\u5B8C\u6210\u540E\u5FC5\u987B\u8FD0\u884C\uFF1A",
    "",
    "```bash"
  ];
  for (const cmd of packet.validationCommands) {
    lines.push(cmd);
  }
  lines.push("```");
  lines.push("");
  return lines;
}
function renderCommitRequirements() {
  return [
    "## \u63D0\u4EA4\u8981\u6C42",
    "",
    "- \u4E24\u4E2A git \u4ED3\u5E93\u5206\u5F00\u63D0\u4EA4\uFF08parent repo \u548C heimdall/\uFF09",
    "- \u4E0D\u8981\u56DE\u9000\u7528\u6237\u5DF2\u6709\u6539\u52A8",
    "- commit message \u4EE5 `feat/fix/docs` \u5F00\u5934\uFF0C\u8BF4\u660E\u53D8\u66F4\u539F\u56E0",
    "- \u63D0\u4EA4\u524D\u8FD0\u884C `git diff --check` \u548C `git status --short`",
    ""
  ];
}
function renderForbidden() {
  return [
    "## \u7981\u6B62\u4E8B\u9879",
    "",
    "- \u4E0D\u5F97\u5F15\u5165 PRD \u4E2D\u672A\u51FA\u73B0\u7684\u65B0\u529F\u80FD",
    "- \u4E0D\u5F97\u4FEE\u6539\u4E0E\u76EE\u6807\u65E0\u5173\u7684\u5B9E\u73B0\u4EE3\u7801",
    "- \u4E0D\u5F97\u5C06\u5E9F\u5F03 Web Dashboard \u8BBE\u8BA1\u4F5C\u4E3A\u5B9E\u73B0\u4F9D\u636E",
    "- SEC severity \u4E0D\u5141\u8BB8\u964D\u7EA7",
    "- \u4E0D\u5F97\u56DE\u9000\u7528\u6237\u5DF2\u6709\u7684 dirty work",
    ""
  ];
}
function renderChangeBoundary(packet) {
  const lines = [
    "## \u9884\u671F\u4FEE\u6539\u8FB9\u754C",
    ""
  ];
  const categories = packet.implementationBlueprintDraft.contextChecklist.categories;
  if (categories.length > 0) {
    for (const cat of categories) {
      if (cat.name === "baseline") continue;
      lines.push(`- **${cat.name}**\uFF08${cat.count} \u9879\uFF09`);
    }
  } else {
    lines.push("> \u7531\u5B9E\u73B0\u4EFB\u52A1\u6839\u636E\u76EE\u6807\u81EA\u884C\u786E\u5B9A\u4FEE\u6539\u8303\u56F4\u3002");
  }
  lines.push("");
  return lines;
}
function renderPacketPrompt(packet, options) {
  const maxChars = options?.maxChars ?? DEFAULT_MAX_CHARS;
  if (maxChars < MIN_PROMPT_CHARS) {
    return {
      ok: false,
      reason: "maxChars \u4F4E\u4E8E\u6700\u5C0F\u53EF\u7528\u63D0\u793A\u8BCD\u957F\u5EA6",
      actualLength: 0,
      minRequired: MIN_PROMPT_CHARS
    };
  }
  const sections = [];
  sections.push(...renderPromptHeader(packet));
  sections.push(...renderRequiredReading(packet));
  sections.push(...renderReviewOrder(packet));
  sections.push(...renderConstraints());
  sections.push(...renderChangeBoundary(packet));
  sections.push(...renderValidationCommands(packet));
  sections.push(...renderCommitRequirements());
  sections.push(...renderForbidden());
  sections.push("---");
  sections.push("");
  sections.push(`> \u7531 artifact-graph packet-prompt \u81EA\u52A8\u751F\u6210 (${packet.generatedAt})\u3002\u7EC6\u8282\u8BF7\u8FD0\u884C packet \u547D\u4EE4\u83B7\u53D6\u5B8C\u6574\u4E0A\u4E0B\u6587\u3002`);
  sections.push("");
  const fullText = sections.join("\n");
  if (fullText.length <= maxChars) {
    return fullText;
  }
  const compactSections = [];
  compactSections.push(...renderPromptHeader(packet));
  compactSections.push(...renderRequiredReading(packet));
  compactSections.push(...renderReviewOrder(packet));
  compactSections.push("## \u7EA6\u675F\u4E0E\u8FB9\u754C", "");
  for (const c of BASELINE_CONSTRAINTS) {
    compactSections.push(`- ${c.id}: ${c.description}`);
  }
  compactSections.push("");
  compactSections.push(...renderValidationCommands(packet));
  compactSections.push(...renderCommitRequirements());
  compactSections.push(...renderForbidden());
  compactSections.push("---", "");
  compactSections.push(`> \u7531 artifact-graph packet-prompt \u81EA\u52A8\u751F\u6210\u3002\u4E0A\u4E0B\u6587\u5DF2\u538B\u7F29\uFF0C\u8BF7\u8FD0\u884C packet \u547D\u4EE4\u83B7\u53D6\u5B8C\u6574\u5236\u54C1\u6E05\u5355\u3002`);
  compactSections.push("");
  const compactText = compactSections.join("\n");
  if (compactText.length <= maxChars) {
    return compactText;
  }
  const t = packet.target;
  const typeLabelMapMinimal = { feature: "\u529F\u80FD", scenario: "\u573A\u666F", decision: "\u51B3\u7B56", design: "\u8BBE\u8BA1\u89C4\u683C", e2e_test: "E2E \u6D4B\u8BD5" };
  const typeLabel = typeLabelMapMinimal[t.type] ?? t.type;
  const minimalSections = [];
  minimalSections.push(`# \u5B9E\u73B0\u4EFB\u52A1\uFF1A${typeLabel} ${t.id}`, "");
  minimalSections.push(`**\u76EE\u6807**: ${packet.implementationBlueprintDraft.objective.description}`, "");
  minimalSections.push("## \u5FC5\u8BFB\u5236\u54C1", "");
  minimalSections.push("```bash");
  minimalSections.push(`artifact-graph packet --root <root> --${cliFlag(t.type)} ${t.id} --format markdown`);
  minimalSections.push("```", "");
  minimalSections.push("## \u9A8C\u8BC1\u547D\u4EE4", "");
  minimalSections.push("```bash");
  minimalSections.push("pnpm build && pnpm test");
  minimalSections.push("artifact-graph validate --root <root> --warning-only");
  minimalSections.push("artifact-graph version-lock audit --root <root> --strict-missing-lock");
  minimalSections.push("```", "");
  minimalSections.push("## \u63D0\u4EA4\u8981\u6C42", "");
  minimalSections.push("- \u63D0\u4EA4\u524D\u8FD0\u884C `git diff --check` \u548C `git status --short`");
  minimalSections.push("");
  minimalSections.push("## \u7981\u6B62\u4E8B\u9879", "");
  minimalSections.push("- \u4E0D\u5F97\u5F15\u5165 PRD \u4E2D\u672A\u51FA\u73B0\u7684\u65B0\u529F\u80FD");
  minimalSections.push("- SEC severity \u4E0D\u5141\u8BB8\u964D\u7EA7");
  minimalSections.push("- \u4E0D\u5F97\u56DE\u9000\u7528\u6237\u5DF2\u6709\u7684 dirty work", "");
  minimalSections.push("---", "");
  minimalSections.push(`> \u7531 artifact-graph packet-prompt \u81EA\u52A8\u751F\u6210 (${packet.generatedAt})\u3002`);
  minimalSections.push("");
  const minimalText = minimalSections.join("\n");
  if (minimalText.length <= maxChars) {
    return minimalText;
  }
  const absMin = [];
  absMin.push(`# \u5B9E\u73B0\u4EFB\u52A1\uFF1A${typeLabel} ${t.id}`, "");
  absMin.push("## \u5FC5\u8BFB\u5236\u54C1");
  absMin.push("```bash");
  absMin.push(`artifact-graph packet --root <root> --${cliFlag(t.type)} ${t.id}`);
  absMin.push("```", "");
  absMin.push("## \u9A8C\u8BC1\u547D\u4EE4");
  absMin.push("```bash");
  absMin.push("pnpm build && pnpm test");
  absMin.push("artifact-graph validate --root <root> --warning-only");
  absMin.push("git diff --check");
  absMin.push("```", "");
  absMin.push("## \u7981\u6B62\u4E8B\u9879");
  absMin.push("- \u4E0D\u5F97\u56DE\u9000\u7528\u6237\u5DF2\u6709\u6539\u52A8");
  absMin.push("- SEC severity \u4E0D\u5141\u8BB8\u964D\u7EA7");
  absMin.push("");
  const absMinText = absMin.join("\n");
  if (absMinText.length <= maxChars) {
    return absMinText;
  }
  return {
    ok: false,
    reason: "\u65E0\u6CD5\u5C06\u63D0\u793A\u8BCD\u538B\u7F29\u5230\u6307\u5B9A\u957F\u5EA6",
    actualLength: absMinText.length,
    minRequired: absMinText.length
  };
}
var TYPE_CLI_FLAG, DEFAULT_MAX_CHARS, MIN_PROMPT_CHARS;
var init_packet_prompt = __esm({
  "src/packet-prompt.ts"() {
    "use strict";
    init_packet_constants();
    TYPE_CLI_FLAG = {
      feature: "feature",
      scenario: "scenario",
      decision: "decision",
      design: "design",
      e2e_test: "e2e-test"
    };
    DEFAULT_MAX_CHARS = 4e3;
    MIN_PROMPT_CHARS = 320;
  }
});

// src/packet-prompt-validator.ts
function checkChineseDominance(text) {
  const textOutsideCode = text.replace(/```[\s\S]*?```/g, "");
  const cleanText = textOutsideCode.replace(/^[#>]+ .*$/gm, "").replace(/\[.*?\]\(.*?\)/g, "");
  const totalChars = cleanText.replace(/\s/g, "").length;
  if (totalChars === 0) return null;
  const cjkChars = (cleanText.match(/[一-鿿㐀-䶿]/g) || []).length;
  const ratio = cjkChars / totalChars;
  if (ratio < 0.3) {
    return {
      code: "PP-008",
      message: `\u4E2D\u6587\u5B57\u7B26\u5360\u6BD4 ${(ratio * 100).toFixed(1)}%\uFF0C\u4F4E\u4E8E 30% \u8981\u6C42`,
      severity: "warning"
    };
  }
  return null;
}
function validatePacketPrompt(prompt) {
  const issues = [];
  for (const check of REQUIRED_CHECKS) {
    if (!check.test(prompt)) {
      issues.push({
        code: check.code,
        message: `\u7F3A\u5C11${check.description}`,
        severity: check.severity
      });
    }
  }
  const langIssue = checkChineseDominance(prompt);
  if (langIssue) {
    issues.push(langIssue);
  }
  const hasErrors = issues.some((i) => i.severity === "error");
  return { ok: !hasErrors, issues };
}
var REQUIRED_CHECKS;
var init_packet_prompt_validator = __esm({
  "src/packet-prompt-validator.ts"() {
    "use strict";
    REQUIRED_CHECKS = [
      {
        code: "PP-001",
        description: "\u76EE\u6807\u4FE1\u606F",
        test: (t) => /实现任务/.test(t),
        severity: "error"
      },
      {
        code: "PP-002",
        description: "packet \u547D\u4EE4\u6216\u6765\u6E90\u5F15\u7528",
        test: (t) => /packet\s+--root/.test(t) || /packet\.json/.test(t) || /artifact-graph\s+packet/.test(t),
        severity: "error"
      },
      {
        code: "PP-003",
        description: "\u9A8C\u8BC1\u547D\u4EE4",
        test: (t) => /验证命令/.test(t) || /artifact-graph\s+(build|test)/.test(t),
        severity: "error"
      },
      {
        code: "PP-004",
        description: "\u63D0\u4EA4\u8981\u6C42",
        test: (t) => /提交要求/.test(t) || /git\s+diff\s+--check/.test(t),
        severity: "error"
      },
      {
        code: "PP-005",
        description: "\u7981\u6B62\u4E8B\u9879",
        test: (t) => /禁止事项/.test(t),
        severity: "error"
      },
      {
        code: "PP-006",
        description: "\u4E0D\u5F97\u56DE\u9000\u89C4\u5219",
        test: (t) => /不得回退/.test(t) || /不要回退/.test(t) || /no[- ]?revert/i.test(t),
        severity: "error"
      },
      {
        code: "PP-007",
        description: "SEC severity \u89C4\u5219",
        test: (t) => /SEC\s+severity/.test(t) || /severity/.test(t) && /降级/.test(t),
        severity: "error"
      }
    ];
  }
});

// src/native-binding-diagnostics.ts
import { existsSync as existsSync3, readdirSync as readdirSync2 } from "fs";
import { createRequire } from "module";
import { dirname as dirname3, join as join7 } from "path";
import { fileURLToPath as fileURLToPath2 } from "url";
function parsePnpmVersion(stdout) {
  const trimmed = stdout.trim();
  const segments = trimmed.split(".");
  if (!/^\d+$/.test(segments[0] ?? "")) return void 0;
  const major = Number(segments[0]);
  const minorSegment = segments.length > 1 ? segments[1] : void 0;
  const minor = minorSegment !== void 0 && /^\d+$/.test(minorSegment) ? Number(minorSegment) : void 0;
  return minor === void 0 ? { major } : { major, minor };
}
function pnpmUsesAllowBuilds(version) {
  if (!version) return false;
  return version.major > 10 || version.major === 10 && (version.minor ?? 0) >= 26;
}
function createInstallBoundBindingLoader(installBase) {
  return () => createRequire(installBase)("better-sqlite3");
}
function defaultBindingLoaderImpl() {
  const base = typeof __filename === "string" ? __filename : import.meta.url;
  return createRequire(base)("better-sqlite3");
}
function defaultBindingLoader() {
  return defaultBindingLoaderImpl();
}
function classifyNativeBindingError(error, context = {}) {
  const message = error instanceof Error ? error.message : String(error);
  const code = error?.code;
  if (/was compiled against a different Node\.js version|NODE_MODULE_VERSION|different ABI|Incompatible ABI/i.test(
    message
  )) {
    return { cause: "ABI_MISMATCH", detail: message };
  }
  if (code === "MODULE_NOT_FOUND" || /Cannot find module|Cannot find package/i.test(message)) {
    if (context.packagePresent) {
      return {
        cause: "BUILD_DISABLED",
        detail: `${message}\uFF08better-sqlite3 \u5305\u76EE\u5F55\u5B58\u5728\u4F46\u539F\u751F\u4EA7\u7269\u7F3A\u5931\uFF0C\u7B26\u5408 lifecycle scripts \u88AB\u7981\u7684\u7279\u5F81\uFF09`
      };
    }
    return { cause: "MISSING", detail: message };
  }
  if (/Could not locate the bindings file/i.test(message)) {
    return {
      cause: "BUILD_DISABLED",
      detail: `${message}\uFF08better-sqlite3 \u5305\u5B58\u5728\u4F46\u539F\u751F .node \u4EA7\u7269\u672A\u6784\u5EFA\uFF0C\u7B26\u5408 lifecycle scripts \u88AB\u7981\u6216\u672A\u6784\u5EFA\u7684\u7279\u5F81\uFF09`
    };
  }
  if (/invalid ELF|broken binary|failed to load native/i.test(message)) {
    return { cause: "LOAD_ERROR", detail: message };
  }
  return { cause: "LOAD_ERROR", detail: message };
}
function buildNativeBindingSuggestion(cause, pnpmVersion) {
  const allowlist = pnpmUsesAllowBuilds(pnpmVersion) ? `pnpm 10.26+ \u5728\u9879\u76EE\u6839 pnpm-workspace.yaml \u6DFB\u52A0 allowBuilds \u952E\uFF08${PNPM_ALLOW_BUILDS_SNIPPET.replace(/\n/g, "\uFF1B")}\uFF09` : `pnpm 10.0\u201310.25 \u5728 package.json \u914D\u7F6E pnpm.onlyBuiltDependencies: ["better-sqlite3"]\uFF08pnpm 10.26+ \u6539\u7528\u9879\u76EE\u6839 pnpm-workspace.yaml \u7684 allowBuilds \u952E\uFF09`;
  switch (cause) {
    case "MISSING":
      return `better-sqlite3 \u539F\u751F\u4EA7\u7269\u7F3A\u5931\u3002\u6309 INSTALL.md \u58F0\u660E\u6784\u5EFA\u5141\u8BB8\u6E05\u5355\u540E\u91CD\u65B0\u5B89\u88C5\uFF1A${allowlist}\uFF0C\u7136\u540E pnpm install\u3002`;
    case "ABI_MISMATCH":
      return `\u5F53\u524D Node ABI \u4E0E better-sqlite3 prebuilt \u76EE\u6807\u4E0D\u4E00\u81F4\uFF08\u5F53\u524D process.versions.modules=${process.versions.modules}\uFF09\u3002\u5207\u6362\u5230\u4E0E\u5DF2\u5B89\u88C5 prebuilt \u5339\u914D\u7684 Node \u7248\u672C\uFF0C\u6216\u5BF9\u5F53\u524D Node \u91CD\u5EFA\uFF1Apnpm rebuild better-sqlite3\u3002\u4E0D\u8981\u624B\u5DE5\u7F16\u8BD1\u3002`;
    case "BUILD_DISABLED":
      return `pnpm lifecycle scripts \u88AB\u7981\u5BFC\u81F4 better-sqlite3 \u672A\u6784\u5EFA\u3002${allowlist}\uFF0C\u7136\u540E pnpm install \u91CD\u5EFA\u539F\u751F\u4EA7\u7269\u3002\u4E0D\u8981\u624B\u5DE5\u7F16\u8BD1\u3002`;
    default:
      return "better-sqlite3 \u52A0\u8F7D\u5931\u8D25\uFF08\u672A\u77E5\u539F\u751F\u9519\u8BEF\uFF09\u3002\u5148\u8FD0\u884C artifact-graph doctor --format json \u67E5\u770B\u63A2\u9488\u8BE6\u60C5\uFF0C\u518D\u6309 INSTALL.md \u91CD\u5EFA\u5F53\u524D\u9009\u4E2D\u8FD0\u884C\u65F6\u7684\u539F\u751F\u4EA7\u7269\u3002";
  }
}
function probeNativeBinding(context = {}) {
  const loader = context.loader ?? defaultBindingLoader;
  const presenceRoot = context.installRoot ?? context.root;
  const packagePresent = presenceRoot ? betterSqlite3PackagePresent(presenceRoot) : void 0;
  const classify = (error) => classifyNativeBindingError(error, { packagePresent });
  const fail = (failedStage, error) => {
    const { cause, detail } = classify(error);
    return { ok: false, failedStage, cause, detail, suggestion: buildNativeBindingSuggestion(cause, context.pnpmVersion) };
  };
  let DatabaseCtor;
  try {
    DatabaseCtor = loader();
  } catch (error) {
    return fail("load", error);
  }
  const Database = DatabaseCtor;
  let db;
  try {
    db = new Database(":memory:");
  } catch (error) {
    return fail("open", error);
  }
  try {
    db.exec("CREATE TABLE probe (id INTEGER PRIMARY KEY, value TEXT)");
    db.prepare("INSERT INTO probe (id, value) VALUES (?, ?)").run(1, "ok");
  } catch (error) {
    safeClose(db);
    return fail("write", error);
  }
  try {
    const row = db.prepare("SELECT value FROM probe WHERE id = ?").get(1);
    if (!row || row.value !== "ok") {
      safeClose(db);
      return {
        ok: false,
        failedStage: "read",
        cause: "LOAD_ERROR",
        detail: "probe \u56DE\u8BFB\u65AD\u8A00\u5931\u8D25\uFF1ASELECT \u7ED3\u679C\u4E0E\u5199\u5165\u503C\u4E0D\u4E00\u81F4\u3002",
        suggestion: buildNativeBindingSuggestion("LOAD_ERROR", context.pnpmVersion)
      };
    }
  } catch (error) {
    safeClose(db);
    return fail("read", error);
  }
  try {
    db.close();
  } catch (error) {
    return fail("close", error);
  }
  return { ok: true };
}
function buildNativeBindingDiagnostic(failure2, probeContext) {
  return {
    selectedCli: probeContext.selectedCli,
    runtime: `${process.execPath} (v${process.versions.node})`,
    abi: `process.versions.modules=${process.versions.modules}${abiPrebuiltHint(failure2.detail)}`,
    installSource: probeContext.installSource,
    probedFrom: probeContext.probedFrom,
    failedStage: failure2.failedStage,
    cause: failure2.cause,
    suggestion: failure2.suggestion
  };
}
function buildNativeBindingSuccessDiagnostic(probeContext) {
  return {
    selectedCli: probeContext.selectedCli,
    runtime: `${process.execPath} (v${process.versions.node})`,
    installSource: probeContext.installSource,
    probedFrom: probeContext.probedFrom
  };
}
function findPackageRoot(anchorFile) {
  let dir = dirname3(anchorFile);
  for (; ; ) {
    if (existsSync3(join7(dir, "package.json"))) return dir;
    const parent = dirname3(dir);
    if (parent === dir) return void 0;
    dir = parent;
  }
}
function runningArtifactGraphInstallRoot() {
  const anchor = typeof __filename === "string" ? __filename : fileURLToPath2(import.meta.url);
  return findPackageRoot(anchor);
}
function structuredNativeBindingError(failure2, context = {}) {
  return {
    error: "native_binding_unavailable",
    stage: failure2.failedStage,
    cause: failure2.cause,
    detail: failure2.detail,
    suggestion: failure2.suggestion,
    doctorHint: "artifact-graph doctor --format json",
    // F-10-P01/F-10-P03：机器读取错误包络也暴露实际探测来源，使 scan/query
    // 与 doctor 的分类依据（同一运行安装根）可被自动测试断言。
    probedFrom: context.probedFrom ?? "(current artifact-graph package)"
  };
}
function renderStructuredNativeBindingError(failure2, context = {}) {
  return `${JSON.stringify(structuredNativeBindingError(failure2, context), null, 2)}
`;
}
function safeClose(db) {
  try {
    db?.close();
  } catch {
  }
}
function abiPrebuiltHint(detail) {
  const match = /using NODE_MODULE_VERSION (\d+)/.exec(detail);
  return match ? `\uFF1Bprebuilt \u76EE\u6807 NODE_MODULE_VERSION=${match[1]}` : "";
}
function betterSqlite3PackagePresent(root) {
  const direct = join7(root, "node_modules", "better-sqlite3", "package.json");
  if (existsSync3(direct)) return true;
  const pnpmDir = join7(root, "node_modules", ".pnpm");
  let entries;
  try {
    entries = readdirSync2(pnpmDir);
  } catch {
    return false;
  }
  return entries.some((entry) => {
    if (!entry.startsWith("better-sqlite3@")) return false;
    return existsSync3(join7(pnpmDir, entry, "node_modules", "better-sqlite3", "package.json"));
  });
}
var PNPM_ALLOW_BUILDS_SNIPPET;
var init_native_binding_diagnostics = __esm({
  "src/native-binding-diagnostics.ts"() {
    "use strict";
    PNPM_ALLOW_BUILDS_SNIPPET = "pnpm-workspace.yaml:\nallowBuilds:\n  better-sqlite3: true";
  }
});

// src/cli-resolver.ts
import { execFile as execFile3 } from "child_process";
import { constants, readFileSync as readFileSync2, realpathSync as realpathSync3 } from "fs";
import { access } from "fs/promises";
import { basename, dirname as dirname4, isAbsolute as isAbsolute6, join as join8, resolve as resolve6 } from "path";
import { promisify as promisify3 } from "util";
async function resolveArtifactGraphCli(root, options = {}) {
  const pathCli = await findCommandOnPath("artifact-graph");
  const legacyCliPath = options.projectCliPath ?? process.env.ARTIFACT_GRAPH_LEGACY_CLI;
  const candidates = [
    {
      source: "node_modules",
      path: join8(root, "node_modules/.bin/artifact-graph"),
      exists: false
    },
    {
      source: "path",
      path: pathCli ?? "artifact-graph",
      exists: pathCli !== void 0
    },
    {
      source: "legacy",
      path: legacyCliPath ? resolveCandidatePath(root, legacyCliPath) : "ARTIFACT_GRAPH_LEGACY_CLI",
      exists: false
    },
    {
      source: "plugin-bundled",
      path: resolveCandidatePath(root, options.fallbackPath ?? "dist/cli.js"),
      exists: false
    }
  ];
  for (const candidate of candidates) {
    candidate.exists = await pathExists(candidate.path);
  }
  const selected = candidates.find((candidate) => candidate.exists);
  const warnings = selected ? [] : ["No artifact-graph CLI was found in node_modules, PATH, explicit legacy override, or plugin-bundled locations."];
  return {
    path: selected?.path,
    source: selected?.source,
    candidates,
    warnings
  };
}
async function doctorArtifactChain(root, options = {}) {
  const cli = await resolveArtifactGraphCli(root, options);
  const configPath = join8(root, "artifact-graph.config.yaml");
  const lockPath = join8(root, VERSION_LOCK_PATH);
  const supportedCommands = cli.path ? await detectSupportedCommands(cli.path) : [];
  const nodeCompatible = isNodeCompatible(process.versions.node);
  const pnpmVersion = await detectPnpmVersion();
  const installBase = bindingInstallBase(cli, root);
  const installRoot = bindingInstallRoot(cli, root);
  const loader = options.bindingLoader ?? (installBase ? createInstallBoundBindingLoader(installBase) : void 0);
  const probe = probeNativeBinding({
    root,
    ...installRoot ? { installRoot } : {},
    pnpmVersion,
    ...loader ? { loader } : {}
  });
  const probedFrom = installBase ?? "(current artifact-graph package)";
  const probeContext = {
    selectedCli: cli.path ? `${cli.path} (${cli.source})` : "not found",
    installSource: cli.source ?? "unknown",
    probedFrom
  };
  const nativeBinding = probe.ok ? { ok: true, ...buildNativeBindingSuccessDiagnostic(probeContext) } : { ok: false, ...buildNativeBindingDiagnostic(probe, probeContext) };
  const configDiagnosis = await diagnoseProjectConfig(root);
  const configShapeMessages = [
    ...configDiagnosis.errors.map((item) => item.message),
    ...configDiagnosis.warnings.map((item) => item.message)
  ];
  const loadConfigMessages = [];
  if (configDiagnosis.exists && configDiagnosis.errors.length === 0) {
    try {
      const { loadConfig: loadConfig2 } = await Promise.resolve().then(() => (init_index(), index_exports));
      await loadConfig2(root);
    } catch (error) {
      loadConfigMessages.push(error.message);
    }
  }
  const profilePackMessages = [];
  if (configDiagnosis.exists) {
    const profileCheck = await checkProjectProfilePacks(root);
    for (const errItem of profileCheck.errors) {
      if (!configShapeMessages.includes(errItem.message)) {
        profilePackMessages.push(`${errItem.path}: ${errItem.message}`);
      }
    }
    if (profileCheck.configured) {
      for (const warnItem of profileCheck.warnings) {
        profilePackMessages.push(`${warnItem.path}: ${warnItem.message}`);
      }
    }
  }
  const warnings = [
    ...cli.warnings,
    ...nodeCompatible ? [] : [`Node.js ${process.versions.node} does not satisfy ${REQUIRED_NODE_VERSION}.`],
    ...probe.ok ? [] : [
      `better-sqlite3 binding probe FAILED at stage "${probe.failedStage}" (cause ${probe.cause}): ${probe.suggestion}`
    ],
    ...configShapeMessages,
    ...loadConfigMessages,
    ...profilePackMessages
  ];
  return {
    schemaVersion: "1.0",
    root,
    cli,
    node: {
      version: process.versions.node,
      compatible: nodeCompatible,
      required: REQUIRED_NODE_VERSION
    },
    config: {
      path: configPath,
      exists: await pathExists(configPath)
    },
    lock: {
      path: lockPath,
      exists: await pathExists(lockPath)
    },
    nativeBinding,
    supportedCommands,
    warnings
  };
}
function renderDoctorMarkdown(report) {
  const lines = [
    "# Artifact Chain Doctor",
    "",
    `Root: \`${report.root}\``,
    `CLI: ${report.cli.path ? `\`${report.cli.path}\` (${report.cli.source})` : "not found"}`,
    `Node: ${report.node.version} (${report.node.compatible ? "compatible" : "incompatible"}, required ${report.node.required})`,
    `Config: \`${report.config.path}\` ${report.config.exists ? "found" : "missing"}`,
    `Lock: \`${report.lock.path}\` ${report.lock.exists ? "found" : "missing"}`,
    ""
  ];
  lines.push("## Native Binding Probe");
  if (report.nativeBinding.ok) {
    const binding = report.nativeBinding;
    lines.push(
      "- better-sqlite3 probe: PASS",
      `  - selectedCli: \`${binding.selectedCli}\``,
      `  - runtime: \`${binding.runtime}\``,
      `  - installSource: \`${binding.installSource}\``,
      `  - probedFrom: \`${binding.probedFrom}\``
    );
  } else {
    const binding = report.nativeBinding;
    lines.push(
      "- better-sqlite3 probe: **FAIL**",
      `  - failedStage: \`${binding.failedStage}\``,
      `  - cause: \`${binding.cause}\``,
      `  - selectedCli: \`${binding.selectedCli}\``,
      `  - runtime: \`${binding.runtime}\``,
      `  - abi: \`${binding.abi}\``,
      `  - installSource: \`${binding.installSource}\``,
      `  - probedFrom: \`${binding.probedFrom}\``,
      `  - suggestion: ${binding.suggestion}`
    );
  }
  lines.push("");
  if (report.supportedCommands.length > 0) {
    lines.push("## Supported Commands");
    for (const command of report.supportedCommands) {
      lines.push(`- \`${command}\``);
    }
    lines.push("");
  }
  if (report.warnings.length > 0) {
    lines.push("## Warnings");
    for (const warning of report.warnings) {
      lines.push(`- ${warning}`);
    }
    lines.push("");
  }
  return `${lines.join("\n")}
`;
}
async function detectSupportedCommands(cliPath) {
  const command = cliPath.endsWith(".js") ? process.execPath : cliPath;
  const args = cliPath.endsWith(".js") ? [cliPath, "--help"] : ["--help"];
  let help = "";
  try {
    const result = await execFileAsync3(command, args);
    help = `${result.stdout}
${result.stderr}`;
  } catch (error) {
    const maybe = error;
    help = `${maybe.stdout ?? ""}
${maybe.stderr ?? ""}`;
  }
  return KNOWN_COMMANDS.filter((commandName) => help.includes(commandName));
}
async function pathExists(path) {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}
async function findCommandOnPath(command) {
  try {
    const result = await execFileAsync3("sh", ["-c", `command -v ${command}`]);
    const resolved = result.stdout.trim().split("\n")[0];
    return resolved.length > 0 ? resolved : void 0;
  } catch {
    return void 0;
  }
}
function resolveCandidatePath(root, candidatePath) {
  return isAbsolute6(candidatePath) ? candidatePath : resolve6(root, candidatePath);
}
function isNodeCompatible(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:\+[0-9A-Za-z.-]+)?$/.exec(version);
  if (!match) return false;
  const [, major, minor, patch] = match.map(Number);
  return major === 22 && (minor > 22 || minor === 22 && patch >= 2);
}
async function detectPnpmVersion() {
  try {
    const result = await execFileAsync3("pnpm", ["--version"]);
    return parsePnpmVersion(result.stdout);
  } catch {
    return void 0;
  }
}
function bindingInstallBase(cli, _root) {
  if (!cli.path || !cli.source) return void 0;
  switch (cli.source) {
    case "node_modules":
    case "plugin-bundled":
    case "path":
    case "legacy":
      return resolveCliInstallAnchor(cli.path);
    default:
      return void 0;
  }
}
function bindingInstallRoot(cli, _root) {
  if (!cli.path || !cli.source) return void 0;
  switch (cli.source) {
    case "node_modules":
    case "plugin-bundled":
    case "path":
    case "legacy":
      return findPackageRoot(resolveCliInstallAnchor(cli.path));
    default:
      return void 0;
  }
}
function resolveCliInstallAnchor(cliPath) {
  const real = safeRealpath(cliPath);
  if (basename(dirname4(real)) !== ".bin") return real;
  const shimTarget = readBinShimTarget(real);
  return shimTarget ? safeRealpath(shimTarget) : real;
}
function readBinShimTarget(shimPath) {
  let content;
  try {
    content = readFileSync2(shimPath, "utf-8");
  } catch {
    return void 0;
  }
  if (!content.startsWith("#!")) return void 0;
  const match = /\$basedir\/(\.\.(?:\/[^"'\s]+)+\.js)/.exec(content);
  if (!match) return void 0;
  return resolve6(dirname4(shimPath), match[1]);
}
function safeRealpath(path) {
  try {
    return realpathSync3(path);
  } catch {
    return path;
  }
}
var execFileAsync3, REQUIRED_NODE_VERSION, KNOWN_COMMANDS;
var init_cli_resolver = __esm({
  "src/cli-resolver.ts"() {
    "use strict";
    init_versioned_traceability();
    init_doctor();
    init_profile_pack_registry();
    init_native_binding_diagnostics();
    execFileAsync3 = promisify3(execFile3);
    REQUIRED_NODE_VERSION = ">=22.22.2 <23";
    KNOWN_COMMANDS = [
      "init",
      "scan",
      "validate",
      "query",
      "impact",
      "coverage",
      "context",
      "packet",
      "packet-prompt",
      "packet-audit",
      "packet-prompt-audit",
      "version-index",
      "version-lock audit",
      "version-lock update",
      "version-lock bootstrap",
      "version-lock refresh",
      "alignment-audit",
      "alignment-lock",
      "trace-version",
      "next-id",
      "refactor-id",
      "render",
      "doctor",
      "profile list",
      "profile explain",
      "profile compose",
      "profile check",
      "triage"
    ];
  }
});

// src/git-hook-path.ts
import { execFile as execFile4 } from "child_process";
import { isAbsolute as isAbsolute7, resolve as resolve7 } from "path";
import { promisify as promisify4 } from "util";
async function resolveGitHookPath(root, hookName) {
  const { stdout } = await execFileAsync4("git", [
    "-C",
    root,
    "rev-parse",
    "--git-path",
    `hooks/${hookName}`
  ]);
  const value = stdout.trim();
  if (!value) throw new Error(`Git returned an empty hook path for ${hookName}`);
  return isAbsolute7(value) ? resolve7(value) : resolve7(root, value);
}
var execFileAsync4;
var init_git_hook_path = __esm({
  "src/git-hook-path.ts"() {
    "use strict";
    execFileAsync4 = promisify4(execFile4);
  }
});

// src/hook-installer.ts
import { constants as constants2 } from "fs";
import { randomUUID } from "crypto";
import { lstat, mkdir as mkdir3, open, readlink, rename, unlink } from "fs/promises";
import { basename as basename2, dirname as dirname5, join as join9 } from "path";
function detectHookInterpreter(content) {
  if (content.trim().length === 0) {
    return "empty";
  }
  const firstLine = content.split(/\r?\n/, 1)[0];
  const tokens = firstLine.match(/^#!\s*(.*)$/)?.[1]?.trim().split(/\s+/) ?? [];
  const [command, ...args] = tokens;
  const interpreter = command === "/usr/bin/env" ? args[0] === "-S" ? args[1] : args[0] : command;
  const name = interpreter?.split("/").at(-1);
  return name === "sh" || name === "bash" || name === "dash" || name === "zsh" ? "shell" : "unsupported";
}
async function prepareManagedHookBlock(options) {
  const markerId = options.markerId ?? DEFAULT_MARKER_ID;
  const begin = beginMarker(markerId);
  const end = endMarker(markerId);
  const snapshot = await readHookSnapshot(options.hookPath);
  assertSupportedHookEntry(options.hookPath, snapshot);
  const existing = snapshot.kind === "file" ? snapshot.bytes : Buffer.alloc(0);
  const range = findManagedRange(existing, begin, end);
  if (options.uninstall === true) {
    if (!range) {
      return {
        hookPath: options.hookPath,
        result: { hookPath: options.hookPath, action: "unchanged", markerId },
        snapshot,
        desired: desiredFromSnapshot(snapshot),
        writeRequired: false
      };
    }
    const restored = restoreManagedHook(existing, range, snapshotMode(snapshot), options.hookPath);
    return {
      hookPath: options.hookPath,
      result: { hookPath: options.hookPath, action: "uninstalled", markerId },
      snapshot,
      desired: restored,
      writeRequired: true
    };
  }
  const existingText = existing.toString("utf8");
  if (detectHookInterpreter(existingText) === "unsupported") {
    throw new UnsupportedHookInterpreterError(options.hookPath, existingText.split(/\r?\n/, 1)[0]);
  }
  const base = range ? restoreManagedHook(existing, range, snapshotMode(snapshot), options.hookPath) : desiredFromSnapshot(snapshot);
  const baseText = base.bytes.toString("utf8");
  if (detectHookInterpreter(baseText) === "unsupported") {
    throw new UnsupportedHookInterpreterError(options.hookPath, baseText.split(/\r?\n/, 1)[0]);
  }
  const empty = detectHookInterpreter(baseText) === "empty";
  const insertionOffset = empty ? 0 : base.insertionOffset ?? base.bytes.length;
  const managedPrefix = empty ? Buffer.from("#!/bin/sh\n") : base.managedPrefix ?? (insertionOffset === base.bytes.length ? hookSeparator(base.bytes) : Buffer.alloc(0));
  const retainedPrefix = empty ? Buffer.alloc(0) : base.bytes.subarray(0, insertionOffset);
  const retainedSuffix = empty ? Buffer.alloc(0) : base.bytes.subarray(insertionOffset);
  const state = {
    version: 1,
    originalExists: base.exists,
    originalMode: base.exists ? base.mode ?? null : null,
    managedPrefix: managedPrefix.toString("base64"),
    displacedBytes: empty && base.exists ? base.bytes.toString("base64") : null
  };
  const managedBlock = createManagedBlock(begin, end, options.block, state);
  const desiredMode = executableHookMode(base.exists ? base.mode : void 0);
  return {
    hookPath: options.hookPath,
    result: { hookPath: options.hookPath, action: range ? "replaced" : "installed", markerId },
    snapshot,
    desired: {
      exists: true,
      bytes: Buffer.concat([retainedPrefix, managedPrefix, managedBlock, retainedSuffix]),
      mode: desiredMode
    },
    writeRequired: true
  };
}
async function applyPreparedManagedHookBlocks(prepared) {
  assertDistinctHookPaths(prepared);
  for (const plan of prepared) {
    const current = await readHookSnapshot(plan.hookPath);
    if (!sameHookSnapshot(plan.snapshot, current)) {
      throw new ConcurrentHookModificationError(plan.hookPath);
    }
  }
  const applied = [];
  try {
    for (const plan of prepared) {
      if (plan.writeRequired) {
        await applyDesiredState(plan);
        applied.push(plan);
      }
    }
    return prepared.map((plan) => plan.result);
  } catch (error) {
    const rollbackErrors = [];
    for (const plan of applied.reverse()) {
      try {
        await rollbackPreparedHook(plan);
      } catch (rollbackError) {
        rollbackErrors.push({ hookPath: plan.hookPath, error: rollbackError });
      }
    }
    if (rollbackErrors.length > 0) {
      throw new HookTransactionRollbackError(error, rollbackErrors);
    }
    throw error;
  }
}
async function installManagedHookBlock(options) {
  const prepared = await prepareManagedHookBlock(options);
  return (await applyPreparedManagedHookBlocks([prepared]))[0];
}
async function uninstallManagedHookBlock(options) {
  const prepared = await prepareManagedHookBlock({
    hookPath: options.hookPath,
    block: "",
    markerId: options.markerId,
    uninstall: true
  });
  return (await applyPreparedManagedHookBlocks([prepared]))[0];
}
function beginMarker(markerId) {
  return `# >>> ${markerId} managed block >>>`;
}
function endMarker(markerId) {
  return `# <<< ${markerId} managed block <<<`;
}
function createManagedBlock(begin, end, block, state) {
  const encodedState = Buffer.from(JSON.stringify(state)).toString("base64");
  return Buffer.from(`${begin}
${MANAGED_STATE_PREFIX} ${encodedState}
${block.trimEnd()}
${end}
`);
}
function assertSupportedHookEntry(hookPath, snapshot) {
  if (snapshot.kind === "symlink") {
    throw new SymlinkHookUnsupportedError(hookPath, snapshot.linkTarget ?? "<unknown>");
  }
  if (snapshot.kind === "other") {
    throw new UnsupportedHookTypeError(hookPath);
  }
}
function assertDistinctHookPaths(prepared) {
  const seen = /* @__PURE__ */ new Set();
  for (const plan of prepared) {
    if (seen.has(plan.hookPath)) {
      throw new Error(`Duplicate prepared Git hook path: ${plan.hookPath}`);
    }
    seen.add(plan.hookPath);
  }
}
function executableHookMode(mode) {
  if (mode === void 0) {
    return 493;
  }
  return (mode & 73) === 0 ? mode | 64 : mode;
}
function hookSeparator(existing) {
  return existing.at(-1) === 10 ? Buffer.from("\n") : Buffer.from("\n\n");
}
function desiredFromSnapshot(snapshot) {
  return snapshot.kind === "file" ? { exists: true, bytes: snapshot.bytes, mode: snapshotMode(snapshot) } : { exists: false, bytes: Buffer.alloc(0) };
}
function snapshotMode(snapshot) {
  return snapshot.mode === void 0 ? void 0 : Number(snapshot.mode & 0o777n);
}
function restoreManagedHook(content, range, currentMode, hookPath) {
  const state = parseManagedState(content.subarray(range.start, range.end), hookPath);
  if (!state) {
    return {
      exists: true,
      bytes: Buffer.concat([content.subarray(0, range.start), content.subarray(range.end)]),
      mode: currentMode,
      insertionOffset: range.start,
      managedPrefix: Buffer.alloc(0)
    };
  }
  const managedPrefix = decodeBase64(state.managedPrefix, hookPath, "managedPrefix");
  const prefixStart = range.start - managedPrefix.length;
  if (prefixStart < 0 || !content.subarray(prefixStart, range.start).equals(managedPrefix)) {
    throw new InvalidManagedHookStateError(hookPath, "managed prefix does not match the recorded state");
  }
  const displaced = state.displacedBytes === null ? Buffer.alloc(0) : decodeBase64(state.displacedBytes, hookPath, "displacedBytes");
  const rawRestored = Buffer.concat([
    content.subarray(0, prefixStart),
    displaced,
    content.subarray(range.end)
  ]);
  const needsRetainedShebang = !state.originalExists && rawRestored.toString("utf8").trim().length > 0 && !rawRestored.toString("utf8").startsWith("#!") && managedPrefix.toString("utf8").startsWith("#!");
  const bytes = needsRetainedShebang ? Buffer.concat([managedPrefix, rawRestored]) : rawRestored;
  const exists = state.originalExists || bytes.length > 0;
  return {
    exists,
    bytes,
    mode: state.originalExists ? state.originalMode ?? void 0 : exists ? executableHookMode(currentMode) : void 0,
    insertionOffset: prefixStart + displaced.length,
    managedPrefix
  };
}
function parseManagedState(managedBlock, hookPath) {
  const stateLine = managedBlock.toString("utf8").split(/\r?\n/).find((line) => line.startsWith(`${MANAGED_STATE_PREFIX} `));
  if (!stateLine) {
    return void 0;
  }
  try {
    const encoded = stateLine.slice(MANAGED_STATE_PREFIX.length + 1).trim();
    const parsed = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
    if (parsed.version !== 1 || typeof parsed.originalExists !== "boolean" || !(parsed.originalMode === null || Number.isInteger(parsed.originalMode)) || typeof parsed.managedPrefix !== "string" || !(parsed.displacedBytes === null || typeof parsed.displacedBytes === "string")) {
      throw new Error("unsupported state fields");
    }
    if (parsed.originalExists && parsed.originalMode === null) {
      throw new Error("existing hook state is missing its original mode");
    }
    return parsed;
  } catch (error) {
    throw new InvalidManagedHookStateError(hookPath, error.message);
  }
}
function decodeBase64(value, hookPath, field) {
  const decoded = Buffer.from(value, "base64");
  if (decoded.toString("base64") !== value) {
    throw new InvalidManagedHookStateError(hookPath, `${field} is not canonical base64`);
  }
  return decoded;
}
async function readHookSnapshot(hookPath) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let metadata;
    try {
      metadata = await lstat(hookPath, { bigint: true });
    } catch (error) {
      if (error.code === "ENOENT") {
        return { kind: "missing", bytes: Buffer.alloc(0) };
      }
      throw error;
    }
    if (metadata.isSymbolicLink()) {
      return {
        kind: "symlink",
        bytes: Buffer.alloc(0),
        dev: metadata.dev,
        ino: metadata.ino,
        size: metadata.size,
        mtimeNs: metadata.mtimeNs,
        mode: metadata.mode,
        linkTarget: await readlink(hookPath)
      };
    }
    if (!metadata.isFile()) {
      return {
        kind: "other",
        bytes: Buffer.alloc(0),
        dev: metadata.dev,
        ino: metadata.ino,
        size: metadata.size,
        mtimeNs: metadata.mtimeNs,
        mode: metadata.mode
      };
    }
    let handle;
    try {
      handle = await open(hookPath, constants2.O_RDONLY | (constants2.O_NOFOLLOW ?? 0));
      const opened = await handle.stat({ bigint: true });
      if (opened.dev !== metadata.dev || opened.ino !== metadata.ino) {
        await handle.close();
        continue;
      }
      const bytes = await handle.readFile();
      await handle.close();
      return {
        kind: "file",
        bytes,
        dev: metadata.dev,
        ino: metadata.ino,
        size: metadata.size,
        mtimeNs: metadata.mtimeNs,
        mode: metadata.mode
      };
    } catch (error) {
      await handle?.close().catch(() => void 0);
      const code = error.code;
      if (code === "ENOENT" || code === "ELOOP") {
        continue;
      }
      throw error;
    }
  }
  throw new ConcurrentHookModificationError(hookPath);
}
async function applyDesiredState(plan) {
  if (plan.desired.exists) {
    await writeHookAtomically(plan.hookPath, plan.desired.bytes, plan.snapshot, plan.desired.mode);
  } else {
    await removeHookAtomically(plan.hookPath, plan.snapshot);
  }
}
async function rollbackPreparedHook(plan) {
  const current = await readHookSnapshot(plan.hookPath);
  if (!matchesDesiredState(current, plan.desired)) {
    throw new ConcurrentHookModificationError(plan.hookPath);
  }
  if (plan.snapshot.kind === "file") {
    await writeHookAtomically(plan.hookPath, plan.snapshot.bytes, current, snapshotMode(plan.snapshot));
  } else {
    await removeHookAtomically(plan.hookPath, current);
  }
}
function matchesDesiredState(snapshot, desired) {
  if (!desired.exists) {
    return snapshot.kind === "missing";
  }
  return snapshot.kind === "file" && snapshot.bytes.equals(desired.bytes) && snapshotMode(snapshot) === desired.mode;
}
async function removeHookAtomically(hookPath, snapshot) {
  const current = await readHookSnapshot(hookPath);
  if (!sameHookSnapshot(snapshot, current)) {
    throw new ConcurrentHookModificationError(hookPath);
  }
  if (current.kind !== "missing") {
    await unlink(hookPath);
  }
}
async function writeHookAtomically(hookPath, content, snapshot, mode) {
  await mkdir3(dirname5(hookPath), { recursive: true });
  const temporaryPath = join9(dirname5(hookPath), `.${basename2(hookPath)}.${randomUUID()}.tmp`);
  let temporaryExists = false;
  try {
    const temporary = await open(temporaryPath, "wx", mode);
    temporaryExists = true;
    try {
      await temporary.writeFile(content);
      await temporary.chmod(mode);
      await temporary.sync();
    } finally {
      await temporary.close();
    }
    const current = await readHookSnapshot(hookPath);
    if (!sameHookSnapshot(snapshot, current)) {
      throw new ConcurrentHookModificationError(hookPath);
    }
    await rename(temporaryPath, hookPath);
    temporaryExists = false;
  } finally {
    if (temporaryExists) {
      await unlink(temporaryPath).catch((error) => {
        if (error.code !== "ENOENT") {
          throw error;
        }
      });
    }
  }
}
function sameHookSnapshot(expected, actual) {
  return expected.kind === actual.kind && expected.dev === actual.dev && expected.ino === actual.ino && expected.size === actual.size && expected.mtimeNs === actual.mtimeNs && expected.mode === actual.mode && expected.linkTarget === actual.linkTarget && expected.bytes.equals(actual.bytes);
}
function findManagedRange(content, begin, end) {
  const start = content.indexOf(Buffer.from(begin));
  if (start < 0) {
    return void 0;
  }
  const endStart = content.indexOf(Buffer.from(end), start + Buffer.byteLength(begin));
  if (endStart < 0) {
    return void 0;
  }
  const endLine = content.indexOf(10, endStart);
  return {
    start,
    end: endLine < 0 ? content.length : endLine + 1
  };
}
var DEFAULT_MARKER_ID, MANAGED_STATE_PREFIX, UnsupportedHookInterpreterError, SymlinkHookUnsupportedError, UnsupportedHookTypeError, InvalidManagedHookStateError, ConcurrentHookModificationError, HookTransactionRollbackError;
var init_hook_installer = __esm({
  "src/hook-installer.ts"() {
    "use strict";
    DEFAULT_MARKER_ID = "artifact-chain-assistant";
    MANAGED_STATE_PREFIX = "# artifact-chain-assistant managed state v1:";
    UnsupportedHookInterpreterError = class extends Error {
      constructor(hookPath, shebang) {
        super(
          `Refusing to modify non-shell Git hook ${hookPath} (${shebang || "missing shebang"}). Call the artifact-chain hook from the existing hook explicitly.`
        );
        this.hookPath = hookPath;
        this.shebang = shebang;
      }
      hookPath;
      shebang;
      code = "UNSUPPORTED_HOOK_INTERPRETER";
    };
    SymlinkHookUnsupportedError = class extends Error {
      constructor(hookPath, linkTarget) {
        super(
          `SYMLINK_HOOK_UNSUPPORTED: Refusing to modify Git hook symlink ${hookPath} -> ${linkTarget}. Integrate the artifact-graph commands manually in the symlink target or replace the link yourself.`
        );
        this.hookPath = hookPath;
        this.linkTarget = linkTarget;
      }
      hookPath;
      linkTarget;
      code = "SYMLINK_HOOK_UNSUPPORTED";
    };
    UnsupportedHookTypeError = class extends Error {
      constructor(hookPath) {
        super(`UNSUPPORTED_HOOK_TYPE: Git hook path ${hookPath} is not a regular file. Resolve it manually before retrying.`);
        this.hookPath = hookPath;
      }
      hookPath;
      code = "UNSUPPORTED_HOOK_TYPE";
    };
    InvalidManagedHookStateError = class extends Error {
      constructor(hookPath, detail) {
        super(`INVALID_MANAGED_HOOK_STATE: Cannot safely update ${hookPath}: ${detail}`);
        this.hookPath = hookPath;
      }
      hookPath;
      code = "INVALID_MANAGED_HOOK_STATE";
    };
    ConcurrentHookModificationError = class extends Error {
      constructor(hookPath) {
        super(`Refusing to overwrite concurrently modified Git hook ${hookPath}. Retry the operation after reviewing the hook.`);
        this.hookPath = hookPath;
      }
      hookPath;
      code = "CONCURRENT_HOOK_MODIFICATION";
    };
    HookTransactionRollbackError = class extends Error {
      constructor(operationError, rollbackErrors) {
        super(
          `HOOK_TRANSACTION_ROLLBACK_FAILED: Hook update failed and ${rollbackErrors.length} rollback operation(s) also failed: ` + rollbackErrors.map(({ hookPath, error }) => `${hookPath}: ${error.message}`).join("; ")
        );
        this.operationError = operationError;
        this.rollbackErrors = rollbackErrors;
      }
      operationError;
      rollbackErrors;
      code = "HOOK_TRANSACTION_ROLLBACK_FAILED";
    };
  }
});

// src/inbox.ts
import { randomUUID as randomUUID2 } from "crypto";
import { lstatSync as lstatSync2, readlinkSync, realpathSync as realpathSync4 } from "fs";
import { lstat as lstat2, mkdir as mkdir4, open as open2, readFile as readFile5, readdir as readdir2, rename as rename2, unlink as unlink2 } from "fs/promises";
import { basename as basename3, dirname as dirname6, isAbsolute as isAbsolute8, join as join10, relative as relative6, resolve as resolve8, sep } from "path";
function canonicalizePathWithMissingTail(targetPath, depth = 0) {
  if (depth > 16) {
    throw new Error(`\u6536\u4EF6\u7BB1\u8DEF\u5F84\u7B26\u53F7\u94FE\u63A5\u5C42\u7EA7\u8FC7\u6DF1\u6216\u5B58\u5728\u5FAA\u73AF\u5F15\u7528\uFF1A${targetPath}`);
  }
  let current = resolve8(targetPath);
  const missingSegments = [];
  while (true) {
    try {
      const statInfo = lstatSync2(current);
      try {
        const realExisting = realpathSync4(current);
        return missingSegments.length > 0 ? join10(realExisting, ...missingSegments) : realExisting;
      } catch (realErr) {
        const code = realErr.code;
        if (code === "ENOENT" && statInfo.isSymbolicLink()) {
          const linkTarget = readlinkSync(current);
          const resolvedLink = isAbsolute8(linkTarget) ? linkTarget : resolve8(dirname6(current), linkTarget);
          const nextPath = missingSegments.length > 0 ? join10(resolvedLink, ...missingSegments) : resolvedLink;
          return canonicalizePathWithMissingTail(nextPath, depth + 1);
        }
        if (code !== "ENOENT" && code !== "ENOTDIR") {
          throw realErr;
        }
      }
    } catch (statErr) {
      const code = statErr.code;
      if (code !== "ENOENT" && code !== "ENOTDIR") {
        throw statErr;
      }
    }
    const parent = dirname6(current);
    if (parent === current) {
      return missingSegments.length > 0 ? join10(current, ...missingSegments) : current;
    }
    missingSegments.unshift(basename3(current));
    current = parent;
  }
}
function validatePositiveIntegerLimit(limit) {
  if (limit === void 0) return void 0;
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1) {
    throw new Error(`\u53C2\u6570 --limit \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\uFF08\u6536\u5230\uFF1A${String(limit)}\uFF09\uFF0C\u4F8B\u5982 --limit 5\u3002`);
  }
  return limit;
}
function validateMinScore(minScore, defaultValue = 0.15) {
  if (minScore === void 0) return defaultValue;
  if (typeof minScore !== "number" || !Number.isFinite(minScore) || minScore < 0 || minScore > 1) {
    throw new Error(`\u53C2\u6570 --min-score \u5FC5\u987B\u4E3A 0 \u5230 1 \u4E4B\u95F4\u7684\u5408\u6CD5\u6570\u503C\uFF08\u6536\u5230\uFF1A${String(minScore)}\uFF09\uFF0C\u4F8B\u5982 --min-score 0.2\u3002`);
  }
  return minScore;
}
function resolveInboxFilePath(root = process.cwd(), inboxPath) {
  const workspaceRoot = resolve8(root);
  const candidate = !inboxPath ? join10(workspaceRoot, DEFAULT_INBOX_RELATIVE_PATH) : isAbsolute8(inboxPath) ? resolve8(inboxPath) : resolve8(workspaceRoot, inboxPath);
  const realWorkspaceRoot = canonicalizePathWithMissingTail(workspaceRoot);
  const realCandidate = canonicalizePathWithMissingTail(candidate);
  const rel = relative6(realWorkspaceRoot, realCandidate);
  if (rel === "") {
    throw new Error(`\u6536\u4EF6\u7BB1\u6587\u4EF6\u8DEF\u5F84\u4E0D\u80FD\u76F4\u63A5\u6307\u5411\u5DE5\u4F5C\u533A\u6839\u76EE\u5F55\uFF1A${inboxPath ?? DEFAULT_INBOX_RELATIVE_PATH}`);
  }
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute8(rel)) {
    throw new Error(
      `\u6536\u4EF6\u7BB1\u8DEF\u5F84\u4E0D\u80FD\u8D8A\u51FA\u5DE5\u4F5C\u533A\u6839\u76EE\u5F55\uFF08\u5DE5\u4F5C\u533A\uFF1A${workspaceRoot}\uFF0C\u4F20\u5165\u8DEF\u5F84\uFF1A${inboxPath ?? DEFAULT_INBOX_RELATIVE_PATH}\uFF09\u3002\u8BF7\u6539\u7528\u5DE5\u4F5C\u533A\u5185\u7684\u6587\u4EF6\u8DEF\u5F84\u3002`
    );
  }
  return candidate;
}
function validatePositiveIntegerOption(value, flagName, defaultValue) {
  if (value === void 0) return defaultValue;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    throw new InboxError("INBOX_INVALID_INPUT", `\u53C2\u6570 ${flagName} \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\uFF08\u6536\u5230\uFF1A${String(value)}\uFF09\u3002`);
  }
  return value;
}
function getInboxLockFilePath(inboxFilePath) {
  return `${inboxFilePath}.lock`;
}
function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    const code = error.code;
    if (code === "EPERM") return true;
    return false;
  }
}
async function sleepMs(ms) {
  if (ms <= 0) return;
  await new Promise((resolvePromise) => {
    setTimeout(resolvePromise, ms);
  });
}
function parseLockRecord(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    if (typeof parsed.pid !== "number" || !Number.isInteger(parsed.pid) || parsed.pid <= 0 || typeof parsed.token !== "string" || parsed.token.length === 0) {
      return null;
    }
    return {
      schemaVersion: 1,
      pid: parsed.pid,
      token: parsed.token,
      acquiredAt: typeof parsed.acquiredAt === "string" ? parsed.acquiredAt : "",
      inboxPath: typeof parsed.inboxPath === "string" ? parsed.inboxPath : ""
    };
  } catch {
    return null;
  }
}
async function assertNoInboxSymlinks(workspaceRoot, targetPath, options = {}) {
  const rootResolved = resolve8(workspaceRoot);
  const targetResolved = resolve8(targetPath);
  try {
    const rootStat = await lstat2(rootResolved);
    if (rootStat.isSymbolicLink()) {
      throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u5DE5\u4F5C\u533A\u6839\u76EE\u5F55\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\uFF1A${rootResolved}`);
    }
    if (!rootStat.isDirectory()) {
      throw new InboxError("INBOX_INVALID_INPUT", `\u5DE5\u4F5C\u533A\u6839\u76EE\u5F55\u4E0D\u662F\u6709\u6548\u76EE\u5F55\uFF1A${rootResolved}`);
    }
  } catch (error) {
    if (error instanceof InboxError) throw error;
    if (error.code !== "ENOENT") throw error;
  }
  const rel = relative6(rootResolved, targetResolved);
  if (rel && rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute8(rel)) {
    const segments = rel.split(sep).filter(Boolean);
    let current = rootResolved;
    for (let i = 0; i < segments.length; i += 1) {
      current = join10(current, segments[i]);
      const isLeaf = i === segments.length - 1;
      try {
        const stat3 = await lstat2(current);
        if (stat3.isSymbolicLink()) {
          throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u8DEF\u5F84\u7981\u6B62\u5305\u542B\u7B26\u53F7\u94FE\u63A5\uFF1A${current}`);
        }
        if (!isLeaf && !stat3.isDirectory()) {
          throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u7236\u8DEF\u5F84\u4E0D\u662F\u6709\u6548\u76EE\u5F55\uFF1A${current}`);
        }
        if (isLeaf && !stat3.isFile()) {
          throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u76EE\u6807\u8DEF\u5F84\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${current}`);
        }
      } catch (error) {
        if (error instanceof InboxError) throw error;
        const code = error.code;
        if (code === "ENOENT" || code === "ENOTDIR") {
          break;
        }
        throw error;
      }
    }
  }
  if (options.checkLockFile) {
    const lockPath = getInboxLockFilePath(targetResolved);
    try {
      const lockStat = await lstat2(lockPath);
      if (lockStat.isSymbolicLink() || lockStat.isDirectory()) {
        throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\u6216\u76EE\u5F55\uFF1A${lockPath}`);
      }
      if (!lockStat.isFile()) {
        throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${lockPath}`);
      }
    } catch (error) {
      if (error instanceof InboxError) throw error;
      if (error.code !== "ENOENT") throw error;
    }
  }
}
async function tryReclaimStaleLock(lockPath, staleLockMs) {
  let initialStat;
  try {
    initialStat = await lstat2(lockPath);
  } catch (error) {
    if (error.code === "ENOENT") return true;
    throw error;
  }
  if (initialStat.isSymbolicLink() || initialStat.isDirectory()) {
    throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\u6216\u76EE\u5F55\uFF1A${lockPath}`);
  }
  if (!initialStat.isFile()) {
    throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${lockPath}`);
  }
  const ageMs = Date.now() - initialStat.mtimeMs;
  if (ageMs < staleLockMs) {
    return false;
  }
  let initialRaw;
  try {
    initialRaw = await readFile5(lockPath, "utf-8");
  } catch (error) {
    if (error.code === "ENOENT") return true;
    throw error;
  }
  const parsed = parseLockRecord(initialRaw);
  const canReclaimDeadPid = parsed !== null && !isPidAlive(parsed.pid);
  const canReclaimCorrupt = parsed === null && ageMs >= staleLockMs * 2;
  if (!canReclaimDeadPid && !canReclaimCorrupt) {
    return false;
  }
  try {
    const confirmStat = await lstat2(lockPath);
    if (confirmStat.isSymbolicLink() || confirmStat.isDirectory()) {
      throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\u6216\u76EE\u5F55\uFF1A${lockPath}`);
    }
    if (!confirmStat.isFile()) {
      throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${lockPath}`);
    }
    if (confirmStat.mtimeMs !== initialStat.mtimeMs || confirmStat.size !== initialStat.size) {
      return false;
    }
    const confirmRaw = await readFile5(lockPath, "utf-8");
    if (confirmRaw !== initialRaw) {
      return false;
    }
    await unlink2(lockPath);
    return true;
  } catch (error) {
    if (error instanceof InboxError) throw error;
    if (error.code === "ENOENT") return true;
    throw error;
  }
}
async function withInboxFileLock(inboxFilePath, fn, options = {}) {
  const lockTimeoutMs = validatePositiveIntegerOption(options.lockTimeoutMs, "--lock-timeout-ms", DEFAULT_LOCK_TIMEOUT_MS);
  const staleLockMs = validatePositiveIntegerOption(options.staleLockMs, "--stale-lock-ms", DEFAULT_STALE_LOCK_MS);
  const lockPath = getInboxLockFilePath(inboxFilePath);
  const token = randomUUID2();
  const payload = JSON.stringify({
    schemaVersion: 1,
    pid: process.pid,
    token,
    acquiredAt: (/* @__PURE__ */ new Date()).toISOString(),
    inboxPath: basename3(inboxFilePath)
  });
  const deadline = Date.now() + lockTimeoutMs;
  while (true) {
    try {
      const existingStat = await lstat2(lockPath);
      if (existingStat.isSymbolicLink() || existingStat.isDirectory()) {
        throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\u6216\u76EE\u5F55\uFF1A${lockPath}`);
      }
      if (!existingStat.isFile()) {
        throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u9501\u6587\u4EF6\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${lockPath}`);
      }
    } catch (error) {
      if (error instanceof InboxError) throw error;
      if (error.code !== "ENOENT") throw error;
    }
    let handle;
    try {
      handle = await open2(lockPath, "wx", 384);
      await handle.writeFile(`${payload}
`, "utf-8");
      await handle.sync();
      await handle.close();
      handle = void 0;
      break;
    } catch (error) {
      if (handle) {
        await handle.close().catch(() => {
        });
        await unlink2(lockPath).catch(() => {
        });
      }
      const code = error.code;
      if (code !== "EEXIST") {
        throw error;
      }
      const reclaimed = await tryReclaimStaleLock(lockPath, staleLockMs);
      if (reclaimed) {
        if (Date.now() >= deadline) {
          throw new InboxError(
            "INBOX_LOCK_TIMEOUT",
            `\u7B49\u5F85\u9700\u6C42\u6C60\u6392\u4ED6\u9501\u8D85\u65F6\uFF08${lockTimeoutMs}ms\uFF09\uFF1A${lockPath}\uFF1B\u8BF7\u786E\u8BA4\u65E0\u5176\u4ED6\u5199\u5165\u8FDB\u7A0B\u540E\u91CD\u8BD5\u3002`
          );
        }
        continue;
      }
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        throw new InboxError(
          "INBOX_LOCK_TIMEOUT",
          `\u7B49\u5F85\u9700\u6C42\u6C60\u6392\u4ED6\u9501\u8D85\u65F6\uFF08${lockTimeoutMs}ms\uFF09\uFF1A${lockPath}\uFF1B\u8BF7\u786E\u8BA4\u65E0\u5176\u4ED6\u5199\u5165\u8FDB\u7A0B\u540E\u91CD\u8BD5\u3002`
        );
      }
      const jitter = Math.floor(Math.random() * 15);
      const waitMs = Math.min(remainingMs, LOCK_RETRY_MIN_MS + jitter, LOCK_RETRY_MAX_MS);
      await sleepMs(waitMs);
    }
  }
  try {
    return await fn();
  } finally {
    try {
      const stat3 = await lstat2(lockPath);
      if (!stat3.isSymbolicLink() && stat3.isFile()) {
        const raw = await readFile5(lockPath, "utf-8");
        const parsed = parseLockRecord(raw);
        if (parsed?.token === token) {
          await unlink2(lockPath);
        }
      }
    } catch (error) {
      if (error.code !== "ENOENT") {
      }
    }
  }
}
async function writeInboxRowsAtomic(workspaceRoot, inboxFilePath, rows) {
  await assertNoInboxSymlinks(workspaceRoot, inboxFilePath, { checkLockFile: true });
  const tmpPath = `${inboxFilePath}.tmp.${process.pid}.${randomUUID2()}`;
  const serialized = rows.length > 0 ? `${rows.map((row) => JSON.stringify(row)).join("\n")}
` : "";
  let handle;
  try {
    handle = await open2(tmpPath, "wx", 384);
    await handle.writeFile(serialized, "utf-8");
    await handle.sync();
    await handle.close();
    handle = void 0;
    await rename2(tmpPath, inboxFilePath);
  } catch (error) {
    if (handle) {
      await handle.close().catch(() => {
      });
    }
    await unlink2(tmpPath).catch(() => {
    });
    throw error;
  }
}
function parseIdeaFromRawRow(parsed, inboxFilePath, lineNumber) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || typeof parsed.id !== "string" || typeof parsed.text !== "string") {
    throw new InboxError("INBOX_CORRUPT_JSONL", `\u9700\u6C42\u6C60\u6587\u4EF6 ${inboxFilePath} \u7B2C ${lineNumber} \u884C\u7F3A\u5C11\u5FC5\u586B\u5B57\u7B26\u4E32\u5B57\u6BB5 id \u6216 text\u3002`);
  }
  let status;
  if (parsed.status === void 0) {
    status = "captured";
  } else if (typeof parsed.status === "string" && parsed.status.trim().length > 0) {
    status = parsed.status.trim();
  } else {
    throw new InboxError("INBOX_CORRUPT_JSONL", `\u9700\u6C42\u6C60\u6587\u4EF6 ${inboxFilePath} \u7B2C ${lineNumber} \u884C\u7684 status \u5B57\u6BB5\u975E\u6CD5\uFF08\u4E0D\u80FD\u4E3A\u7A7A\u6216\u975E\u5B57\u7B26\u4E32\uFF09\u3002`);
  }
  const optionalString = (key) => typeof parsed[key] === "string" && parsed[key].length > 0 ? parsed[key] : void 0;
  const context = optionalString("context");
  const promotedTo = optionalString("promotedTo");
  const resolutionNote = optionalString("resolutionNote");
  const resolvedAt = optionalString("resolvedAt");
  const rejectedAt = optionalString("rejectedAt");
  const updatedAt = optionalString("updatedAt");
  return {
    id: parsed.id,
    text: parsed.text,
    ...context ? { context } : {},
    ...Array.isArray(parsed.tags) ? { tags: parsed.tags.filter((t) => typeof t === "string") } : {},
    source: typeof parsed.source === "string" && parsed.source.length > 0 ? parsed.source : "workspace-inbox",
    createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : "",
    status,
    ...promotedTo ? { promotedTo } : {},
    ...resolutionNote ? { resolutionNote } : {},
    ...resolvedAt ? { resolvedAt } : {},
    ...rejectedAt ? { rejectedAt } : {},
    ...updatedAt ? { updatedAt } : {}
  };
}
async function readRawInboxRows(inboxFilePath) {
  try {
    const stat3 = await lstat2(inboxFilePath);
    if (stat3.isSymbolicLink()) {
      throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u6587\u4EF6\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\uFF1A${inboxFilePath}`);
    }
    if (!stat3.isFile()) {
      throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u76EE\u6807\u8DEF\u5F84\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${inboxFilePath}`);
    }
  } catch (error) {
    if (error instanceof InboxError) throw error;
    if (error.code === "ENOENT") {
      return { rawRows: [], ideas: [] };
    }
    throw error;
  }
  let raw;
  try {
    raw = await readFile5(inboxFilePath, "utf-8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return { rawRows: [], ideas: [] };
    }
    throw error;
  }
  const rawRows = [];
  const ideas = [];
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch {
      throw new InboxError("INBOX_CORRUPT_JSONL", `\u9700\u6C42\u6C60\u6587\u4EF6 ${inboxFilePath} \u7B2C ${i + 1} \u884C\u4E0D\u662F\u5408\u6CD5 JSON\uFF0C\u8BF7\u5148\u68C0\u67E5\u6216\u4FEE\u590D\u8BE5\u884C\u3002`);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new InboxError("INBOX_CORRUPT_JSONL", `\u9700\u6C42\u6C60\u6587\u4EF6 ${inboxFilePath} \u7B2C ${i + 1} \u884C\u5FC5\u987B\u662F JSON \u5BF9\u8C61\u3002`);
    }
    const row = parsed;
    rawRows.push(row);
    ideas.push(parseIdeaFromRawRow(row, inboxFilePath, i + 1));
  }
  return { rawRows, ideas };
}
async function readInboxIdeasFile(inboxFilePath) {
  const { ideas } = await readRawInboxRows(inboxFilePath);
  return ideas;
}
function nextIdeaId(existing) {
  let maxNumber = 0;
  for (const item of existing) {
    const match = /^IDEA-(\d+)$/i.exec(item.id);
    if (match) {
      const value = Number.parseInt(match[1], 10);
      if (Number.isInteger(value) && value > maxNumber) maxNumber = value;
    }
  }
  return `IDEA-${String(maxNumber + 1).padStart(4, "0")}`;
}
async function addInboxIdea(options) {
  const workspaceRoot = resolve8(options.root ?? process.cwd());
  const text = typeof options.text === "string" ? options.text.trim() : "";
  if (!text) {
    throw new InboxError("INBOX_INVALID_INPUT", '\u60F3\u6CD5\u5185\u5BB9\u4E0D\u80FD\u4E3A\u7A7A\uFF1B\u8BF7\u4F20\u5165\u4E00\u53E5\u539F\u59CB\u60F3\u6CD5\u6587\u672C\uFF08\u4F8B\u5982\uFF1Aartifact-graph inbox add "\u5148\u4FDD\u5B58\u8DE8\u9879\u76EE\u60F3\u6CD5"\uFF09\u3002');
  }
  const inboxPath = resolveInboxFilePath(workspaceRoot, options.inboxPath);
  await assertNoInboxSymlinks(workspaceRoot, inboxPath, { checkLockFile: true });
  const matchResult = await matchInboxIdea({
    root: workspaceRoot,
    inboxPath,
    query: text,
    context: options.context,
    limit: options.limit,
    minScore: options.minScore
  });
  const tags = options.tags?.map((tag) => tag.trim()).filter((tag) => tag.length > 0);
  const uniqueTags = tags && tags.length > 0 ? [...new Set(tags)] : void 0;
  const context = typeof options.context === "string" && options.context.trim().length > 0 ? options.context.trim() : void 0;
  await mkdir4(dirname6(inboxPath), { recursive: true });
  await assertNoInboxSymlinks(workspaceRoot, inboxPath, { checkLockFile: true });
  const idea = await withInboxFileLock(
    inboxPath,
    async () => {
      const { rawRows, ideas: existing } = await readRawInboxRows(inboxPath);
      const created = {
        id: nextIdeaId(existing),
        text,
        ...context ? { context } : {},
        ...uniqueTags ? { tags: uniqueTags } : {},
        source: typeof options.source === "string" && options.source.trim().length > 0 ? options.source.trim() : "workspace-inbox",
        createdAt: typeof options.createdAt === "string" && options.createdAt.trim().length > 0 ? options.createdAt.trim() : (/* @__PURE__ */ new Date()).toISOString(),
        status: "captured"
      };
      await writeInboxRowsAtomic(workspaceRoot, inboxPath, [
        ...rawRows,
        created
      ]);
      return created;
    },
    { lockTimeoutMs: options.lockTimeoutMs, staleLockMs: options.staleLockMs }
  );
  return {
    ok: true,
    idea,
    inboxPath,
    related: matchResult.related,
    scaffoldTriggered: false,
    note: "\u60F3\u6CD5\u5DF2\u6309 captured \u72B6\u6001\u4FDD\u5B58\u5728\u5DE5\u4F5C\u533A\u9700\u6C42\u6C60\u4E2D\uFF0C\u672A\u81EA\u52A8\u521D\u59CB\u5316\u5DE5\u7A0B\u914D\u7F6E\u3001\u89C4\u683C\u6216\u542F\u52A8\u5F00\u53D1\u3002"
  };
}
function findUniqueIdeaIndex(ideas, id, inboxPath) {
  const matches = [];
  for (let i = 0; i < ideas.length; i += 1) {
    if (ideas[i].id === id) matches.push(i);
  }
  if (matches.length === 0) {
    throw new InboxError("INBOX_IDEA_NOT_FOUND", `\u9700\u6C42\u6C60\u6587\u4EF6 ${inboxPath} \u4E2D\u672A\u627E\u5230\u6761\u76EE ${id}\u3002`);
  }
  if (matches.length > 1) {
    throw new InboxError("INBOX_DUPLICATE_ID", `\u9700\u6C42\u6C60\u6587\u4EF6 ${inboxPath} \u4E2D\u5B58\u5728 ${matches.length} \u6761\u91CD\u590D\u7F16\u53F7 ${id}\uFF0C\u5DF2\u62D2\u7EDD\u4FEE\u6539\u3002`);
  }
  return matches[0];
}
async function assertInboxFileExistsWithoutCreating(inboxPath) {
  try {
    const stat3 = await lstat2(inboxPath);
    if (stat3.isSymbolicLink()) {
      throw new InboxError("INBOX_SYMLINK_FORBIDDEN", `\u9700\u6C42\u6C60\u6587\u4EF6\u7981\u6B62\u4E3A\u7B26\u53F7\u94FE\u63A5\uFF1A${inboxPath}`);
    }
    if (!stat3.isFile()) {
      throw new InboxError("INBOX_INVALID_INPUT", `\u9700\u6C42\u6C60\u76EE\u6807\u8DEF\u5F84\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF1A${inboxPath}`);
    }
  } catch (error) {
    if (error instanceof InboxError) throw error;
    if (error.code === "ENOENT") {
      throw new InboxError("INBOX_NOT_FOUND", `\u9700\u6C42\u6C60\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${inboxPath}`);
    }
    throw error;
  }
}
function validateOptionalTrimmedString(value, label) {
  if (value === void 0) return void 0;
  if (typeof value !== "string") {
    throw new InboxError("INBOX_INVALID_INPUT", `\u53C2\u6570 ${label} \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32\u3002`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new InboxError("INBOX_INVALID_INPUT", `\u53C2\u6570 ${label} \u4E0D\u80FD\u4E3A\u7A7A\u3002`);
  }
  return trimmed;
}
function validateOptionalIsoTimestamp(value, label) {
  const trimmed = validateOptionalTrimmedString(value, label);
  if (trimmed === void 0) return void 0;
  if (Number.isNaN(Date.parse(trimmed))) {
    throw new InboxError("INBOX_INVALID_INPUT", `\u53C2\u6570 ${label} \u5FC5\u987B\u662F\u5408\u6CD5 ISO \u65F6\u95F4\u6233\uFF08\u6536\u5230\uFF1A${trimmed}\uFF09\u3002`);
  }
  return trimmed;
}
async function resolveInboxIdea(options) {
  const workspaceRoot = resolve8(options.root ?? process.cwd());
  const id = typeof options.id === "string" ? options.id.trim() : "";
  if (!id) {
    throw new InboxError("INBOX_INVALID_INPUT", "\u8BF7\u63D0\u4F9B\u5F85\u6D41\u8F6C\u7684\u9700\u6C42\u6C60\u6761\u76EE\u7F16\u53F7\uFF08\u4F8B\u5982\uFF1Aartifact-graph inbox resolve IDEA-0001\uFF09\u3002");
  }
  const promotedTo = validateOptionalTrimmedString(options.promotedTo, "--promoted-to");
  const note = validateOptionalTrimmedString(options.note, "--note");
  const resolvedAt = validateOptionalIsoTimestamp(options.resolvedAt, "--resolved-at") ?? (/* @__PURE__ */ new Date()).toISOString();
  if (options.status !== void 0 && options.status !== "promoted" && options.status !== "resolved") {
    throw new InboxError("INBOX_INVALID_INPUT", `\u53C2\u6570 --status \u53D6\u503C\u975E\u6CD5\uFF08\u6536\u5230\uFF1A${String(options.status)}\uFF09\uFF1Binbox resolve \u4EC5\u652F\u6301 promoted \u6216 resolved\u3002`);
  }
  if (options.status === "promoted" && !promotedTo) {
    throw new InboxError("INBOX_INVALID_INPUT", "\u72B6\u6001\u6D41\u8F6C\u4E3A promoted \u65F6\u5FC5\u987B\u63D0\u4F9B\u76EE\u6807\u9700\u6C42\u7F16\u53F7\uFF08--promoted-to\uFF09\u3002");
  }
  const inboxPath = resolveInboxFilePath(workspaceRoot, options.inboxPath);
  await assertNoInboxSymlinks(workspaceRoot, inboxPath, { checkLockFile: true });
  await assertInboxFileExistsWithoutCreating(inboxPath);
  const { previousStatus, updatedIdea } = await withInboxFileLock(
    inboxPath,
    async () => {
      await assertNoInboxSymlinks(workspaceRoot, inboxPath, { checkLockFile: true });
      await assertInboxFileExistsWithoutCreating(inboxPath);
      const { rawRows, ideas } = await readRawInboxRows(inboxPath);
      const targetIndex = findUniqueIdeaIndex(ideas, id, inboxPath);
      const current = ideas[targetIndex];
      const currentRaw = rawRows[targetIndex];
      const prevStatus = current.status;
      let targetStatus;
      if (options.status !== void 0) {
        targetStatus = options.status;
      } else if (prevStatus === "promoted") {
        targetStatus = "resolved";
      } else {
        targetStatus = promotedTo ? "promoted" : "resolved";
      }
      const isAllowed = prevStatus === "captured" && (targetStatus === "promoted" || targetStatus === "resolved") || prevStatus === "promoted" && targetStatus === "resolved";
      if (!isAllowed) {
        throw new InboxError(
          "INBOX_INVALID_TRANSITION",
          `\u6761\u76EE ${id} \u5F53\u524D\u72B6\u6001\u4E3A ${prevStatus}\uFF0C\u4E0D\u5141\u8BB8\u6D41\u8F6C\u4E3A ${targetStatus}\u3002`
        );
      }
      if (targetStatus === "promoted" && !promotedTo) {
        throw new InboxError("INBOX_INVALID_INPUT", "\u72B6\u6001\u6D41\u8F6C\u4E3A promoted \u65F6\u5FC5\u987B\u63D0\u4F9B\u76EE\u6807\u9700\u6C42\u7F16\u53F7\uFF08--promoted-to\uFF09\u3002");
      }
      if (prevStatus === "promoted" && current.promotedTo && promotedTo && promotedTo !== current.promotedTo) {
        throw new InboxError(
          "INBOX_INVALID_INPUT",
          `\u6761\u76EE ${id} \u5DF2\u5173\u8054\u76EE\u6807\u9700\u6C42 ${current.promotedTo}\uFF0C\u4E0D\u80FD\u5728\u529E\u7ED3\u65F6\u6539\u4E3A ${promotedTo}\u3002`
        );
      }
      const finalPromotedTo = promotedTo ?? current.promotedTo;
      const finalNote = note ?? current.resolutionNote;
      const nextRaw = {
        ...currentRaw,
        status: targetStatus,
        resolvedAt,
        updatedAt: resolvedAt,
        ...finalPromotedTo ? { promotedTo: finalPromotedTo } : {},
        ...finalNote ? { resolutionNote: finalNote } : {}
      };
      const nextRows = rawRows.slice();
      nextRows[targetIndex] = nextRaw;
      await writeInboxRowsAtomic(workspaceRoot, inboxPath, nextRows);
      return {
        previousStatus: prevStatus,
        updatedIdea: parseIdeaFromRawRow(nextRaw, inboxPath, targetIndex + 1)
      };
    },
    { lockTimeoutMs: options.lockTimeoutMs, staleLockMs: options.staleLockMs }
  );
  return {
    ok: true,
    action: "resolve",
    previousStatus,
    idea: updatedIdea,
    inboxPath,
    scaffoldTriggered: false,
    note: updatedIdea.status === "promoted" ? `\u6761\u76EE ${updatedIdea.id} \u5DF2\u5173\u8054\u76EE\u6807\u9700\u6C42 ${updatedIdea.promotedTo} \u5E76\u6807\u8BB0\u4E3A promoted\u3002` : `\u6761\u76EE ${updatedIdea.id} \u5DF2\u529E\u7ED3\u5E76\u6807\u8BB0\u4E3A resolved\u3002`
  };
}
async function rejectInboxIdea(options) {
  const workspaceRoot = resolve8(options.root ?? process.cwd());
  const id = typeof options.id === "string" ? options.id.trim() : "";
  if (!id) {
    throw new InboxError("INBOX_INVALID_INPUT", '\u8BF7\u63D0\u4F9B\u5F85\u9A73\u56DE\u7684\u9700\u6C42\u6C60\u6761\u76EE\u7F16\u53F7\uFF08\u4F8B\u5982\uFF1Aartifact-graph inbox reject IDEA-0001 --note "\u539F\u56E0"\uFF09\u3002');
  }
  const note = typeof options.note === "string" ? options.note.trim() : "";
  if (!note) {
    throw new InboxError("INBOX_INVALID_INPUT", "\u9A73\u56DE\u60F3\u6CD5\u65F6\u5FC5\u987B\u63D0\u4F9B\u5904\u7F6E\u8BF4\u660E\uFF08--note \u6216 --reason\uFF09\u3002");
  }
  const rejectedAt = validateOptionalIsoTimestamp(options.rejectedAt, "--rejected-at") ?? (/* @__PURE__ */ new Date()).toISOString();
  const inboxPath = resolveInboxFilePath(workspaceRoot, options.inboxPath);
  await assertNoInboxSymlinks(workspaceRoot, inboxPath, { checkLockFile: true });
  await assertInboxFileExistsWithoutCreating(inboxPath);
  const { previousStatus, updatedIdea } = await withInboxFileLock(
    inboxPath,
    async () => {
      await assertNoInboxSymlinks(workspaceRoot, inboxPath, { checkLockFile: true });
      await assertInboxFileExistsWithoutCreating(inboxPath);
      const { rawRows, ideas } = await readRawInboxRows(inboxPath);
      const targetIndex = findUniqueIdeaIndex(ideas, id, inboxPath);
      const current = ideas[targetIndex];
      const currentRaw = rawRows[targetIndex];
      const prevStatus = current.status;
      if (prevStatus !== "captured") {
        throw new InboxError(
          "INBOX_INVALID_TRANSITION",
          `\u6761\u76EE ${id} \u5F53\u524D\u72B6\u6001\u4E3A ${prevStatus}\uFF0C\u4EC5 captured \u6761\u76EE\u5141\u8BB8\u9A73\u56DE\u4E3A rejected\u3002`
        );
      }
      const nextRaw = {
        ...currentRaw,
        status: "rejected",
        resolutionNote: note,
        rejectedAt,
        updatedAt: rejectedAt
      };
      const nextRows = rawRows.slice();
      nextRows[targetIndex] = nextRaw;
      await writeInboxRowsAtomic(workspaceRoot, inboxPath, nextRows);
      return {
        previousStatus: prevStatus,
        updatedIdea: parseIdeaFromRawRow(nextRaw, inboxPath, targetIndex + 1)
      };
    },
    { lockTimeoutMs: options.lockTimeoutMs, staleLockMs: options.staleLockMs }
  );
  return {
    ok: true,
    action: "reject",
    previousStatus,
    idea: updatedIdea,
    inboxPath,
    scaffoldTriggered: false,
    note: `\u6761\u76EE ${updatedIdea.id} \u5DF2\u5E26\u5904\u7F6E\u8BF4\u660E\u9A73\u56DE\u5E76\u6807\u8BB0\u4E3A rejected\u3002`
  };
}
async function listInboxIdeas(options = {}) {
  const workspaceRoot = resolve8(options.root ?? process.cwd());
  const limit = validatePositiveIntegerLimit(options.limit);
  const inboxPath = resolveInboxFilePath(workspaceRoot, options.inboxPath);
  await assertNoInboxSymlinks(workspaceRoot, inboxPath);
  let ideas = await readInboxIdeasFile(inboxPath);
  const total = ideas.length;
  if (options.status) {
    ideas = ideas.filter((item) => item.status === options.status);
  }
  if (options.tag) {
    const wanted = options.tag.trim();
    ideas = ideas.filter((item) => item.tags?.includes(wanted));
  }
  if (limit !== void 0) {
    ideas = ideas.slice(-limit);
  }
  return {
    ok: true,
    inboxPath,
    total,
    ideas
  };
}
async function matchInboxIdea(options) {
  const workspaceRoot = resolve8(options.root ?? process.cwd());
  const query = typeof options.query === "string" ? options.query.trim() : "";
  if (!query) {
    throw new Error("\u68C0\u7D22\u5185\u5BB9\u4E0D\u80FD\u4E3A\u7A7A\uFF1B\u8BF7\u63D0\u4F9B\u5F85\u6BD4\u5BF9\u7684\u60F3\u6CD5\u6216\u5173\u952E\u8BCD\u3002");
  }
  const limit = validatePositiveIntegerLimit(options.limit) ?? 5;
  const minScore = validateMinScore(options.minScore, 0.15);
  const inboxPath = resolveInboxFilePath(workspaceRoot, options.inboxPath);
  const queryFull = options.context ? `${query} ${options.context}` : query;
  const queryTerms = extractInformativeTerms(queryFull);
  const normalizedQuery = normalizeCompact(query);
  const docs = await collectWorkspaceCandidates(workspaceRoot, inboxPath);
  const scored = [];
  for (const doc of docs) {
    if (options.excludeIdeaId && doc.kind === "inbox-idea" && doc.id === options.excludeIdeaId) {
      continue;
    }
    const titleTerms = extractInformativeTerms(doc.title);
    const bodyTerms = extractInformativeTerms(`${doc.title} ${doc.body}`);
    const matchedTerms = [...queryTerms].filter((term) => bodyTerms.has(term));
    const compactCandidate = normalizeCompact(`${doc.title} ${doc.body}`);
    const exactSubstring = normalizedQuery.length >= 3 && compactCandidate.includes(normalizedQuery);
    if (matchedTerms.length === 0 && !exactSubstring) {
      continue;
    }
    let score = 0;
    if (queryTerms.size > 0 && bodyTerms.size > 0) {
      const titleHits = [...queryTerms].filter((term) => titleTerms.has(term)).length;
      const fullRecall = matchedTerms.length / queryTerms.size;
      const titleRecall = titleHits / queryTerms.size;
      const dice = 2 * matchedTerms.length / (queryTerms.size + bodyTerms.size);
      score = 0.45 * fullRecall + 0.35 * titleRecall + 0.2 * dice;
    }
    if (exactSubstring) {
      score = Math.max(score, 0.65) + 0.2;
    }
    const rounded = Math.min(1, Number(score.toFixed(4)));
    if (rounded < minScore) {
      continue;
    }
    scored.push({
      kind: doc.kind,
      id: doc.id,
      title: doc.title,
      path: doc.path,
      ...doc.status ? { status: doc.status } : {},
      score: rounded,
      matchedTerms: matchedTerms.slice(0, 8)
    });
  }
  scored.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path) || a.id.localeCompare(b.id));
  return {
    ok: true,
    query,
    scannedSources: docs.length,
    related: scored.slice(0, limit),
    scaffoldTriggered: false,
    note: "\u4EC5\u505A\u53EA\u8BFB\u8BCD\u6CD5\u76F8\u4F3C\u5EA6\u68C0\u7D22\u4EE5\u63D0\u793A\u6F5C\u5728\u91CD\u590D\u6216\u5173\u8054\u9879\uFF0C\u4E0D\u4F1A\u4FEE\u6539\u4EFB\u4F55\u4ED3\u5E93\u6587\u4EF6\u3002"
  };
}
function normalizeCompact(text) {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}
function extractInformativeTerms(text) {
  const terms = /* @__PURE__ */ new Set();
  const lowered = text.toLowerCase();
  for (const match of lowered.matchAll(/[a-z0-9][a-z0-9_-]{1,}/g)) {
    const token = match[0];
    if (!ASCII_STOPWORDS.has(token) && !/^\d+$/.test(token)) {
      terms.add(token);
    }
  }
  for (const runMatch of text.matchAll(/[\u4e00-\u9fff]{2,}/g)) {
    const chunks = runMatch[0].split(/[的了是在有和与或把被让给对从向到于及等个这那我你他它要能可会就都更最很也还只但而并且先再暂未已将用按为中上下前后里外]/g).filter((chunk) => chunk.length >= 2);
    for (const chunk of chunks) {
      if (chunk.length === 2) {
        if (!CJK_BOILERPLATE.has(chunk)) terms.add(chunk);
        continue;
      }
      if (chunk.length <= 4 && !CJK_BOILERPLATE.has(chunk)) {
        terms.add(chunk);
      }
      for (let i = 0; i <= chunk.length - 2; i += 1) {
        const bigram = chunk.slice(i, i + 2);
        if (!CJK_BOILERPLATE.has(bigram)) {
          terms.add(bigram);
        }
      }
    }
  }
  return terms;
}
async function collectWorkspaceCandidates(workspaceRoot, primaryInboxPath) {
  const docs = [];
  const visitedFiles = /* @__PURE__ */ new Set();
  const toRelPath = (absPath) => {
    const rel = relative6(workspaceRoot, absPath);
    return rel && !rel.startsWith("..") ? rel.split(sep).join("/") : absPath;
  };
  const loadInboxDoc = async (filePath) => {
    const normalized = resolve8(filePath);
    if (visitedFiles.has(normalized)) return;
    visitedFiles.add(normalized);
    try {
      const ideas = await readInboxIdeasFile(normalized);
      const relPath = toRelPath(normalized);
      for (const idea of ideas) {
        docs.push({
          kind: "inbox-idea",
          id: idea.id,
          title: idea.text,
          body: [idea.context, ...idea.tags ?? []].filter(Boolean).join(" "),
          path: relPath,
          status: idea.status
        });
      }
    } catch {
    }
  };
  await loadInboxDoc(primaryInboxPath);
  const walk = async (dir, depth, segments) => {
    if (depth > 5) return;
    let entries;
    try {
      entries = await readdir2(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const fullPath = join10(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === ".artifact-inbox") {
          await loadInboxDoc(join10(fullPath, "ideas.jsonl"));
          continue;
        }
        if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
        await walk(fullPath, depth + 1, [...segments, entry.name.toLowerCase()]);
        continue;
      }
      if (!entry.isFile()) continue;
      if (entry.name === "stories.json") {
        await loadStoriesJson(fullPath, toRelPath(fullPath), visitedFiles, docs);
      } else if (entry.name.endsWith(".md") && !/^README(?:\..+)?\.md$/i.test(entry.name) && !entry.name.endsWith(".starter.md") && !/^TEMPLATE/i.test(entry.name) && segments.some((seg) => ARTIFACT_DIR_HINTS.has(seg))) {
        await loadMarkdownArtifact(fullPath, toRelPath(fullPath), visitedFiles, docs);
      }
    }
  };
  await walk(workspaceRoot, 0, []);
  return docs;
}
async function loadStoriesJson(fullPath, relPath, visitedFiles, docs) {
  const normalized = resolve8(fullPath);
  if (visitedFiles.has(normalized)) return;
  visitedFiles.add(normalized);
  try {
    const statInfo = await lstat2(normalized);
    if (!statInfo.isFile() || statInfo.size > 2 * 1024 * 1024) return;
    const parsed = JSON.parse(await readFile5(normalized, "utf-8"));
    const list = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" && Array.isArray(parsed.stories) ? parsed.stories : [];
    for (const raw of list) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw;
      const id = typeof item.id === "string" ? item.id : typeof item.storyId === "string" ? item.storyId : "";
      const title = [item.title, item.name, item.action, item.iWant].find((v) => typeof v === "string" && v.trim().length > 0);
      if (!id && !title) continue;
      const body = [item.role, item.asA, item.action, item.iWant, item.value, item.soThat, item.goal, item.summary].filter((v) => typeof v === "string" && v.trim().length > 0).join(" ");
      docs.push({
        kind: "user-story",
        id: id || relPath,
        title: (title ?? id).trim(),
        body,
        path: relPath,
        ...typeof item.status === "string" ? { status: item.status } : {}
      });
    }
  } catch {
  }
}
async function loadMarkdownArtifact(fullPath, relPath, visitedFiles, docs) {
  const normalized = resolve8(fullPath);
  if (visitedFiles.has(normalized)) return;
  visitedFiles.add(normalized);
  try {
    const statInfo = await lstat2(normalized);
    if (!statInfo.isFile() || statInfo.size > 512 * 1024) return;
    const raw = await readFile5(normalized, "utf-8");
    const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw);
    const fm = {};
    let bodyText = raw;
    if (fmMatch) {
      bodyText = raw.slice(fmMatch[0].length);
      for (const line of fmMatch[1].split(/\r?\n/)) {
        const kv = /^([A-Za-z_][A-Za-z0-9_-]*):\s*(.+?)\s*$/.exec(line);
        if (kv) fm[kv[1]] = kv[2].replace(/^['"]|['"]$/g, "");
      }
    }
    const headingMatch = /^#\s+(.+?)\s*$/m.exec(bodyText);
    const id = fm.id || relPath.replace(/\.md$/i, "").split("/").at(-1) || relPath;
    const title = fm.title || headingMatch?.[1] || id;
    const excerpt = [fm.goal, fm.summary, bodyText.slice(0, 1200)].filter(Boolean).join(" ").replace(/```[\s\S]*?```/g, " ");
    docs.push({
      kind: "artifact",
      id,
      title,
      body: excerpt,
      path: relPath,
      ...fm.status ? { status: fm.status } : {}
    });
  } catch {
  }
}
function renderInboxAddMarkdown(result) {
  const lines = [
    `\u5DF2\u8BB0\u5F55\u60F3\u6CD5 **${result.idea.id}**\uFF08\u72B6\u6001\uFF1A\`${result.idea.status}\`\uFF09`,
    `- \u6536\u4EF6\u7BB1\u8DEF\u5F84\uFF1A\`${result.inboxPath}\``,
    `- \u539F\u59CB\u60F3\u6CD5\uFF1A${result.idea.text}`
  ];
  if (result.idea.context) lines.push(`- \u80CC\u666F\u8BF4\u660E\uFF1A${result.idea.context}`);
  lines.push(`- \u8BF4\u660E\uFF1A${result.note}`);
  if (result.related.length > 0) {
    lines.push("", `\u53EF\u80FD\u76F8\u5173\u7684\u65E2\u6709\u60F3\u6CD5\u6216\u9700\u6C42\uFF08\u5171 ${result.related.length} \u6761\uFF09\uFF1A`);
    for (const item of result.related) {
      lines.push(`- [${item.kind}] **${item.id}** ${item.title}\uFF08\`${item.path}\`\uFF0C\u76F8\u4F3C\u5EA6 ${item.score}\uFF0C\u547D\u4E2D\u8BCD\uFF1A${item.matchedTerms.join("\u3001") || "\u5B57\u9762\u5339\u914D"}\uFF09`);
    }
  } else {
    lines.push("- \u672A\u5728\u5F53\u524D\u5DE5\u4F5C\u533A\u53D1\u73B0\u660E\u663E\u8FD1\u4F3C\u7684\u65E2\u6709\u60F3\u6CD5\u6216\u9700\u6C42\u3002");
  }
  return `${lines.join("\n")}
`;
}
function renderInboxListMarkdown(result) {
  if (result.ideas.length === 0) {
    return `\u9700\u6C42\u6C60\u6682\u65E0\u5339\u914D\u8BB0\u5F55\uFF08\u8DEF\u5F84\uFF1A\`${result.inboxPath}\`\uFF09\u3002
`;
  }
  const lines = [`\u9700\u6C42\u6C60\u60F3\u6CD5\u5217\u8868\uFF08\u663E\u793A ${result.ideas.length} / \u5171 ${result.total} \u6761\uFF0C\u8DEF\u5F84\uFF1A\`${result.inboxPath}\`\uFF09\uFF1A`];
  for (const idea of result.ideas) {
    const tagPart = idea.tags && idea.tags.length > 0 ? ` [${idea.tags.join(", ")}]` : "";
    const extraParts = [];
    if (idea.promotedTo) extraParts.push(`\u5173\u8054\uFF1A${idea.promotedTo}`);
    if (idea.resolutionNote) extraParts.push(`\u8BF4\u660E\uFF1A${idea.resolutionNote}`);
    const extraSuffix = extraParts.length > 0 ? `\uFF08${extraParts.join("\uFF1B")}\uFF09` : "";
    lines.push(`- **${idea.id}** (\`${idea.status}\`, ${idea.createdAt})${tagPart}\uFF1A${idea.text}${extraSuffix}`);
  }
  return `${lines.join("\n")}
`;
}
function renderInboxResolveMarkdown(result) {
  const lines = [
    `\u5DF2\u6D41\u8F6C\u60F3\u6CD5 **${result.idea.id}**\uFF08\`${result.previousStatus}\` \u2192 \`${result.idea.status}\`\uFF09`,
    `- \u9700\u6C42\u6C60\u8DEF\u5F84\uFF1A\`${result.inboxPath}\``
  ];
  if (result.idea.promotedTo) lines.push(`- \u5173\u8054\u9700\u6C42\uFF1A\`${result.idea.promotedTo}\``);
  if (result.idea.resolutionNote) lines.push(`- \u5904\u7F6E\u8BF4\u660E\uFF1A${result.idea.resolutionNote}`);
  if (result.idea.resolvedAt) lines.push(`- \u6D41\u8F6C\u65F6\u95F4\uFF1A${result.idea.resolvedAt}`);
  lines.push(`- \u8BF4\u660E\uFF1A${result.note}`);
  return `${lines.join("\n")}
`;
}
function renderInboxRejectMarkdown(result) {
  const lines = [
    `\u5DF2\u9A73\u56DE\u60F3\u6CD5 **${result.idea.id}**\uFF08\`${result.previousStatus}\` \u2192 \`${result.idea.status}\`\uFF09`,
    `- \u9700\u6C42\u6C60\u8DEF\u5F84\uFF1A\`${result.inboxPath}\``,
    `- \u5904\u7F6E\u8BF4\u660E\uFF1A${result.idea.resolutionNote ?? ""}`
  ];
  if (result.idea.rejectedAt) lines.push(`- \u9A73\u56DE\u65F6\u95F4\uFF1A${result.idea.rejectedAt}`);
  lines.push(`- \u8BF4\u660E\uFF1A${result.note}`);
  return `${lines.join("\n")}
`;
}
function renderInboxMatchMarkdown(result) {
  const lines = [
    `\u9488\u5BF9\u300C${result.query}\u300D\u626B\u63CF\u4E86 ${result.scannedSources} \u6761\u5DE5\u4F5C\u533A\u6761\u76EE\uFF1A`
  ];
  if (result.related.length === 0) {
    lines.push("- \u672A\u53D1\u73B0\u8FD1\u4F3C\u7684\u65E2\u6709\u60F3\u6CD5\u3001\u7528\u6237\u6545\u4E8B\u6216\u9700\u6C42\u6761\u76EE\u3002");
  } else {
    for (const item of result.related) {
      lines.push(`- [${item.kind}] **${item.id}** ${item.title}\uFF08\`${item.path}\`\uFF0C\u76F8\u4F3C\u5EA6 ${item.score}\uFF0C\u547D\u4E2D\u8BCD\uFF1A${item.matchedTerms.join("\u3001") || "\u5B57\u9762\u5339\u914D"}\uFF09`);
    }
  }
  return `${lines.join("\n")}
`;
}
var DEFAULT_INBOX_RELATIVE_PATH, INBOX_IDEA_STATUSES, InboxError, SKIP_DIRS, ARTIFACT_DIR_HINTS, ASCII_STOPWORDS, CJK_BOILERPLATE, DEFAULT_LOCK_TIMEOUT_MS, DEFAULT_STALE_LOCK_MS, LOCK_RETRY_MIN_MS, LOCK_RETRY_MAX_MS;
var init_inbox = __esm({
  "src/inbox.ts"() {
    "use strict";
    DEFAULT_INBOX_RELATIVE_PATH = ".artifact-inbox/ideas.jsonl";
    INBOX_IDEA_STATUSES = ["captured", "promoted", "resolved", "rejected"];
    InboxError = class extends Error {
      code;
      constructor(code, message) {
        super(message);
        this.name = "InboxError";
        this.code = code;
      }
    };
    SKIP_DIRS = /* @__PURE__ */ new Set([
      ".git",
      "node_modules",
      "dist",
      "build",
      "coverage",
      ".artifact-graph",
      ".next",
      "vendor",
      ".turbo",
      ".pnpm-store",
      "adapters",
      "site"
    ]);
    ARTIFACT_DIR_HINTS = /* @__PURE__ */ new Set([
      "requirements",
      "prd",
      "features",
      "stories",
      "user-stories"
    ]);
    ASCII_STOPWORDS = /* @__PURE__ */ new Set([
      "the",
      "and",
      "for",
      "with",
      "that",
      "this",
      "from",
      "into",
      "when",
      "then",
      "should",
      "must",
      "can",
      "will",
      "allow",
      "user",
      "users",
      "want",
      "wants",
      "need",
      "needs",
      "system",
      "support",
      "supports",
      "feature",
      "story",
      "item",
      "have",
      "has",
      "are",
      "not",
      "only",
      "also",
      "without",
      "before",
      "after"
    ]);
    CJK_BOILERPLATE = /* @__PURE__ */ new Set([
      "\u7528\u6237",
      "\u7CFB\u7EDF",
      "\u529F\u80FD",
      "\u652F\u6301",
      "\u63D0\u4F9B",
      "\u5B9E\u73B0",
      "\u5E0C\u671B",
      "\u4EE5\u4FBF",
      "\u4F5C\u4E3A",
      "\u53EF\u4EE5",
      "\u9700\u8981",
      "\u5E94\u8BE5",
      "\u80FD\u591F",
      "\u8FDB\u884C",
      "\u901A\u8FC7",
      "\u4E00\u4E2A",
      "\u5F53\u524D",
      "\u5904\u7406",
      "\u4F7F\u7528",
      "\u7BA1\u7406"
    ]);
    DEFAULT_LOCK_TIMEOUT_MS = 5e3;
    DEFAULT_STALE_LOCK_MS = 3e4;
    LOCK_RETRY_MIN_MS = 20;
    LOCK_RETRY_MAX_MS = 60;
  }
});

// src/professional-conclusion.ts
import { access as access2 } from "fs/promises";
import { createRequire as createRequire2 } from "module";
import { basename as basename4, dirname as dirname7, isAbsolute as isAbsolute9, join as join11, resolve as resolve9 } from "path";
import { pathToFileURL } from "url";
async function loadContracts() {
  return await import(CONTRACTS_PACKAGE_NAME);
}
async function loadHarness() {
  return await import("skill-family-harness-node");
}
function providerVersion() {
  const anchor = typeof __filename === "string" ? __filename : import.meta.url;
  const parsed = createRequire2(anchor)("../package.json");
  if (typeof parsed.version !== "string" || parsed.version.length === 0) {
    throw new Error("artifact-graph package.json is missing version");
  }
  return parsed.version;
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function harnessKind(error) {
  if (error === null || typeof error !== "object" || !("details" in error)) {
    return void 0;
  }
  const details = error.details;
  return typeof details?.kind === "string" ? details.kind : void 0;
}
async function missingRequiredConfig(root) {
  const configPath = join11(root, "artifact-graph.config.yaml");
  try {
    await access2(configPath);
    return void 0;
  } catch (error) {
    if (error.code === "ENOENT") {
      return `required configuration is missing: ${configPath}`;
    }
    return errorMessage(error);
  }
}
async function runValidate(root) {
  const config = await loadConfig(root);
  const graph = await scanArtifacts(root, config);
  const issues = validateGraph(graph, config);
  issues.push(...await validateScenarioPrdLinkIndex(root, graph));
  issues.push(...await validateExecutableTraceability(root, config));
  const includeCoverage = config.e2e?.executable_ref_warning !== void 0 || config.e2e?.executable_ref_error !== void 0;
  if (includeCoverage) {
    const e2eConfig = config.e2e ?? {};
    const coverageStats = await computeE2eCoverageStats(graph, root, {
      executableRefWarning: e2eConfig.executable_ref_warning,
      executableRefError: e2eConfig.executable_ref_error,
      reportUncoveredScenarios: e2eConfig.report_uncovered_scenarios,
      reportUncoveredFeatures: e2eConfig.report_uncovered_features,
      scenarioWaivers: e2eConfig.scenario_waivers,
      featureWaivers: e2eConfig.feature_waivers
    });
    for (const msg of coverageStats.thresholdWarnings) {
      issues.push({
        code: "E2E_COVERAGE_WARNING",
        severity: "warning",
        message: msg,
        path: "e2e-coverage",
        line: 1
      });
    }
    for (const msg of coverageStats.thresholdErrors) {
      issues.push({
        code: "E2E_COVERAGE_ERROR",
        severity: "error",
        message: msg,
        path: "e2e-coverage",
        line: 1
      });
    }
  }
  return { name: CHECK_VALIDATE, status: "completed", issues };
}
async function runLockAudit(root) {
  const result = await auditVersionLock(root);
  return { name: CHECK_LOCK, status: "completed", issues: result.issues };
}
async function runCoverage(root) {
  const report = await computeCoverageBoundary(root);
  return {
    name: CHECK_COVERAGE,
    status: "completed",
    issues: [],
    coverage: {
      assessment: report.graphHealth.assessment,
      changedPathScope: report.scanCoverage.changedPathScope,
      behaviorStatus: report.behaviorVerification.status
    }
  };
}
async function settleCheck(name, run) {
  try {
    return await run();
  } catch (error) {
    return { name, status: "not-performed", issues: [], reason: errorMessage(error) };
  }
}
function mapDomain(checks) {
  const completed = checks.filter((check) => check.status === "completed");
  const missing = checks.filter((check) => check.status === "not-performed");
  const hasFindings = completed.some((check) => check.issues.length > 0);
  if (completed.length === 0) {
    return {
      code: GRAPH_DOMAIN_CODES.UNAVAILABLE,
      completion: "not-performed",
      summary: "Graph checks did not start because configuration, runtime, or inputs were unavailable."
    };
  }
  if (hasFindings) {
    return {
      code: GRAPH_DOMAIN_CODES.FINDINGS,
      completion: missing.length > 0 ? "partial" : "complete",
      summary: "At least one completed graph check reported issues. Original issues are preserved."
    };
  }
  if (missing.length > 0) {
    return {
      code: GRAPH_DOMAIN_CODES.INCOMPLETE,
      completion: "partial",
      summary: "Some declared graph checks completed without findings; others lacked input or could not finish."
    };
  }
  return {
    code: GRAPH_DOMAIN_CODES.CLEAR,
    completion: "complete",
    summary: "Declared graph checks completed without issues. This does not prove unregistered relations or content correctness."
  };
}
function buildLimitations(checks) {
  const limitations = [STANDING_LIMITATION];
  for (const check of checks) {
    if (check.status === "not-performed") {
      limitations.push(`${check.name} did not complete: ${check.reason ?? "unknown error"}`);
    }
    if (check.coverage?.behaviorStatus === "not-evaluated") {
      limitations.push("coverage does not evaluate whether declared verification actually ran.");
    }
    if (check.coverage?.changedPathScope === "unavailable") {
      limitations.push("coverage could not observe Git worktree changes.");
    }
  }
  return [...new Set(limitations)];
}
function buildConclusion(root, checks) {
  const absoluteRoot = resolve9(root);
  const mapped = mapDomain(checks);
  const checked = checks.filter((check) => check.status === "completed").map((check) => check.name);
  const limitations = buildLimitations(checks);
  const issues = checks.flatMap((check) => check.issues);
  return {
    schemaVersion: 1,
    kind: "skill-family.professional-conclusion",
    provider: {
      id: GRAPH_PROVIDER_ID,
      version: providerVersion(),
      entry: GRAPH_PROVIDER_ENTRY
    },
    subject: {
      ref: pathToFileURL(absoluteRoot).href
    },
    scope: {
      checked: mapped.completion === "not-performed" ? [] : checked,
      limitations
    },
    outcome: {
      completion: mapped.completion,
      code: mapped.code,
      summary: mapped.summary
    },
    details: {
      checks: checks.map((check) => ({
        name: check.name,
        status: check.status,
        issueCount: check.issues.length,
        ...check.reason ? { reason: check.reason } : {},
        ...check.coverage ? { coverage: check.coverage } : {}
      })),
      issues
    }
  };
}
async function assertConclusionShape(conclusion) {
  const contracts = await loadContracts();
  const registration = contracts.findSchemaByObject(PROFESSIONAL_CONCLUSION_OBJECT);
  if (registration === null) {
    throw new Error("skill-family-contracts 0.22.0 does not register professional-conclusion");
  }
  const verdict = contracts.validateDocument(conclusion, {
    schemaId: registration.$id,
    dialect: registration.dialect,
    policy: "strict"
  });
  if (!verdict.valid) {
    throw new Error(`constructed professional conclusion failed public schema validation (${verdict.errorCode ?? "invalid"})`);
  }
}
async function publishConclusion(absoluteOutput, conclusion) {
  if (!isAbsolute9(absoluteOutput)) {
    return "--conclusion-output must be an absolute path";
  }
  const outputRoot = dirname7(absoluteOutput);
  const relPath = basename4(absoluteOutput);
  if (relPath.length === 0 || relPath === "." || relPath === "..") {
    return "--conclusion-output must name a file";
  }
  try {
    const harness = await loadHarness();
    await harness.publishFileExclusive(outputRoot, relPath, `${JSON.stringify(conclusion, null, 2)}
`);
    return void 0;
  } catch (error) {
    const kind = harnessKind(error);
    if (kind === "exclusive-publish-conflict") {
      return `exclusive publication target already exists: ${absoluteOutput}`;
    }
    return errorMessage(error);
  }
}
async function runCheckProfessional(options) {
  const root = resolve9(options.root);
  const configGap = await missingRequiredConfig(root);
  const checks = configGap === void 0 ? await Promise.all([
    settleCheck(CHECK_VALIDATE, () => runValidate(root)),
    settleCheck(CHECK_LOCK, () => runLockAudit(root)),
    settleCheck(CHECK_COVERAGE, () => runCoverage(root))
  ]) : [
    { name: CHECK_VALIDATE, status: "not-performed", issues: [], reason: configGap },
    { name: CHECK_LOCK, status: "not-performed", issues: [], reason: configGap },
    { name: CHECK_COVERAGE, status: "not-performed", issues: [], reason: configGap }
  ];
  const conclusion = buildConclusion(root, checks);
  await assertConclusionShape(conclusion);
  if (options.conclusionOutput === void 0) {
    return { conclusion };
  }
  if (!isAbsolute9(options.conclusionOutput)) {
    return { conclusion, writeError: "--conclusion-output must be an absolute path" };
  }
  const writeError = await publishConclusion(resolve9(options.conclusionOutput), conclusion);
  return { conclusion, ...writeError ? { writeError } : {} };
}
function asRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value;
}
function readProvider(value) {
  const record = asRecord(value);
  if (record === null) {
    return null;
  }
  const provider = {};
  if (typeof record.id === "string") provider.id = record.id;
  if (typeof record.version === "string") provider.version = record.version;
  if (typeof record.entry === "string") provider.entry = record.entry;
  return Object.keys(provider).length > 0 ? provider : null;
}
function interpretConclusion(conclusion) {
  const provider = conclusion.provider;
  if (provider.id !== GRAPH_PROVIDER_ID) {
    return {
      status: "unavailable",
      reason: `proof provider ${provider.id} is not ${GRAPH_PROVIDER_ID}`,
      provider,
      conclusion
    };
  }
  if (!KNOWN_DOMAIN_CODES.has(conclusion.outcome.code)) {
    return {
      status: "unavailable",
      reason: `unknown same-version domain code: ${conclusion.outcome.code}`,
      provider,
      conclusion
    };
  }
  if (conclusion.outcome.code === GRAPH_DOMAIN_CODES.CLEAR && conclusion.outcome.completion === "complete") {
    return {
      status: "pass",
      reason: "GRAPH_CLEAR with complete scope is acceptable for this provider version.",
      provider,
      conclusion
    };
  }
  return {
    status: "not_pass",
    reason: `proof records ${conclusion.outcome.code} (${conclusion.outcome.completion}); complete does not mean pass.`,
    provider,
    conclusion
  };
}
async function runReadProof(options) {
  const unavailable = (reason, provider = null, conclusion = null) => ({
    result: { status: "unavailable", reason, provider, conclusion },
    exitCode: 2
  });
  let receipt;
  try {
    const harness = await loadHarness();
    receipt = await harness.readFileStrict(options.proofRoot, options.proof, { encoding: "utf8" });
  } catch (error) {
    const kind = harnessKind(error);
    if (kind === "missing-resource") {
      return unavailable(`proof file does not exist: ${options.proof}`, null, null);
    }
    return unavailable(errorMessage(error), null, null);
  }
  const raw = typeof receipt.content === "string" ? receipt.content : receipt.content.toString("utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    return unavailable(`proof is not valid JSON: ${errorMessage(error)}`, null, null);
  }
  const previewProvider = readProvider(asRecord(parsed)?.provider);
  let contracts;
  try {
    contracts = await loadContracts();
  } catch (error) {
    return unavailable(`cannot load skill-family-contracts: ${errorMessage(error)}`, previewProvider, null);
  }
  const registration = contracts.findSchemaByObject(PROFESSIONAL_CONCLUSION_OBJECT);
  if (registration === null) {
    return unavailable("professional-conclusion schema is not registered", previewProvider, null);
  }
  const verdict = contracts.validateDocument(parsed, {
    schemaId: registration.$id,
    dialect: registration.dialect,
    policy: "strict"
  });
  if (!verdict.valid) {
    return unavailable(
      `proof failed professional-conclusion schema validation (${verdict.errorCode ?? "invalid"})`,
      previewProvider,
      null
    );
  }
  const interpreted = interpretConclusion(parsed);
  const exitCode = interpreted.status === "pass" ? 0 : interpreted.status === "not_pass" ? 1 : 2;
  return { result: interpreted, exitCode };
}
var GRAPH_PROVIDER_ID, GRAPH_PROVIDER_ENTRY, PROFESSIONAL_CONCLUSION_OBJECT, GRAPH_DOMAIN_CODES, KNOWN_DOMAIN_CODES, CHECK_VALIDATE, CHECK_LOCK, CHECK_COVERAGE, STANDING_LIMITATION, CONTRACTS_PACKAGE_NAME;
var init_professional_conclusion = __esm({
  "src/professional-conclusion.ts"() {
    "use strict";
    init_coverage();
    init_index();
    init_versioned_traceability();
    GRAPH_PROVIDER_ID = "artifact-graph";
    GRAPH_PROVIDER_ENTRY = "check-professional";
    PROFESSIONAL_CONCLUSION_OBJECT = "professional-conclusion";
    GRAPH_DOMAIN_CODES = Object.freeze({
      CLEAR: "GRAPH_CLEAR",
      FINDINGS: "GRAPH_FINDINGS",
      INCOMPLETE: "GRAPH_CHECK_INCOMPLETE",
      UNAVAILABLE: "GRAPH_CHECK_UNAVAILABLE"
    });
    KNOWN_DOMAIN_CODES = new Set(Object.values(GRAPH_DOMAIN_CODES));
    CHECK_VALIDATE = "validate";
    CHECK_LOCK = "version-lock-audit";
    CHECK_COVERAGE = "coverage";
    STANDING_LIMITATION = "Graph checks do not prove content semantics, method execution, or publication facts.";
    CONTRACTS_PACKAGE_NAME = "skill-family-contracts";
  }
});

// src/review-result-validator.ts
function validateReviewResult(input, options) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return [{ path: "$", message: "Root must be a non-null object" }];
  }
  const obj = input;
  for (const key of Object.keys(obj)) {
    if (!TOP_LEVEL_FIELDS.has(key)) {
      errors.push({ path: `$.${key}`, message: "Unknown top-level property" });
    }
  }
  if (obj.schema_version !== "1.0") {
    errors.push({ path: "$.schema_version", message: `Must be "1.0", got ${JSON.stringify(obj.schema_version)}` });
  }
  if (typeof obj.run_id !== "string" || obj.run_id.length === 0) {
    errors.push({ path: "$.run_id", message: "Must be a non-empty string" });
  }
  if (!VALID_STATUSES.has(String(obj.status))) {
    errors.push({ path: "$.status", message: `Must be one of ${[...VALID_STATUSES].join(", ")}, got ${JSON.stringify(obj.status)}` });
  }
  if (!VALID_DECISIONS.has(String(obj.decision))) {
    errors.push({ path: "$.decision", message: `Must be one of ${[...VALID_DECISIONS].join(", ")}, got ${JSON.stringify(obj.decision)}` });
  }
  if (typeof obj.summary !== "string") {
    errors.push({ path: "$.summary", message: "Must be a string" });
  }
  if (obj.stage_id !== void 0 && typeof obj.stage_id !== "string") {
    errors.push({ path: "$.stage_id", message: "Must be a string if present" });
  }
  if (obj.attempt !== void 0 && (!Number.isInteger(obj.attempt) || obj.attempt < 1 || obj.attempt > 3)) {
    errors.push({ path: "$.attempt", message: "Must be an integer from 1 through 3 if present" });
  }
  if (obj.outputs !== void 0) {
    checkStringArray(obj.outputs, "$.outputs", errors);
  }
  if (obj.warnings !== void 0) {
    checkStringArray(obj.warnings, "$.warnings", errors);
  }
  checkOptionalNullableString(obj.blocking_reason, "$.blocking_reason", errors);
  checkOptionalNullableString(obj.degradation, "$.degradation", errors);
  if (obj.producer !== void 0) {
    validateProducer(obj.producer, "$.producer", errors);
  }
  const successfulAcceptance = obj.status === "SUCCEEDED" && (obj.decision === "PASS" || obj.decision === "PASS_WITH_RESIDUAL_MINOR");
  if (successfulAcceptance && obj.producer === void 0) {
    errors.push({ path: "$.producer", message: "Successful acceptance requires producer identity" });
  }
  if (obj.acceptance !== void 0) {
    validateAcceptance(obj.acceptance, obj.producer, "$.acceptance", errors);
  }
  if (obj.evidence !== void 0) {
    if (!Array.isArray(obj.evidence)) {
      errors.push({ path: "$.evidence", message: "Must be an array" });
    } else for (let i = 0; i < obj.evidence.length; i++) {
      const e = obj.evidence[i];
      if (typeof e === "string") continue;
      if (isPlainObject(e)) {
        const ev = e;
        if (typeof ev.type !== "string") {
          errors.push({ path: `$.evidence[${i}].type`, message: "Must be a string" });
        }
        if (typeof ev.path !== "string") {
          errors.push({ path: `$.evidence[${i}].path`, message: "Must be a string" });
        }
        for (const key of ["status", "decision", "summary", "command", "result"]) {
          checkOptionalString(ev[key], `$.evidence[${i}].${key}`, errors);
        }
      } else {
        errors.push({ path: `$.evidence[${i}]`, message: "Must be a string or object" });
      }
    }
  }
  if (obj.review !== void 0) {
    validateReviewData(obj.review, "$.review", errors);
    if (obj.decision === "PASS" || obj.decision === "PASS_WITH_RESIDUAL_MINOR") {
      const findings = isPlainObject(obj.review) && Array.isArray(obj.review.findings) ? obj.review.findings : [];
      findings.forEach((finding2, index) => {
        if (isPlainObject(finding2) && finding2.severity === "block" && (finding2.status === void 0 || finding2.status === "open")) {
          errors.push({
            path: `$.review.findings[${index}]`,
            message: `${obj.decision} cannot contain an open block finding`
          });
        }
      });
    }
  }
  if (obj.repair !== void 0) {
    if (!isPlainObject(obj.repair)) {
      errors.push({ path: "$.repair", message: "Must be an object" });
    } else {
      const r = obj.repair;
      checkOptionalString(r.source_review_run_id, "$.repair.source_review_run_id", errors);
      checkOptionalString(r.source_review_stage_id, "$.repair.source_review_stage_id", errors);
      if (r.findings_addressed !== void 0) {
        validateFindingArray(r.findings_addressed, "$.repair.findings_addressed", errors);
      }
      if (r.files_modified !== void 0) {
        checkStringArray(r.files_modified, "$.repair.files_modified", errors);
      }
      if (r.validation_after_repair !== void 0) {
        validateRepairValidation(r.validation_after_repair, "$.repair.validation_after_repair", errors);
      }
    }
  }
  if (options?.expectedTargetDigests !== void 0) {
    validateExpectedTargetDigests(obj, options.expectedTargetDigests, options.strictScopeMatch ?? true, errors);
  }
  return errors;
}
function checkStringArray(val, path, errors) {
  if (!Array.isArray(val)) {
    errors.push({ path, message: "Must be an array" });
    return;
  }
  for (let i = 0; i < val.length; i++) {
    if (typeof val[i] !== "string") {
      errors.push({ path: `${path}[${i}]`, message: "Must be a string" });
    }
  }
}
function isPlainObject(val) {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}
function validateProducer(val, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be an object" });
    return;
  }
  if (typeof val.executor !== "string") {
    errors.push({ path: `${path}.executor`, message: "Must be a string" });
  } else if (!VALID_EXECUTORS.has(val.executor)) {
    errors.push({ path: `${path}.executor`, message: `Must be one of ${[...VALID_EXECUTORS].join(", ")}; got ${JSON.stringify(val.executor)}` });
  }
  if (typeof val.name !== "string" || val.name.length === 0) {
    errors.push({ path: `${path}.name`, message: "Must be a non-empty string" });
  }
  checkOptionalString(val.skill, `${path}.skill`, errors);
}
function producerIdentity(val) {
  return JSON.stringify([val.executor, val.name]);
}
function validateAcceptance(val, resultProducer, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be an object" });
    return;
  }
  validateProducer(val.reviewer, `${path}.reviewer`, errors);
  if (!isPlainObject(val.source_result)) {
    errors.push({ path: `${path}.source_result`, message: "Must be an object" });
    return;
  }
  const source = val.source_result;
  if (typeof source.run_id !== "string" || source.run_id.length === 0) {
    errors.push({ path: `${path}.source_result.run_id`, message: "Must be a non-empty string" });
  }
  checkOptionalString(source.stage_id, `${path}.source_result.stage_id`, errors);
  validateProducer(source.producer, `${path}.source_result.producer`, errors);
  if (isPlainObject(val.reviewer) && isPlainObject(resultProducer) && producerIdentity(val.reviewer) !== producerIdentity(resultProducer)) {
    errors.push({ path: `${path}.reviewer`, message: "Acceptance reviewer must match the result producer" });
  }
  if (isPlainObject(val.reviewer) && isPlainObject(source.producer) && producerIdentity(val.reviewer) === producerIdentity(source.producer)) {
    errors.push({ path: `${path}.reviewer`, message: "Repair producer cannot accept its own result" });
  }
}
function checkOptionalString(val, path, errors) {
  if (val !== void 0 && typeof val !== "string") {
    errors.push({ path, message: "Must be a string if present" });
  }
}
function checkOptionalNullableString(val, path, errors) {
  if (val !== void 0 && val !== null && typeof val !== "string") {
    errors.push({ path, message: "Must be a string or null if present" });
  }
}
function checkOptionalInteger(val, path, errors, minimum) {
  if (val === void 0) return;
  if (!Number.isInteger(val) || minimum !== void 0 && val < minimum) {
    errors.push({ path, message: minimum === void 0 ? "Must be an integer if present" : `Must be an integer >= ${minimum} if present` });
  }
}
function validateFinding(val, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be a non-null object" });
    return;
  }
  const f = val;
  if (typeof f.id !== "string" || f.id.length === 0) {
    errors.push({ path: `${path}.id`, message: "Must be a non-empty string" });
  }
  if (!VALID_SEVERITIES.has(String(f.severity))) {
    errors.push({ path: `${path}.severity`, message: `Must be one of block, warn, info; got ${JSON.stringify(f.severity)}` });
  }
  if (typeof f.message !== "string") {
    errors.push({ path: `${path}.message`, message: "Must be a string" });
  }
  if (f.status !== void 0 && !VALID_FINDING_STATUSES.has(String(f.status))) {
    errors.push({ path: `${path}.status`, message: `Must be one of ${[...VALID_FINDING_STATUSES].join(", ")}; got ${JSON.stringify(f.status)}` });
  }
  for (const key of ["category", "artifact_id", "evidence", "suggested_fix", "resolved_by"]) {
    checkOptionalString(f[key], `${path}.${key}`, errors);
  }
  if (f.location !== void 0) {
    if (!isPlainObject(f.location)) {
      errors.push({ path: `${path}.location`, message: "Must be an object if present" });
    } else {
      checkOptionalString(f.location.file, `${path}.location.file`, errors);
      checkOptionalInteger(f.location.line, `${path}.location.line`, errors);
      checkOptionalInteger(f.location.column, `${path}.location.column`, errors);
    }
  }
}
function validateFindingArray(val, path, errors) {
  if (!Array.isArray(val)) {
    errors.push({ path, message: "Must be an array" });
    return;
  }
  for (let i = 0; i < val.length; i++) validateFinding(val[i], `${path}[${i}]`, errors);
}
function validateReviewData(val, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be a non-null object" });
    return;
  }
  const r = val;
  if (r.source_files !== void 0) checkStringArray(r.source_files, `${path}.source_files`, errors);
  if (r.files !== void 0) checkStringArray(r.files, `${path}.files`, errors);
  if (r.target_digests !== void 0) validateTargetDigestsField(r.target_digests, `${path}.target_digests`, errors);
  if (r.findings !== void 0) validateFindingArray(r.findings, `${path}.findings`, errors);
  if (r.resolved_findings !== void 0) validateFindingArray(r.resolved_findings, `${path}.resolved_findings`, errors);
  if (r.batches !== void 0) validateBatches(r.batches, `${path}.batches`, errors);
  if (r.metrics !== void 0) validateMetrics(r.metrics, `${path}.metrics`, errors);
  if (r.repair_worker_needed !== void 0 && typeof r.repair_worker_needed !== "boolean") {
    errors.push({ path: `${path}.repair_worker_needed`, message: "Must be a boolean if present" });
  }
}
function validateBatches(val, path, errors) {
  if (!Array.isArray(val)) {
    errors.push({ path, message: "Must be an array" });
    return;
  }
  for (let i = 0; i < val.length; i++) {
    const itemPath = `${path}[${i}]`;
    const b = val[i];
    if (!isPlainObject(b)) {
      errors.push({ path: itemPath, message: "Must be an object" });
      continue;
    }
    if (typeof b.id !== "string") errors.push({ path: `${itemPath}.id`, message: "Must be a string" });
    checkStringArray(b.files, `${itemPath}.files`, errors);
    checkOptionalInteger(b.chars, `${itemPath}.chars`, errors);
  }
}
function validateMetrics(val, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be an object" });
    return;
  }
  for (const key of METRIC_FIELDS) checkOptionalInteger(val[key], `${path}.${key}`, errors, 0);
}
function validateRepairValidation(val, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be an object" });
    return;
  }
  checkOptionalString(val.command, `${path}.command`, errors);
  checkOptionalInteger(val.exit_code, `${path}.exit_code`, errors);
  checkOptionalInteger(val.findings_remaining, `${path}.findings_remaining`, errors, 0);
}
function normalizeReviewPath(rawPath) {
  return rawPath.trim().replace(/\\/g, "/").replace(/^\.\//, "");
}
function normalizeSha256Digest(raw) {
  if (typeof raw !== "string") return void 0;
  const match = SHA256_DIGEST_PATTERN.exec(raw.trim());
  return match ? `sha256:${match[1].toLowerCase()}` : void 0;
}
function validateTargetDigestsField(val, path, errors) {
  if (!isPlainObject(val)) {
    errors.push({ path, message: "Must be an object mapping file paths to SHA-256 digests" });
    return;
  }
  for (const [rawKey, rawVal] of Object.entries(val)) {
    if (!rawKey.trim()) {
      errors.push({ path, message: "Target digest path key must be non-empty" });
      continue;
    }
    if (!normalizeSha256Digest(rawVal)) {
      errors.push({
        path: `${path}[${JSON.stringify(rawKey)}]`,
        message: "Must be a valid SHA-256 digest (sha256:<64-hex> or <64-hex>)"
      });
    }
  }
}
function validateExpectedTargetDigests(obj, expectedMap, strictScopeMatch, errors) {
  if (!isPlainObject(expectedMap)) {
    errors.push({ path: "$.options.expectedTargetDigests", message: "expectedTargetDigests must be an object" });
    return;
  }
  const expectedEntries = /* @__PURE__ */ new Map();
  for (const [rawPath, rawDigest2] of Object.entries(expectedMap)) {
    const normPath = normalizeReviewPath(rawPath);
    const normDigest = normalizeSha256Digest(rawDigest2);
    if (!normPath) {
      errors.push({ path: "$.options.expectedTargetDigests", message: "Expected target path must be non-empty" });
      continue;
    }
    if (!normDigest) {
      errors.push({
        path: `$.options.expectedTargetDigests[${JSON.stringify(rawPath)}]`,
        message: "Expected digest must be a valid SHA-256 hex string"
      });
      continue;
    }
    expectedEntries.set(normPath, normDigest);
  }
  if (expectedEntries.size === 0) {
    errors.push({
      path: "$.options.expectedTargetDigests",
      message: "expectedTargetDigests must contain at least one valid target digest entry"
    });
    return;
  }
  const recorded = /* @__PURE__ */ new Map();
  if (isPlainObject(obj.review) && isPlainObject(obj.review.target_digests)) {
    for (const [rawPath, rawDigest2] of Object.entries(obj.review.target_digests)) {
      const normPath = normalizeReviewPath(rawPath);
      const normDigest = normalizeSha256Digest(rawDigest2);
      if (normPath && normDigest) {
        recorded.set(normPath, normDigest);
      }
    }
  }
  if (Array.isArray(obj.evidence)) {
    for (let i = 0; i < obj.evidence.length; i += 1) {
      const item = obj.evidence[i];
      if (!isPlainObject(item)) continue;
      if (item.type !== "reviewed-input" && item.type !== "target-digest" && item.type !== "target") continue;
      if (typeof item.path !== "string" || typeof item.result !== "string") continue;
      const normDigest = normalizeSha256Digest(item.result);
      if (!normDigest) continue;
      const normPath = normalizeReviewPath(item.path);
      if (!normPath) continue;
      const prev = recorded.get(normPath);
      if (prev && prev !== normDigest) {
        errors.push({
          path: `$.evidence[${i}].result`,
          message: `\u76EE\u6807\u6587\u4EF6 "${normPath}" \u5728 review.target_digests \u4E0E evidence \u4E2D\u8BB0\u5F55\u4E86\u4E0D\u4E00\u81F4\u7684\u6458\u8981`
        });
      } else {
        recorded.set(normPath, normDigest);
      }
    }
  }
  for (const [expectedPath, expectedDigest] of expectedEntries) {
    const actualDigest = recorded.get(expectedPath);
    if (!actualDigest) {
      errors.push({
        path: "$.review.target_digests",
        message: `\u5BA1\u9605\u7ED3\u679C\u7F3A\u5C11\u76EE\u6807\u6587\u4EF6 "${expectedPath}" \u7684 SHA-256 \u6458\u8981\u7ED1\u5B9A\uFF0C\u65E0\u6CD5\u8BC1\u660E\u9488\u5BF9\u5F53\u524D\u5FEB\u7167\u5B8C\u6210\u5BA1\u9605\uFF08\u9632\u4E32\u5355\u62E6\u622A\uFF09`
      });
    } else if (actualDigest !== expectedDigest) {
      errors.push({
        path: `$.review.target_digests[${JSON.stringify(expectedPath)}]`,
        message: `\u76EE\u6807\u6587\u4EF6 "${expectedPath}" \u6458\u8981\u4E0D\u5339\u914D\uFF1A\u671F\u671B ${expectedDigest}\uFF0C\u5BA1\u9605\u7ED3\u679C\u7ED1\u5B9A\u4E3A ${actualDigest}\uFF08\u76EE\u6807\u6587\u4EF6\u5DF2\u53D8\u66F4\u6216\u4E32\u5165\u65E7\u7248\u5BA1\u9605\u7ED3\u679C\uFF09`
      });
    }
  }
  if (strictScopeMatch) {
    for (const [recordedPath] of recorded) {
      if (!expectedEntries.has(recordedPath)) {
        errors.push({
          path: `$.review.target_digests[${JSON.stringify(recordedPath)}]`,
          message: `\u5BA1\u9605\u7ED3\u679C\u7ED1\u5B9A\u4E86\u975E\u671F\u671B\u76EE\u6807 "${recordedPath}"\uFF0C\u7591\u4F3C\u4E0E\u5176\u4ED6\u6761\u76EE\u7684\u5BA1\u9605\u7ED3\u679C\u4E32\u5355`
        });
      }
    }
    if (isPlainObject(obj.review) && Array.isArray(obj.review.files) && obj.review.files.length > 0 && obj.review.files.every((item) => typeof item === "string")) {
      const declaredFiles = new Set(obj.review.files.map(normalizeReviewPath));
      for (const [expectedPath] of expectedEntries) {
        if (!declaredFiles.has(expectedPath)) {
          errors.push({
            path: "$.review.files",
            message: `review.files [${obj.review.files.join(", ")}] \u672A\u8986\u76D6\u671F\u671B\u76EE\u6807 "${expectedPath}"\uFF0C\u7591\u4F3C\u5BA1\u9605\u5BF9\u8C61\u4E32\u5355`
          });
        }
      }
    }
  }
}
var VALID_STATUSES, VALID_DECISIONS, VALID_SEVERITIES, VALID_FINDING_STATUSES, VALID_EXECUTORS, TOP_LEVEL_FIELDS, SHA256_DIGEST_PATTERN, METRIC_FIELDS;
var init_review_result_validator = __esm({
  "src/review-result-validator.ts"() {
    "use strict";
    VALID_STATUSES = /* @__PURE__ */ new Set([
      "SUCCEEDED",
      "FAILED",
      "BLOCKED",
      "NEEDS_INPUT",
      "SKIPPED"
    ]);
    VALID_DECISIONS = /* @__PURE__ */ new Set([
      "PASS",
      "FAIL",
      "PASS_WITH_RESIDUAL_MINOR",
      "BLOCKED",
      "NEEDS_INPUT",
      "NOT_APPLICABLE"
    ]);
    VALID_SEVERITIES = /* @__PURE__ */ new Set(["block", "warn", "info"]);
    VALID_FINDING_STATUSES = /* @__PURE__ */ new Set(["open", "resolved", "accepted", "superseded"]);
    VALID_EXECUTORS = /* @__PURE__ */ new Set(["script", "worker", "agent", "manual", "cli"]);
    TOP_LEVEL_FIELDS = /* @__PURE__ */ new Set([
      "schema_version",
      "run_id",
      "stage_id",
      "attempt",
      "status",
      "decision",
      "summary",
      "outputs",
      "warnings",
      "blocking_reason",
      "degradation",
      "producer",
      "acceptance",
      "evidence",
      "review",
      "repair"
    ]);
    SHA256_DIGEST_PATTERN = /^(?:sha256:)?([A-Fa-f0-9]{64})$/;
    METRIC_FIELDS = [
      "files_reviewed",
      "files_scanned",
      "findings_count",
      "deterministic_findings_count",
      "semantic_findings_count",
      "block_count",
      "warn_count",
      "info_count",
      "resolved_count",
      "batch_count",
      "scenario_count"
    ];
  }
});

// src/contract-kernel.ts
var contract_kernel_exports = {};
__export(contract_kernel_exports, {
  CONTRACT_ERROR_CODES: () => CONTRACT_ERROR_CODES,
  ContractCatalog: () => ContractCatalog,
  ContractError: () => ContractError,
  ContractRegistry: () => ContractRegistry,
  E2E_NORMALIZER_CONFIG: () => E2E_NORMALIZER_CONFIG,
  __AjvCtor: () => __AjvCtor,
  applyProjectPolicy: () => applyProjectPolicy,
  canonicalizeForDigest: () => canonicalizeForDigest,
  computeRevisionDigest: () => computeRevisionDigest,
  failClosedValidation: () => failClosedValidation,
  isOfficialNamespace: () => isOfficialNamespace,
  loadContract: () => loadContract,
  loadContractCatalog: () => loadContractCatalog,
  loadContractsFromDirectory: () => loadContractsFromDirectory,
  normalizeE2eLegacyArtifact: () => normalizeE2eLegacyArtifact,
  normalizeToCanonical: () => normalizeToCanonical,
  runContractCli: () => runContractCli,
  setAjvConstructor: () => setAjvConstructor,
  validateContractAgainstSchema: () => validateContractAgainstSchema,
  validateNamespaceAuthority: () => validateNamespaceAuthority,
  validatePolicyCompatibility: () => validatePolicyCompatibility,
  validateRelations: () => validateRelations,
  validateSemanticMarkers: () => validateSemanticMarkers,
  verifyDigest: () => verifyDigest
});
import { createHash as createHash2 } from "crypto";
import { readFile as readFile6, readdir as readdir3 } from "fs/promises";
import { join as join12 } from "path";
import _AjvModule3 from "ajv";
function isOfficialNamespace(namespace) {
  return OFFICIAL_NAMESPACE_PATTERN.test(namespace);
}
function validateNamespaceAuthority(identity, expectedAuthority) {
  if (isOfficialNamespace(identity.namespace) && identity.authority !== OFFICIAL_AUTHORITY) {
    throw new ContractError(
      CONTRACT_ERROR_CODES.AUTHORITY_VIOLATION,
      `Namespace ${identity.namespace} requires authority "${OFFICIAL_AUTHORITY}", got "${identity.authority}"`,
      { identity, expectedAuthority: OFFICIAL_AUTHORITY }
    );
  }
  if (expectedAuthority && identity.authority !== expectedAuthority) {
    throw new ContractError(
      CONTRACT_ERROR_CODES.AUTHORITY_VIOLATION,
      `Expected authority "${expectedAuthority}", got "${identity.authority}"`,
      { identity, expectedAuthority }
    );
  }
}
function canonicalizeForDigest(rawContent) {
  try {
    const parsed = JSON.parse(rawContent);
    if (parsed.contractIdentity && typeof parsed.contractIdentity === "object") {
      const ci = { ...parsed.contractIdentity };
      delete ci.revisionDigest;
      parsed.contractIdentity = ci;
    }
    return JSON.stringify(parsed);
  } catch {
    return rawContent;
  }
}
function computeRevisionDigest(content) {
  const canonical = canonicalizeForDigest(content);
  const hash = createHash2("sha256").update(canonical, "utf-8").digest("hex");
  return `sha256:${hash}`;
}
function verifyDigest(content, expectedDigest) {
  const actualDigest = computeRevisionDigest(content);
  return actualDigest === expectedDigest;
}
function setNestedValue(obj, path, value) {
  const parts = path.split(".");
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (current[part] === void 0 || typeof current[part] !== "object" || current[part] === null) {
      current[part] = {};
    }
    current = current[part];
  }
  current[parts[parts.length - 1]] = value;
}
function matchesSchemaType(value, definition) {
  const type = definition?.type;
  if (type === "array") return Array.isArray(value);
  if (type === "object") return typeof value === "object" && value !== null && !Array.isArray(value);
  if (type === "string") return typeof value === "string";
  if (type === "number" || type === "integer") return typeof value === "number";
  if (type === "boolean") return typeof value === "boolean";
  return value !== void 0;
}
function getNestedValue(source, path) {
  let current = source;
  for (const part of path.split(".")) {
    if (typeof current !== "object" || current === null || Array.isArray(current)) return void 0;
    current = current[part];
  }
  return current;
}
function valuesEqual(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
function normalizeToCanonical(legacyData, config, contract) {
  const errors = [];
  const warnings = [];
  const legacyFieldMap = /* @__PURE__ */ new Map();
  for (const mapping of config.fieldMappings) {
    legacyFieldMap.set(mapping.legacy, mapping.canonical);
  }
  const canonical = {};
  const canonicalRoots = new Set(Object.keys(contract.schema.properties));
  const presentCanonicalRoots = /* @__PURE__ */ new Set();
  for (const root of canonicalRoots) {
    const value = legacyData[root];
    if (value !== void 0 && matchesSchemaType(value, contract.schema.properties[root])) {
      canonical[root] = structuredClone(value);
      presentCanonicalRoots.add(root);
    }
  }
  const unmappedLegacyFields = new Set(
    Object.keys(legacyData).filter((field) => !presentCanonicalRoots.has(field) && !legacyFieldMap.has(field))
  );
  let usedLegacyExpression = false;
  for (const mapping of config.fieldMappings) {
    const legacyValue = legacyData[mapping.legacy];
    const existingCanonicalValue = getNestedValue(canonical, mapping.canonical);
    if (legacyValue !== void 0 && !presentCanonicalRoots.has(mapping.legacy)) {
      usedLegacyExpression = true;
      const canonicalValue = mapping.transform ? mapping.transform(legacyValue) : legacyValue;
      if (existingCanonicalValue !== void 0) {
        if (!valuesEqual(existingCanonicalValue, canonicalValue)) {
          errors.push({
            code: CONTRACT_ERROR_CODES.CANONICAL_LEGACY_CONFLICT,
            path: `/${mapping.canonical.replaceAll(".", "/")}`,
            message: `Canonical field "${mapping.canonical}" conflicts with legacy field "${mapping.legacy}"`
          });
        }
      } else {
        setNestedValue(canonical, mapping.canonical, canonicalValue);
      }
    }
    if (mapping.required && getNestedValue(canonical, mapping.canonical) === void 0) {
      errors.push({
        code: "MISSING_REQUIRED_FIELD",
        path: `/${mapping.canonical.replaceAll(".", "/")}`,
        message: `Required canonical field "${mapping.canonical}" missing (legacy: "${mapping.legacy}")`
      });
    }
  }
  for (const field of unmappedLegacyFields) {
    errors.push({
      code: "LOSSY_NORMALIZATION",
      path: field,
      message: `Legacy field "${field}" not mapped to canonical form \u2014 would be lost`
    });
  }
  if (config.validate) {
    const validationErrors = config.validate(canonical);
    for (const error of validationErrors) {
      errors.push({
        code: "VALIDATION_FAILED",
        path: "",
        message: error
      });
    }
  }
  if (errors.length > 0) {
    return { success: false, errors, warnings };
  }
  const schemaResult = validateContractAgainstSchema(canonical, contract);
  if (!schemaResult.valid) {
    return {
      success: false,
      errors: schemaResult.errors.map((e) => ({
        code: "SCHEMA_VALIDATION_FAILED",
        path: e.split(":")[0]?.trim() ?? "",
        message: e
      })),
      warnings
    };
  }
  if (Array.isArray(canonical.relations)) {
    const relationResult = validateRelations(canonical.relations, contract);
    if (!relationResult.valid) {
      return {
        success: false,
        errors: relationResult.issues.map((i) => ({
          code: i.code,
          path: i.path,
          message: i.message
        })),
        warnings
      };
    }
  }
  const sourceRevision = usedLegacyExpression ? "legacy" : "canonical";
  return {
    success: true,
    ir: {
      type: contract.identity.major.split(".")[1]?.split("@")[0] ?? "unknown",
      id: String(canonical.metadata?.id ?? canonical["id"] ?? ""),
      contractMajor: contract.identity.major,
      contractDigest: contract.identity.revisionDigest,
      canonical,
      sourceRevision,
      warnings
    },
    errors: [],
    warnings
  };
}
function resolvePropertyPath(schema, fieldPath) {
  const parts = fieldPath.split(".");
  let current = schema.properties;
  for (const part of parts) {
    if (!current || typeof current !== "object") return void 0;
    const propDef = current[part];
    if (!propDef) return void 0;
    if (parts.indexOf(part) < parts.length - 1) {
      current = propDef.properties;
    } else {
      return propDef;
    }
  }
  return void 0;
}
function validatePolicyCompatibility(policy, baseContract) {
  const errors = [];
  const warnings = [];
  if (policy.baseContractMajor !== baseContract.identity.major) {
    errors.push(
      `POLICY_INCOMPATIBLE: Policy references ${policy.baseContractMajor}, but base contract is ${baseContract.identity.major}`
    );
    return { compatible: false, errors, warnings };
  }
  const schema = baseContract.schema;
  if (policy.additionalRequired) {
    for (const field of policy.additionalRequired) {
      const propDef = resolvePropertyPath(schema, field);
      if (!propDef) {
        errors.push(`POLICY_INCOMPATIBLE: Policy requires field "${field}" which does not exist in base contract`);
      }
    }
  }
  if (policy.restrictedEnums) {
    for (const [field, values] of Object.entries(policy.restrictedEnums)) {
      const baseProperty = resolvePropertyPath(schema, field);
      if (!baseProperty) {
        errors.push(`POLICY_INCOMPATIBLE: Policy restricts enum for field "${field}" which does not exist in base contract`);
        continue;
      }
      if (!Array.isArray(baseProperty.enum)) {
        errors.push(`POLICY_INCOMPATIBLE: Field "${field}" is not an enum in base contract \u2014 cannot restrict`);
        continue;
      }
      for (const value of values) {
        if (!baseProperty.enum.includes(value)) {
          errors.push(`POLICY_INCOMPATIBLE: Policy enum value "${String(value)}" for field "${field}" not in base contract enum [${baseProperty.enum.join(", ")}]`);
        }
      }
    }
  }
  if (policy.minCardinality) {
    for (const [field, min] of Object.entries(policy.minCardinality)) {
      if (!Number.isFinite(min) || min < 0 || !Number.isInteger(min)) {
        errors.push(`POLICY_INCOMPATIBLE: Policy min cardinality for "${field}" must be a non-negative integer, got ${min}`);
        continue;
      }
      const baseProperty = resolvePropertyPath(schema, field);
      if (!baseProperty) {
        errors.push(`POLICY_INCOMPATIBLE: Policy sets min cardinality for field "${field}" which does not exist in base contract`);
        continue;
      }
      const baseMin = baseProperty.type === "array" ? baseProperty.minItems : baseProperty.minimum;
      if (baseMin !== void 0 && min < baseMin) {
        errors.push(`POLICY_INCOMPATIBLE: Policy min cardinality ${min} for field "${field}" loosens base ${baseProperty.type === "array" ? "minItems" : "minimum"}=${baseMin}`);
      }
    }
  }
  if (policy.maxCardinality) {
    for (const [field, max] of Object.entries(policy.maxCardinality)) {
      if (!Number.isFinite(max) || max < 0 || !Number.isInteger(max)) {
        errors.push(`POLICY_INCOMPATIBLE: Policy max cardinality for "${field}" must be a non-negative integer, got ${max}`);
        continue;
      }
      const baseProperty = resolvePropertyPath(schema, field);
      if (!baseProperty) {
        errors.push(`POLICY_INCOMPATIBLE: Policy sets max cardinality for field "${field}" which does not exist in base contract`);
        continue;
      }
      const baseMax = baseProperty.type === "array" ? baseProperty.maxItems : baseProperty.maximum;
      if (baseMax !== void 0 && max > baseMax) {
        errors.push(`POLICY_INCOMPATIBLE: Policy max cardinality ${max} for field "${field}" loosens base ${baseProperty.type === "array" ? "maxItems" : "maximum"}=${baseMax}`);
      }
    }
  }
  if (policy.constraints && Object.keys(policy.constraints).length > 0) {
    for (const key of Object.keys(policy.constraints)) {
      errors.push(`POLICY_INCOMPATIBLE: Constraint "${key}" is not implemented \u2014 rejected as unvalidated escape hatch`);
    }
  }
  return {
    compatible: errors.length === 0,
    errors,
    warnings
  };
}
function applyProjectPolicy(policy, baseContract) {
  const compatibility = validatePolicyCompatibility(policy, baseContract);
  if (!compatibility.compatible) {
    return {
      success: false,
      errors: compatibility.errors,
      warnings: compatibility.warnings
    };
  }
  const effectiveSchema = JSON.parse(JSON.stringify(baseContract.schema));
  if (policy.additionalRequired) {
    for (const fieldPath of policy.additionalRequired) {
      const parts = fieldPath.split(".");
      let parentSchema = effectiveSchema;
      for (let i = 0; i < parts.length - 1; i++) {
        parentSchema = parentSchema.properties?.[parts[i]];
      }
      const requiredField = parts[parts.length - 1];
      if (!Array.isArray(parentSchema.required)) parentSchema.required = [];
      if (!parentSchema.required.includes(requiredField)) {
        parentSchema.required.push(requiredField);
      }
    }
  }
  if (policy.restrictedEnums) {
    for (const [fieldPath, values] of Object.entries(policy.restrictedEnums)) {
      const propDef = resolvePropertyPath(effectiveSchema, fieldPath);
      if (propDef && Array.isArray(propDef.enum)) {
        propDef.enum = propDef.enum.filter((v) => values.includes(v));
      }
    }
  }
  if (policy.minCardinality) {
    for (const [fieldPath, min] of Object.entries(policy.minCardinality)) {
      const propDef = resolvePropertyPath(effectiveSchema, fieldPath);
      if (propDef) {
        if (propDef.type === "array") {
          propDef.minItems = min;
        } else {
          propDef.minimum = min;
        }
      }
    }
  }
  if (policy.maxCardinality) {
    for (const [fieldPath, max] of Object.entries(policy.maxCardinality)) {
      const propDef = resolvePropertyPath(effectiveSchema, fieldPath);
      if (propDef) {
        if (propDef.type === "array") {
          propDef.maxItems = max;
        } else {
          propDef.maximum = max;
        }
      }
    }
  }
  effectiveSchema.contractIdentity = {
    ...baseContract.identity,
    revisionDigest: ""
    // Placeholder — will be computed below
  };
  const effectiveDigest = computeRevisionDigest(JSON.stringify(effectiveSchema));
  effectiveSchema.contractIdentity.revisionDigest = effectiveDigest;
  const effectiveIdentity = {
    ...baseContract.identity,
    revisionDigest: effectiveDigest
  };
  effectiveSchema.contractIdentity = effectiveIdentity;
  const effectiveRawContent = JSON.stringify(effectiveSchema);
  const effectiveContract = {
    identity: effectiveIdentity,
    schema: effectiveSchema,
    rawContent: effectiveRawContent
  };
  return {
    success: true,
    effectiveContract,
    errors: [],
    warnings: compatibility.warnings
  };
}
async function loadContract(contractPath, options) {
  const rawContent = await readFile6(contractPath, "utf-8");
  let schema;
  try {
    schema = JSON.parse(rawContent);
  } catch (error) {
    throw new ContractError(
      CONTRACT_ERROR_CODES.INVALID_IDENTITY,
      `Failed to parse contract JSON: ${error.message}`,
      { path: contractPath }
    );
  }
  if (!schema.contractIdentity) {
    throw new ContractError(
      CONTRACT_ERROR_CODES.INVALID_IDENTITY,
      "Contract missing contractIdentity",
      { path: contractPath }
    );
  }
  const identity = schema.contractIdentity;
  if (!identity.major || !identity.authority || !identity.namespace) {
    throw new ContractError(
      CONTRACT_ERROR_CODES.INVALID_IDENTITY,
      "Contract identity missing required fields (major, authority, namespace)",
      { identity }
    );
  }
  if (options?.expectedAuthority) {
    validateNamespaceAuthority(identity, options.expectedAuthority);
  } else {
    validateNamespaceAuthority(identity);
  }
  const computedDigest = computeRevisionDigest(rawContent);
  if (identity.revisionDigest && identity.revisionDigest !== computedDigest) {
    throw new ContractError(
      CONTRACT_ERROR_CODES.DIGEST_MISMATCH,
      `Contract digest mismatch: declared ${identity.revisionDigest}, computed ${computedDigest}`,
      { identity, computedDigest }
    );
  }
  identity.revisionDigest = computedDigest;
  return {
    identity,
    schema,
    rawContent
  };
}
async function loadContractsFromDirectory(contractsDir, options) {
  const contracts = [];
  const entries = await readdir3(contractsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const schemaPath = join12(contractsDir, entry.name, "schema.json");
      const contract = await loadContract(schemaPath, options);
      contracts.push(contract);
    }
  }
  return contracts;
}
function getValidator(schema) {
  const key = `${schema.$id || "default"}#${computeRevisionDigest(JSON.stringify(schema))}`;
  if (!_validatorCache.has(key)) {
    const AjvCtor = _AjvModule3;
    const ajv = new AjvCtor({ allErrors: true, strict: false });
    _validatorCache.set(key, ajv.compile(schema));
  }
  return _validatorCache.get(key);
}
function validateContractAgainstSchema(data, contract) {
  const validate = getValidator(contract.schema);
  const valid = validate(data);
  if (valid) {
    return { valid: true, errors: [] };
  }
  const errors = (validate.errors ?? []).map(
    (err) => `${err.instancePath || "/"}: ${err.message ?? "validation error"}`
  );
  return { valid: false, errors };
}
function validateRelations(relations, contract) {
  const issues = [];
  const relationRules = contract.identity.relationRules;
  if (!relationRules) {
    issues.push({
      code: "RELATION_RULES_MISSING",
      path: "/contractIdentity/relationRules",
      message: "Contract does not define relation rules \u2014 cannot validate relations"
    });
    return { valid: false, issues };
  }
  const relationsByKind = /* @__PURE__ */ new Map();
  for (const relation of relations) {
    const kind = relation.kind;
    if (!relationsByKind.has(kind)) {
      relationsByKind.set(kind, []);
    }
    relationsByKind.get(kind).push(relation);
  }
  for (let i = 0; i < relations.length; i++) {
    const relation = relations[i];
    const kind = relation.kind;
    const targetType = relation.target_type;
    const path = `/relations/${i}`;
    if (!relationRules[kind]) {
      issues.push({
        code: "RELATION_INVALID_KIND",
        path: `${path}/kind`,
        message: `Relation kind "${kind}" is not allowed by contract rules`
      });
      continue;
    }
    const rule = relationRules[kind];
    if (!rule.allowedTargetTypes.includes(targetType)) {
      issues.push({
        code: "RELATION_INVALID_TARGET_TYPE",
        path: `${path}/target_type`,
        message: `Target type "${targetType}" is not allowed for relation kind "${kind}". Allowed: ${rule.allowedTargetTypes.join(", ")}`
      });
    }
    const hasAnchor = relation.anchor !== void 0 && relation.anchor !== "";
    if (rule.anchorPolicy === "required" && !hasAnchor) {
      issues.push({
        code: "RELATION_MISSING_ANCHOR",
        path: `${path}/anchor`,
        message: `Relation kind "${kind}" requires an anchor`
      });
    } else if (rule.anchorPolicy === "forbidden" && hasAnchor) {
      issues.push({
        code: "RELATION_FORBIDDEN_ANCHOR",
        path: `${path}/anchor`,
        message: `Relation kind "${kind}" forbids anchors`
      });
    }
  }
  for (const [kind, rule] of Object.entries(relationRules)) {
    const count = relationsByKind.get(kind)?.length ?? 0;
    if (count < rule.min) {
      issues.push({
        code: "RELATION_BELOW_MIN",
        path: "/relations",
        message: `Relation kind "${kind}" has ${count} instances, minimum is ${rule.min}`
      });
    }
    if (count > rule.max) {
      issues.push({
        code: "RELATION_ABOVE_MAX",
        path: "/relations",
        message: `Relation kind "${kind}" has ${count} instances, maximum is ${rule.max}`
      });
    }
  }
  return {
    valid: issues.length === 0,
    issues
  };
}
function validateSemanticMarkers(markdownContent, contract) {
  const errors = [];
  const semanticMarkers = contract.identity.semanticMarkers;
  if (!semanticMarkers) {
    return { valid: true, errors: [] };
  }
  const markerRegex = /<!--\s*marker:\s*([a-zA-Z0-9_-]+)\s*-->/g;
  const foundMarkers = /* @__PURE__ */ new Map();
  let match;
  while ((match = markerRegex.exec(markdownContent)) !== null) {
    const markerName = match[1];
    foundMarkers.set(markerName, (foundMarkers.get(markerName) ?? 0) + 1);
  }
  for (const [markerName, markerDef] of Object.entries(semanticMarkers)) {
    if (markerDef.required && !foundMarkers.has(markerDef.markdownMarker)) {
      errors.push(`MARKER_MISSING: Required semantic marker "${markerDef.markdownMarker}" not found in Markdown content`);
    }
  }
  for (const [markerName, count] of foundMarkers.entries()) {
    if (count > 1) {
      errors.push(`MARKER_DUPLICATE: Semantic marker "${markerName}" appears ${count} times, must be unique`);
    }
  }
  const knownMarkers = new Set(Object.values(semanticMarkers).map((m) => m.markdownMarker));
  for (const markerName of foundMarkers.keys()) {
    if (!knownMarkers.has(markerName)) {
      errors.push(`MARKER_UNKNOWN: Unknown semantic marker "${markerName}" not defined in contract`);
    }
  }
  return {
    valid: errors.length === 0,
    errors
  };
}
function failClosedValidation() {
  return {
    valid: false,
    errors: ["/: Schema validator unavailable \u2014 fail-closed rejection"]
  };
}
function setAjvConstructor(_ctor) {
}
function normalizeE2eLegacyArtifact(legacyData, contract) {
  return normalizeToCanonical(legacyData, E2E_NORMALIZER_CONFIG, contract);
}
async function loadContractCatalog(contractsDir, options) {
  const catalog = new ContractCatalog();
  const contracts = await loadContractsFromDirectory(contractsDir, options);
  for (const contract of contracts) {
    catalog.add(contract);
  }
  return catalog;
}
async function runContractCli(args, io) {
  const { runCli: runCli2 } = await Promise.resolve().then(() => (init_cli(), cli_exports));
  return runCli2(args, io);
}
var CONTRACT_ERROR_CODES, ContractError, OFFICIAL_AUTHORITY, OFFICIAL_NAMESPACE_PATTERN, ContractRegistry, _validatorCache, __AjvCtor, E2E_NORMALIZER_CONFIG, ContractCatalog;
var init_contract_kernel = __esm({
  "src/contract-kernel.ts"() {
    "use strict";
    CONTRACT_ERROR_CODES = {
      /** Contract identity not found */
      CONTRACT_NOT_FOUND: "CONTRACT_NOT_FOUND",
      /** Invalid contract identity format */
      INVALID_IDENTITY: "INVALID_IDENTITY",
      /** Revision digest mismatch */
      DIGEST_MISMATCH: "DIGEST_MISMATCH",
      /** Duplicate contract identity */
      DUPLICATE_IDENTITY: "DUPLICATE_IDENTITY",
      /** Multiple active write contracts for same type */
      MULTIPLE_ACTIVE_WRITE: "MULTIPLE_ACTIVE_WRITE",
      /** Unknown authority namespace */
      UNKNOWN_AUTHORITY: "UNKNOWN_AUTHORITY",
      /** Namespace authority violation */
      AUTHORITY_VIOLATION: "AUTHORITY_VIOLATION",
      /** Schema validation failed */
      SCHEMA_VALIDATION_FAILED: "SCHEMA_VALIDATION_FAILED",
      /** Canonical IR normalization failed */
      NORMALIZATION_FAILED: "NORMALIZATION_FAILED",
      /** Policy compatibility check failed */
      POLICY_INCOMPATIBLE: "POLICY_INCOMPATIBLE",
      /** Legacy revision cannot be normalized */
      LEGACY_NORMALIZATION_FAILED: "LEGACY_NORMALIZATION_FAILED",
      /** Canonical and legacy conflict */
      CANONICAL_LEGACY_CONFLICT: "CANONICAL_LEGACY_CONFLICT",
      /** Relation rule violation */
      RELATION_RULE_VIOLATION: "RELATION_RULE_VIOLATION",
      /** Relation rules missing in contract (fail closed) */
      RELATION_RULES_MISSING: "RELATION_RULES_MISSING",
      /** Ambiguous revision — multiple revisions found, no unique active write */
      AMBIGUOUS_REVISION: "AMBIGUOUS_REVISION",
      /** Invalid relation kind */
      RELATION_INVALID_KIND: "RELATION_INVALID_KIND",
      /** Invalid relation target type */
      RELATION_INVALID_TARGET_TYPE: "RELATION_INVALID_TARGET_TYPE",
      /** Relation below minimum cardinality */
      RELATION_BELOW_MIN: "RELATION_BELOW_MIN",
      /** Relation above maximum cardinality */
      RELATION_ABOVE_MAX: "RELATION_ABOVE_MAX",
      /** Missing required anchor */
      RELATION_MISSING_ANCHOR: "RELATION_MISSING_ANCHOR",
      /** Forbidden anchor present */
      RELATION_FORBIDDEN_ANCHOR: "RELATION_FORBIDDEN_ANCHOR",
      /** Missing required semantic marker */
      MARKER_MISSING: "MARKER_MISSING",
      /** Duplicate semantic marker */
      MARKER_DUPLICATE: "MARKER_DUPLICATE",
      /** Unknown semantic marker */
      MARKER_UNKNOWN: "MARKER_UNKNOWN"
    };
    ContractError = class extends Error {
      constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = "ContractError";
      }
      code;
      details;
    };
    OFFICIAL_AUTHORITY = "artifact";
    OFFICIAL_NAMESPACE_PATTERN = /^artifact(?:\.|$)/;
    ContractRegistry = class {
      contracts = /* @__PURE__ */ new Map();
      typeToActiveWrite = /* @__PURE__ */ new Map();
      majorToContracts = /* @__PURE__ */ new Map();
      /**
       * Register a contract
       * @throws ContractError if duplicate identity or multiple active write contracts
       */
      register(contract, options) {
        const major = contract.identity.major;
        const digest = contract.identity.revisionDigest;
        const key = `${major}@${digest}`;
        const isActive = options?.isActive ?? true;
        const isWriteTarget = options?.isWriteTarget ?? true;
        if (this.contracts.has(key)) {
          throw new ContractError(
            CONTRACT_ERROR_CODES.DUPLICATE_IDENTITY,
            `Contract ${key} already registered`,
            { identity: contract.identity }
          );
        }
        if (isActive && isWriteTarget) {
          const type = major.split("@")[0];
          if (this.typeToActiveWrite.has(type)) {
            throw new ContractError(
              CONTRACT_ERROR_CODES.MULTIPLE_ACTIVE_WRITE,
              `Type ${type} already has active write contract: ${this.typeToActiveWrite.get(type)}`,
              { identity: contract.identity, existing: this.typeToActiveWrite.get(type) }
            );
          }
          this.typeToActiveWrite.set(type, key);
        }
        this.contracts.set(key, {
          contract,
          isActive,
          isWriteTarget,
          loadedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
        if (!this.majorToContracts.has(major)) {
          this.majorToContracts.set(major, /* @__PURE__ */ new Set());
        }
        this.majorToContracts.get(major).add(key);
      }
      /**
       * Resolve by major identity. Multiple revisions require a unique active write
       * revision; insertion order is never a resolution policy.
       */
      get(major) {
        const keys = this.majorToContracts.get(major);
        if (!keys || keys.size === 0) return void 0;
        if (keys.size === 1) {
          const onlyKey = keys.values().next().value;
          return onlyKey ? this.contracts.get(onlyKey)?.contract : void 0;
        }
        const type = major.split("@")[0];
        const activeWriteKey = this.typeToActiveWrite.get(type);
        if (activeWriteKey && keys.has(activeWriteKey)) {
          return this.contracts.get(activeWriteKey)?.contract;
        }
        throw new ContractError(
          CONTRACT_ERROR_CODES.AMBIGUOUS_REVISION,
          `Multiple revisions found for ${major} with no unique active write \u2014 specify digest`,
          {
            major,
            availableDigests: Array.from(keys).map((key) => this.contracts.get(key)?.contract.identity.revisionDigest).filter((digest) => Boolean(digest))
          }
        );
      }
      /**
       * Get contract by major identity and digest
       */
      getByMajorAndDigest(major, digest) {
        const key = `${major}@${digest}`;
        return this.contracts.get(key)?.contract;
      }
      /**
       * Get all contracts for a major identity
       */
      getByMajor(major) {
        const keys = this.majorToContracts.get(major);
        if (!keys) return [];
        return Array.from(keys).map((key) => this.contracts.get(key)?.contract).filter((c) => c !== void 0);
      }
      /**
       * Get active write contract for a type
       */
      getActiveWriteContract(typePrefix) {
        const key = this.typeToActiveWrite.get(typePrefix);
        return key ? this.contracts.get(key)?.contract : void 0;
      }
      /**
       * List all registered contracts
       */
      list() {
        return Array.from(this.contracts.values());
      }
      /**
       * Check if a contract is registered by major identity
       */
      has(major) {
        const keys = this.majorToContracts.get(major);
        return keys !== void 0 && keys.size > 0;
      }
      /**
       * Check if a contract is registered by major identity and digest
       */
      hasByMajorAndDigest(major, digest) {
        const key = `${major}@${digest}`;
        return this.contracts.has(key);
      }
    };
    _validatorCache = /* @__PURE__ */ new Map();
    __AjvCtor = null;
    E2E_NORMALIZER_CONFIG = {
      contractMajor: "artifact.e2e-test@1",
      fieldMappings: [
        { legacy: "id", canonical: "metadata.id", required: true },
        { legacy: "title", canonical: "metadata.title", required: true },
        { legacy: "status", canonical: "metadata.status", required: true },
        { legacy: "test_batch", canonical: "metadata.test_batch" },
        { legacy: "scope", canonical: "scope.business_goal", transform: (v) => String(v) },
        { legacy: "actors", canonical: "scope.actors", transform: (v) => Array.isArray(v) ? v : [v] },
        { legacy: "system_boundaries", canonical: "system_boundary.components", transform: (v) => Array.isArray(v) ? v : [v] },
        { legacy: "test_cases", canonical: "test_cases", required: true },
        { legacy: "relations", canonical: "relations" },
        // Map legacy coverage fields if present
        { legacy: "ac_coverage", canonical: "coverage.ac_coverage" },
        { legacy: "related_scenarios", canonical: "coverage.related_scenarios" },
        // Map legacy environment fields if present
        { legacy: "topology", canonical: "environment_data.topology" },
        { legacy: "fixtures", canonical: "environment_data.fixtures" },
        { legacy: "isolation_strategy", canonical: "environment_data.isolation_strategy" },
        // Map legacy evidence fields if present
        { legacy: "required_artifacts", canonical: "evidence_contract.required_artifacts" },
        { legacy: "runner_binding", canonical: "evidence_contract.runner_binding" }
      ],
      validate: (canonical) => {
        const errors = [];
        if (!canonical.metadata || typeof canonical.metadata !== "object") {
          errors.push("metadata must be an object");
        }
        if (!canonical.scope || typeof canonical.scope !== "object") {
          errors.push("scope must be an object");
        }
        if (!canonical.system_boundary || typeof canonical.system_boundary !== "object") {
          errors.push("system_boundary must be an object");
        }
        if (!Array.isArray(canonical.test_cases) || canonical.test_cases.length === 0) {
          errors.push("test_cases must be a non-empty array");
        }
        if (Array.isArray(canonical.test_cases)) {
          for (let i = 0; i < canonical.test_cases.length; i++) {
            const tc = canonical.test_cases[i];
            if (!Array.isArray(tc.trace_targets) || tc.trace_targets.length === 0) {
              errors.push(`test_cases[${i}].trace_targets must be a non-empty array`);
            }
          }
        }
        return errors;
      }
    };
    ContractCatalog = class {
      contracts = /* @__PURE__ */ new Map();
      majorToContracts = /* @__PURE__ */ new Map();
      majorToActiveWrite = /* @__PURE__ */ new Map();
      /**
       * Add a contract to the catalog
       * @throws ContractError if duplicate identity
       */
      add(contract, options) {
        const major = contract.identity.major;
        const digest = contract.identity.revisionDigest;
        const key = `${major}@${digest}`;
        const isActive = options?.isActive ?? true;
        const isWriteTarget = options?.isWriteTarget ?? true;
        if (this.contracts.has(key)) {
          throw new ContractError(
            CONTRACT_ERROR_CODES.DUPLICATE_IDENTITY,
            `Contract ${key} already in catalog`,
            { identity: contract.identity }
          );
        }
        this.contracts.set(key, contract);
        if (!this.majorToContracts.has(major)) {
          this.majorToContracts.set(major, /* @__PURE__ */ new Set());
        }
        this.majorToContracts.get(major).add(key);
        if (isActive && isWriteTarget) {
          const existingActive = this.majorToActiveWrite.get(major);
          if (existingActive && existingActive !== key) {
            this.contracts.delete(key);
            this.majorToContracts.get(major)?.delete(key);
            throw new ContractError(
              CONTRACT_ERROR_CODES.MULTIPLE_ACTIVE_WRITE,
              `Major ${major} already has active write revision`,
              { major, existing: existingActive, attempted: key }
            );
          }
          this.majorToActiveWrite.set(major, key);
        }
      }
      /**
       * Resolve a contract by major identity.
       * - 0 entries: returns undefined
       * - 1 entry: returns it
       * - multiple: if there's a unique active write, returns it; otherwise throws AMBIGUOUS_REVISION
       */
      resolve(major) {
        const keys = this.majorToContracts.get(major);
        if (!keys || keys.size === 0) return void 0;
        if (keys.size === 1) {
          const firstKey = keys.values().next().value;
          return firstKey ? this.contracts.get(firstKey) : void 0;
        }
        const activeWriteKey = this.majorToActiveWrite.get(major);
        if (activeWriteKey) {
          return this.contracts.get(activeWriteKey);
        }
        throw new ContractError(
          CONTRACT_ERROR_CODES.AMBIGUOUS_REVISION,
          `Multiple revisions found for ${major} with no unique active write \u2014 specify digest`,
          {
            major,
            availableDigests: Array.from(keys).map((key) => this.contracts.get(key)?.identity.revisionDigest).filter((digest) => Boolean(digest))
          }
        );
      }
      /**
       * Resolve a contract by major identity and exact digest
       */
      resolveByDigest(major, digest) {
        const key = `${major}@${digest}`;
        return this.contracts.get(key);
      }
      /**
       * List all catalog entries (all revisions)
       */
      list() {
        return Array.from(this.contracts.values()).map((contract) => ({
          identity: contract.identity,
          contract
        }));
      }
      /**
       * Get catalog as JSON-serializable object (all revisions)
       */
      toJSON() {
        return {
          contracts: this.list().map((entry) => ({
            major: entry.identity.major,
            authority: entry.identity.authority,
            namespace: entry.identity.namespace,
            revisionDigest: entry.identity.revisionDigest
          }))
        };
      }
    };
  }
});

// src/restructure-software.ts
function lineStarts(raw) {
  const starts = [0];
  const buffer = Buffer.from(raw, "utf8");
  for (let index = 0; index < buffer.length; index += 1) {
    if (buffer[index] === 10) starts.push(index + 1);
  }
  return starts;
}
function markdownCodeLineMask(lines) {
  const result = new Array(lines.length).fill(false);
  let fence;
  lines.forEach((line, index) => {
    if (fence) {
      result[index] = true;
      const closing = /^ {0,3}(`+|~+)[ \t]*\r?$/.exec(line);
      if (closing && closing[1][0] === fence.marker && closing[1].length >= fence.length) fence = void 0;
      return;
    }
    const opening = /^ {0,3}(`{3,}|~{3,})(.*)\r?$/.exec(line);
    if (opening) {
      result[index] = true;
      fence = { marker: opening[1][0], length: opening[1].length };
      return;
    }
    if (/^(?: {4,}| {0,3}\t)/.test(line)) result[index] = true;
  });
  return result;
}
function markdownRecordHeadings(raw, type) {
  const lines = raw.split("\n");
  const masked = markdownCodeLineMask(lines);
  const pattern = type === "scenario" ? /^#{2,3}\s+(S-\d+[a-z]?)\s*[:：]/ : type === "e2e_test" ? /^#{2,3}\s+(TC-\d+[a-z]?)\s*[:：]?/ : void 0;
  if (!pattern) return [];
  return lines.flatMap((line, index) => {
    if (masked[index]) return [];
    const match = pattern.exec(line.replace(/\r$/, ""));
    return match ? [{ id: match[1], line: index + 1 }] : [];
  });
}
function locateSoftwareRecord(raw, node, nodesInFile) {
  const byteLength = Buffer.byteLength(raw, "utf8");
  if (node.type === "feature") return { range: { startByte: 0, endByte: byteLength }, blockers: [] };
  if (node.type !== "scenario" && node.type !== "e2e_test") {
    return {
      blockers: [{
        code: "UNSUPPORTED_RECORD_BOUNDARY",
        message: `\u9996\u8F6E\u4E0D\u652F\u6301 ${node.type} \u7684\u8BB0\u5F55\u8FB9\u754C\u7F16\u8BD1`,
        path: node.path,
        line: node.line
      }]
    };
  }
  const headings = markdownRecordHeadings(raw, node.type);
  const expectedId = node.type === "e2e_test" ? String(node.attrs?.testCaseId ?? "") : node.code;
  const heading = headings.find((item) => item.id === expectedId && item.line === node.line);
  const graphRecords = nodesInFile.filter((item) => item.type === node.type && item.attrs?.fileLevelOnly !== true);
  const graphLocations = new Set(graphRecords.map((item) => `${item.type === "e2e_test" ? String(item.attrs?.testCaseId ?? "") : item.code}:${item.line}`));
  const headingLocations = new Set(headings.map((item) => `${item.id}:${item.line}`));
  const inconsistent = graphLocations.size !== headingLocations.size || [...graphLocations].some((item) => !headingLocations.has(item));
  if (inconsistent) {
    return {
      blockers: [{
        code: node.type === "e2e_test" ? "E2E_BOUNDARY_INCONSISTENT" : "RECORD_BOUNDARY_INCONSISTENT",
        message: "\u4EE3\u7801\u56F4\u680F\u611F\u77E5\u7684\u8BB0\u5F55\u8FB9\u754C\u4E0E\u73B0\u6709\u56FE\u89E3\u6790\u7ED3\u679C\u4E0D\u4E00\u81F4\uFF1B\u5FC5\u987B\u5148\u7EDF\u4E00\u89E3\u6790\u8D23\u4EFB",
        path: node.path,
        line: node.line
      }]
    };
  }
  if (!heading) {
    return {
      blockers: [{
        code: "RECORD_BOUNDARY_MISSING",
        message: `\u65E0\u6CD5\u5B9A\u4F4D ${node.uid} \u7684\u6B63\u6587\u8FB9\u754C`,
        path: node.path,
        line: node.line
      }]
    };
  }
  const starts = lineStarts(raw);
  const nextLine = headings.find((item) => item.line > heading.line)?.line;
  return {
    range: {
      startByte: starts[heading.line - 1] ?? 0,
      endByte: nextLine ? starts[nextLine - 1] ?? byteLength : byteLength
    },
    blockers: []
  };
}
function replaceSoftwareHeader(raw, header) {
  const match = /^---(?:\r?\n)[\s\S]*?(?:\r?\n)---(?:\r?\n)?/.exec(raw);
  const normalized = header.length > 0 && !/\r?\n$/.test(header) ? `${header}
` : header;
  return match ? `${normalized}${raw.slice(match[0].length)}` : `${normalized}${raw}`;
}
var init_restructure_software = __esm({
  "src/restructure-software.ts"() {
    "use strict";
  }
});

// src/restructure-file-set.ts
import { createHash as createHash3 } from "crypto";
import { chmod, lstat as lstat3, mkdir as mkdir5, realpath, statfs } from "fs/promises";
import { join as join13, resolve as resolve10 } from "path";
async function loadFoundationModule() {
  return await import(FOUNDATION_PACKAGE_NAME);
}
async function loadContractsModule() {
  return await import(CONTRACTS_PACKAGE_NAME2);
}
async function verifyMechanismResult(result) {
  if (typeof result !== "object" || result === null || Array.isArray(result)) {
    return failure("MECHANISM_RESULT_INVALID", "applyFileSet returned no concrete result object");
  }
  let contracts;
  let registration;
  try {
    contracts = await loadContractsModule();
    registration = contracts.findSchemaByObject(FILE_SET_RESULT_OBJECT);
  } catch (cause) {
    return failure("MECHANISM_RESULT_UNVERIFIABLE", `The published ${FILE_SET_RESULT_OBJECT} schema cannot be loaded: ${cause.message}`);
  }
  if (registration === null) {
    return failure("MECHANISM_RESULT_UNVERIFIABLE", `The published contracts package no longer registers ${FILE_SET_RESULT_OBJECT}`);
  }
  const verdict = contracts.validateDocument(result, {
    schemaId: registration.$id,
    dialect: registration.dialect,
    policy: "strict"
  });
  if (!verdict.valid) {
    return failure(
      "MECHANISM_RESULT_INVALID",
      `The mechanism result is not a valid ${FILE_SET_RESULT_OBJECT} document (${verdict.errorCode ?? "invalid"})`,
      { schemaId: registration.$id, errorCode: verdict.errorCode ?? null, errors: verdict.errors ?? [] }
    );
  }
  return { ok: true, data: result };
}
function failure(code, message, details) {
  return { ok: false, error: { code, message, ...details === void 0 ? {} : { details } } };
}
function candidateBytes(content) {
  return Buffer.from(content ?? "", "utf8");
}
function candidateByteDigest(content) {
  return createHash3("sha256").update(candidateBytes(content)).digest("hex");
}
function rawDigest(value, path) {
  if (typeof value !== "string" || !value.startsWith(DIGEST_PREFIX)) {
    throw new Error(`${path} does not carry a ${DIGEST_PREFIX}<hex> digest`);
  }
  const raw = value.slice(DIGEST_PREFIX.length);
  if (!RAW_SHA256_PATTERN.test(raw)) {
    throw new Error(`${path} digest is not 64 lowercase hexadecimal characters`);
  }
  return raw;
}
async function resolveRealRoot(root) {
  let canonical;
  try {
    canonical = await realpath(resolve10(root));
  } catch (cause) {
    return failure("ROOT_INVALID", `Project root cannot be resolved: ${cause.message}`);
  }
  let info;
  try {
    info = await lstat3(canonical);
  } catch (cause) {
    return failure("ROOT_INVALID", `Project root cannot be inspected: ${cause.message}`);
  }
  if (info.isSymbolicLink() || !info.isDirectory()) {
    return failure("ROOT_INVALID", `Project root must be one real directory: ${canonical}`);
  }
  return { ok: true, data: canonical };
}
async function qualifyRestructureMechanism(root) {
  if (process.platform !== RESTRUCTURE_QUALIFIED_PLATFORM || process.arch !== RESTRUCTURE_QUALIFIED_ARCH) {
    return failure(
      "APPLY_ENVIRONMENT_UNSUPPORTED",
      `Real apply is qualified only on ${RESTRUCTURE_QUALIFIED_PLATFORM}/${RESTRUCTURE_QUALIFIED_ARCH}; this runtime is ${process.platform}/${process.arch}`
    );
  }
  const canonical = await resolveRealRoot(root);
  if (!canonical.ok) return canonical;
  let type;
  try {
    type = (await statfs(canonical.data)).type;
  } catch (cause) {
    return failure("APPLY_ENVIRONMENT_UNSUPPORTED", `Project root filesystem cannot be inspected: ${cause.message}`);
  }
  if (type !== APFS_STATFS_TYPE) {
    return failure(
      "APPLY_ENVIRONMENT_UNSUPPORTED",
      `Real apply is qualified only on ${RESTRUCTURE_QUALIFIED_FILESYSTEM}; the project root reports filesystem type ${type}`
    );
  }
  return { ok: true, data: { root: canonical.data, filesystem: RESTRUCTURE_QUALIFIED_FILESYSTEM } };
}
async function ensureRestructureMechanismRoot(canonicalRoot, options) {
  const target = join13(canonicalRoot, RESTRUCTURE_RECOVERY_REL_PATH);
  const current = async () => lstat3(target).catch((cause) => cause.code === "ENOENT" ? null : Promise.reject(cause));
  let info = await current();
  if (info === null) {
    if (!options.create) {
      return failure(
        "RECOVERY_MATERIALS_MISSING",
        `No ${RESTRUCTURE_RECOVERY_REL_PATH} mechanism directory exists under ${canonicalRoot}`
      );
    }
    let created = false;
    try {
      await mkdir5(target, { mode: RESTRUCTURE_RECOVERY_ROOT_MODE });
      created = true;
    } catch (cause) {
      if (cause.code !== "EEXIST") {
        return failure("MECHANISM_ROOT_UNSAFE", `Cannot create ${target}: ${cause.message}`);
      }
    }
    info = await current();
    if (info === null) return failure("MECHANISM_ROOT_UNSAFE", `${target} disappeared while it was being created`);
    if (info.isSymbolicLink() || !info.isDirectory()) {
      return failure("MECHANISM_ROOT_UNSAFE", `${target} must be one real directory, not a link or special entry`);
    }
    if (created && (info.mode & 4095) !== RESTRUCTURE_RECOVERY_ROOT_MODE) {
      await chmod(target, RESTRUCTURE_RECOVERY_ROOT_MODE);
      info = await current();
      if (info === null || info.isSymbolicLink() || !info.isDirectory()) {
        return failure("MECHANISM_ROOT_UNSAFE", `${target} must be one real directory, not a link or special entry`);
      }
    }
  }
  if (info.isSymbolicLink() || !info.isDirectory()) {
    return failure("MECHANISM_ROOT_UNSAFE", `${target} must be one real directory, not a link or special entry`);
  }
  if ((info.mode & 4095) !== RESTRUCTURE_RECOVERY_ROOT_MODE) {
    return failure(
      "MECHANISM_ROOT_UNSAFE",
      `${target} must have mode 0${RESTRUCTURE_RECOVERY_ROOT_MODE.toString(8)}; it has 0${(info.mode & 4095).toString(8)}`
    );
  }
  return { ok: true, data: target };
}
async function createRestructureRootBinding(canonicalRoot) {
  try {
    const module = await loadFoundationModule();
    return { ok: true, data: await module.createFilesystemRootBinding(canonicalRoot) };
  } catch (cause) {
    return failure("MECHANISM_CALL_FAILED", `The adopted mechanism refused the project root binding: ${cause.message}`);
  }
}
function toOperation(candidate) {
  const expected = candidate.original.exists ? {
    exists: true,
    sha256: rawDigest(candidate.original.sha256, `${candidate.path} original`),
    size: candidate.original.size,
    mode: candidate.original.mode
  } : { exists: false };
  if (candidate.action === "delete") {
    return { path: candidate.path, action: "delete", expected, next: null };
  }
  const bytes = candidateBytes(candidate.content);
  const declared = rawDigest(candidate.sha256, candidate.path);
  if (declared !== candidateByteDigest(candidate.content)) {
    throw new Error(`${candidate.path} candidate bytes do not match their frozen digest`);
  }
  return {
    path: candidate.path,
    action: candidate.action,
    expected,
    next: { sha256: declared, size: bytes.byteLength, mode: candidate.mode, bytes }
  };
}
async function buildFileSetApplyRequest(canonicalRoot, plan) {
  if (plan.candidates.length === 0) {
    return failure("PLAN_ZERO_OPERATIONS", "A plan with no file operations has nothing to apply");
  }
  const binding = await createRestructureRootBinding(canonicalRoot);
  if (!binding.ok) return binding;
  let operations;
  try {
    operations = plan.candidates.map(toOperation);
  } catch (cause) {
    return failure("CANDIDATE_BYTES_MISMATCH", cause.message);
  }
  return {
    ok: true,
    data: {
      schemaVersion: 1,
      kind: "skill-family.file-set-apply-request",
      operationId: plan.operation_id,
      root: canonicalRoot,
      rootBinding: binding.data,
      recoveryRelPath: RESTRUCTURE_RECOVERY_REL_PATH,
      allowAdjacentStaging: true,
      environment: { filesystem: RESTRUCTURE_QUALIFIED_FILESYSTEM, cooperativeWriters: true },
      validationTimeoutMs: plan.validation_timeout_ms,
      operations
    }
  };
}
async function applyRestructureFileSet(canonicalRoot, plan, options) {
  const request = await buildFileSetApplyRequest(canonicalRoot, plan);
  if (!request.ok) return request;
  const module = await loadFoundationModule();
  let raw;
  try {
    raw = await module.applyFileSet(request.data, { validate: options.validate });
  } catch (cause) {
    return failure("MECHANISM_CALL_FAILED", `applyFileSet did not return a mechanism result: ${cause.message}`);
  }
  return await verifyMechanismResult(raw);
}
async function observeRestructureJournal(canonicalRoot) {
  const journalRoot = join13(canonicalRoot, RESTRUCTURE_RECOVERY_REL_PATH, "journal");
  const module = await loadFoundationModule();
  try {
    return { ok: true, data: await module.inspectStateStoreLock(journalRoot, { recoveryObservation: true }) };
  } catch (cause) {
    return failure(
      "MAINTENANCE_OBSERVATION_FAILED",
      `The ${RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH} journal cannot be observed: ${cause.message}`
    );
  }
}
async function recoverRestructureFileSet(canonicalRoot, plan, options) {
  if (!options.allParticipantsStopped || !options.exclusiveMaintenance) {
    return failure(
      "MAINTENANCE_CONFIRMATION_REQUIRED",
      "restructure recover requires --confirm-all-participants-stopped and --confirm-exclusive-maintenance"
    );
  }
  const binding = await createRestructureRootBinding(canonicalRoot);
  if (!binding.ok) return binding;
  const observation = await observeRestructureJournal(canonicalRoot);
  if (!observation.ok) return observation;
  const maintenance = {
    observation: observation.data,
    confirmAllParticipantsStopped: true,
    confirmExclusiveMaintenance: true
  };
  const request = {
    schemaVersion: 1,
    kind: "skill-family.file-set-recovery-request",
    operationId: plan.operation_id,
    root: canonicalRoot,
    rootBinding: binding.data,
    recoveryRelPath: RESTRUCTURE_RECOVERY_REL_PATH,
    environment: { filesystem: RESTRUCTURE_QUALIFIED_FILESYSTEM, cooperativeWriters: true },
    allowAdjacentStaging: true,
    maintenance
  };
  const module = await loadFoundationModule();
  let raw;
  try {
    raw = await module.recoverFileSet(request);
  } catch (cause) {
    return failure("MECHANISM_CALL_FAILED", `recoverFileSet did not return a mechanism result: ${cause.message}`);
  }
  return await verifyMechanismResult(raw);
}
async function pruneRestructureFileSet(canonicalRoot, plan, options) {
  const binding = await createRestructureRootBinding(canonicalRoot);
  if (!binding.ok) return binding;
  const request = {
    schemaVersion: 1,
    kind: "skill-family.file-set-prune-request",
    operationId: plan.operation_id,
    root: canonicalRoot,
    rootBinding: binding.data,
    recoveryRelPath: RESTRUCTURE_RECOVERY_REL_PATH,
    environment: { filesystem: RESTRUCTURE_QUALIFIED_FILESYSTEM, cooperativeWriters: true }
  };
  if (options.allParticipantsStopped && options.exclusiveMaintenance) {
    const observation = await observeRestructureJournal(canonicalRoot);
    if (!observation.ok) return observation;
    request.maintenance = {
      observation: observation.data,
      confirmAllParticipantsStopped: true,
      confirmExclusiveMaintenance: true
    };
  }
  const module = await loadFoundationModule();
  let raw;
  try {
    raw = await module.pruneFileSetRecovery(request);
  } catch (cause) {
    return failure("MECHANISM_CALL_FAILED", `pruneFileSetRecovery did not return a mechanism result: ${cause.message}`);
  }
  return await verifyMechanismResult(raw);
}
function validationState(validation) {
  return validation.reason === null ? `validation.${validation.status}` : `validation.${validation.status}/${validation.reason}`;
}
function errorKinds(result) {
  return [...new Set(result.errors.map((entry) => entry.details.kind))].sort();
}
function applyProjection(result) {
  const kinds = errorKinds(result);
  if (result.outcome === "committed") {
    if (kinds.some((kind) => APPLY_MAINTENANCE_ERROR_KINDS.includes(kind))) {
      return {
        code: "APPLY_COMMITTED_MAINTENANCE_REQUIRED",
        message: "The file set is committed but the exclusive project lock could not be released. Do not re-run apply for this plan; establish an exclusive maintenance interval and run restructure recover to confirm the terminal state.",
        ok: false,
        rerunApplyPermitted: false
      };
    }
    const unconditional = result.validation.status === "passed" && result.errors.length === 0 && result.paths.length > 0 && result.paths.every((entry) => entry.current === "expected-new");
    return unconditional ? { code: "APPLIED", message: `Applied ${result.paths.length} file operation(s); every path is at its frozen new state.`, ok: true, rerunApplyPermitted: false } : {
      code: "APPLY_INCOMPLETE",
      message: "The mechanism reported a commit but the per-path facts or validation do not support unconditional success.",
      ok: false,
      rerunApplyPermitted: false
    };
  }
  const codes = {
    "commit-unconfirmed": ["APPLY_COMMIT_UNCONFIRMED", "The commit decision is durable but its confirmation is incomplete; the file set is never rolled back automatically."],
    "recovery-required": ["APPLY_RECOVERY_REQUIRED", "The mechanism could not prove a safe terminal state. Materials and recorded facts are retained for an explicit maintenance recovery."],
    "rolled-back": ["APPLY_ROLLED_BACK", "The file set was rolled back to its original bytes and modes. This operation id is registered; re-plan to obtain a new id before applying again."]
  };
  const mapped = codes[result.outcome];
  if (mapped) return { code: mapped[0], message: mapped[1], ok: false, rerunApplyPermitted: false };
  if (result.outcome === "rejected") {
    const identityTaken = kinds.some((kind) => kind === "operation-id-reused" || kind === "unfinished-operation");
    return {
      code: "APPLY_REJECTED",
      message: identityTaken ? "The mechanism refused this plan because its operation id is already registered. Re-plan to obtain a new id before applying again." : "The mechanism refused the whole group before any business write. The environment can be corrected and the same plan retried.",
      ok: false,
      rerunApplyPermitted: !identityTaken
    };
  }
  return {
    code: "APPLY_UNEXPECTED_OUTCOME",
    message: `The mechanism returned outcome ${result.outcome} for an apply call.`,
    ok: false,
    rerunApplyPermitted: false
  };
}
function recoverProjection(result) {
  const reading = (() => {
    switch (result.outcome) {
      case "already-committed":
        return { code: "RECOVER_COMMITTED_CONFIRMED", message: "The recorded commit decision is confirmed as the terminal state; no path was rewritten.", ok: true };
      case "already-rolled-back":
        return { code: "RECOVER_ROLLED_BACK_CONFIRMED", message: "The recorded rollback is confirmed as the terminal state.", ok: true };
      case "rolled-back":
        return { code: "RECOVER_ROLLED_BACK", message: "The interrupted file set was restored to its original bytes and modes.", ok: true };
      case "pruned":
        return { code: "RECOVER_PRUNE_COMPLETED", message: "The interrupted material cleanup of a terminal operation was resumed and finished.", ok: true };
      case "already-pruned":
        return { code: "RECOVER_ALREADY_PRUNED", message: "The terminal materials of this operation were already cleaned; the journal is retained.", ok: true };
      case "commit-unconfirmed":
        return { code: "RECOVER_COMMIT_UNCONFIRMED", message: "A valid commit decision is durable but its strict confirmation did not hold; it is never reversed automatically.", ok: false };
      case "recovery-required":
        return { code: "RECOVER_REQUIRED", message: "Recovery could not reach a proven terminal state; materials and facts are retained.", ok: false };
      case "rejected":
        return { code: "RECOVER_REJECTED", message: "The mechanism refused the recovery request before any business write.", ok: false };
      default:
        return { code: "RECOVER_UNEXPECTED_OUTCOME", message: `The mechanism returned outcome ${result.outcome} for a recover call.`, ok: false };
    }
  })();
  return { ...reading, rerunApplyPermitted: false };
}
function pruneProjection(result) {
  const reading = (() => {
    switch (result.outcome) {
      case "pruned":
        return { code: "PRUNED", message: "The terminal materials of this operation were removed; the journal is retained.", ok: true };
      case "already-pruned":
        return { code: "ALREADY_PRUNED", message: "The terminal materials of this operation were already removed.", ok: true };
      case "rejected":
        return { code: "PRUNE_REJECTED", message: "The mechanism refused the cleanup before touching any material.", ok: false };
      case "recovery-required":
        return { code: "PRUNE_RECOVERY_REQUIRED", message: "The cleanup stopped half way; the refusal and material facts are retained and a retry resumes the same plan.", ok: false };
      default:
        return { code: "PRUNE_UNEXPECTED_OUTCOME", message: `The mechanism returned outcome ${result.outcome} for a prune call.`, ok: false };
    }
  })();
  return { ...reading, rerunApplyPermitted: false };
}
function projectRestructureFileSetResult(result, planPath = "", planDigest = "") {
  const base = {
    foundation: result,
    planPath,
    planDigest,
    operation: result.operation,
    outcome: result.outcome,
    preflight: result.preflight,
    businessWrite: result.businessWrite,
    validation: result.validation,
    validationState: validationState(result.validation),
    recovery: result.recovery,
    paths: result.paths,
    errors: result.errors,
    materialPath: result.materials.relPath,
    errorKinds: errorKinds(result)
  };
  const reading = result.operation === "apply" ? applyProjection(result) : result.operation === "recover" ? recoverProjection(result) : pruneProjection(result);
  return { ...base, ...reading };
}
var RESTRUCTURE_RECOVERY_REL_PATH, RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH, RESTRUCTURE_RECOVERY_ROOT_MODE, RESTRUCTURE_QUALIFIED_PLATFORM, RESTRUCTURE_QUALIFIED_ARCH, RESTRUCTURE_QUALIFIED_FILESYSTEM, APFS_STATFS_TYPE, DIGEST_PREFIX, RAW_SHA256_PATTERN, FOUNDATION_PACKAGE_NAME, CONTRACTS_PACKAGE_NAME2, FILE_SET_RESULT_OBJECT, APPLY_MAINTENANCE_ERROR_KINDS;
var init_restructure_file_set = __esm({
  "src/restructure-file-set.ts"() {
    "use strict";
    RESTRUCTURE_RECOVERY_REL_PATH = ".foundation-file-apply";
    RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH = `${RESTRUCTURE_RECOVERY_REL_PATH}/journal`;
    RESTRUCTURE_RECOVERY_ROOT_MODE = 448;
    RESTRUCTURE_QUALIFIED_PLATFORM = "darwin";
    RESTRUCTURE_QUALIFIED_ARCH = "arm64";
    RESTRUCTURE_QUALIFIED_FILESYSTEM = "apfs";
    APFS_STATFS_TYPE = 26;
    DIGEST_PREFIX = "sha256:";
    RAW_SHA256_PATTERN = /^[a-f0-9]{64}$/;
    FOUNDATION_PACKAGE_NAME = "skill-family-harness-node";
    CONTRACTS_PACKAGE_NAME2 = "skill-family-contracts";
    FILE_SET_RESULT_OBJECT = "file-set-result";
    APPLY_MAINTENANCE_ERROR_KINDS = ["lock-release-failed"];
  }
});

// src/restructure.ts
var restructure_exports = {};
__export(restructure_exports, {
  RESTRUCTURE_MAX_OPERATIONS: () => RESTRUCTURE_MAX_OPERATIONS,
  RESTRUCTURE_MAX_TOTAL_BYTES: () => RESTRUCTURE_MAX_TOTAL_BYTES,
  RESTRUCTURE_PLAN_SCHEMA_VERSION: () => RESTRUCTURE_PLAN_SCHEMA_VERSION,
  RESTRUCTURE_VALIDATION_TIMEOUT_MS: () => RESTRUCTURE_VALIDATION_TIMEOUT_MS,
  applyRestructure: () => applyRestructure,
  createModeForUmask: () => createModeForUmask,
  createRestructureValidationCallback: () => createRestructureValidationCallback,
  digestRestructureValue: () => digestRestructureValue,
  gateRestructureOperationPlan: () => gateRestructureOperationPlan,
  inspectRestructure: () => inspectRestructure,
  planRestructure: () => planRestructure,
  planningUmask: () => planningUmask,
  pruneRestructureRecovery: () => pruneRestructureRecovery,
  recoverRestructure: () => recoverRestructure,
  restructureBoundaryFindings: () => restructureBoundaryFindings
});
import { createHash as createHash4, randomUUID as randomUUID3 } from "crypto";
import { lstat as lstat4, readFile as readFile7, readdir as readdir4, realpath as realpath2, stat } from "fs/promises";
import { dirname as dirname8, isAbsolute as isAbsolute10, join as join14, posix, relative as relative7, resolve as resolve11 } from "path";
import { fileURLToPath as fileURLToPath3 } from "url";
function digestBytes(value) {
  return `sha256:${createHash4("sha256").update(value).digest("hex")}`;
}
function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value).filter(([, item]) => item !== void 0).sort(([left], [right]) => left.localeCompare(right)).map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
function digestRestructureValue(value) {
  return digestBytes(canonicalJson(value));
}
function normalizeRelativePath2(value) {
  if (!value || value.includes("\0") || isAbsolute10(value)) return void 0;
  const normalized = value.replace(/\\/g, "/").replace(/^\.\//, "");
  if (!normalized || normalized === "." || normalized.split("/").some((part) => part === ".." || part === "")) return void 0;
  return normalized;
}
function isPathAllowed(path, allowed) {
  return allowed.some((entry) => {
    const normalized = normalizeRelativePath2(entry.replace(/\/$/, ""));
    return normalized !== void 0 && (path === normalized || path.startsWith(`${normalized}/`));
  });
}
async function readContainedFileWithMode(root, path) {
  const normalized = normalizeRelativePath2(path);
  if (!normalized) throw new Error(`Path must be a project-relative path without traversal: ${path}`);
  const absoluteRoot = resolve11(root);
  const absolutePath = resolve11(absoluteRoot, normalized);
  if (relative7(absoluteRoot, absolutePath).startsWith("..")) throw new Error(`Path escapes project root: ${path}`);
  try {
    const info = await lstat4(absolutePath);
    if (info.isSymbolicLink() || !info.isFile()) throw new Error(`Path is not a regular file: ${path}`);
    return { buffer: await readFile7(absolutePath), mode: info.mode & MAX_POSIX_MODE };
  } catch (error) {
    if (error.code === "ENOENT") return void 0;
    throw error;
  }
}
async function readContainedFile(root, path) {
  return (await readContainedFileWithMode(root, path))?.buffer;
}
async function snapshotFile(root, path) {
  const normalized = normalizeRelativePath2(path);
  if (!normalized) throw new Error(`Path must be a project-relative path without traversal: ${path}`);
  const contained = await readContainedFileWithMode(root, normalized);
  return contained === void 0 ? { path: normalized, exists: false, sha256: null, size: 0, mode: null } : {
    path: normalized,
    exists: true,
    sha256: digestBytes(contained.buffer),
    size: contained.buffer.byteLength,
    mode: contained.mode
  };
}
function sameSnapshot(left, right) {
  return left.path === right.path && left.exists === right.exists && left.sha256 === right.sha256 && left.size === right.size && left.mode === right.mode;
}
async function configSnapshot(root) {
  return snapshotFile(root, "artifact-graph.config.yaml");
}
async function loadRestructureContract(name) {
  return loadContract(join14(CONTRACT_ROOT, `restructure-${name}`, "schema.json"), { expectedAuthority: "artifact" });
}
async function validateDomainContract(name, value) {
  const contract = await loadRestructureContract(name);
  return validateContractAgainstSchema(value, contract).errors;
}
function occurrenceKey(edge2) {
  return [edge2.from, edge2.to, edge2.kind, edge2.source, edge2.sourcePath, edge2.sourceLine].join("	");
}
function relationOccurrences(graph) {
  const counts = /* @__PURE__ */ new Map();
  return [...graph.edges].sort((left, right) => occurrenceKey(left).localeCompare(occurrenceKey(right))).map((edge2) => {
    const key = occurrenceKey(edge2);
    const occurrence = (counts.get(key) ?? 0) + 1;
    counts.set(key, occurrence);
    return {
      from: edge2.from,
      to: edge2.to,
      kind: edge2.kind,
      source: edge2.source,
      source_path: edge2.sourcePath,
      source_line: edge2.sourceLine,
      occurrence
    };
  });
}
function relationKey(value) {
  return [value.from, value.to, value.kind, value.source, value.source_path, value.source_line, value.occurrence].join("	");
}
function acceptanceCriteria(node) {
  const raw = node.attrs?.acceptanceCriteria;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item, index) => {
    if (typeof item === "string") {
      const match = /\b(AC\d+)\b/.exec(item);
      return [match?.[1] ?? `AC${index + 1}`];
    }
    if (item && typeof item === "object") {
      const record = item;
      const value = String(record.id ?? record.code ?? "").trim();
      return value ? [value] : [`AC${index + 1}`];
    }
    return [`AC${index + 1}`];
  });
}
function spanFor(buffer, path, range) {
  return {
    path,
    start_byte: range.startByte,
    end_byte: range.endByte,
    sha256: digestBytes(buffer.subarray(range.startByte, range.endByte))
  };
}
function mappingTemplate(request, requestDigest, config, sources, unresolved) {
  return {
    schema_version: "1.0",
    request,
    request_digest: requestDigest,
    config_snapshot: config,
    sources: sources.map((source) => ({
      type: source.type,
      id: source.id,
      path: source.path,
      snapshot: source.snapshot,
      disposition: "preserved"
    })),
    targets: [],
    content_moves: [],
    identity_map: [],
    criterion_map: [],
    relation_map: [],
    prose_edits: [],
    file_headers: [],
    unresolved
  };
}
async function inspectRestructure(root, input) {
  const schemaErrors = await validateDomainContract("request", input);
  if (schemaErrors.length > 0) {
    return { ok: false, error: { code: "REQUEST_SCHEMA_INVALID", message: "Restructure request does not match its contract", details: schemaErrors } };
  }
  const request = input;
  const requestDigest = digestRestructureValue(request);
  const schema = await loadConfig(root);
  const graph = await scanArtifacts(root, schema);
  const allOccurrences = relationOccurrences(graph);
  const blockers = [];
  const unresolved = [];
  const inspected = [];
  for (const requested of request.sources) {
    const candidates = graph.nodes.filter((node2) => node2.type === requested.type && node2.code === requested.id && (!requested.path || node2.path === normalizeRelativePath2(requested.path)));
    if (candidates.length !== 1) {
      blockers.push({
        code: candidates.length === 0 ? "SOURCE_NOT_FOUND" : "SOURCE_AMBIGUOUS",
        message: candidates.length === 0 ? `Source ${requested.type}:${requested.id} was not found` : `Source ${requested.type}:${requested.id} resolves to ${candidates.length} records; specify a path`,
        ...requested.path ? { path: requested.path } : {}
      });
      continue;
    }
    const node = candidates[0];
    const raw = await readContainedFile(root, node.path);
    if (!raw) {
      blockers.push({ code: "SOURCE_NOT_FOUND", message: `Source file is missing: ${node.path}`, path: node.path, line: node.line });
      continue;
    }
    const nodesInFile = graph.nodes.filter((candidate) => candidate.path === node.path);
    const boundary = locateSoftwareRecord(raw.toString("utf8"), node, nodesInFile);
    blockers.push(...boundary.blockers);
    const recordSpan = boundary.range ? spanFor(raw, node.path, boundary.range) : void 0;
    const uid = `${node.type}:${node.code}`;
    inspected.push({
      type: node.type,
      id: node.code,
      uid,
      path: node.path,
      title: node.title,
      snapshot: await snapshotFile(root, node.path),
      ...recordSpan ? {
        record_span: recordSpan,
        content: raw.subarray(recordSpan.start_byte, recordSpan.end_byte).toString("utf8")
      } : {},
      surrounding_spans: recordSpan ? [
        ...recordSpan.start_byte > 0 ? [{
          ...spanFor(raw, node.path, { startByte: 0, endByte: recordSpan.start_byte }),
          content: raw.subarray(0, recordSpan.start_byte).toString("utf8")
        }] : [],
        ...recordSpan.end_byte < raw.byteLength ? [{
          ...spanFor(raw, node.path, { startByte: recordSpan.end_byte, endByte: raw.byteLength }),
          content: raw.subarray(recordSpan.end_byte).toString("utf8")
        }] : []
      ] : [],
      acceptance_criteria: acceptanceCriteria(node),
      incoming_relations: allOccurrences.filter((edge2) => edge2.to === uid),
      outgoing_relations: allOccurrences.filter((edge2) => edge2.from === uid)
    });
  }
  if (request.numbering_policy?.mode === "configured-next-available") {
    unresolved.push({
      code: "NUMBER_ALLOCATION_REQUIRES_MAPPING",
      message: "The deterministic allocation result must be fixed in the mapping before plan compilation"
    });
  }
  mergeFindings(unresolved, await scanUnsupportedReferences(
    root,
    [...new Set(inspected.map((item) => item.path))],
    []
  ));
  const config = await configSnapshot(root);
  const affectedPaths = new Set(inspected.map((item) => item.path));
  for (const source of inspected) {
    for (const edge2 of [...source.incoming_relations, ...source.outgoing_relations]) affectedPaths.add(edge2.source_path);
  }
  const affectedFiles = await Promise.all([...affectedPaths].sort().map((path) => snapshotFile(root, path)));
  const inspection = {
    schema_version: "1.0",
    request,
    request_digest: requestDigest,
    config_snapshot: config,
    sources: inspected,
    affected_files: affectedFiles,
    relation_occurrences: allOccurrences.filter((edge2) => inspected.some((source) => edge2.from === source.uid || edge2.to === source.uid)),
    blockers,
    unresolved,
    mapping_template: {}
  };
  inspection.mapping_template = mappingTemplate(request, requestDigest, config, inspected, unresolved);
  return { ok: true, data: inspection };
}
function finding(code, message, path, line) {
  return { code, message, ...path ? { path } : {}, ...line ? { line } : {} };
}
async function verifySnapshot(root, expected, blockers) {
  const normalized = normalizeRelativePath2(expected.path);
  if (!normalized) {
    blockers.push(finding("PATH_OUTSIDE_ROOT", `Invalid project-relative path: ${expected.path}`, expected.path));
    return void 0;
  }
  const actual = await snapshotFile(root, normalized);
  if (!sameSnapshot(actual, { ...expected, path: normalized })) {
    blockers.push(finding("INPUT_CHANGED", `Input snapshot changed for ${normalized}`, normalized));
  }
  return actual;
}
function validateSpan(buffer, span, blockers) {
  if (span.start_byte > span.end_byte || span.end_byte > buffer.byteLength) {
    blockers.push(finding("SPAN_OUT_OF_RANGE", `Invalid half-open byte range [${span.start_byte}, ${span.end_byte})`, span.path));
    return void 0;
  }
  const fragment = buffer.subarray(span.start_byte, span.end_byte);
  if (digestBytes(fragment) !== span.sha256) {
    blockers.push(finding("SOURCE_FRAGMENT_CHANGED", `Source fragment digest does not match ${span.path}`, span.path));
    return void 0;
  }
  return fragment;
}
function rangesCover(range, moves) {
  const intervals = moves.map((move) => ({ start: move.source.start_byte, end: move.source.end_byte })).filter((item) => item.end > range.startByte && item.start < range.endByte).sort((left, right) => left.start - right.start || left.end - right.end);
  let cursor = range.startByte;
  for (const interval of intervals) {
    if (interval.start > cursor) return false;
    cursor = Math.max(cursor, interval.end);
  }
  return cursor >= range.endByte;
}
function edgeDisplay(edge2) {
  return `${edge2.from} --${edge2.kind}--> ${edge2.to} @ ${edge2.sourcePath}:${edge2.sourceLine} [${edge2.source}]${edge2.attrs ? ` ${canonicalJson(edge2.attrs)}` : ""}`;
}
function graphDiff(before, after) {
  const beforeNodes = new Set(before.nodes.map((node) => `${node.uid} @ ${node.path}:${node.line}`));
  const afterNodes = new Set(after.nodes.map((node) => `${node.uid} @ ${node.path}:${node.line}`));
  const beforeEdges = new Set(before.edges.map(edgeDisplay));
  const afterEdges = new Set(after.edges.map(edgeDisplay));
  return {
    added_nodes: [...afterNodes].filter((item) => !beforeNodes.has(item)).sort(),
    removed_nodes: [...beforeNodes].filter((item) => !afterNodes.has(item)).sort(),
    added_edges: [...afterEdges].filter((item) => !beforeEdges.has(item)).sort(),
    removed_edges: [...beforeEdges].filter((item) => !afterEdges.has(item)).sort()
  };
}
function issueIdentity(issue2) {
  const edge2 = issue2.edge ? `${issue2.edge.from}	${issue2.edge.to}	${issue2.edge.kind}	${issue2.edge.source}	${canonicalJson(issue2.edge.attrs ?? {})}` : "";
  return `${issue2.code}	${issue2.message}	${issue2.node ?? ""}	${edge2}`;
}
function readableDiff(path, oldContent, newContent) {
  const oldLines = oldContent?.split(/(?<=\n)/) ?? [];
  const newLines = newContent?.split(/(?<=\n)/) ?? [];
  if (oldContent === newContent) return "";
  return [
    `--- ${oldContent === void 0 ? "/dev/null" : `a/${path}`}`,
    `+++ ${newContent === void 0 ? "/dev/null" : `b/${path}`}`,
    ...oldLines.map((line) => `-${line.replace(/\n$/, "")}`),
    ...newLines.map((line) => `+${line.replace(/\n$/, "")}`)
  ].join("\n");
}
function findRelativeLinks(fragment) {
  const found = /* @__PURE__ */ new Set();
  const pattern = /!?\[[^\]]*\]\(([^)]+)\)|^\s*\[[^\]]+\]:\s*(\S+)/gm;
  let match;
  while ((match = pattern.exec(fragment)) !== null) {
    const target = String(match[1] ?? match[2] ?? "").trim().replace(/^<|>$/g, "");
    if (target && !target.startsWith("#") && !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith("/")) found.add(target);
  }
  return [...found].sort();
}
function footnoteReferenceLabels(text) {
  const labels = /* @__PURE__ */ new Set();
  const pattern = /\[\^([^\]\s]+)\](?!:)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) labels.add(match[1]);
  return [...labels].sort();
}
function footnoteDefinition(label) {
  return `[^${label}]:`;
}
function splitMarkdownTarget(target) {
  const cleaned = target.trim().replace(/^<|>$/g, "");
  const hash = cleaned.indexOf("#");
  return hash < 0 ? { path: cleaned, anchor: null } : { path: cleaned.slice(0, hash), anchor: cleaned.slice(hash) };
}
async function pathExists2(absolutePath) {
  try {
    await lstat4(absolutePath);
    return true;
  } catch {
    return false;
  }
}
async function scanUnsupportedReferences(root, sourcePaths, targetPaths) {
  const migrationPaths = [.../* @__PURE__ */ new Set([...sourcePaths, ...targetPaths])];
  const migrationNames = new Set(migrationPaths.map((path) => posix.basename(path)));
  const directories = new Set(migrationPaths.map((path) => posix.dirname(path)));
  const findings = [];
  async function visit(directory) {
    for (const entry of await readdir4(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && SKIPPED_SCAN_DIRS.has(entry.name)) continue;
      const absolute = join14(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(absolute);
        continue;
      }
      if (!entry.isFile() || !TEXT_EXTENSIONS.test(entry.name)) continue;
      const path = relative7(root, absolute).replace(/\\/g, "/");
      const raw = await readFile7(absolute, "utf8");
      const namesTheMigration = migrationPaths.some((reference) => raw.includes(reference));
      const lines = raw.split(/\r?\n/);
      for (const [index, line] of lines.entries()) {
        const lineNumber = index + 1;
        if (MARKDOWN_FILE_SUFFIX.test(path)) {
          const pattern = new RegExp(MARKDOWN_LINK_PATTERN.source, "g");
          let match;
          while ((match = pattern.exec(line)) !== null) {
            const literal = match[0];
            const { path: linkPath, anchor } = splitMarkdownTarget(match[2]);
            if (!linkPath || linkPath.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(linkPath)) continue;
            if (!migrationNames.has(posix.basename(linkPath))) continue;
            const resolved = normalizeRelativePath2(posix.join(posix.dirname(path), linkPath));
            if (!resolved || targetPaths.includes(resolved)) continue;
            if (anchor) {
              findings.push(finding(
                "ANCHOR_REFERENCE_UNRESOLVED",
                `The anchored reference "${literal}" points at a migration path; the renderer anchor rules are unknown and the anchor ${JSON.stringify(anchor)} may leave the file with its record`,
                path,
                lineNumber
              ));
            } else if (!await pathExists2(resolve11(root, resolved))) {
              findings.push(finding(
                "SIBLING_RELATIVE_REFERENCE_UNRESOLVED",
                `The relative reference "${literal}" does not resolve inside the project although its file name matches a migration path; its intended destination must be decided explicitly`,
                path,
                lineNumber
              ));
            }
          }
        }
        if (SCRIPT_FILE_SUFFIX.test(path) && namesTheMigration && RUNTIME_PATH_MARKER.test(line)) {
          const literals = [...line.matchAll(/['"`]([^'"`\n]*)['"`]/g)].map((item) => item[1]);
          const directoryLiteral = literals.find((literal) => directories.has(literal) || migrationPaths.some((reference) => reference.startsWith(`${literal}/`)));
          if (directoryLiteral) {
            findings.push(finding(
              "RUNTIME_PATH_ASSEMBLY_UNRESOLVED",
              `A path assembled at runtime from ${JSON.stringify(directoryLiteral)} cannot be resolved statically: ${line.trim()}`,
              path,
              lineNumber
            ));
          }
        }
      }
    }
  }
  await visit(resolve11(root));
  const unique = new Map(findings.map((item) => [`${item.code}	${item.path}	${item.line}	${item.message}`, item]));
  return [...unique.values()].sort((left, right) => (left.path ?? "").localeCompare(right.path ?? "") || (left.line ?? 0) - (right.line ?? 0) || left.code.localeCompare(right.code));
}
function mergeFindings(target, additions) {
  const seen = new Set(target.map((item) => `${item.code}	${item.path ?? ""}	${item.line ?? 0}	${item.message}`));
  for (const item of additions) {
    const key = `${item.code}	${item.path ?? ""}	${item.line ?? 0}	${item.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    target.push(item);
  }
}
async function scanConsumerCandidates(root, references, excludedPaths = /* @__PURE__ */ new Set()) {
  const results = [];
  async function visit(directory) {
    for (const entry of await readdir4(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && SKIPPED_SCAN_DIRS.has(entry.name)) continue;
      const absolute = join14(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(absolute);
      } else if (entry.isFile() && TEXT_EXTENSIONS.test(entry.name)) {
        const path = relative7(root, absolute).replace(/\\/g, "/");
        if (excludedPaths.has(path)) continue;
        const raw = await readFile7(absolute, "utf8");
        raw.split(/\r?\n/).forEach((line, index) => {
          for (const reference of references) {
            if (path !== reference && line.includes(reference)) results.push({ path, line: index + 1, reference });
          }
        });
      }
    }
  }
  await visit(resolve11(root));
  return results.sort((left, right) => left.path.localeCompare(right.path) || left.line - right.line || left.reference.localeCompare(right.reference));
}
function expectedRelationTargets(mapping) {
  return new Set(mapping.relation_map.flatMap((entry) => entry.targets.map((target) => `${target.from}	${target.to}	${target.kind}`)));
}
function relationTriples(graph) {
  return new Set(graph.edges.map((edge2) => `${edge2.from}	${edge2.to}	${edge2.kind}`));
}
function formatMode(value) {
  return value === null ? "null" : `0o${value.toString(8).padStart(3, "0")}`;
}
function isPosixFileMode(value) {
  return value === null || Number.isInteger(value) && value >= 0 && value <= MAX_POSIX_MODE;
}
function modeIsUsableAtApply(mode, umask) {
  return Number.isInteger(mode) && mode >= 0 && mode <= MAX_POSIX_MODE && (mode & 256) !== 0 && (mode & 3584) === 0 && (mode & umask) === 0;
}
function createModeForUmask(umask) {
  return CREATE_MODE_BASE & ~umask & MAX_POSIX_MODE;
}
function planningUmask() {
  return process.umask() & MAX_POSIX_MODE;
}
function restructureBoundaryFindings(operations, limits) {
  const findings = [];
  if (operations.length === 0) {
    findings.push(finding("NO_OPERATIONS", "The plan contains no file operations; a no-op plan has nothing to apply"));
    return findings;
  }
  if (operations.length > limits.max_operations) {
    findings.push(finding("TOO_MANY_OPERATIONS", `The plan contains ${operations.length} operations; at most ${limits.max_operations} are supported`));
  }
  const totalBytes = operations.reduce((total, operation) => total + operation.original_bytes + operation.new_bytes, 0);
  if (totalBytes > limits.max_total_bytes) {
    findings.push(finding("CAPACITY_EXCEEDED", `Planned original and new bytes total ${totalBytes}; the limit is ${limits.max_total_bytes}`));
  }
  const expectedCreateMode = createModeForUmask(limits.umask);
  const applyModeContract = limits.mode_contract === "apply";
  for (const operation of operations) {
    const parent = dirname8(operation.path) || ".";
    if (!operation.parent_exists) {
      findings.push(finding("PARENT_DIRECTORY_MISSING", `Parent directory does not exist or is not a directory: ${parent}`, operation.path));
    } else if (operation.parent_device !== null && operation.parent_device !== operation.root_device) {
      findings.push(finding("CROSS_FILESYSTEM", `Parent directory is on another filesystem than the project root: ${parent}`, operation.path));
    }
    if (!isPosixFileMode(operation.mode)) {
      findings.push(finding("MODE_OUT_OF_RANGE", `Candidate mode is not a POSIX permission value: ${formatMode(operation.mode)}`, operation.path));
    }
    if (!isPosixFileMode(operation.original_mode)) {
      findings.push(finding("MODE_OUT_OF_RANGE", `Original mode is not a POSIX permission value: ${formatMode(operation.original_mode)}`, operation.path));
    }
    if (operation.original_exists && operation.original_mode === null) {
      findings.push(finding("MODE_MISSING_FOR_EXISTING_FILE", `The existing file has no frozen POSIX mode: ${operation.path}`, operation.path));
    }
    if (!operation.original_exists && operation.original_mode !== null) {
      findings.push(finding("MODE_NOT_APPLICABLE", `A POSIX mode was frozen for a path that does not exist: ${operation.path}`, operation.path));
    }
    if (applyModeContract) {
      for (const [label, value] of [["candidate mode", operation.mode], ["original mode", operation.original_mode]]) {
        if (value === null || modeIsUsableAtApply(value, limits.umask)) continue;
        findings.push(finding(
          "MODE_NOT_USABLE",
          `Frozen ${label} ${formatMode(value)} cannot be reproduced by the applying process, which requires owner-read, no setuid/setgid/sticky bit, and no bit masked by umask ${formatMode(limits.umask)}: ${operation.path}`,
          operation.path
        ));
      }
    }
    if (operation.action === "create") {
      if (operation.original_exists) {
        findings.push(finding("MODE_NOT_APPLICABLE", `create must target a path that does not exist yet: ${operation.path}`, operation.path));
      }
      if (!applyModeContract && operation.mode !== expectedCreateMode) {
        findings.push(finding("MODE_NOT_APPLICABLE", `create mode ${formatMode(operation.mode)} is not the planning umask mode ${formatMode(expectedCreateMode)}: ${operation.path}`, operation.path));
      }
    } else if (operation.action === "replace") {
      if (!operation.original_exists) {
        findings.push(finding("MODE_NOT_APPLICABLE", `replace must target an existing file: ${operation.path}`, operation.path));
      } else if (operation.original_mode !== null && operation.mode !== operation.original_mode) {
        findings.push(finding("MODE_NOT_APPLICABLE", `replace must preserve the original mode ${formatMode(operation.original_mode)}: ${operation.path}`, operation.path));
      }
    } else if (operation.mode !== null) {
      findings.push(finding("MODE_NOT_APPLICABLE", `delete must not carry a mode: ${operation.path}`, operation.path));
    }
  }
  return findings;
}
async function probeDirectory(absolutePath) {
  try {
    const info = await stat(absolutePath);
    return { exists: info.isDirectory(), device: info.dev };
  } catch (error) {
    const code = error.code;
    if (code === "ENOENT" || code === "ENOTDIR") return { exists: false, device: null };
    throw error;
  }
}
async function planRestructure(root, input) {
  const schemaErrors = await validateDomainContract("mapping", input);
  if (schemaErrors.length > 0) {
    return { ok: false, error: { code: "MAPPING_SCHEMA_INVALID", message: "Restructure mapping does not match its contract", details: schemaErrors } };
  }
  const mapping = input;
  const blockers = [];
  const unresolved = [...mapping.unresolved];
  const requestErrors = await validateDomainContract("request", mapping.request);
  if (requestErrors.length > 0) blockers.push(finding("REQUEST_SCHEMA_INVALID", requestErrors.join("; ")));
  if (digestRestructureValue(mapping.request) !== mapping.request_digest) blockers.push(finding("REQUEST_DIGEST_MISMATCH", "request_digest does not bind the embedded request"));
  const currentConfig = await configSnapshot(root);
  if (!sameSnapshot(currentConfig, mapping.config_snapshot)) blockers.push(finding("CONFIG_CHANGED", "artifact-graph configuration changed after inspection", currentConfig.path));
  const schema = await loadConfig(root);
  const beforeGraph = await scanArtifacts(root, schema);
  const beforeOccurrences = new Map(relationOccurrences(beforeGraph).map((entry) => [relationKey(entry), entry]));
  const sourceUids = new Set(mapping.sources.map((source) => `${source.type}:${source.id}`));
  const seenSourceUids = /* @__PURE__ */ new Set();
  for (const source of mapping.sources) {
    const uid = `${source.type}:${source.id}`;
    if (seenSourceUids.has(uid)) blockers.push(finding("DUPLICATE_SOURCE", `Duplicate mapping source: ${uid}`, source.path));
    seenSourceUids.add(uid);
    if (source.snapshot.path !== source.path) blockers.push(finding("SOURCE_SNAPSHOT_PATH_MISMATCH", `Source snapshot path does not match source.path for ${uid}`, source.path));
  }
  for (const requested of mapping.request.sources) {
    const requestedPath = requested.path ? normalizeRelativePath2(requested.path) : void 0;
    const matches = mapping.sources.filter((source) => source.type === requested.type && source.id === requested.id && (!requested.path || source.path === requestedPath));
    if (matches.length !== 1) blockers.push(finding("REQUEST_SOURCE_MISMATCH", `Request source ${requested.type}:${requested.id} must resolve to exactly one mapping source`));
  }
  for (const source of mapping.sources) {
    if (!mapping.request.sources.some((requested) => requested.type === source.type && requested.id === source.id && (!requested.path || normalizeRelativePath2(requested.path) === source.path))) {
      blockers.push(finding("UNREQUESTED_SOURCE", `Mapping source is not declared by the bound request: ${source.type}:${source.id}`, source.path));
    }
  }
  const requiredOccurrences = [...beforeOccurrences.values()].filter((entry) => sourceUids.has(entry.from) || sourceUids.has(entry.to));
  const mappedOccurrenceKeys = new Set(mapping.relation_map.map((entry) => relationKey(entry.occurrence)));
  for (const occurrence of requiredOccurrences) {
    if (!mappedOccurrenceKeys.has(relationKey(occurrence))) blockers.push(finding("RELATION_UNMAPPED", `Relation occurrence is not mapped: ${relationKey(occurrence)}`, occurrence.source_path, occurrence.source_line));
  }
  for (const entry of mapping.relation_map) {
    if (!beforeOccurrences.has(relationKey(entry.occurrence))) blockers.push(finding("RELATION_OCCURRENCE_CHANGED", `Relation occurrence no longer exists: ${relationKey(entry.occurrence)}`, entry.occurrence.source_path, entry.occurrence.source_line));
  }
  const allowed = mapping.request.allowed_output_paths.map((path) => normalizeRelativePath2(path.replace(/\/$/, ""))).filter((path) => Boolean(path));
  const targetKeys = /* @__PURE__ */ new Set();
  const targetUids = /* @__PURE__ */ new Set();
  for (const target of mapping.targets) {
    const path = normalizeRelativePath2(target.path);
    if (!path || !isPathAllowed(path, allowed)) blockers.push(finding("OUTPUT_PATH_NOT_ALLOWED", `Target path is outside allowed_output_paths: ${target.path}`, target.path));
    if (targetKeys.has(target.key)) blockers.push(finding("DUPLICATE_TARGET_KEY", `Duplicate target key: ${target.key}`, target.path));
    targetKeys.add(target.key);
    if (target.snapshot.path !== target.path) blockers.push(finding("TARGET_SNAPSHOT_PATH_MISMATCH", `Target snapshot path does not match target.path for ${target.key}`, target.path));
    const uid = `${target.type}:${target.id}`;
    if (targetUids.has(uid)) blockers.push(finding("TARGET_ID_CONFLICT", `Duplicate target identity: ${uid}`, target.path));
    targetUids.add(uid);
    if (beforeGraph.nodes.some((node) => node.uid === uid) && !sourceUids.has(uid)) {
      blockers.push(finding("TARGET_ID_CONFLICT", `Target identity already exists outside this migration: ${uid}`, target.path));
    }
    if (!schema.types[target.type] || !new RegExp(schema.idPatterns[target.type] ?? ".*").test(target.id)) blockers.push(finding("INVALID_TARGET_ID", `Target identity does not match configured type/id: ${uid}`, target.path));
    if (path && !matchesConfiguredArtifactPath(path, schema)) blockers.push(finding("TARGET_PATH_NOT_SCANNED", `Target path is not covered by the active artifact configuration: ${path}`, path));
  }
  for (const identity of mapping.identity_map) {
    for (const key of identity.target_keys) if (!targetKeys.has(key)) blockers.push(finding("TARGET_KEY_NOT_FOUND", `identity_map refers to unknown target key: ${key}`));
  }
  for (const source of mapping.sources) {
    const identities = mapping.identity_map.filter((entry) => entry.source_type === source.type && entry.source_id === source.id);
    if (identities.length !== 1) blockers.push(finding("IDENTITY_MAP_INCOMPLETE", `Expected exactly one identity_map entry for ${source.type}:${source.id}, found ${identities.length}`, source.path));
    if (identities[0] && identities[0].source_disposition !== source.disposition) blockers.push(finding("IDENTITY_DISPOSITION_MISMATCH", `identity_map disposition differs for ${source.type}:${source.id}`, source.path));
  }
  const snapshots = /* @__PURE__ */ new Map();
  const buffers = /* @__PURE__ */ new Map();
  for (const expected of [...mapping.sources.map((item) => item.snapshot), ...mapping.targets.map((item) => item.snapshot)]) {
    const normalized = normalizeRelativePath2(expected.path);
    if (!normalized) {
      blockers.push(finding("PATH_OUTSIDE_ROOT", `Invalid project-relative path: ${expected.path}`, expected.path));
      continue;
    }
    if (snapshots.has(normalized) && !sameSnapshot(snapshots.get(normalized), { ...expected, path: normalized })) {
      blockers.push(finding("SNAPSHOT_CONFLICT", `Multiple incompatible snapshots were supplied for ${normalized}`, normalized));
      continue;
    }
    const actual = await verifySnapshot(root, { ...expected, path: normalized }, blockers);
    if (actual) snapshots.set(normalized, actual);
    const raw = await readContainedFile(root, normalized);
    if (raw) buffers.set(normalized, raw);
  }
  snapshots.set(currentConfig.path, currentConfig);
  const declaredSnapshots = [
    mapping.config_snapshot,
    ...mapping.sources.map((source) => source.snapshot),
    ...mapping.targets.map((target) => target.snapshot)
  ];
  const checkedDeclaredModes = /* @__PURE__ */ new Set();
  for (const declared of declaredSnapshots) {
    const declaredMode = declared.mode ?? null;
    const declaredPath = normalizeRelativePath2(declared.path) ?? declared.path;
    const key = `${declaredPath}	${declared.exists}	${declaredMode}`;
    if (checkedDeclaredModes.has(key)) continue;
    checkedDeclaredModes.add(key);
    if (!isPosixFileMode(declaredMode)) {
      blockers.push(finding("MODE_OUT_OF_RANGE", `Frozen mode is not a POSIX permission value: ${formatMode(declaredMode)}`, declaredPath));
    } else if (declared.exists && declaredMode === null) {
      blockers.push(finding("MODE_MISSING_FOR_EXISTING_FILE", `Existing file must freeze its POSIX mode: ${declaredPath}`, declaredPath));
    } else if (!declared.exists && declaredMode !== null) {
      blockers.push(finding("MODE_NOT_APPLICABLE", `A POSIX mode was frozen for a path that does not exist: ${declaredPath}`, declaredPath));
    }
  }
  const moveIds = /* @__PURE__ */ new Set();
  const rangesByPath = /* @__PURE__ */ new Map();
  const fragments = /* @__PURE__ */ new Map();
  for (const move of mapping.content_moves) {
    if (moveIds.has(move.id)) blockers.push(finding("DUPLICATE_CONTENT_MOVE", `Duplicate content move id: ${move.id}`));
    moveIds.add(move.id);
    const sourcePath = normalizeRelativePath2(move.source.path);
    const targetPath = normalizeRelativePath2(move.target.path);
    if (!sourcePath || !buffers.has(sourcePath)) {
      blockers.push(finding("SOURCE_NOT_FOUND", `Content move source is unavailable: ${move.source.path}`, move.source.path));
      continue;
    }
    if (!targetPath || !isPathAllowed(targetPath, allowed)) {
      blockers.push(finding("OUTPUT_PATH_NOT_ALLOWED", `Content move target is outside allowed_output_paths: ${move.target.path}`, move.target.path));
      continue;
    }
    const fragment = validateSpan(buffers.get(sourcePath), { ...move.source, path: sourcePath }, blockers);
    if (!fragment) continue;
    fragments.set(move.id, fragment);
    const pathMoves = rangesByPath.get(sourcePath) ?? [];
    for (const existing of pathMoves) {
      if (Math.max(existing.source.start_byte, move.source.start_byte) < Math.min(existing.source.end_byte, move.source.end_byte)) {
        const exactExplicitCopy = existing.source.start_byte === move.source.start_byte && existing.source.end_byte === move.source.end_byte && [existing, move].filter((item) => item.target.mode === "move").length <= 1;
        if (!exactExplicitCopy) blockers.push(finding("SOURCE_SPAN_OVERLAP", `Content moves ${existing.id} and ${move.id} overlap without an exact explicit copy`, sourcePath));
      }
    }
    pathMoves.push(move);
    rangesByPath.set(sourcePath, pathMoves);
    if (dirname8(sourcePath) !== dirname8(targetPath)) {
      for (const link of findRelativeLinks(fragment.toString("utf8"))) {
        const explicitlyEdited = mapping.prose_edits.some((edit) => edit.target_path === targetPath && edit.old_text.includes(link));
        if (!explicitlyEdited) blockers.push(finding("RELATIVE_LINK_REQUIRES_MAPPING", `Relative reference "${link}" changes base directory when moved to ${targetPath}`, sourcePath));
      }
    }
  }
  for (const source of mapping.sources) {
    const node = beforeGraph.nodes.find((candidate) => candidate.type === source.type && candidate.code === source.id && candidate.path === source.path);
    const raw = buffers.get(source.path);
    if (!node || !raw) continue;
    const boundary = locateSoftwareRecord(raw.toString("utf8"), node, beforeGraph.nodes.filter((candidate) => candidate.path === source.path));
    blockers.push(...boundary.blockers);
    if (boundary.range && !rangesCover(boundary.range, rangesByPath.get(source.path) ?? [])) blockers.push(finding("SOURCE_CONTENT_UNMAPPED", `The complete source record ${node.uid} does not have an explicit content destination`, source.path, node.line));
    if (source.type === "feature" && source.disposition === "retired") {
      const criteria = acceptanceCriteria(node);
      const mapped = new Set(mapping.criterion_map.filter((entry) => entry.source_feature === source.id && entry.targets.length > 0).map((entry) => entry.source_criterion));
      for (const criterion of criteria) if (!mapped.has(criterion)) blockers.push(finding("CRITERION_UNMAPPED", `${source.id}:${criterion} has no target criterion`, source.path, node.line));
    }
  }
  const candidateBuffers = /* @__PURE__ */ new Map();
  const touched = /* @__PURE__ */ new Set();
  for (const [sourcePath, moves] of rangesByPath) {
    const original = buffers.get(sourcePath);
    const removals = moves.filter((move) => move.target.mode === "move").sort((left, right) => left.source.start_byte - right.source.start_byte);
    const chunks = [];
    let cursor = 0;
    for (const move of removals) {
      chunks.push(original.subarray(cursor, move.source.start_byte));
      cursor = move.source.end_byte;
    }
    chunks.push(original.subarray(cursor));
    candidateBuffers.set(sourcePath, Buffer.concat(chunks));
    touched.add(sourcePath);
  }
  const movesByTarget = /* @__PURE__ */ new Map();
  for (const move of mapping.content_moves) {
    const targetPath = normalizeRelativePath2(move.target.path);
    if (!targetPath || !fragments.has(move.id)) continue;
    const list = movesByTarget.get(targetPath) ?? [];
    list.push(move);
    movesByTarget.set(targetPath, list);
  }
  for (const [targetPath, moves] of movesByTarget) {
    const base = candidateBuffers.get(targetPath) ?? buffers.get(targetPath) ?? Buffer.alloc(0);
    const appended = [base];
    for (const move of [...moves].sort((left, right) => left.target.order - right.target.order || left.id.localeCompare(right.id))) {
      const separator = move.target.separator ?? (appended.some((item) => item.byteLength > 0) ? "\n" : "");
      appended.push(Buffer.from(separator, "utf8"), fragments.get(move.id));
    }
    candidateBuffers.set(targetPath, Buffer.concat(appended));
    touched.add(targetPath);
    if (!snapshots.has(targetPath)) snapshots.set(targetPath, await snapshotFile(root, targetPath));
  }
  for (const header of mapping.file_headers) {
    const path = normalizeRelativePath2(header.path);
    if (!path || !isPathAllowed(path, allowed)) {
      blockers.push(finding("OUTPUT_PATH_NOT_ALLOWED", `File header path is outside allowed_output_paths: ${header.path}`, header.path));
      continue;
    }
    if (header.affected_records.length === 0 && header.content === "") {
      const unselected = beforeGraph.nodes.filter((node) => node.path === path && !sourceUids.has(node.uid));
      if (unselected.length > 0) {
        blockers.push(finding("FILE_DELETE_HAS_UNSELECTED_RECORDS", `Cannot delete ${path}; it still contains unselected records: ${unselected.map((node) => node.uid).join(", ")}`, path));
      } else {
        candidateBuffers.set(path, Buffer.alloc(0));
        touched.add(path);
      }
      if (!snapshots.has(path)) snapshots.set(path, await snapshotFile(root, path));
      continue;
    }
    const raw = (candidateBuffers.get(path) ?? buffers.get(path) ?? Buffer.alloc(0)).toString("utf8");
    candidateBuffers.set(path, Buffer.from(replaceSoftwareHeader(raw, header.content), "utf8"));
    touched.add(path);
    if (!snapshots.has(path)) snapshots.set(path, await snapshotFile(root, path));
  }
  for (const edit of mapping.prose_edits) {
    const path = normalizeRelativePath2(edit.target_path);
    const sourcePath = normalizeRelativePath2(edit.source.path);
    if (!path || !sourcePath || !buffers.has(sourcePath)) {
      blockers.push(finding("PROSE_EDIT_SOURCE_MISSING", `Prose edit source is unavailable: ${edit.source.path}`, edit.source.path));
      continue;
    }
    if (!isPathAllowed(path, allowed)) {
      blockers.push(finding("OUTPUT_PATH_NOT_ALLOWED", `Prose edit target is outside allowed_output_paths: ${edit.target_path}`, edit.target_path));
      continue;
    }
    if (!validateSpan(buffers.get(sourcePath), { ...edit.source, path: sourcePath }, blockers)) continue;
    const current = (candidateBuffers.get(path) ?? buffers.get(path) ?? Buffer.alloc(0)).toString("utf8");
    const occurrences = current.split(edit.old_text).length - 1;
    if (!edit.old_text || occurrences !== 1) {
      blockers.push(finding("PROSE_EDIT_AMBIGUOUS", `Expected exactly one prose edit match in ${path}, found ${occurrences}`, path));
      continue;
    }
    candidateBuffers.set(path, Buffer.from(current.replace(edit.old_text, edit.new_text), "utf8"));
    touched.add(path);
  }
  const candidates = [];
  const umask = planningUmask();
  for (const path of [...touched].sort()) {
    if (!isPathAllowed(path, allowed)) blockers.push(finding("OUTPUT_PATH_NOT_ALLOWED", `Candidate path is outside allowed_output_paths: ${path}`, path));
    const original = buffers.get(path);
    const candidate = candidateBuffers.get(path) ?? Buffer.alloc(0);
    if (original && original.equals(candidate)) continue;
    const deleteFile = candidate.byteLength === 0;
    const snapshot = snapshots.get(path) ?? await snapshotFile(root, path);
    const action = deleteFile ? "delete" : original ? "replace" : "create";
    candidates.push({
      path,
      action,
      content: deleteFile ? null : candidate.toString("utf8"),
      sha256: deleteFile ? null : digestBytes(candidate),
      mode: action === "delete" ? null : action === "replace" ? snapshot.mode : createModeForUmask(umask),
      original: snapshot,
      diff: readableDiff(path, original?.toString("utf8"), deleteFile ? void 0 : candidate.toString("utf8"))
    });
  }
  const rootDirectory = await probeDirectory(resolve11(root));
  const parentProbes = /* @__PURE__ */ new Map();
  for (const candidate of candidates) {
    const parent = dirname8(candidate.path);
    if (!parentProbes.has(parent)) parentProbes.set(parent, await probeDirectory(resolve11(root, parent)));
  }
  blockers.push(...restructureBoundaryFindings(
    candidates.map((candidate) => {
      const parent = parentProbes.get(dirname8(candidate.path));
      return {
        path: candidate.path,
        action: candidate.action,
        original_exists: candidate.original.exists,
        original_mode: candidate.original.mode,
        original_bytes: candidate.action === "create" ? 0 : candidate.original.size,
        new_bytes: candidate.action === "delete" ? 0 : Buffer.byteLength(candidate.content ?? "", "utf8"),
        mode: candidate.mode,
        parent_exists: parent.exists,
        parent_device: parent.device,
        root_device: rootDirectory.device ?? -1
      };
    }),
    {
      max_operations: RESTRUCTURE_MAX_OPERATIONS,
      max_total_bytes: RESTRUCTURE_MAX_TOTAL_BYTES,
      umask
    }
  ));
  const overrides = new Map(candidates.map((candidate) => [candidate.path, candidate.content]));
  const afterGraph = await scanArtifacts(root, schema, { contents: overrides });
  const beforeIssues = new Set(validateGraph(beforeGraph, schema).map(issueIdentity));
  const candidateIssues = validateGraph(afterGraph, schema);
  for (const issue2 of candidateIssues) {
    if (issue2.severity === "error" && !beforeIssues.has(issueIdentity(issue2))) blockers.push(finding("CANDIDATE_GRAPH_INVALID", `${issue2.code}: ${issue2.message}`, issue2.path, issue2.line));
  }
  const afterTriples = relationTriples(afterGraph);
  for (const expected of expectedRelationTargets(mapping)) {
    if (!afterTriples.has(expected)) blockers.push(finding("MAPPED_RELATION_MISSING", `Mapped relation is absent from the candidate graph: ${expected}`));
  }
  for (const source of mapping.sources) {
    const uid = `${source.type}:${source.id}`;
    const present = afterGraph.nodes.some((node) => node.uid === uid);
    if (source.disposition === "retired" && present && !targetUids.has(uid)) blockers.push(finding("RETIRED_ID_STILL_PRESENT", `Retired identity remains in candidate graph: ${uid}`, source.path));
    if (source.disposition === "preserved" && !present) blockers.push(finding("PRESERVED_ID_MISSING", `Preserved identity is missing from candidate graph: ${uid}`, source.path));
  }
  for (const criterion of mapping.criterion_map) {
    const sourceNode = beforeGraph.nodes.find((node) => node.type === "feature" && node.code === criterion.source_feature);
    if (!sourceNode || !acceptanceCriteria(sourceNode).includes(criterion.source_criterion)) blockers.push(finding("SOURCE_CRITERION_NOT_FOUND", `Source criterion does not exist: ${criterion.source_feature}:${criterion.source_criterion}`, sourceNode?.path, sourceNode?.line));
    for (const target of criterion.targets) {
      const targetNode = afterGraph.nodes.find((node) => node.type === "feature" && node.code === target.feature);
      if (!targetNode || !acceptanceCriteria(targetNode).includes(target.criterion)) blockers.push(finding("TARGET_CRITERION_NOT_FOUND", `Target criterion does not exist: ${target.feature}:${target.criterion}`, targetNode?.path, targetNode?.line));
    }
  }
  for (const header of mapping.file_headers) {
    const actualRecords = afterGraph.nodes.filter((node) => node.path === header.path).map((node) => node.uid).sort();
    const declaredRecords = [...header.affected_records].sort();
    if (canonicalJson(actualRecords) !== canonicalJson(declaredRecords)) blockers.push(finding("FILE_HEADER_RECORD_SET_MISMATCH", `file_headers must name every affected record in ${header.path}`, header.path));
  }
  const e2ePaths = new Set(mapping.sources.filter((source) => source.type === "e2e_test").map((source) => source.path));
  for (const move of mapping.content_moves) {
    if (!e2ePaths.has(move.source.path) || move.source.path === move.target.path) continue;
    for (const path of [move.source.path, move.target.path]) {
      if (!mapping.file_headers.some((header) => header.path === path)) blockers.push(finding("E2E_FILE_HEADER_REQUIRED", `Cross-file E2E moves require final headers for both source and target files: ${path}`, path));
    }
  }
  for (const target of mapping.targets) {
    if (!afterGraph.nodes.some((node) => node.uid === `${target.type}:${target.id}` && node.path === target.path)) blockers.push(finding("TARGET_NOT_COMPILED", `Target identity was not produced at the declared path: ${target.type}:${target.id}`, target.path));
  }
  mergeFindings(unresolved, await scanUnsupportedReferences(
    root,
    [...new Set(mapping.sources.map((source) => source.path))],
    [...new Set([
      ...mapping.targets.map((target) => target.path),
      ...mapping.content_moves.map((move) => move.target.path),
      ...mapping.file_headers.map((header) => header.path)
    ].map((path) => normalizeRelativePath2(path)).filter((path) => path !== void 0))]
  ));
  for (const move of mapping.content_moves) {
    const fragment = fragments.get(move.id);
    const sourcePath = normalizeRelativePath2(move.source.path);
    const targetPath = normalizeRelativePath2(move.target.path);
    if (!fragment || !sourcePath || !targetPath) continue;
    const sourceText = (buffers.get(sourcePath) ?? Buffer.alloc(0)).toString("utf8");
    const targetText = (candidateBuffers.get(targetPath) ?? buffers.get(targetPath) ?? Buffer.alloc(0)).toString("utf8");
    for (const label of footnoteReferenceLabels(fragment.toString("utf8"))) {
      if (!sourceText.includes(footnoteDefinition(label)) || targetText.includes(footnoteDefinition(label))) continue;
      blockers.push(finding(
        "FOOTNOTE_DEFINITION_UNMAPPED",
        `The footnote definition ${footnoteDefinition(label)} stays outside the moved content; ${targetPath} would keep a dangling footnote reference and the mapping must carry the definition explicitly`,
        sourcePath
      ));
    }
  }
  const consumerCandidates = await scanConsumerCandidates(root, [...new Set(mapping.sources.map((source) => source.path))]);
  const plan = {
    schema_version: RESTRUCTURE_PLAN_SCHEMA_VERSION,
    operation_id: randomUUID3(),
    validation_timeout_ms: RESTRUCTURE_VALIDATION_TIMEOUT_MS,
    request_digest: mapping.request_digest,
    mapping_digest: digestRestructureValue(mapping),
    config_snapshot: currentConfig,
    input_snapshots: [...snapshots.values()].sort((left, right) => left.path.localeCompare(right.path)),
    candidates,
    graph_diff: graphDiff(beforeGraph, afterGraph),
    validation: { blockers, unresolved, candidate_issues: candidateIssues, consumer_candidates: consumerCandidates },
    applicable: blockers.length === 0 && unresolved.length === 0
  };
  const planErrors = await validateDomainContract("plan", plan);
  if (planErrors.length > 0) {
    return { ok: false, error: { code: "PLAN_SCHEMA_INVALID", message: "Compiled plan does not match its contract", details: planErrors } };
  }
  return { ok: true, data: plan };
}
async function gateRestructureOperationPlan(operation, plan) {
  const declaredVersion = plan && typeof plan === "object" ? plan.schema_version : void 0;
  if (declaredVersion !== RESTRUCTURE_PLAN_SCHEMA_VERSION) {
    return {
      ok: false,
      error: {
        code: "PLAN_SCHEMA_VERSION_UNSUPPORTED",
        message: `${operation} requires a restructure plan ${RESTRUCTURE_PLAN_SCHEMA_VERSION} document, received ${JSON.stringify(declaredVersion)}`
      }
    };
  }
  const errors = await validateDomainContract("plan", plan);
  if (errors.length > 0) {
    return { ok: false, error: { code: "PLAN_SCHEMA_INVALID", message: `Restructure plan does not match its ${RESTRUCTURE_PLAN_SCHEMA_VERSION} contract`, details: errors } };
  }
  return { ok: true, data: plan };
}
function refusal(code, message, findings = []) {
  return { ok: false, error: { code, message, ...findings.length === 0 ? {} : { details: findings } } };
}
async function loadRestructurePlanDocument(operation, canonicalRoot, planPath) {
  const absolute = resolve11(planPath);
  let info;
  try {
    info = await lstat4(absolute);
  } catch (cause) {
    return refusal("PLAN_FILE_UNREADABLE", `Plan document cannot be read: ${absolute} (${cause.message})`);
  }
  if (info.isSymbolicLink() || !info.isFile()) {
    return refusal("PLAN_FILE_UNSAFE", `Plan document must be the one regular file the operator persisted: ${absolute}`);
  }
  let bytes;
  try {
    bytes = await readFile7(absolute);
  } catch (cause) {
    return refusal("PLAN_FILE_UNREADABLE", `Plan document cannot be read: ${absolute} (${cause.message})`);
  }
  let parsed;
  try {
    parsed = JSON.parse(bytes.toString("utf8"));
  } catch (cause) {
    return refusal("PLAN_FILE_INVALID_JSON", `Plan document is not JSON: ${absolute} (${cause.message})`);
  }
  const gate = await gateRestructureOperationPlan(operation, parsed);
  if (!gate.ok) return gate;
  return { ok: true, data: { path: absolute, realPath: await realpath2(absolute), digest: digestBytes(bytes), root: canonicalRoot, plan: gate.data } };
}
function planRootIdentityFindings(document) {
  const findings = [];
  const record = (path, label) => {
    const normalized = normalizeRelativePath2(path);
    if (!normalized || normalized !== path) {
      findings.push(finding("PLAN_PATH_INVALID", `${label} is not a normalized project-relative path: ${JSON.stringify(path)}`, path));
    }
  };
  record(document.plan.config_snapshot.path, "config_snapshot");
  for (const snapshot of document.plan.input_snapshots) record(snapshot.path, "input_snapshot");
  for (const candidate of document.plan.candidates) {
    record(candidate.path, "candidate");
    record(candidate.original.path, "candidate original");
  }
  if (document.plan.config_snapshot.path !== "artifact-graph.config.yaml") {
    findings.push(finding("ROOT_IDENTITY_MISMATCH", `The plan does not record this project's configuration file: ${document.plan.config_snapshot.path}`));
  }
  const relativePlan = relative7(document.root, document.realPath);
  if (!relativePlan || relativePlan.startsWith("..") || isAbsolute10(relativePlan)) {
    findings.push(finding("ROOT_IDENTITY_MISMATCH", `The plan document is outside the project root: ${document.realPath}`, document.realPath));
  }
  return findings;
}
async function operationBoundaries(root, plan) {
  const rootDirectory = await probeDirectory(resolve11(root));
  const parents = /* @__PURE__ */ new Map();
  const boundaries = [];
  for (const candidate of plan.candidates) {
    const parent = dirname8(candidate.path) || ".";
    if (!parents.has(parent)) parents.set(parent, await probeDirectory(resolve11(root, parent)));
    const probe = parents.get(parent);
    boundaries.push({
      path: candidate.path,
      action: candidate.action,
      original_exists: candidate.original.exists,
      original_mode: candidate.original.mode,
      original_bytes: candidate.action === "create" ? 0 : candidate.original.size,
      new_bytes: candidate.action === "delete" ? 0 : Buffer.byteLength(candidate.content ?? "", "utf8"),
      mode: candidate.mode,
      parent_exists: probe.exists,
      parent_device: probe.device,
      root_device: rootDirectory.device ?? -1
    });
  }
  return boundaries;
}
async function applyPreconditionFindings(root, document) {
  const findings = [];
  const plan = document.plan;
  const currentConfig = await configSnapshot(root);
  if (!sameSnapshot(currentConfig, plan.config_snapshot)) {
    findings.push(finding("CONFIG_CHANGED", "artifact-graph configuration changed after planning", currentConfig.path));
  }
  for (const snapshot of plan.input_snapshots) await verifySnapshot(root, snapshot, findings);
  const relativePlan = relative7(root, document.realPath).replace(/\\/g, "/");
  for (const candidate of plan.candidates) {
    if (candidate.path === relativePlan) {
      findings.push(finding("PLAN_IN_WRITE_SET", `The plan document is inside its own candidate write set: ${candidate.path}`, candidate.path));
    }
    if (candidate.path === RESTRUCTURE_RECOVERY_REL_PATH || candidate.path.startsWith(`${RESTRUCTURE_RECOVERY_REL_PATH}/`)) {
      findings.push(finding("MECHANISM_PATH_IN_WRITE_SET", `A candidate writes inside the mechanism directory: ${candidate.path}`, candidate.path));
    }
    let original;
    try {
      original = await snapshotFile(root, candidate.path);
    } catch (cause) {
      findings.push(finding("CANDIDATE_PATH_UNSAFE", cause.message, candidate.path));
      continue;
    }
    if (!sameSnapshot(original, candidate.original)) {
      findings.push(finding("INPUT_CHANGED", `The candidate path no longer holds its frozen original state: ${candidate.path}`, candidate.path));
    }
    if (candidate.action === "delete") continue;
    if (candidate.mode === null) {
      findings.push(finding("MODE_MISSING", `The candidate has no frozen POSIX mode to apply: ${candidate.path}`, candidate.path));
    }
    if (candidate.sha256 !== digestBytes(Buffer.from(candidate.content ?? "", "utf8"))) {
      findings.push(finding("CANDIDATE_CONTENT_CHANGED", `Candidate bytes no longer match their frozen digest: ${candidate.path}`, candidate.path));
    }
  }
  findings.push(...restructureBoundaryFindings(await operationBoundaries(root, plan), {
    max_operations: RESTRUCTURE_MAX_OPERATIONS,
    max_total_bytes: RESTRUCTURE_MAX_TOTAL_BYTES,
    umask: planningUmask(),
    mode_contract: "apply"
  }));
  return findings;
}
function createRestructureValidationCallback(plan, excludedConsumerPaths = []) {
  const excludedConsumers = new Set(excludedConsumerPaths);
  const addedNodes = plan.graph_diff.added_nodes;
  const removedNodes = new Set(plan.graph_diff.removed_nodes);
  const addedEdges = plan.graph_diff.added_edges;
  const removedEdges = new Set(plan.graph_diff.removed_edges);
  const knownErrors = new Set(plan.validation.candidate_issues.filter((issue2) => issue2.severity === "error").map(issueIdentity));
  const relevantConsumers = new Set(plan.validation.consumer_candidates.map((candidate) => `${candidate.path}	${candidate.line}	${candidate.reference}`));
  const referencePaths = [...new Set(plan.validation.consumer_candidates.map((candidate) => candidate.reference))];
  return async function validateCandidateState(input) {
    const schema = await loadConfig(input.root);
    const graph = await scanArtifacts(input.root, schema);
    if (input.signal.aborted) return { passed: false };
    const nodes = new Set(graph.nodes.map((node) => `${node.uid} @ ${node.path}:${node.line}`));
    const edges = new Set(graph.edges.map(edgeDisplay));
    const nodeIdentityComplete = addedNodes.every((item) => nodes.has(item)) && [...removedNodes].every((item) => !nodes.has(item));
    const edgeIdentityComplete = addedEdges.every((item) => edges.has(item)) && [...removedEdges].every((item) => !edges.has(item));
    const newErrors = validateGraph(graph, schema).filter((issue2) => issue2.severity === "error" && !knownErrors.has(issueIdentity(issue2)));
    const consumers = await scanConsumerCandidates(input.root, referencePaths, excludedConsumers);
    const unplannedConsumers = consumers.filter((candidate) => !relevantConsumers.has(`${candidate.path}	${candidate.line}	${candidate.reference}`));
    const passed = nodeIdentityComplete && edgeIdentityComplete && newErrors.length === 0 && unplannedConsumers.length === 0;
    return { passed };
  };
}
async function applyRestructure(input) {
  if (input.confirmCooperativeWriters !== true) {
    return refusal("COOPERATIVE_WRITERS_UNCONFIRMED", "restructure apply requires the explicit --confirm-cooperative-writers premise and never assumes it");
  }
  const qualification = await qualifyRestructureMechanism(input.root);
  if (!qualification.ok) return qualification;
  const document = await loadRestructurePlanDocument("apply", qualification.data.root, input.planPath);
  if (!document.ok) return document;
  const plan = document.data.plan;
  if (plan.candidates.length === 0) {
    return refusal("PLAN_NO_OPERATIONS", "A plan with no file operations must not be applied and must not reach the mechanism");
  }
  if (!plan.applicable || plan.validation.blockers.length > 0 || plan.validation.unresolved.length > 0) {
    return refusal(
      "PLAN_NOT_APPLICABLE",
      "The plan is not applicable: it still carries blockers or unresolved findings",
      [...plan.validation.blockers, ...plan.validation.unresolved]
    );
  }
  const identity = planRootIdentityFindings(document.data);
  if (identity.length > 0) return refusal("PLAN_BINDING_INVALID", "The plan document does not bind to this project root", identity);
  const drift = await applyPreconditionFindings(qualification.data.root, document.data);
  if (drift.length > 0) return refusal("APPLY_PRECONDITION_FAILED", "The project drifted after planning; nothing was written", drift);
  const mechanismRoot = await ensureRestructureMechanismRoot(qualification.data.root, { create: true });
  if (!mechanismRoot.ok) return mechanismRoot;
  const planRelPath = relative7(qualification.data.root, document.data.realPath).replace(/\\/g, "/");
  const applied = await applyRestructureFileSet(qualification.data.root, plan, {
    validate: createRestructureValidationCallback(plan, [planRelPath])
  });
  if (!applied.ok) return applied;
  const projection = projectRestructureFileSetResult(applied.data, document.data.realPath, document.data.digest);
  return projection.ok ? { ok: true, data: projection } : { ok: false, error: { code: projection.code, message: projection.message, details: projection } };
}
async function recoverRestructure(input) {
  if (input.allParticipantsStopped !== true || input.exclusiveMaintenance !== true) {
    return refusal(
      "MAINTENANCE_CONFIRMATION_REQUIRED",
      "restructure recover requires both --confirm-all-participants-stopped and --confirm-exclusive-maintenance"
    );
  }
  const qualification = await qualifyRestructureMechanism(input.root);
  if (!qualification.ok) return qualification;
  const document = await loadRestructurePlanDocument("recover", qualification.data.root, input.planPath);
  if (!document.ok) return document;
  const identity = planRootIdentityFindings(document.data);
  if (identity.length > 0) return refusal("PLAN_BINDING_INVALID", "The plan document does not bind to this project root", identity);
  const mechanismRoot = await ensureRestructureMechanismRoot(qualification.data.root, { create: false });
  if (!mechanismRoot.ok) return mechanismRoot;
  const recovered = await recoverRestructureFileSet(qualification.data.root, document.data.plan, {
    allParticipantsStopped: true,
    exclusiveMaintenance: true
  });
  if (!recovered.ok) return recovered;
  const projection = projectRestructureFileSetResult(recovered.data, document.data.realPath, document.data.digest);
  return projection.ok ? { ok: true, data: projection } : { ok: false, error: { code: projection.code, message: projection.message, details: projection } };
}
async function pruneRestructureRecovery(input) {
  if (input.confirmCooperativeWriters !== true) {
    return refusal("COOPERATIVE_WRITERS_UNCONFIRMED", "restructure prune-recovery requires the explicit --confirm-cooperative-writers premise and never assumes it");
  }
  if (input.allParticipantsStopped !== input.exclusiveMaintenance) {
    return refusal(
      "MAINTENANCE_CONFIRMATION_REQUIRED",
      "A fault takeover needs --confirm-all-participants-stopped and --confirm-exclusive-maintenance together; neither is accepted alone"
    );
  }
  const qualification = await qualifyRestructureMechanism(input.root);
  if (!qualification.ok) return qualification;
  const document = await loadRestructurePlanDocument("prune-recovery", qualification.data.root, input.planPath);
  if (!document.ok) return document;
  const identity = planRootIdentityFindings(document.data);
  if (identity.length > 0) return refusal("PLAN_BINDING_INVALID", "The plan document does not bind to this project root", identity);
  const mechanismRoot = await ensureRestructureMechanismRoot(qualification.data.root, { create: false });
  if (!mechanismRoot.ok) return mechanismRoot;
  const pruned = await pruneRestructureFileSet(qualification.data.root, document.data.plan, {
    allParticipantsStopped: input.allParticipantsStopped,
    exclusiveMaintenance: input.exclusiveMaintenance
  });
  if (!pruned.ok) return pruned;
  const projection = projectRestructureFileSetResult(pruned.data, document.data.realPath, document.data.digest);
  return projection.ok ? { ok: true, data: projection } : { ok: false, error: { code: projection.code, message: projection.message, details: projection } };
}
var RESTRUCTURE_PLAN_SCHEMA_VERSION, RESTRUCTURE_VALIDATION_TIMEOUT_MS, RESTRUCTURE_MAX_OPERATIONS, RESTRUCTURE_MAX_TOTAL_BYTES, MAX_POSIX_MODE, CREATE_MODE_BASE, MODULE_DIRECTORY, CONTRACT_ROOT, SKIPPED_SCAN_DIRS, TEXT_EXTENSIONS, MARKDOWN_LINK_PATTERN, RUNTIME_PATH_MARKER, MARKDOWN_FILE_SUFFIX, SCRIPT_FILE_SUFFIX;
var init_restructure = __esm({
  "src/restructure.ts"() {
    "use strict";
    init_index();
    init_contract_kernel();
    init_restructure_software();
    init_restructure_file_set();
    RESTRUCTURE_PLAN_SCHEMA_VERSION = "1.1";
    RESTRUCTURE_VALIDATION_TIMEOUT_MS = 3e4;
    RESTRUCTURE_MAX_OPERATIONS = 1024;
    RESTRUCTURE_MAX_TOTAL_BYTES = 256 * 1024 * 1024;
    MAX_POSIX_MODE = 511;
    CREATE_MODE_BASE = 438;
    MODULE_DIRECTORY = typeof __dirname === "string" ? __dirname : dirname8(fileURLToPath3(import.meta.url));
    CONTRACT_ROOT = join14(MODULE_DIRECTORY, "..", "contracts");
    SKIPPED_SCAN_DIRS = /* @__PURE__ */ new Set([".git", "node_modules", "dist", "coverage", ".tmp", ".codex", ".worktrees", ".foundation-file-apply", ".artifact-graph"]);
    TEXT_EXTENSIONS = /\.(?:md|markdown|json|ya?ml|[cm]?[jt]sx?)$/i;
    MARKDOWN_LINK_PATTERN = /!?\[([^\]\n]*)\]\(([^)\n]+)\)/g;
    RUNTIME_PATH_MARKER = /\.join\s*\(|\$\{[^}]*\}|["'`]\s*\+|\+\s*["'`]/;
    MARKDOWN_FILE_SUFFIX = /\.(?:md|markdown)$/i;
    SCRIPT_FILE_SUFFIX = /\.(?:[cm]?[jt]sx?)$/i;
  }
});

// src/bidirectional-alignment.ts
import { createHash as createHash5 } from "crypto";
import { existsSync as existsSync4 } from "fs";
import { lstat as lstat5, readdir as readdir5, readFile as readFile8, realpath as realpath3, writeFile as writeFile3 } from "fs/promises";
import { homedir } from "os";
import { dirname as dirname9, isAbsolute as isAbsolute11, join as join15, relative as relative8, resolve as resolve12, sep as sep2 } from "path";
import yaml4 from "js-yaml";
function normalizeSlashPath(value) {
  return value.replace(/\\/g, "/").replace(/^\.\//, "");
}
function splitCleanSegments(rawPath) {
  return rawPath.replace(/\\/g, "/").split("/").filter((seg) => seg.length > 0 && seg !== ".");
}
function hasForbiddenSegment(segments) {
  return segments.some((seg) => FORBIDDEN_PATH_SEGMENTS.has(seg));
}
async function resolveSafeWithinRoot(rootReal, relPath) {
  if (typeof relPath !== "string" || relPath.trim().length === 0 || relPath.includes("\0")) {
    return { ok: false, reason: "\u8DEF\u5F84\u4E0D\u80FD\u4E3A\u7A7A\u6216\u5305\u542B\u7A7A\u5B57\u7B26" };
  }
  const normalized = normalizeSlashPath(relPath.trim());
  if (isAbsolute11(normalized) || normalized.startsWith("/")) {
    return { ok: false, reason: `\u4ED3\u5185\u8DEF\u5F84\u5FC5\u987B\u662F\u76F8\u5BF9\u8DEF\u5F84\uFF0C\u7981\u6B62\u4F7F\u7528\u7EDD\u5BF9\u8DEF\u5F84\uFF1A${relPath}` };
  }
  const segments = splitCleanSegments(normalized);
  if (segments.length === 0 || segments.includes("..")) {
    return { ok: false, reason: `\u4ED3\u5185\u8DEF\u5F84\u7981\u6B62\u5305\u542B ".." \u8D8A\u754C\u7247\u6BB5\uFF1A${relPath}` };
  }
  if (hasForbiddenSegment(segments)) {
    return { ok: false, reason: `\u4ED3\u5185\u8DEF\u5F84\u547D\u4E2D\u53D7\u4FDD\u62A4\u7684\u9690\u85CF\u76EE\u5F55\uFF1A${relPath}` };
  }
  let cursor = rootReal;
  for (const segment of segments) {
    cursor = join15(cursor, segment);
    try {
      const st = await lstat5(cursor);
      if (st.isSymbolicLink()) {
        return { ok: false, reason: `\u5B89\u5168\u7B56\u7565\u62D2\u7EDD\u8BFB\u53D6\u7B26\u53F7\u94FE\u63A5\u8DEF\u5F84\uFF1A${normalized}` };
      }
    } catch (error) {
      if (error.code === "ENOENT") {
        return { ok: false, reason: `\u8DEF\u5F84\u4E0D\u5B58\u5728\uFF1A${normalized}` };
      }
      return { ok: false, reason: `\u65E0\u6CD5\u8BBF\u95EE\u8DEF\u5F84 ${normalized}\uFF1A${error.message}` };
    }
  }
  const realTarget = await realpath3(cursor);
  if (realTarget !== rootReal && !realTarget.startsWith(`${rootReal}${sep2}`)) {
    return { ok: false, reason: `\u771F\u5B9E\u8DEF\u5F84\u5DF2\u9003\u9038\u5F53\u524D\u4ED3\u5E93\u6839\u76EE\u5F55\uFF1A${normalized}` };
  }
  const finalStat = await lstat5(realTarget);
  if (!finalStat.isFile()) {
    return { ok: false, reason: `\u76EE\u6807\u8DEF\u5F84\u4E0D\u662F\u5E38\u89C4\u6587\u4EF6\uFF1A${normalized}` };
  }
  return { ok: true, relNormalized: segments.join("/"), fullRealPath: realTarget };
}
async function resolveSafeRelatedRepo(baseRootReal, relRepo) {
  if (typeof relRepo !== "string" || relRepo.trim().length === 0 || relRepo.includes("\0")) {
    return { ok: false, reason: "\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u4E0D\u80FD\u4E3A\u7A7A\u6216\u5305\u542B\u7A7A\u5B57\u7B26" };
  }
  const trimmed = relRepo.trim().replace(/\\/g, "/");
  if (isAbsolute11(trimmed) || trimmed.startsWith("/")) {
    return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u5FC5\u987B\u4F7F\u7528\u76F8\u5BF9\u8DEF\u5F84\uFF0C\u7981\u6B62\u7EDD\u5BF9\u8DEF\u5F84\uFF1A${relRepo}` };
  }
  const rawSegments = trimmed.split("/").filter((seg) => seg.length > 0 && seg !== ".");
  let leadingDotDots = 0;
  let seenNonDotDot = false;
  for (const seg of rawSegments) {
    if (seg === "..") {
      if (seenNonDotDot) {
        return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u4E2D\u95F4\u4E0D\u5141\u8BB8\u5939\u6742 ".."\uFF1A${relRepo}` };
      }
      leadingDotDots += 1;
    } else {
      seenNonDotDot = true;
    }
  }
  if (leadingDotDots > MAX_REPO_PARENT_HOPS) {
    return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u8D8A\u8FC7\u5141\u8BB8\u7684\u5DE5\u4F5C\u533A\u7236\u7EA7\u6DF1\u5EA6\uFF08\u6700\u591A ${MAX_REPO_PARENT_HOPS} \u7EA7\uFF09\uFF1A${relRepo}` };
  }
  const nonDotSegments = rawSegments.filter((seg) => seg !== "..");
  if (hasForbiddenSegment(nonDotSegments) || nonDotSegments.some((seg) => seg.startsWith("."))) {
    return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u7981\u6B62\u6307\u5411\u9690\u85CF\u6216\u654F\u611F\u76EE\u5F55\uFF1A${relRepo}` };
  }
  let ancestor = baseRootReal;
  for (let i = 0; i < leadingDotDots; i += 1) {
    const nextParent = dirname9(ancestor);
    if (nextParent === ancestor) {
      return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u8D8A\u8FC7\u6587\u4EF6\u7CFB\u7EDF\u6839\u76EE\u5F55\uFF1A${relRepo}` };
    }
    ancestor = nextParent;
  }
  const userHome = homedir();
  const ancestorReal = await realpath3(ancestor).catch(() => ancestor);
  if (ancestorReal === "/" || ancestorReal === userHome) {
    return { ok: false, reason: `\u5B89\u5168\u7B56\u7565\u7981\u6B62\u4EE5\u7CFB\u7EDF\u6839\u6216\u7528\u6237\u4E3B\u76EE\u5F55\u4F5C\u4E3A\u5DE5\u4F5C\u533A\u8FB9\u754C\uFF1A${relRepo}` };
  }
  let cursor = ancestorReal;
  for (const seg of nonDotSegments) {
    cursor = join15(cursor, seg);
    try {
      const st = await lstat5(cursor);
      if (st.isSymbolicLink()) {
        return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u5305\u542B\u7B26\u53F7\u94FE\u63A5\uFF0C\u62D2\u7EDD\u9003\u9038\u98CE\u9669\uFF1A${relRepo}` };
      }
    } catch (error) {
      if (error.code === "ENOENT") {
        return { ok: true, repoRealPath: resolve12(baseRootReal, trimmed), exists: false };
      }
      return { ok: false, reason: `\u65E0\u6CD5\u68C0\u67E5\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84 ${relRepo}\uFF1A${error.message}` };
    }
  }
  const targetStat = await lstat5(cursor);
  if (!targetStat.isDirectory()) {
    return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u8DEF\u5F84\u4E0D\u662F\u6709\u6548\u76EE\u5F55\uFF1A${relRepo}` };
  }
  const targetReal = await realpath3(cursor);
  if (targetReal !== ancestorReal && !targetReal.startsWith(`${ancestorReal}${sep2}`)) {
    return { ok: false, reason: `\u5173\u8054\u4ED3\u5E93\u771F\u5B9E\u8DEF\u5F84\u9003\u9038\u51FA\u5141\u8BB8\u7684\u5171\u540C\u5DE5\u4F5C\u533A\u7956\u5148\uFF1A${relRepo}` };
  }
  return { ok: true, repoRealPath: targetReal, exists: true };
}
async function computeFileSha256(absFilePath) {
  const bytes = await readFile8(absFilePath);
  return `sha256:${createHash5("sha256").update(bytes).digest("hex")}`;
}
async function readSafeFileDigest(rootReal, relPath) {
  const resolved = await resolveSafeWithinRoot(rootReal, relPath);
  if (!resolved.ok) {
    return {
      ok: false,
      reason: resolved.reason,
      missing: resolved.reason.startsWith("\u8DEF\u5F84\u4E0D\u5B58\u5728\uFF1A")
    };
  }
  const digest = await computeFileSha256(resolved.fullRealPath);
  return {
    ok: true,
    relNormalized: resolved.relNormalized,
    digest,
    fullRealPath: resolved.fullRealPath
  };
}
async function walkImplementationEntries(rootReal, entryGlobs, excludeGlobs) {
  const matchedFiles = /* @__PURE__ */ new Set();
  const symlinkViolations = /* @__PURE__ */ new Set();
  const explicitHiddenDirSegments = collectExplicitHiddenDirSegments(entryGlobs);
  async function visit(currentDir) {
    let entries;
    try {
      entries = await readdir5(currentDir, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
    for (const entry of entries) {
      if (SKIPPED_WALK_DIRS2.has(entry.name)) continue;
      const fullPath = join15(currentDir, entry.name);
      const rel = relative8(rootReal, fullPath).split(sep2).join("/");
      const isExcluded = excludeGlobs.some((pattern) => matchesRunnerGlob(rel, pattern));
      if (entry.isSymbolicLink()) {
        if (!isExcluded && entryGlobs.some((pattern) => matchesRunnerGlob(rel, pattern) || matchesRunnerGlob(`${rel}/`, pattern))) {
          symlinkViolations.add(rel);
        }
        continue;
      }
      if (entry.isDirectory()) {
        if (isExcluded) continue;
        if (entry.name.startsWith(".") && !explicitHiddenDirSegments.some((segPattern) => matchesRunnerGlob(entry.name, segPattern))) {
          continue;
        }
        await visit(fullPath);
        continue;
      }
      if (entry.isFile() && !isExcluded) {
        if (entryGlobs.some((pattern) => matchesRunnerGlob(rel, pattern))) {
          matchedFiles.add(rel);
        }
      }
    }
  }
  if (entryGlobs.length > 0) {
    await visit(rootReal);
  }
  return {
    matchedFiles: [...matchedFiles].sort((a, b) => a.localeCompare(b)),
    symlinkViolations: [...symlinkViolations].sort((a, b) => a.localeCompare(b))
  };
}
async function readVersionLockRaw(rootReal) {
  const lockFullPath = join15(rootReal, VERSION_LOCK_PATH);
  if (!existsSync4(lockFullPath)) {
    return { schemaVersion: "1.0", locks: [], artifactRelations: [] };
  }
  const safeCheck = await resolveSafeWithinRoot(rootReal, VERSION_LOCK_PATH);
  if (!safeCheck.ok) {
    throw new Error(safeCheck.reason);
  }
  const raw = JSON.parse(await readFile8(safeCheck.fullRealPath, "utf-8"));
  return {
    schemaVersion: "1.0",
    locks: Array.isArray(raw.locks) ? raw.locks : [],
    artifactRelations: Array.isArray(raw.artifactRelations) ? raw.artifactRelations : []
  };
}
function collectTargetLineageUids(graph, targetUid) {
  const lineage = /* @__PURE__ */ new Set();
  if (targetUid) {
    lineage.add(targetUid);
  }
  if (!graph || !targetUid) {
    return lineage;
  }
  const nodeByUid = new Map(graph.nodes.map((node) => [node.uid, node]));
  const artifactNodeUids = new Set(
    graph.nodes.filter((node) => node.type !== "test" && node.type !== "implementation").map((node) => node.uid)
  );
  const queue = [targetUid];
  const rootNode = nodeByUid.get(targetUid);
  if (rootNode && (rootNode.type === "requirement" || rootNode.type === "prd")) {
    for (const edge2 of graph.edges) {
      if (edge2.to !== targetUid || !artifactNodeUids.has(edge2.from) || lineage.has(edge2.from)) {
        continue;
      }
      if (edge2.kind === "supersedes" || edge2.kind === "partial-supersedes") {
        continue;
      }
      const fromNode = nodeByUid.get(edge2.from);
      if (!fromNode || fromNode.type === "requirement" || fromNode.type === "prd") {
        continue;
      }
      lineage.add(edge2.from);
      queue.push(edge2.from);
    }
  }
  while (queue.length > 0) {
    const current = queue.shift();
    for (const edge2 of graph.edges) {
      if (edge2.from !== current || !artifactNodeUids.has(edge2.to) || lineage.has(edge2.to)) {
        continue;
      }
      if (NON_REFINEMENT_EDGE_KINDS.has(edge2.kind)) {
        continue;
      }
      const targetNode = nodeByUid.get(edge2.to);
      if (targetNode && (targetNode.type === "requirement" || targetNode.type === "prd") && edge2.to !== targetUid) {
        continue;
      }
      lineage.add(edge2.to);
      queue.push(edge2.to);
    }
  }
  return lineage;
}
function evaluateTargetLockFreshness(intra, targetUid) {
  const lockFile = intra.lockFile;
  const staleEdgeIds = intra.staleEdgeIds ?? /* @__PURE__ */ new Set();
  if (!lockFile) {
    return { hasFreshImplementsLock: false, hasFreshVerifiesLock: false };
  }
  const lineage = collectTargetLineageUids(intra.graph, targetUid);
  const targetLocks = lockFile.locks.filter((entry) => lineage.has(`${entry.artifact.type}:${entry.artifact.id}`));
  const hasFreshImplementsLock = targetLocks.some(
    (entry) => entry.kind === "implements" && !staleEdgeIds.has(entry.edgeId)
  );
  const hasFreshVerifiesLock = targetLocks.some(
    (entry) => entry.kind === "verifies" && !staleEdgeIds.has(entry.edgeId)
  );
  return { hasFreshImplementsLock, hasFreshVerifiesLock };
}
function isHistoricalRequirementNode(node, graph, config) {
  const view = resolveNodeTimeView(node, graph, config);
  if (view.bucket === "history") {
    return true;
  }
  if (view.bucket === "current" || view.bucket === "planned") {
    return false;
  }
  const normalizedStatus = typeof node.status === "string" ? node.status.trim().toLowerCase() : "";
  return HISTORICAL_REQUIREMENT_STATUSES.has(normalizedStatus);
}
async function auditIntraRepo(rootReal, strict) {
  const issues = [];
  let config;
  try {
    config = await loadConfig(rootReal);
  } catch (error) {
    issues.push({
      code: "GRAPH_CONFIG_ERROR",
      layer: "intra-repo",
      severity: "error",
      message: `\u65E0\u6CD5\u52A0\u8F7D\u5355\u4ED3\u5236\u54C1\u56FE\u914D\u7F6E artifact-graph.config.yaml\uFF1A${error.message}`,
      file: "artifact-graph.config.yaml",
      remediation: ["\u68C0\u67E5\u5E76\u4FEE\u590D\u5F53\u524D\u4ED3\u5E93\u6839\u76EE\u5F55\u7684 artifact-graph.config.yaml \u8BED\u6CD5\u53CA\u5FC5\u586B\u5B57\u6BB5\uFF08\u5982 allowedEdges\uFF09\u3002"]
    });
    return {
      checked: true,
      graphErrorCount: 1,
      totalLocks: 0,
      freshLocks: 0,
      implementsLocksCount: 0,
      verifiesLocksCount: 0,
      hasFreshImplementsLock: false,
      hasFreshVerifiesLock: false,
      implementationSurfaceChecked: false,
      matchedEntries: [],
      unclaimedEntries: [],
      issues
    };
  }
  const graph = await scanArtifacts(rootReal, config);
  const graphIssues = validateGraph(graph, config);
  const graphErrors = graphIssues.filter((item) => item.severity === "error");
  for (const item of graphErrors) {
    issues.push({
      code: item.code,
      layer: "intra-repo",
      severity: "error",
      message: `\u56FE\u6821\u9A8C\u5931\u8D25\uFF08${item.code}\uFF09\uFF1A${item.message}`,
      file: item.path,
      uid: item.node,
      remediation: [`\u6253\u5F00 ${item.path}:${item.line} \u4FEE\u590D ${item.code} \u95EE\u9898\u540E\u91CD\u65B0\u8FD0\u884C\u6821\u9A8C\u3002`]
    });
  }
  const lockAudit = await auditVersionLock(rootReal, VERSION_LOCK_PATH, graph, config);
  const lockFile = await readVersionLockRaw(rootReal);
  const staleEdgeIds = new Set(
    lockAudit.issues.filter((issue2) => issue2.status !== "missing_lock" && !(issue2.status === "orphan_lock" && issue2.message.startsWith("Liveness:"))).map((issue2) => issue2.edgeId)
  );
  const implementsLocks = lockFile.locks.filter((entry) => entry.kind === "implements");
  const verifiesLocks = lockFile.locks.filter((entry) => entry.kind === "verifies");
  const hasFreshImplementsLock = implementsLocks.some((entry) => !staleEdgeIds.has(entry.edgeId));
  const hasFreshVerifiesLock = verifiesLocks.some((entry) => !staleEdgeIds.has(entry.edgeId));
  for (const lockIssue of lockAudit.issues) {
    const blocking = isVersionLockIssueBlocking(lockIssue, strict || Boolean(config.implementationSurface?.requireCodeLocks));
    issues.push({
      code: lockIssue.status,
      layer: "intra-repo",
      severity: blocking ? "error" : "warning",
      message: `\u7248\u672C\u9501\u5F02\u5E38\uFF08${lockIssue.status}\uFF09\uFF1A${lockIssue.message}`,
      edgeId: lockIssue.edgeId,
      file: lockIssue.source && "path" in lockIssue.source ? lockIssue.source.path : lockIssue.artifact?.path,
      uid: lockIssue.artifact ? `${lockIssue.artifact.type}:${lockIssue.artifact.id}` : void 0,
      remediation: lockIssue.remediation ?? ["\u8FD0\u884C `artifact-graph version-lock refresh --all` \u5237\u65B0\u5E76\u6838\u5BF9\u7248\u672C\u9501\u3002"]
    });
  }
  const surface = config.implementationSurface;
  let matchedEntries = [];
  const unclaimedEntries = [];
  const implementationSurfaceChecked = Boolean(surface);
  if (surface) {
    if (surface.requireCodeLocks === true && lockFile.locks.length === 0) {
      issues.push({
        code: "MISSING_CODE_LOCKS",
        layer: "intra-repo",
        severity: "error",
        file: VERSION_LOCK_PATH,
        message: "\u5DF2\u5F00\u542F implementationSurface.requireCodeLocks\uFF0C\u4F46 artifacts/traceability-version-lock.json \u4E2D\u7684 locks[] \u4E3A\u7A7A\uFF0C\u7F3A\u5C11\u6E90\u7801/\u6D4B\u8BD5\u5B9E\u73B0\u9501\u3002",
        remediation: [
          "\u5728\u6838\u5FC3\u6E90\u7801\u4E0E\u6D4B\u8BD5\u6587\u4EF6\u9876\u90E8\u6DFB\u52A0\u72EC\u7ACB\u8FFD\u6EAF\u6CE8\u91CA\uFF08\u4F8B\u5982 `// @feature <ID>` \u6216 `<!-- @feature <ID> -->`\uFF09\u3002",
          "\u786E\u4FDD artifact-graph.config.yaml \u7684 types.test.paths \u8986\u76D6\u6E90\u7801\u4E0E\u6D4B\u8BD5\u76EE\u5F55\u540E\uFF0C\u8FD0\u884C `artifact-graph version-lock refresh --all`\u3002"
        ]
      });
    }
    const entryGlobs = Array.isArray(surface.entryGlobs) ? surface.entryGlobs : [];
    const excludeGlobs = Array.isArray(surface.excludeGlobs) ? surface.excludeGlobs : [];
    const walked = await walkImplementationEntries(rootReal, entryGlobs, excludeGlobs);
    matchedEntries = walked.matchedFiles;
    for (const symlinkRel of walked.symlinkViolations) {
      issues.push({
        code: "UNSAFE_SYMLINK_PATH",
        layer: "intra-repo",
        severity: "error",
        file: symlinkRel,
        message: `\u68C0\u6D4B\u5230\u5339\u914D implementationSurface.entryGlobs \u7684\u7B26\u53F7\u94FE\u63A5\u5165\u53E3 ${symlinkRel}\uFF0C\u5B89\u5168\u7B56\u7565\u7981\u6B62\u5C06\u7B26\u53F7\u94FE\u63A5\u7EB3\u5165\u5B9E\u73B0\u8BA4\u9886\u3002`,
        remediation: [`\u5C06 ${symlinkRel} \u66FF\u6362\u4E3A\u4ED3\u5185\u771F\u5B9E\u6587\u4EF6\uFF0C\u6216\u5C06\u5176\u52A0\u5165 implementationSurface.excludeGlobs\u3002`]
      });
    }
    const claimedPaths = new Set(implementsLocks.map((entry) => normalizeSlashPath(entry.source.path)));
    for (const entryPath of matchedEntries) {
      if (!claimedPaths.has(entryPath)) {
        unclaimedEntries.push(entryPath);
        issues.push({
          code: "UNCLAIMED_IMPLEMENTATION_ENTRY",
          layer: "intra-repo",
          severity: "error",
          file: entryPath,
          message: `\u516C\u5F00\u5B9E\u73B0\u5165\u53E3 ${entryPath} \u672A\u88AB\u4EFB\u4F55\u8BE6\u7EC6\u8BBE\u8BA1\u5236\u54C1\u901A\u8FC7 implements \u9501\u8BA4\u9886\uFF0C\u8BF7\u5148\u8865\u9F50\u8BBE\u8BA1\u5236\u54C1\u5E76\u5EFA\u7ACB\u8FFD\u6EAF\u7ED1\u5B9A\u3002`,
          remediation: [
            `\u786E\u8BA4\u6216\u8865\u9F50 ${entryPath} \u5BF9\u5E94\u7684 feature/design \u5236\u54C1\u540E\uFF0C\u5728\u8BE5\u6587\u4EF6\u9876\u90E8\u6DFB\u52A0\u72EC\u7ACB\u8FFD\u6EAF\u6CE8\u91CA\uFF08\u5982 \`// @feature <ID>\` \u6216 \`<!-- @feature <ID> -->\`\uFF09\u3002`,
            `\u786E\u8BA4 artifact-graph.config.yaml \u7684 types.test.paths \u5305\u542B\u8BE5\u6587\u4EF6\uFF0C\u518D\u8FD0\u884C \`artifact-graph version-lock refresh --all\` \u5237\u65B0\u7248\u672C\u9501\u3002`
          ]
        });
      }
    }
  }
  return {
    checked: true,
    graphErrorCount: graphErrors.length,
    totalLocks: lockAudit.totalLocks,
    freshLocks: lockAudit.fresh,
    implementsLocksCount: implementsLocks.length,
    verifiesLocksCount: verifiesLocks.length,
    hasFreshImplementsLock,
    hasFreshVerifiesLock,
    implementationSurfaceChecked,
    matchedEntries,
    unclaimedEntries,
    issues,
    config,
    graph,
    lockFile,
    staleEdgeIds
  };
}
async function readJsonSafe(rootReal, relPath) {
  const fullCandidate = join15(rootReal, relPath);
  if (!existsSync4(fullCandidate)) {
    return { exists: false };
  }
  const safe = await resolveSafeWithinRoot(rootReal, relPath);
  if (!safe.ok) {
    return { exists: true, ok: false, error: safe.reason };
  }
  try {
    const raw = await readFile8(safe.fullRealPath, "utf-8");
    return { exists: true, ok: true, data: JSON.parse(raw), fullRealPath: safe.fullRealPath };
  } catch (error) {
    return { exists: true, ok: false, error: `JSON \u89E3\u6790\u5931\u8D25\uFF08${relPath}\uFF09\uFF1A${error.message}` };
  }
}
function isValidPortfolioFileShape(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value;
  return record.schemaVersion === "1.0" && Array.isArray(record.items);
}
function isValidUpstreamBindingsShape(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value;
  return record.schemaVersion === "1.0" && typeof record.upstreamPortfolio === "string" && record.upstreamPortfolio.trim().length > 0 && Array.isArray(record.bindings);
}
function isPlainRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function hasExplicitReceiptFailure(obj) {
  if (obj.ok === false || obj.valid === false) return true;
  if (typeof obj.status === "string" && FAIL_OR_PENDING_RECEIPT_STATUSES.has(obj.status.trim().toLowerCase())) {
    return true;
  }
  if (obj.verdict === "FAIL" || obj.verdict === "BLOCK" || obj.decision === "FAIL" || obj.decision === "BLOCK") {
    return true;
  }
  return false;
}
function hasExplicitReceiptPass(obj) {
  if (obj.ok === true || obj.valid === true) return true;
  if (typeof obj.status === "string") {
    const lower = obj.status.trim().toLowerCase();
    if (lower === "passed" || lower === "pass") return true;
  }
  if (obj.verdict === "PASS" || obj.decision === "PASS") return true;
  return false;
}
async function checkReadonlyReceipt(downstreamRootReal, portfolioRootReal, receiptPath) {
  let check = await resolveSafeWithinRoot(downstreamRootReal, receiptPath);
  if (!check.ok) {
    check = await resolveSafeWithinRoot(portfolioRootReal, receiptPath);
  }
  if (!check.ok) {
    return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u58F0\u660E\u7684\u9A8C\u8BC1\u6536\u636E\u4E0D\u53EF\u7528\uFF08${receiptPath}\uFF09\uFF1A${check.reason}` };
  }
  try {
    const raw = (await readFile8(check.fullRealPath, "utf-8")).trim();
    if (!raw) {
      return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u5185\u5BB9\u4E3A\u7A7A\uFF1A${receiptPath}` };
    }
    if (receiptPath.endsWith(".json") || raw.startsWith("{") || raw.startsWith("[") || raw.startsWith('"')) {
      const parsed = JSON.parse(raw);
      if (!isPlainRecord(parsed)) {
        return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u5FC5\u987B\u662F\u5305\u542B\u6B63\u5411\u901A\u8FC7\u5B57\u6BB5\u7684 JSON \u5BF9\u8C61\uFF1A${receiptPath}` };
      }
      if (hasExplicitReceiptFailure(parsed)) {
        return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u8BB0\u5F55\u4E86\u5931\u8D25\u6216\u672A\u5B8C\u6210\u72B6\u6001\uFF1A${receiptPath}` };
      }
      const nestedReview = isPlainRecord(parsed.independent_review) ? parsed.independent_review : void 0;
      if (nestedReview && hasExplicitReceiptFailure(nestedReview)) {
        return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u4E2D\u7684\u72EC\u7ACB\u5BA1\u9605\u8BB0\u5F55\u4E86\u5931\u8D25\u6216\u672A\u5B8C\u6210\u72B6\u6001\uFF1A${receiptPath}` };
      }
      const passed = hasExplicitReceiptPass(parsed) || (nestedReview ? hasExplicitReceiptPass(nestedReview) : false);
      if (!passed) {
        return {
          valid: false,
          reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u7F3A\u5C11\u660E\u786E\u6B63\u5411\u901A\u8FC7\u5B57\u6BB5\uFF08ok: true / valid: true / status: "passed" / verdict: "PASS" / decision: "PASS"\uFF09\uFF1A${receiptPath}`
        };
      }
      return { valid: true };
    }
    if (/\b(?:FAIL|FAILED|PENDING|BLOCKED|REJECTED|ERROR)\b/i.test(raw)) {
      return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u6587\u672C\u5305\u542B\u5931\u8D25\u6216\u672A\u5B8C\u6210\u72B6\u6001\uFF1A${receiptPath}` };
    }
    if (!/(?:\b(?:PASS|PASSED)\b|(?:ok|valid)\s*:\s*true|(?:verdict|decision)\s*:\s*PASS|status\s*:\s*passed)/i.test(raw)) {
      return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u6587\u672C\u7F3A\u5C11\u660E\u786E\u6B63\u5411\u901A\u8FC7\u58F0\u660E\uFF1A${receiptPath}` };
    }
    return { valid: true };
  } catch (error) {
    return { valid: false, reason: `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u8BFB\u53D6\u6216\u89E3\u6790\u5931\u8D25\uFF08${receiptPath}\uFF09\uFF1A${error.message}` };
  }
}
async function resolveOptionalSafeFile(rootReal, relPath) {
  const checked = await resolveSafeWithinRoot(rootReal, relPath);
  if (checked.ok) {
    return { status: "ok", fullRealPath: checked.fullRealPath, relNormalized: checked.relNormalized };
  }
  if (checked.reason.startsWith("\u8DEF\u5F84\u4E0D\u5B58\u5728\uFF1A")) {
    return { status: "missing" };
  }
  return { status: "unsafe" };
}
async function verifyFileDigestRef(rootReal, ref) {
  if (!isPlainRecord(ref) || typeof ref.path !== "string" || typeof ref.sha256 !== "string") {
    return false;
  }
  if (!/^[a-f0-9]{64}$/.test(ref.sha256)) {
    return false;
  }
  const resolved = await resolveSafeWithinRoot(rootReal, ref.path);
  if (!resolved.ok) {
    return false;
  }
  try {
    const bytes = await readFile8(resolved.fullRealPath);
    const actualSha = createHash5("sha256").update(bytes).digest("hex");
    return actualSha === ref.sha256;
  } catch {
    return false;
  }
}
async function verifyRequirementFileDigestRefs(rootReal, entry) {
  for (const field of ["source", "criterion"]) {
    const ref = entry[field];
    if (ref === void 0) continue;
    if (!await verifyFileDigestRef(rootReal, ref)) {
      return false;
    }
  }
  return true;
}
async function verifyReceiptItemFileDigestRefs(rootReal, entry, singleFields, arrayFields) {
  for (const field of singleFields) {
    const ref = entry[field];
    if (ref === void 0) continue;
    if (!await verifyFileDigestRef(rootReal, ref)) {
      return false;
    }
  }
  for (const field of arrayFields) {
    const list = entry[field];
    if (list === void 0) continue;
    if (!Array.isArray(list)) {
      return false;
    }
    for (const ref of list) {
      if (!await verifyFileDigestRef(rootReal, ref)) {
        return false;
      }
    }
  }
  return true;
}
async function evaluateSingleExecutionReceipt(downstreamRootReal, rawDoc, requirementsInfo) {
  let doc = rawDoc;
  if (Array.isArray(doc) && doc.length > 0) {
    doc = doc[doc.length - 1];
  } else if (isPlainRecord(doc) && Array.isArray(doc.runs) && doc.runs.length > 0) {
    doc = doc.runs[doc.runs.length - 1];
  }
  if (!isPlainRecord(doc)) {
    return false;
  }
  if (Array.isArray(doc.results)) {
    if (doc.results.length === 0) return false;
    if (typeof doc.requirementsSha256 === "string") {
      if (!requirementsInfo || doc.requirementsSha256.toLowerCase() !== requirementsInfo.rawSha256) {
        return false;
      }
    }
    const passedReqIds = /* @__PURE__ */ new Set();
    let passedCount = 0;
    for (const entry of doc.results) {
      if (!isPlainRecord(entry)) return false;
      const reqId = typeof entry.requirementId === "string" ? entry.requirementId : "";
      const isOptional = entry.optional === true || reqId !== "" && Boolean(requirementsInfo?.optionalIds.has(reqId));
      const disposition = typeof entry.disposition === "string" ? entry.disposition : "";
      const isPassed = PASSING_EXECUTION_DISPOSITIONS.has(disposition) && (entry.verdict === "passed" || entry.passed === true);
      if (!isOptional && !isPassed) {
        return false;
      }
      if (isPassed) {
        if (!await verifyReceiptItemFileDigestRefs(
          downstreamRootReal,
          entry,
          ["decision", "applicability"],
          ["evidence", "limitations"]
        )) {
          return false;
        }
        passedCount += 1;
        if (reqId) passedReqIds.add(reqId);
      }
    }
    if (passedCount === 0) return false;
    if (requirementsInfo) {
      for (const reqId of requirementsInfo.requiredIds) {
        if (!passedReqIds.has(reqId)) return false;
      }
    }
    return true;
  }
  if (Array.isArray(doc.items)) {
    if (doc.items.length === 0) return false;
    if (doc.ok === false) return false;
    if (typeof doc.overallStatus === "string" && !ALLOWED_SFT_OVERALL_STATUSES.has(doc.overallStatus)) {
      return false;
    }
    if (Array.isArray(doc.failedIds) && doc.failedIds.length > 0 || Array.isArray(doc.openIds) && doc.openIds.length > 0 || Array.isArray(doc.notExecutedIds) && doc.notExecutedIds.length > 0) {
      return false;
    }
    const coveredIds = /* @__PURE__ */ new Set();
    let passedCount = 0;
    for (const item of doc.items) {
      if (!isPlainRecord(item)) return false;
      const reqId = typeof item.requirementId === "string" ? item.requirementId : "";
      const itemId = typeof item.id === "string" ? item.id : "";
      const isOptional = item.optional === true || reqId !== "" && Boolean(requirementsInfo?.optionalIds.has(reqId));
      const disposition = typeof item.disposition === "string" ? item.disposition : "";
      const isPassed = PASSING_EXECUTION_DISPOSITIONS.has(disposition) && (item.verdict === "passed" || item.passed === true);
      if (!isOptional && !isPassed) {
        return false;
      }
      if (isPassed) {
        if (!await verifyReceiptItemFileDigestRefs(
          downstreamRootReal,
          item,
          [],
          ["evidence"]
        )) {
          return false;
        }
        passedCount += 1;
        if (reqId) coveredIds.add(reqId);
        if (itemId) coveredIds.add(itemId);
      }
    }
    if (passedCount === 0) return false;
    if (requirementsInfo) {
      for (const reqId of requirementsInfo.requiredIds) {
        if (!coveredIds.has(reqId)) return false;
      }
    }
    return true;
  }
  return false;
}
async function verifyDownstreamExecutionReceipt(downstreamRootReal) {
  let reqRelPath = ".release-skill/testing/requirements.json";
  let resultRelPath = ".runs/release-testing/results.json";
  const releaseCfg = await resolveOptionalSafeFile(downstreamRootReal, ".release-skill/project.yaml");
  if (releaseCfg.status === "unsafe") {
    return { valid: false };
  }
  if (releaseCfg.status === "ok") {
    try {
      const loadedYaml = yaml4.load(await readFile8(releaseCfg.fullRealPath, "utf-8"));
      if (isPlainRecord(loadedYaml) && isPlainRecord(loadedYaml.testIntake)) {
        if (typeof loadedYaml.testIntake.requirementsFile === "string" && loadedYaml.testIntake.requirementsFile.trim()) {
          reqRelPath = loadedYaml.testIntake.requirementsFile.trim();
        }
        if (typeof loadedYaml.testIntake.resultFile === "string" && loadedYaml.testIntake.resultFile.trim()) {
          resultRelPath = loadedYaml.testIntake.resultFile.trim();
        }
      }
    } catch {
      return { valid: false };
    }
  }
  let requirementsInfo = null;
  const reqFile = await resolveOptionalSafeFile(downstreamRootReal, reqRelPath);
  if (reqFile.status === "unsafe") {
    return { valid: false };
  }
  if (reqFile.status === "ok") {
    try {
      const reqBytes = await readFile8(reqFile.fullRealPath);
      const reqParsed = JSON.parse(reqBytes.toString("utf-8"));
      if (!isPlainRecord(reqParsed) || !Array.isArray(reqParsed.requirements) || reqParsed.requirements.length === 0) {
        return { valid: false };
      }
      const requiredIds = [];
      const optionalIds = /* @__PURE__ */ new Set();
      for (const entry of reqParsed.requirements) {
        if (!isPlainRecord(entry) || typeof entry.id !== "string" || !entry.id.trim()) {
          return { valid: false };
        }
        const id = entry.id.trim();
        const refsValid = await verifyRequirementFileDigestRefs(downstreamRootReal, entry);
        if (!refsValid) {
          return { valid: false };
        }
        if (entry.optional === true) {
          optionalIds.add(id);
        } else {
          requiredIds.push(id);
        }
      }
      requirementsInfo = {
        rawSha256: createHash5("sha256").update(reqBytes).digest("hex"),
        requiredIds,
        optionalIds
      };
    } catch {
      return { valid: false };
    }
  }
  const receiptCandidates = Array.from(/* @__PURE__ */ new Set([resultRelPath, "artifacts/tests/sft-runs.json"]));
  const parsedReceipts = [];
  for (const rel of receiptCandidates) {
    const candidate = await resolveOptionalSafeFile(downstreamRootReal, rel);
    if (candidate.status === "unsafe") {
      return { valid: false };
    }
    if (candidate.status === "ok") {
      try {
        parsedReceipts.push(JSON.parse(await readFile8(candidate.fullRealPath, "utf-8")));
      } catch {
        return { valid: false };
      }
    }
  }
  if (parsedReceipts.length === 0) {
    return { valid: false };
  }
  for (const doc of parsedReceipts) {
    if (!await evaluateSingleExecutionReceipt(downstreamRootReal, doc, requirementsInfo)) {
      return { valid: false };
    }
  }
  return { valid: true };
}
async function auditPortfolioLayer(rootReal, strict, intraCache) {
  const issues = [];
  const loaded = await readJsonSafe(rootReal, PORTFOLIO_ALLOCATIONS_PATH);
  if (!loaded.exists) {
    throw new Error(`\u5185\u90E8\u9519\u8BEF\uFF1A${PORTFOLIO_ALLOCATIONS_PATH} \u4E0D\u5B58\u5728`);
  }
  if (!loaded.ok || !isValidPortfolioFileShape(loaded.data)) {
    const msg = !loaded.ok ? loaded.error : `${PORTFOLIO_ALLOCATIONS_PATH} \u7ED3\u6784\u65E0\u6548\uFF1A\u5FC5\u987B\u5305\u542B schemaVersion: "1.0" \u4E0E items \u6570\u7EC4\u3002`;
    issues.push({
      code: "INVALID_PORTFOLIO_ALLOCATIONS",
      layer: "portfolio",
      severity: "error",
      file: PORTFOLIO_ALLOCATIONS_PATH,
      message: msg,
      remediation: [`\u68C0\u67E5 ${PORTFOLIO_ALLOCATIONS_PATH} \u7684 JSON \u683C\u5F0F\uFF0C\u786E\u8BA4\u5305\u542B schemaVersion: "1.0" \u4E0E items \u6570\u7EC4\u3002`]
    });
    return {
      portfolioSummary: {
        filePath: PORTFOLIO_ALLOCATIONS_PATH,
        totalItems: 0,
        satisfactionSummary: {
          not_applicable: 0,
          partially_allocated: 0,
          allocated_in_progress: 0,
          traceability_locked: 0,
          verified_satisfied: 0
        },
        items: []
      },
      issues
    };
  }
  const portfolioFile = loaded.data;
  const satisfactionSummary = {
    not_applicable: 0,
    partially_allocated: 0,
    allocated_in_progress: 0,
    traceability_locked: 0,
    verified_satisfied: 0
  };
  const itemEvaluations = [];
  const registeredSourceUids = /* @__PURE__ */ new Set();
  const upstreamBindingCache = /* @__PURE__ */ new Map();
  const executionReceiptCache = /* @__PURE__ */ new Map();
  for (const item of portfolioFile.items) {
    if (typeof item.sourceUid === "string" && item.sourceUid.trim().length > 0) {
      registeredSourceUids.add(item.sourceUid.trim());
    }
    const itemIssues = [];
    const sourceUid = typeof item.sourceUid === "string" ? item.sourceUid : "(unknown)";
    const sourcePath = typeof item.sourcePath === "string" ? item.sourcePath : "";
    const disposition = typeof item.disposition === "string" ? item.disposition : "";
    const remainingScope = Array.isArray(item.remainingScope) ? item.remainingScope.filter((s) => typeof s === "string" && s.trim().length > 0) : [];
    const allocations = Array.isArray(item.allocations) ? item.allocations : [];
    let actualSourceDigest;
    const sourceCheck = await readSafeFileDigest(rootReal, sourcePath);
    if (!sourceCheck.ok) {
      itemIssues.push({
        code: sourceCheck.missing ? "PORTFOLIO_SOURCE_MISSING" : "UNSAFE_TARGET_PATH",
        layer: "portfolio",
        severity: "error",
        uid: sourceUid,
        file: sourcePath || PORTFOLIO_ALLOCATIONS_PATH,
        message: `\u9AD8\u9636\u9700\u6C42\u6E90\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF08${sourceUid}\uFF09\uFF1A${sourceCheck.reason}`,
        remediation: [`\u786E\u8BA4 ${sourcePath || "sourcePath"} \u5B58\u5728\u4E8E\u5F53\u524D\u9AD8\u9636\u4ED3\u5E93\u5185\u4E14\u4E0D\u662F\u7B26\u53F7\u94FE\u63A5\uFF0C\u7136\u540E\u8FD0\u884C \`artifact-graph alignment-lock\`\u3002`]
      });
    } else {
      actualSourceDigest = sourceCheck.digest;
      if (!SHA256_DIGEST_RE.test(item.sourceDigest ?? "") || item.sourceDigest !== actualSourceDigest) {
        itemIssues.push({
          code: "PORTFOLIO_SOURCE_DRIFT",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          file: sourceCheck.relNormalized,
          expectedDigest: item.sourceDigest,
          actualDigest: actualSourceDigest,
          message: `\u9AD8\u9636\u9700\u6C42\u6587\u4EF6 ${sourceCheck.relNormalized} \u5185\u5BB9\u5DF2\u53D8\u66F4\uFF0C\u4E0E portfolio-allocations.json \u8BB0\u5F55\u7684 sourceDigest \u4E0D\u4E00\u81F4\u3002`,
          remediation: [
            `\u5BA1\u9605 ${sourceCheck.relNormalized} \u7684\u9AD8\u9636\u4FEE\u8BA2\uFF0C\u786E\u8BA4\u4E0B\u6E38\u8BE6\u8BBE\u662F\u5426\u9700\u8981\u540C\u6B65\u8C03\u6574\u3002`,
            "\u5728\u5B8C\u6210\u4E0B\u6E38\u540C\u6B65\u786E\u8BA4\u540E\u8FD0\u884C `artifact-graph alignment-lock` \u540C\u6B65\u66F4\u65B0\u6458\u8981\u3002"
          ]
        });
      }
    }
    if (!VALID_DISPOSITIONS.has(disposition)) {
      itemIssues.push({
        code: "INVALID_PORTFOLIO_ALLOCATIONS",
        layer: "portfolio",
        severity: "error",
        uid: sourceUid,
        file: PORTFOLIO_ALLOCATIONS_PATH,
        message: `\u6761\u76EE ${sourceUid} \u7684 disposition="${disposition}" \u975E\u6CD5\uFF0C\u4EC5\u5141\u8BB8 allocated\u3001deferred\u3001merged \u6216 abandoned\u3002`,
        remediation: [`\u5C06 ${sourceUid} \u7684 disposition \u4FEE\u6539\u4E3A\u5408\u6CD5\u679A\u4E3E\u503C\u3002`]
      });
    } else if (disposition === "allocated") {
      if (allocations.length === 0) {
        itemIssues.push({
          code: "UNALLOCATED_ACTIVE_DEMAND",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          file: PORTFOLIO_ALLOCATIONS_PATH,
          message: `\u6D3B\u8DC3\u9AD8\u9636\u9700\u6C42 ${sourceUid} \u5904\u4E8E allocated \u72B6\u6001\uFF0C\u4F46 allocations[] \u4E3A\u7A7A\uFF0C\u5C1A\u672A\u62C6\u5206\u6D3E\u53D1\u7ED9\u4EFB\u4F55\u4E0B\u6E38\u4ED3\u5E93\u3002`,
          remediation: [
            `\u5728 ${PORTFOLIO_ALLOCATIONS_PATH} \u4E2D\u4E3A ${sourceUid} \u6DFB\u52A0\u81F3\u5C11\u4E00\u6761\u4E0B\u6E38\u5206\u914D\u8BB0\u5F55\uFF08targetRepo\u3001targetUid\u3001targetPath\u3001targetDigest\uFF09\uFF0C\u6216\u5728\u7ECF\u6388\u6743\u540E\u8C03\u6574 disposition\u3002`
          ]
        });
      }
    } else {
      const noteOk = typeof item.dispositionNote === "string" && item.dispositionNote.trim().length > 0;
      const mergedOk = disposition !== "merged" || typeof item.mergedInto === "string" && item.mergedInto.trim().length > 0 && item.mergedInto !== sourceUid;
      if (!noteOk || !mergedOk) {
        itemIssues.push({
          code: "MISSING_DISPOSITION_REASON",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          file: PORTFOLIO_ALLOCATIONS_PATH,
          message: disposition === "merged" && !mergedOk ? `\u5DF2\u5408\u5E76\u6761\u76EE ${sourceUid} \u7F3A\u5C11\u6709\u6548\u7684 mergedInto \u76EE\u6807 ID \u6216 dispositionNote \u7406\u7531\u8BF4\u660E\u3002` : `\u975E\u5B9E\u65BD\u6761\u76EE ${sourceUid}\uFF08disposition=${disposition}\uFF09\u7F3A\u5C11\u5FC5\u586B\u7684 dispositionNote \u5904\u7F6E\u7406\u7531\u3002`,
          remediation: [
            disposition === "merged" ? `\u4E3A ${sourceUid} \u8865\u5145\u6709\u6548\u7684 mergedInto \u76EE\u6807\u4E0E dispositionNote \u8BF4\u660E\u3002` : `\u4E3A ${sourceUid} \u8865\u5145\u6E05\u6670\u7684 dispositionNote \u8BF4\u660E\u539F\u56E0\u6216\u91CD\u8BC4\u6761\u4EF6\u3002`
          ]
        });
      }
    }
    const allocationDetails = new Array(allocations.length);
    const activeCarriers = [];
    const absorbedPending = [];
    for (let idx = 0; idx < allocations.length; idx += 1) {
      const alloc = allocations[idx];
      const targetRepo = typeof alloc.targetRepo === "string" ? alloc.targetRepo : "";
      const targetUid = typeof alloc.targetUid === "string" ? alloc.targetUid : "";
      const targetPath = typeof alloc.targetPath === "string" ? alloc.targetPath : "";
      const readonlyTarget = alloc.readonlyTarget === true;
      const allocStatus = alloc.allocationStatus === void 0 ? "active" : alloc.allocationStatus;
      if (allocStatus !== "active" && allocStatus !== "absorbed") {
        itemIssues.push({
          code: "INVALID_PORTFOLIO_ALLOCATIONS",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          targetRepo,
          targetUid,
          file: PORTFOLIO_ALLOCATIONS_PATH,
          message: `\u5206\u914D\u6761\u76EE ${sourceUid} -> ${targetUid} \u7684 allocationStatus="${String(alloc.allocationStatus)}" \u975E\u6CD5\uFF0C\u4EC5\u5141\u8BB8 "active" \u6216 "absorbed"\u3002`,
          remediation: ['\u5C06 allocationStatus \u4FEE\u6B63\u4E3A "active" \u6216 "absorbed"\uFF08\u6216\u79FB\u9664\u8BE5\u53EF\u9009\u5B57\u6BB5\u9ED8\u8BA4\u6309 active \u5904\u7406\uFF09\u3002']
        });
        allocationDetails[idx] = {
          targetRepo,
          targetUid,
          targetPath,
          readonlyTarget,
          allocationStatus: String(alloc.allocationStatus),
          targetRepoReachable: false,
          satisfied: false,
          hasFreshImplementsLock: false,
          hasFreshVerifiesLock: false
        };
        continue;
      }
      if (allocStatus === "absorbed") {
        absorbedPending.push({ index: idx, alloc });
        continue;
      }
      let repoReachable = false;
      let resolvedDownstreamRoot;
      let hasFreshImplementsLock = false;
      let hasFreshVerifiesLock = false;
      let verifiedReceiptValid;
      let allocOk = true;
      const repoCheck = await resolveSafeRelatedRepo(rootReal, targetRepo);
      if (!repoCheck.ok) {
        allocOk = false;
        itemIssues.push({
          code: "UNSAFE_TARGET_PATH",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          targetRepo,
          targetUid,
          file: PORTFOLIO_ALLOCATIONS_PATH,
          message: `\u5206\u914D\u6761\u76EE targetRepo \u5B89\u5168\u6821\u9A8C\u5931\u8D25\uFF08${sourceUid} -> ${targetRepo}\uFF09\uFF1A${repoCheck.reason}`,
          remediation: ["\u5C06 targetRepo \u4FEE\u6B63\u4E3A\u6307\u5411\u540C\u7236\u7EA7\u6216\u5DE5\u4F5C\u533A\u5144\u5F1F\u4ED3\u5E93\u7684\u5408\u6CD5\u76F8\u5BF9\u8DEF\u5F84\uFF0C\u907F\u514D\u8D8A\u754C\u6216\u7B26\u53F7\u94FE\u63A5\u3002"]
        });
      } else if (!repoCheck.exists) {
        allocOk = false;
        itemIssues.push({
          code: "TARGET_REPO_UNREACHABLE",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          targetRepo,
          targetUid,
          file: PORTFOLIO_ALLOCATIONS_PATH,
          message: `\u4E0B\u6E38\u76EE\u6807\u4ED3\u5E93\u5728\u672C\u673A\u4E0D\u5B58\u5728\u6216\u4E0D\u53EF\u8FBE\uFF1A${targetRepo}\uFF08\u7528\u4E8E\u627F\u63A5 ${sourceUid} -> ${targetUid}\uFF09\u3002`,
          remediation: [`\u786E\u8BA4\u4E0B\u6E38\u4ED3\u5E93 ${targetRepo} \u5DF2\u68C0\u51FA\u5230\u5DE5\u4F5C\u533A\u6B63\u786E\u4F4D\u7F6E\uFF0C\u6216\u4FEE\u6B63 targetRepo \u76F8\u5BF9\u8DEF\u5F84\u3002`]
        });
      } else {
        repoReachable = true;
        resolvedDownstreamRoot = repoCheck.repoRealPath;
        const downstreamRoot = repoCheck.repoRealPath;
        const targetFileCheck = await readSafeFileDigest(downstreamRoot, targetPath);
        if (!targetFileCheck.ok) {
          allocOk = false;
          itemIssues.push({
            code: targetFileCheck.missing ? "DOWNSTREAM_TARGET_MISSING" : "UNSAFE_TARGET_PATH",
            layer: "portfolio",
            severity: "error",
            uid: sourceUid,
            targetRepo,
            targetUid,
            file: targetPath || PORTFOLIO_ALLOCATIONS_PATH,
            message: `\u4E0B\u6E38\u76EE\u6807\u5236\u54C1\u6821\u9A8C\u5931\u8D25\uFF08${targetRepo}/${targetPath}\uFF09\uFF1A${targetFileCheck.reason}`,
            remediation: [`\u5728\u4E0B\u6E38\u4ED3\u5E93 ${targetRepo} \u4E2D\u521B\u5EFA\u6216\u6062\u590D ${targetPath}\uFF0C\u5E76\u5728\u53CC\u65B9\u540C\u6B65\u540E\u8FD0\u884C \`artifact-graph alignment-lock\`\u3002`]
          });
        } else {
          if (!SHA256_DIGEST_RE.test(alloc.targetDigest ?? "") || alloc.targetDigest !== targetFileCheck.digest) {
            allocOk = false;
            itemIssues.push({
              code: "DOWNSTREAM_DESIGN_EVOLVED",
              layer: "portfolio",
              severity: "error",
              uid: sourceUid,
              targetRepo,
              targetUid,
              file: `${targetRepo}/${targetFileCheck.relNormalized}`,
              expectedDigest: alloc.targetDigest,
              actualDigest: targetFileCheck.digest,
              message: `\u4E0B\u6E38\u8BE6\u8BBE\u5236\u54C1 ${targetRepo}/${targetFileCheck.relNormalized}\uFF08${targetUid}\uFF09\u5DF2\u6F14\u8FDB\uFF0C\u9AD8\u9636\u5206\u914D\u8868\u4E2D\u7684 targetDigest \u5C1A\u672A\u540C\u6B65\u6821\u51C6\u3002`,
              remediation: [
                `\u5BF9\u6BD4\u4E0B\u6E38 ${targetRepo}/${targetFileCheck.relNormalized} \u4E0E\u9AD8\u9636 ${sourcePath} \u7684\u5DEE\u5F02\u5E76\u8BC4\u4F30\u662F\u5426\u9700\u8981\u56DE\u5199\u9AD8\u9636\u62C6\u5206\u89C4\u5212\u3002`,
                "\u786E\u8BA4\u4E24\u4FA7\u5185\u5BB9\u4E00\u81F4\u540E\uFF0C\u8FD0\u884C `artifact-graph alignment-lock` \u540C\u6B65\u5237\u65B0\u53CC\u5411\u6458\u8981\u3002"
              ]
            });
          }
          if (readonlyTarget) {
            if (typeof alloc.verifiedReceiptPath === "string" && alloc.verifiedReceiptPath.trim().length > 0) {
              const receipt = await checkReadonlyReceipt(downstreamRoot, rootReal, alloc.verifiedReceiptPath.trim());
              verifiedReceiptValid = receipt.valid;
              if (!receipt.valid) {
                allocOk = false;
                itemIssues.push({
                  code: "READONLY_RECEIPT_INVALID",
                  layer: "portfolio",
                  severity: "error",
                  uid: sourceUid,
                  targetRepo,
                  targetUid,
                  file: alloc.verifiedReceiptPath,
                  message: receipt.reason ?? `\u53EA\u8BFB\u76EE\u6807\u9A8C\u8BC1\u6536\u636E\u65E0\u6548\uFF1A${alloc.verifiedReceiptPath}`,
                  remediation: [`\u6838\u5BF9 ${alloc.verifiedReceiptPath} \u662F\u5426\u6307\u5411\u5B8C\u6574\u4E14\u6709\u6548\u7684\u53EA\u8BFB\u9A8C\u8BC1\u6536\u636E\u6587\u4EF6\u3002`]
                });
              }
            } else if (existsSync4(join15(downstreamRoot, "artifact-graph.config.yaml")) && existsSync4(join15(downstreamRoot, VERSION_LOCK_PATH))) {
              let roIntra = intraCache.get(downstreamRoot);
              if (!roIntra) {
                roIntra = await auditIntraRepo(downstreamRoot, strict);
                intraCache.set(downstreamRoot, roIntra);
              }
              const targetFreshness = evaluateTargetLockFreshness(roIntra, targetUid);
              hasFreshImplementsLock = targetFreshness.hasFreshImplementsLock;
              hasFreshVerifiesLock = targetFreshness.hasFreshVerifiesLock;
              if (roIntra.issues.some((iss) => iss.severity === "error")) {
                allocOk = false;
              }
            }
          } else {
            let cachedBindings = upstreamBindingCache.get(downstreamRoot);
            if (!cachedBindings) {
              const loadedBindings = await readJsonSafe(downstreamRoot, UPSTREAM_BINDINGS_PATH);
              if (!loadedBindings.exists) {
                cachedBindings = { ok: false, error: `\u4E0B\u6E38\u4ED3\u5E93 ${targetRepo} \u7F3A\u5C11 ${UPSTREAM_BINDINGS_PATH}` };
              } else if (!loadedBindings.ok) {
                cachedBindings = { ok: false, error: loadedBindings.error };
              } else if (!isValidUpstreamBindingsShape(loadedBindings.data)) {
                cachedBindings = { ok: false, error: `${targetRepo}/${UPSTREAM_BINDINGS_PATH} \u7ED3\u6784\u65E0\u6548` };
              } else {
                cachedBindings = { ok: true, data: loadedBindings.data };
              }
              upstreamBindingCache.set(downstreamRoot, cachedBindings);
            }
            const matchedBinding = cachedBindings.ok && cachedBindings.data ? cachedBindings.data.bindings.find((b) => b.localUid === targetUid && normalizeSlashPath(b.localPath ?? "") === targetFileCheck.relNormalized && b.upstreamUid === sourceUid && normalizeSlashPath(b.upstreamPath ?? "") === normalizeSlashPath(sourcePath)) : void 0;
            let pointsToThisPortfolio = false;
            if (cachedBindings.ok && cachedBindings.data) {
              const backRef = await resolveSafeRelatedRepo(downstreamRoot, cachedBindings.data.upstreamPortfolio);
              pointsToThisPortfolio = backRef.ok && backRef.exists && backRef.repoRealPath === rootReal;
            }
            if (!matchedBinding || !pointsToThisPortfolio) {
              allocOk = false;
              itemIssues.push({
                code: "UNRECIPROCATED_ALLOCATION",
                layer: "portfolio",
                severity: "error",
                uid: sourceUid,
                targetRepo,
                targetUid,
                file: `${targetRepo}/${UPSTREAM_BINDINGS_PATH}`,
                message: cachedBindings.error ? `\u672A\u5EFA\u7ACB\u53CC\u5411\u4E92\u8BA4\uFF08${sourceUid} -> ${targetRepo}#${targetUid}\uFF09\uFF1A${cachedBindings.error}\u3002` : `\u5355\u8FB9\u5206\u914D\u672A\u4E92\u8BA4\uFF1A\u9AD8\u9636\u4ED3\u5DF2\u5C06 ${sourceUid} \u5206\u914D\u7ED9 ${targetRepo}\uFF08${targetUid}\uFF09\uFF0C\u4F46\u4E0B\u6E38 ${UPSTREAM_BINDINGS_PATH} \u7F3A\u5C11\u5BF9\u5E94\u7684\u56DE\u6307\u7ED1\u5B9A\u3002`,
                remediation: [
                  `\u5728\u4E0B\u6E38\u4ED3\u5E93 ${targetRepo}/${UPSTREAM_BINDINGS_PATH} \u4E2D\u8865\u5145\u56DE\u6307\u7ED1\u5B9A\uFF08localUid: "${targetUid}", upstreamUid: "${sourceUid}"\uFF09\u3002`,
                  "\u7136\u540E\u8FD0\u884C `artifact-graph alignment-lock` \u540C\u6B65\u9501\u5B9A\u53CC\u5411\u6458\u8981\u3002"
                ]
              });
            } else {
              if (matchedBinding.upstreamDigest !== item.sourceDigest || actualSourceDigest && matchedBinding.upstreamDigest !== actualSourceDigest) {
                allocOk = false;
                itemIssues.push({
                  code: "UPSTREAM_DESIGN_CHANGED",
                  layer: "portfolio",
                  severity: "error",
                  uid: sourceUid,
                  targetRepo,
                  targetUid,
                  file: `${targetRepo}/${UPSTREAM_BINDINGS_PATH}`,
                  expectedDigest: matchedBinding.upstreamDigest,
                  actualDigest: actualSourceDigest ?? item.sourceDigest,
                  message: `\u9AD8\u9636\u9700\u6C42 ${sourceUid} \u5DF2\u53D8\u66F4\uFF0C\u4F46\u4E0B\u6E38 ${targetRepo}/${UPSTREAM_BINDINGS_PATH} \u4E2D\u7684 upstreamDigest \u4ECD\u505C\u7559\u5728\u65E7\u7248\u672C\u3002`,
                  remediation: [
                    `\u540C\u6B65\u66F4\u65B0\u4E0B\u6E38 ${targetRepo} \u7684\u8BE6\u7EC6\u8BBE\u8BA1\u5236\u54C1\u4EE5\u54CD\u5E94 ${sourceUid} \u7684\u53D8\u66F4\u3002`,
                    "\u5B8C\u6210\u540C\u6B65\u540E\u8FD0\u884C `artifact-graph alignment-lock` \u5237\u65B0\u4E0A\u4E0B\u6E38\u53CC\u5411\u6458\u8981\u3002"
                  ]
                });
              }
              if (matchedBinding.localDigest !== targetFileCheck.digest || matchedBinding.localDigest !== alloc.targetDigest) {
                allocOk = false;
                itemIssues.push({
                  code: "DOWNSTREAM_DESIGN_EVOLVED",
                  layer: "portfolio",
                  severity: "error",
                  uid: sourceUid,
                  targetRepo,
                  targetUid,
                  file: `${targetRepo}/${UPSTREAM_BINDINGS_PATH}`,
                  expectedDigest: matchedBinding.localDigest,
                  actualDigest: targetFileCheck.digest,
                  message: `\u4E0B\u6E38 ${targetRepo}/${targetFileCheck.relNormalized}\uFF08${targetUid}\uFF09\u76F8\u5BF9\u5176\u81EA\u8EAB ${UPSTREAM_BINDINGS_PATH} \u8BB0\u5F55\u7684 localDigest \u5DF2\u53D1\u751F\u53D8\u5316\u3002`,
                  remediation: [
                    `\u6838\u5BF9\u4E0B\u6E38 ${targetRepo} \u7684\u6700\u65B0\u4FEE\u6539\u662F\u5426\u9700\u8981\u540C\u6B65\u56DE\u5199\u9AD8\u9636\u89C4\u5212\uFF0C\u518D\u8FD0\u884C \`artifact-graph alignment-lock\` \u6821\u51C6\u6458\u8981\u3002`
                  ]
                });
              }
            }
            let downstreamIntra = intraCache.get(downstreamRoot);
            if (!downstreamIntra) {
              downstreamIntra = await auditIntraRepo(downstreamRoot, strict);
              intraCache.set(downstreamRoot, downstreamIntra);
            }
            const targetFreshness = evaluateTargetLockFreshness(downstreamIntra, targetUid);
            hasFreshImplementsLock = targetFreshness.hasFreshImplementsLock;
            hasFreshVerifiesLock = targetFreshness.hasFreshVerifiesLock;
            const downstreamLockOrGraphBroken = downstreamIntra.graphErrorCount > 0 || downstreamIntra.issues.some((iss) => iss.severity === "error" && (iss.code === "artifact_changed" || iss.code === "source_changed" || iss.code === "verified_by_changed" || iss.code === "orphan_lock" || iss.code === "invalid_test_shell"));
            if (downstreamLockOrGraphBroken && strict) {
              allocOk = false;
              itemIssues.push({
                code: "DOWNSTREAM_INTRA_DRIFT",
                layer: "portfolio",
                severity: "error",
                uid: sourceUid,
                targetRepo,
                targetUid,
                file: targetRepo,
                message: `\u4E0B\u6E38\u4ED3\u5E93 ${targetRepo} \u5B58\u5728\u672A\u5904\u7406\u7684\u56FE\u6821\u9A8C\u9519\u8BEF\u6216\u7248\u672C\u9501\u6F02\u79FB\uFF0C\u4E25\u683C\u6A21\u5F0F\u4E0B\u4E0D\u5141\u8BB8\u5224\u5B9A\u4E3A\u5BF9\u9F50\u901A\u8FC7\u3002`,
                remediation: [`\u8FDB\u5165 ${targetRepo} \u8FD0\u884C \`artifact-graph alignment-audit\` \u4FEE\u590D\u56FE\u6821\u9A8C\u4E0E\u7248\u672C\u9501\u6F02\u79FB\u95EE\u9898\u3002`]
              });
            }
            if (downstreamIntra.issues.some((iss) => iss.severity === "error")) {
              allocOk = false;
            }
          }
        }
      }
      const baseAligned = Boolean(
        allocOk && repoReachable && actualSourceDigest && item.sourceDigest === actualSourceDigest
      );
      let executionReceiptValid;
      let traceabilityLocked = false;
      let satisfied = false;
      if (baseAligned && readonlyTarget && typeof alloc.verifiedReceiptPath === "string" && alloc.verifiedReceiptPath.trim().length > 0) {
        satisfied = verifiedReceiptValid === true;
      } else if (baseAligned && hasFreshImplementsLock && hasFreshVerifiesLock && resolvedDownstreamRoot) {
        let execReceipt = executionReceiptCache.get(resolvedDownstreamRoot);
        if (!execReceipt) {
          execReceipt = await verifyDownstreamExecutionReceipt(resolvedDownstreamRoot);
          executionReceiptCache.set(resolvedDownstreamRoot, execReceipt);
        }
        executionReceiptValid = execReceipt.valid;
        if (execReceipt.valid) {
          satisfied = true;
        } else {
          traceabilityLocked = true;
        }
      }
      const detail = {
        targetRepo,
        targetUid,
        targetPath,
        readonlyTarget,
        allocationStatus: "active",
        targetRepoReachable: repoReachable,
        satisfied,
        ...traceabilityLocked ? { traceabilityLocked: true } : {},
        hasFreshImplementsLock,
        hasFreshVerifiesLock,
        ...verifiedReceiptValid !== void 0 ? { verifiedReceiptValid } : {},
        ...executionReceiptValid !== void 0 ? { executionReceiptValid } : {}
      };
      allocationDetails[idx] = detail;
      if (resolvedDownstreamRoot) {
        activeCarriers.push({
          targetRepo,
          repoRealPath: resolvedDownstreamRoot,
          allocOk,
          detail
        });
      }
    }
    for (const { index: idx, alloc } of absorbedPending) {
      const targetRepo = typeof alloc.targetRepo === "string" ? alloc.targetRepo : "";
      const targetUid = typeof alloc.targetUid === "string" ? alloc.targetUid : "";
      const targetPath = typeof alloc.targetPath === "string" ? alloc.targetPath : "";
      const readonlyTarget = alloc.readonlyTarget === true;
      const absorbedBy = typeof alloc.absorbedBy === "string" ? alloc.absorbedBy.trim() : "";
      let absorbedOk = false;
      let carrierDetail;
      if (!absorbedBy) {
        itemIssues.push({
          code: "INVALID_ABSORBED_ALLOCATION",
          layer: "portfolio",
          severity: "error",
          uid: sourceUid,
          targetRepo,
          targetUid,
          file: PORTFOLIO_ALLOCATIONS_PATH,
          message: `\u5DF2\u5438\u7EB3\u5206\u914D\u9879 ${sourceUid} -> ${targetRepo}#${targetUid} \u58F0\u660E\u4E86 allocationStatus: "absorbed"\uFF0C\u4F46\u7F3A\u5C11\u975E\u7A7A absorbedBy \u627F\u63A5\u4ED3\u8DEF\u5F84\u3002`,
          remediation: ["\u8865\u5145\u6709\u6548\u7684 absorbedBy \u76F8\u5BF9\u4ED3\u5E93\u8DEF\u5F84\uFF0C\u5E76\u786E\u4FDD\u540C\u9700\u6C42\u4E0B\u5B58\u5728\u6307\u5411\u8BE5\u627F\u63A5\u4ED3\u7684\u6D3B\u8DC3\u6216\u53EA\u8BFB\u627F\u63A5\u9879\u3002"]
        });
      } else {
        const absorbedRepoCheck = await resolveSafeRelatedRepo(rootReal, absorbedBy);
        if (!absorbedRepoCheck.ok) {
          itemIssues.push({
            code: "UNSAFE_TARGET_PATH",
            layer: "portfolio",
            severity: "error",
            uid: sourceUid,
            targetRepo,
            targetUid,
            file: PORTFOLIO_ALLOCATIONS_PATH,
            message: `\u5DF2\u5438\u7EB3\u5206\u914D\u9879\u7684 absorbedBy \u5B89\u5168\u6821\u9A8C\u5931\u8D25\uFF08${sourceUid} -> ${absorbedBy}\uFF09\uFF1A${absorbedRepoCheck.reason}`,
            remediation: ["\u5C06 absorbedBy \u4FEE\u6B63\u4E3A\u6307\u5411\u540C\u5DE5\u4F5C\u533A\u6709\u6548\u627F\u63A5\u4ED3\u7684\u5408\u6CD5\u76F8\u5BF9\u8DEF\u5F84\u3002"]
          });
        } else if (normalizeSlashPath(absorbedBy) === normalizeSlashPath(targetRepo)) {
          itemIssues.push({
            code: "INVALID_ABSORBED_ALLOCATION",
            layer: "portfolio",
            severity: "error",
            uid: sourceUid,
            targetRepo,
            targetUid,
            file: PORTFOLIO_ALLOCATIONS_PATH,
            message: `\u5DF2\u5438\u7EB3\u5206\u914D\u9879 ${sourceUid} -> ${targetRepo} \u7684 absorbedBy \u4E0D\u80FD\u6307\u5411\u5DF2\u9000\u5F79\u65E7\u4ED3\u81EA\u8EAB\u3002`,
            remediation: ["\u5C06 absorbedBy \u6307\u5411\u5B9E\u9645\u627F\u63A5\u8BE5\u804C\u8D23\u7684\u65B0\u4ED3\u5E93\u8DEF\u5F84\uFF0C\u5E76\u786E\u4FDD\u540C\u9700\u6C42\u4E0B\u5B58\u5728\u5BF9\u5E94\u6D3B\u8DC3\u6216\u53EA\u8BFB\u627F\u63A5\u9879\u3002"]
          });
        } else {
          const matchedCarrier = activeCarriers.find((carrier) => carrier.allocOk && (normalizeSlashPath(carrier.targetRepo) === normalizeSlashPath(absorbedBy) || absorbedRepoCheck.exists && carrier.repoRealPath === absorbedRepoCheck.repoRealPath));
          if (!matchedCarrier) {
            itemIssues.push({
              code: "INVALID_ABSORBED_ALLOCATION",
              layer: "portfolio",
              severity: "error",
              uid: sourceUid,
              targetRepo,
              targetUid,
              file: PORTFOLIO_ALLOCATIONS_PATH,
              message: `\u5DF2\u5438\u7EB3\u5206\u914D\u9879 ${sourceUid} -> ${targetRepo} \u58F0\u660E\u7531 "${absorbedBy}" \u627F\u63A5\uFF0C\u4F46\u540C\u9700\u6C42\u4E0B\u7F3A\u5C11\u6307\u5411\u8BE5\u627F\u63A5\u4ED3\u7684\u6709\u6548\u6D3B\u8DC3\u6216\u53EA\u8BFB\u627F\u63A5\u9879\u3002`,
              remediation: [`\u5728 ${sourceUid} \u7684 allocations[] \u4E2D\u786E\u8BA4\u5B58\u5728\u6307\u5411 "${absorbedBy}" \u7684\u6709\u6548\u6D3B\u8DC3/\u53EA\u8BFB\u627F\u63A5\u9879\u5E76\u5B8C\u6210\u5BF9\u79F0\u7ED1\u5B9A\u3002`]
            });
          } else {
            absorbedOk = true;
            carrierDetail = matchedCarrier.detail;
          }
        }
      }
      allocationDetails[idx] = {
        targetRepo,
        targetUid,
        targetPath,
        readonlyTarget,
        allocationStatus: "absorbed",
        ...absorbedBy ? { absorbedBy } : {},
        targetRepoReachable: false,
        satisfied: Boolean(absorbedOk && carrierDetail?.satisfied),
        ...absorbedOk && carrierDetail?.traceabilityLocked ? { traceabilityLocked: true } : {},
        hasFreshImplementsLock: carrierDetail?.hasFreshImplementsLock ?? false,
        hasFreshVerifiesLock: carrierDetail?.hasFreshVerifiesLock ?? false,
        ...carrierDetail?.executionReceiptValid !== void 0 ? { executionReceiptValid: carrierDetail.executionReceiptValid } : {}
      };
    }
    let computedSatisfaction;
    if (disposition !== "allocated") {
      computedSatisfaction = "not_applicable";
    } else if (allocations.length === 0 || remainingScope.length > 0) {
      computedSatisfaction = "partially_allocated";
    } else if (allocationDetails.length > 0 && allocationDetails.every((detail) => detail.satisfied) && !itemIssues.some((issue2) => issue2.severity === "error")) {
      computedSatisfaction = "verified_satisfied";
    } else if (allocationDetails.length > 0 && allocationDetails.every((detail) => detail.satisfied || detail.traceabilityLocked) && allocationDetails.some((detail) => detail.traceabilityLocked) && !itemIssues.some((issue2) => issue2.severity === "error")) {
      computedSatisfaction = "traceability_locked";
    } else {
      computedSatisfaction = "allocated_in_progress";
    }
    satisfactionSummary[computedSatisfaction] += 1;
    issues.push(...itemIssues);
    itemEvaluations.push({
      sourceUid,
      sourcePath,
      ...typeof item.title === "string" ? { title: item.title } : {},
      disposition,
      computedSatisfaction,
      remainingScope,
      allocationsCount: allocations.length,
      verifiedAllocationsCount: allocationDetails.filter((d) => d.satisfied).length,
      traceabilityLockedAllocationsCount: allocationDetails.filter((d) => d.traceabilityLocked === true).length,
      issues: itemIssues,
      allocations: allocationDetails
    });
  }
  let selfConfig = intraCache.get(rootReal)?.config;
  let selfGraph = intraCache.get(rootReal)?.graph;
  if ((!selfConfig || !selfGraph) && existsSync4(join15(rootReal, "artifact-graph.config.yaml"))) {
    try {
      selfConfig = await loadConfig(rootReal);
      selfGraph = await scanArtifacts(rootReal, selfConfig);
    } catch {
    }
  }
  if (selfConfig && selfGraph) {
    const activeRequirementNodes = selfGraph.nodes.filter((node) => node.type === "requirement" && !isHistoricalRequirementNode(node, selfGraph, selfConfig)).sort((a, b) => a.uid.localeCompare(b.uid));
    for (const reqNode of activeRequirementNodes) {
      if (registeredSourceUids.has(reqNode.uid) || registeredSourceUids.has(reqNode.code)) {
        continue;
      }
      issues.push({
        code: "UNALLOCATED_ACTIVE_DEMAND",
        layer: "portfolio",
        severity: "error",
        uid: reqNode.uid,
        file: reqNode.path,
        message: `\u6D3B\u8DC3\u9700\u6C42\u5236\u54C1 ${reqNode.uid}\uFF08${reqNode.path}\uFF09\u5C1A\u672A\u767B\u8BB0\u81F3 ${PORTFOLIO_ALLOCATIONS_PATH} \u7684 items[] \u4E2D\uFF0C\u5B58\u5728\u9AD8\u9636\u9700\u6C42\u6F0F\u62C6\u98CE\u9669\u3002`,
        remediation: [
          `\u5C06\u8BE5\u9700\u6C42\u767B\u8BB0\u81F3 ${PORTFOLIO_ALLOCATIONS_PATH} \u5E76\u660E\u786E\u62C6\u5206\u76EE\u6807\u6216\u5904\u7F6E\u65B9\u5F0F\uFF08\u4F8B\u5982\u8BBE disposition \u4E3A "allocated" \u5E76\u586B\u5199 allocations[]\uFF0C\u6216\u6309\u51B3\u7B56\u8BBE\u4E3A deferred / merged / abandoned \u5E76\u8865\u5145 dispositionNote\uFF09\u3002`
        ]
      });
    }
  }
  return {
    portfolioSummary: {
      filePath: PORTFOLIO_ALLOCATIONS_PATH,
      ...typeof portfolioFile.portfolioId === "string" ? { portfolioId: portfolioFile.portfolioId } : {},
      ...typeof portfolioFile.title === "string" ? { title: portfolioFile.title } : {},
      totalItems: itemEvaluations.length,
      satisfactionSummary,
      items: itemEvaluations
    },
    issues
  };
}
async function resolveExplicitPortfolioOverride(portfolioRootOption) {
  if (!portfolioRootOption || portfolioRootOption.includes("\0")) {
    return { ok: false, reason: "portfolioRoot \u53C2\u6570\u4E0D\u80FD\u4E3A\u7A7A\u6216\u5305\u542B\u7A7A\u5B57\u7B26" };
  }
  const abs = resolve12(portfolioRootOption);
  const segs = abs.split(sep2).filter(Boolean);
  if (hasForbiddenSegment(segs)) {
    return { ok: false, reason: `portfolioRoot \u7981\u6B62\u5305\u542B\u53D7\u4FDD\u62A4\u9690\u85CF\u76EE\u5F55\uFF1A${portfolioRootOption}` };
  }
  try {
    const st = await lstat5(abs);
    if (st.isSymbolicLink()) {
      return { ok: false, reason: `\u5B89\u5168\u7B56\u7565\u62D2\u7EDD\u76F4\u63A5\u5C06\u7B26\u53F7\u94FE\u63A5\u4F5C\u4E3A portfolioRoot\uFF1A${portfolioRootOption}` };
    }
    if (!st.isDirectory()) {
      return { ok: false, reason: `portfolioRoot \u4E0D\u662F\u6709\u6548\u76EE\u5F55\uFF1A${portfolioRootOption}` };
    }
    const real = await realpath3(abs);
    if (real === "/" || real === homedir()) {
      return { ok: false, reason: `portfolioRoot \u4E0D\u80FD\u6307\u5411\u7CFB\u7EDF\u6839\u76EE\u5F55\u6216\u7528\u6237\u4E3B\u76EE\u5F55\uFF1A${portfolioRootOption}` };
    }
    return { ok: true, repoRealPath: real, exists: true };
  } catch (error) {
    if (error.code === "ENOENT") {
      return { ok: true, repoRealPath: abs, exists: false };
    }
    return { ok: false, reason: `\u65E0\u6CD5\u8BBF\u95EE portfolioRoot ${portfolioRootOption}\uFF1A${error.message}` };
  }
}
async function auditChildProjectLayer(rootReal, opts) {
  const issues = [];
  const loaded = await readJsonSafe(rootReal, UPSTREAM_BINDINGS_PATH);
  if (!loaded.exists) {
    throw new Error(`\u5185\u90E8\u9519\u8BEF\uFF1A${UPSTREAM_BINDINGS_PATH} \u4E0D\u5B58\u5728`);
  }
  if (!loaded.ok || !isValidUpstreamBindingsShape(loaded.data)) {
    const msg = !loaded.ok ? loaded.error : `${UPSTREAM_BINDINGS_PATH} \u7ED3\u6784\u65E0\u6548\uFF1A\u5FC5\u987B\u5305\u542B schemaVersion: "1.0"\u3001\u975E\u7A7A upstreamPortfolio \u4E0E bindings \u6570\u7EC4\u3002`;
    issues.push({
      code: "INVALID_UPSTREAM_BINDINGS",
      layer: "child-upstream",
      severity: "error",
      file: UPSTREAM_BINDINGS_PATH,
      message: msg,
      remediation: [`\u68C0\u67E5 ${UPSTREAM_BINDINGS_PATH} \u7684 JSON \u7ED3\u6784\u5E76\u4FEE\u6B63\u5FC5\u586B\u5B57\u6BB5\u3002`]
    });
    return {
      childSummary: {
        filePath: UPSTREAM_BINDINGS_PATH,
        upstreamPortfolio: "",
        upstreamReachable: false,
        totalBindings: 0,
        matchedBindings: 0
      },
      issues
    };
  }
  const bindingFile = loaded.data;
  const upstreamCheck = opts.portfolioRoot ? await resolveExplicitPortfolioOverride(opts.portfolioRoot) : await resolveSafeRelatedRepo(rootReal, bindingFile.upstreamPortfolio);
  let upstreamPortfolioFile;
  let upstreamRootReal;
  let upstreamReachable = false;
  if (!upstreamCheck.ok) {
    issues.push({
      code: "UNSAFE_TARGET_PATH",
      layer: "child-upstream",
      severity: "error",
      file: UPSTREAM_BINDINGS_PATH,
      message: `upstreamPortfolio \u5B89\u5168\u6821\u9A8C\u5931\u8D25\uFF1A${upstreamCheck.reason}`,
      remediation: ["\u5C06 upstreamPortfolio \u4FEE\u6B63\u4E3A\u6307\u5411\u540C\u7236\u7EA7\u6216\u5DE5\u4F5C\u533A\u5144\u5F1F\u4ED3\u5E93\u7684\u5408\u6CD5\u76F8\u5BF9\u8DEF\u5F84\u3002"]
    });
  } else if (!upstreamCheck.exists || !existsSync4(join15(upstreamCheck.repoRealPath, PORTFOLIO_ALLOCATIONS_PATH))) {
    issues.push({
      code: "UPSTREAM_PORTFOLIO_UNREACHABLE",
      layer: "child-upstream",
      severity: opts.strict ? "error" : "warning",
      file: UPSTREAM_BINDINGS_PATH,
      message: `\u672C\u673A\u672A\u627E\u5230\u4E0A\u6E38\u9AD8\u9636\u89C4\u5212\u4ED3 ${bindingFile.upstreamPortfolio}\uFF08\u6216\u7F3A\u5C11 ${PORTFOLIO_ALLOCATIONS_PATH}\uFF09\uFF0C${opts.strict ? "\u4E25\u683C\u6A21\u5F0F\u4E0B\u963B\u65AD\u901A\u8FC7" : "\u5F53\u524D\u5DF2\u964D\u7EA7\u4E3A\u672C\u5730\u7ED3\u6784\u4E0E\u6458\u8981\u6821\u9A8C"}\u3002`,
      remediation: [
        `\u5982\u9700\u5B8C\u6574\u53CC\u5411\u6838\u5BF9\uFF0C\u8BF7\u5C06\u4E0A\u6E38\u89C4\u5212\u4ED3\u68C0\u51FA\u5230 ${bindingFile.upstreamPortfolio}\uFF0C\u6216\u901A\u8FC7 --portfolio-root \u6307\u5B9A\u53EF\u8FBE\u7684\u4E0A\u6E38\u4ED3\u5E93\u8DEF\u5F84\u3002`
      ]
    });
  } else {
    upstreamRootReal = upstreamCheck.repoRealPath;
    const loadedPortfolio = await readJsonSafe(upstreamRootReal, PORTFOLIO_ALLOCATIONS_PATH);
    if (!loadedPortfolio.exists || !loadedPortfolio.ok || !isValidPortfolioFileShape(loadedPortfolio.data)) {
      issues.push({
        code: "INVALID_PORTFOLIO_ALLOCATIONS",
        layer: "child-upstream",
        severity: "error",
        file: `${bindingFile.upstreamPortfolio}/${PORTFOLIO_ALLOCATIONS_PATH}`,
        message: `\u4E0A\u6E38\u9AD8\u9636\u62C6\u5206\u6E05\u5355 ${PORTFOLIO_ALLOCATIONS_PATH} \u65E0\u6CD5\u8BFB\u53D6\u6216\u683C\u5F0F\u65E0\u6548\u3002`,
        remediation: [`\u68C0\u67E5\u4E0A\u6E38\u4ED3\u5E93 ${bindingFile.upstreamPortfolio} \u7684 ${PORTFOLIO_ALLOCATIONS_PATH} \u6587\u4EF6\u683C\u5F0F\u3002`]
      });
    } else {
      upstreamReachable = true;
      upstreamPortfolioFile = loadedPortfolio.data;
    }
  }
  let matchedBindings = 0;
  for (const binding of bindingFile.bindings) {
    const localUid = typeof binding.localUid === "string" ? binding.localUid : "(unknown)";
    const localPath = typeof binding.localPath === "string" ? binding.localPath : "";
    const upstreamUid = typeof binding.upstreamUid === "string" ? binding.upstreamUid : "(unknown)";
    const upstreamPath = typeof binding.upstreamPath === "string" ? binding.upstreamPath : "";
    let actualLocalDigest;
    const localCheck = await readSafeFileDigest(rootReal, localPath);
    if (!localCheck.ok) {
      issues.push({
        code: localCheck.missing ? "LOCAL_DESIGN_MISSING" : "UNSAFE_TARGET_PATH",
        layer: "child-upstream",
        severity: "error",
        uid: localUid,
        file: localPath || UPSTREAM_BINDINGS_PATH,
        message: `\u5B50\u9879\u76EE\u672C\u5730\u8BBE\u8BA1\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF08${localUid}\uFF09\uFF1A${localCheck.reason}`,
        remediation: [`\u786E\u8BA4\u672C\u5730\u6587\u4EF6 ${localPath} \u5B58\u5728\u4E14\u975E\u7B26\u53F7\u94FE\u63A5\uFF0C\u968F\u540E\u8FD0\u884C \`artifact-graph alignment-lock\`\u3002`]
      });
    } else {
      actualLocalDigest = localCheck.digest;
      if (!SHA256_DIGEST_RE.test(binding.localDigest ?? "") || binding.localDigest !== actualLocalDigest) {
        issues.push({
          code: "LOCAL_DESIGN_UNSYNCED",
          layer: "child-upstream",
          severity: "error",
          uid: localUid,
          file: localCheck.relNormalized,
          expectedDigest: binding.localDigest,
          actualDigest: actualLocalDigest,
          message: `\u672C\u5730\u8BBE\u8BA1\u5236\u54C1 ${localCheck.relNormalized}\uFF08${localUid}\uFF09\u5185\u5BB9\u5DF2\u6539\u52A8\uFF0C\u4E0E upstream-bindings.json \u4E2D\u7684 localDigest \u4E0D\u4E00\u81F4\u3002`,
          remediation: [
            `\u786E\u8BA4\u672C\u5730\u6539\u52A8\u662F\u5426\u5F71\u54CD\u4E0A\u6E38\u89C4\u5212 ${upstreamUid}\uFF1B\u5FC5\u8981\u65F6\u5148\u4E0E\u9AD8\u9636\u8BBE\u8BA1\u5BF9\u9F50\u3002`,
            "\u786E\u8BA4\u540E\u8FD0\u884C `artifact-graph alignment-lock` \u66F4\u65B0\u672C\u5730\u4E0E\u4E0A\u6E38\u53CC\u65B9\u6458\u8981\u3002"
          ]
        });
      }
    }
    if (upstreamReachable && upstreamRootReal && upstreamPortfolioFile) {
      const upstreamFileCheck = await readSafeFileDigest(upstreamRootReal, upstreamPath);
      let actualUpstreamDigest;
      if (!upstreamFileCheck.ok) {
        issues.push({
          code: upstreamFileCheck.missing ? "UPSTREAM_DESIGN_MISSING" : "UNSAFE_TARGET_PATH",
          layer: "child-upstream",
          severity: "error",
          uid: localUid,
          targetUid: upstreamUid,
          file: upstreamPath || UPSTREAM_BINDINGS_PATH,
          message: `\u4E0A\u6E38\u9AD8\u9636\u8BBE\u8BA1\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF08${upstreamUid}\uFF09\uFF1A${upstreamFileCheck.reason}`,
          remediation: [`\u68C0\u67E5\u4E0A\u6E38\u4ED3\u5E93 ${bindingFile.upstreamPortfolio}/${upstreamPath} \u662F\u5426\u88AB\u5220\u9664\u6216\u91CD\u547D\u540D\u3002`]
        });
      } else {
        actualUpstreamDigest = upstreamFileCheck.digest;
        if (!SHA256_DIGEST_RE.test(binding.upstreamDigest ?? "") || binding.upstreamDigest !== actualUpstreamDigest) {
          issues.push({
            code: "UPSTREAM_DESIGN_CHANGED",
            layer: "child-upstream",
            severity: "error",
            uid: localUid,
            targetUid: upstreamUid,
            file: localPath,
            expectedDigest: binding.upstreamDigest,
            actualDigest: actualUpstreamDigest,
            message: `\u4E0A\u6E38\u9AD8\u9636\u9700\u6C42 ${upstreamUid}\uFF08${upstreamFileCheck.relNormalized}\uFF09\u5DF2\u4FEE\u8BA2\uFF0C\u5F53\u524D\u5B50\u9879\u76EE\u8BE6\u8BBE ${localUid} \u5C1A\u672A\u540C\u6B65\u66F4\u65B0\u6458\u8981\u3002`,
            remediation: [
              `\u8BFB\u53D6\u4E0A\u6E38 ${bindingFile.upstreamPortfolio}/${upstreamFileCheck.relNormalized} \u7684\u6700\u65B0\u6539\u52A8\u5E76\u540C\u6B65\u8C03\u6574\u672C\u5730 ${localPath}\u3002`,
              "\u5B8C\u6210\u540E\u8FD0\u884C `artifact-graph alignment-lock` \u540C\u6B65\u9501\u5B9A\u53CC\u5411\u6458\u8981\u3002"
            ]
          });
        }
      }
      const matchingItem = upstreamPortfolioFile.items.find((item) => item.sourceUid === upstreamUid && normalizeSlashPath(item.sourcePath ?? "") === normalizeSlashPath(upstreamPath));
      let matchedAlloc;
      if (matchingItem && matchingItem.disposition === "allocated" && Array.isArray(matchingItem.allocations)) {
        for (const alloc of matchingItem.allocations) {
          if (alloc.allocationStatus === "absorbed") {
            continue;
          }
          if (alloc.targetUid === localUid && normalizeSlashPath(alloc.targetPath ?? "") === normalizeSlashPath(localPath)) {
            const resolvedTarget = await resolveSafeRelatedRepo(upstreamRootReal, alloc.targetRepo);
            if (resolvedTarget.ok && resolvedTarget.exists && resolvedTarget.repoRealPath === rootReal) {
              matchedAlloc = alloc;
              break;
            }
          }
        }
      }
      if (!matchingItem || !matchedAlloc) {
        issues.push({
          code: "UNRECIPROCATED_ALLOCATION",
          layer: "child-upstream",
          severity: "error",
          uid: localUid,
          targetUid: upstreamUid,
          file: UPSTREAM_BINDINGS_PATH,
          message: `\u672A\u5EFA\u7ACB\u5BF9\u79F0\u4E92\u8BA4\uFF1A\u5B50\u9879\u76EE ${localUid} \u58F0\u660E\u56DE\u6307\u4E0A\u6E38 ${upstreamUid}\uFF0C\u4F46\u4E0A\u6E38 ${PORTFOLIO_ALLOCATIONS_PATH} \u672A\u627E\u5230\u5BF9\u5E94\u5206\u914D\u7ED9\u672C\u4ED3\u7684 active \u6761\u76EE\u3002`,
          remediation: [
            `\u5728\u4E0A\u6E38\u4ED3\u5E93 ${bindingFile.upstreamPortfolio}/${PORTFOLIO_ALLOCATIONS_PATH} \u4E3A ${upstreamUid} \u8865\u5145\u6307\u5411\u672C\u4ED3 ${localUid} \u7684 allocation \u8BB0\u5F55\u3002`,
            "\u6216\u8005\u6E05\u7406\u672C\u4ED3\u591A\u4F59\u7684\u7ED1\u5B9A\u540E\u8FD0\u884C `artifact-graph alignment-lock`\u3002"
          ]
        });
      } else {
        matchedBindings += 1;
        if (matchingItem.sourceDigest !== binding.upstreamDigest || actualUpstreamDigest && matchingItem.sourceDigest !== actualUpstreamDigest) {
          issues.push({
            code: "UPSTREAM_DESIGN_CHANGED",
            layer: "child-upstream",
            severity: "error",
            uid: localUid,
            targetUid: upstreamUid,
            file: UPSTREAM_BINDINGS_PATH,
            expectedDigest: binding.upstreamDigest,
            actualDigest: actualUpstreamDigest ?? matchingItem.sourceDigest,
            message: `\u4E0A\u6E38 ${upstreamUid} \u7684 sourceDigest \u4E0E\u672C\u4ED3\u8BB0\u5F55\u7684 upstreamDigest \u6216\u5F53\u524D\u6587\u4EF6\u5185\u5BB9\u4E0D\u4E00\u81F4\u3002`,
            remediation: ["\u5BA1\u9605\u4E0A\u6E38\u9AD8\u9636\u8BBE\u8BA1\u53D8\u66F4\uFF0C\u540C\u6B65\u5B50\u9879\u76EE\u8BE6\u8BBE\u540E\u8FD0\u884C `artifact-graph alignment-lock`\u3002"]
          });
        }
        if (matchedAlloc.targetDigest !== binding.localDigest || actualLocalDigest && matchedAlloc.targetDigest !== actualLocalDigest) {
          issues.push({
            code: "DOWNSTREAM_DESIGN_EVOLVED",
            layer: "child-upstream",
            severity: "error",
            uid: localUid,
            targetUid: upstreamUid,
            file: localPath,
            expectedDigest: matchedAlloc.targetDigest,
            actualDigest: actualLocalDigest ?? binding.localDigest,
            message: `\u5F53\u524D\u5B50\u9879\u76EE\u8BE6\u8BBE ${localUid}\uFF08${localPath}\uFF09\u5DF2\u6F14\u8FDB\uFF0C\u4E0A\u6E38\u5206\u914D\u6E05\u5355\u8BB0\u5F55\u7684 targetDigest \u5C1A\u672A\u540C\u6B65\u6821\u51C6\u3002`,
            remediation: [
              `\u901A\u77E5\u4E0A\u6E38\u89C4\u5212\u4ED3\u5BA1\u9605\u672C\u4ED3 ${localPath} \u7684\u6F14\u8FDB\uFF0C\u786E\u8BA4\u65E0\u8303\u56F4\u504F\u5DEE\u540E\u8FD0\u884C \`artifact-graph alignment-lock\` \u5237\u65B0\u53CC\u8FB9\u6458\u8981\u3002`
            ]
          });
        }
      }
    }
  }
  return {
    childSummary: {
      filePath: UPSTREAM_BINDINGS_PATH,
      upstreamPortfolio: bindingFile.upstreamPortfolio,
      ...upstreamRootReal ? { resolvedPortfolioRoot: upstreamRootReal } : {},
      upstreamReachable,
      totalBindings: bindingFile.bindings.length,
      matchedBindings
    },
    issues
  };
}
async function auditBidirectionalAlignment(root, opts = {}) {
  const rootReal = await realpath3(resolve12(root));
  const strict = opts.strict === true;
  const hasConfig = existsSync4(join15(rootReal, "artifact-graph.config.yaml"));
  const hasPortfolio = existsSync4(join15(rootReal, PORTFOLIO_ALLOCATIONS_PATH));
  const hasChildBindings = existsSync4(join15(rootReal, UPSTREAM_BINDINGS_PATH));
  if (!hasConfig && !hasPortfolio && !hasChildBindings) {
    throw new Error(`\u672A\u5728 ${rootReal} \u627E\u5230 artifact-graph.config.yaml\u3001${PORTFOLIO_ALLOCATIONS_PATH} \u6216 ${UPSTREAM_BINDINGS_PATH}\uFF0C\u65E0\u6CD5\u6267\u884C\u53CC\u5411\u5BF9\u9F50\u68C0\u67E5\u3002`);
  }
  const intraCache = /* @__PURE__ */ new Map();
  const intraState = hasConfig ? await auditIntraRepo(rootReal, strict) : {
    checked: false,
    graphErrorCount: 0,
    totalLocks: 0,
    freshLocks: 0,
    implementsLocksCount: 0,
    verifiesLocksCount: 0,
    hasFreshImplementsLock: false,
    hasFreshVerifiesLock: false,
    implementationSurfaceChecked: false,
    matchedEntries: [],
    unclaimedEntries: [],
    issues: []
  };
  if (hasConfig) {
    intraCache.set(rootReal, intraState);
  }
  const allIssues = [...intraState.issues];
  let portfolioResult;
  let childResult;
  if (hasPortfolio) {
    const res = await auditPortfolioLayer(rootReal, strict, intraCache);
    portfolioResult = res.portfolioSummary;
    allIssues.push(...res.issues);
  }
  if (hasChildBindings) {
    const res = await auditChildProjectLayer(rootReal, opts);
    childResult = res.childSummary;
    allIssues.push(...res.issues);
  }
  const errorCount = allIssues.filter((item) => item.severity === "error").length;
  const warningCount = allIssues.filter((item) => item.severity === "warning").length;
  return {
    schemaVersion: "1.0",
    root: rootReal,
    ok: errorCount === 0,
    strict,
    modes: {
      intraRepo: intraState.checked,
      portfolio: hasPortfolio,
      childProject: hasChildBindings
    },
    intraRepo: {
      graphErrorCount: intraState.graphErrorCount,
      totalLocks: intraState.totalLocks,
      freshLocks: intraState.freshLocks,
      implementsLocksCount: intraState.implementsLocksCount,
      verifiesLocksCount: intraState.verifiesLocksCount,
      implementationSurfaceChecked: intraState.implementationSurfaceChecked,
      matchedEntries: intraState.matchedEntries,
      unclaimedEntries: intraState.unclaimedEntries
    },
    ...portfolioResult ? { portfolio: portfolioResult } : {},
    ...childResult ? { childProject: childResult } : {},
    issues: allIssues,
    summary: {
      totalIssues: allIssues.length,
      errorCount,
      warningCount
    }
  };
}
async function writeJsonIfChanged(fullPath, data) {
  const nextRaw = `${JSON.stringify(data, null, 2)}
`;
  let prevRaw = "";
  try {
    prevRaw = await readFile8(fullPath, "utf-8");
  } catch {
    prevRaw = "";
  }
  if (prevRaw === nextRaw) {
    return false;
  }
  await writeFile3(fullPath, nextRaw, "utf-8");
  return true;
}
async function refreshBidirectionalAlignmentLocks(root, opts = {}) {
  const rootReal = await realpath3(resolve12(root));
  const hasPortfolio = existsSync4(join15(rootReal, PORTFOLIO_ALLOCATIONS_PATH));
  const hasChildBindings = existsSync4(join15(rootReal, UPSTREAM_BINDINGS_PATH));
  if (!hasPortfolio && !hasChildBindings) {
    throw new Error(`\u672A\u5728 ${rootReal} \u627E\u5230 ${PORTFOLIO_ALLOCATIONS_PATH} \u6216 ${UPSTREAM_BINDINGS_PATH}\uFF0C\u65E0\u9700\u6216\u65E0\u6CD5\u6267\u884C\u53CC\u5411\u7ED1\u5B9A\u5237\u65B0\u3002`);
  }
  const updatedFiles = /* @__PURE__ */ new Set();
  const issues = [];
  const skipped = [];
  let refreshedAllocations = 0;
  let refreshedBindings = 0;
  if (hasPortfolio) {
    const loadedPortfolio = await readJsonSafe(rootReal, PORTFOLIO_ALLOCATIONS_PATH);
    if (!loadedPortfolio.exists || !loadedPortfolio.ok || !isValidPortfolioFileShape(loadedPortfolio.data)) {
      issues.push({
        code: "INVALID_PORTFOLIO_ALLOCATIONS",
        layer: "portfolio",
        severity: "error",
        file: PORTFOLIO_ALLOCATIONS_PATH,
        message: `${PORTFOLIO_ALLOCATIONS_PATH} \u65E0\u6CD5\u89E3\u6790\u6216\u7ED3\u6784\u65E0\u6548\uFF0C\u65E0\u6CD5\u5237\u65B0\u9501\u3002`,
        remediation: [`\u5148\u4FEE\u590D ${PORTFOLIO_ALLOCATIONS_PATH} \u7684 JSON \u8BED\u6CD5\u4E0E\u5FC5\u586B\u7ED3\u6784\u3002`]
      });
    } else {
      const portfolioDoc = loadedPortfolio.data;
      const dirtyDownstreamBindings = /* @__PURE__ */ new Map();
      for (const item of portfolioDoc.items) {
        const sourceCheck = await readSafeFileDigest(rootReal, item.sourcePath);
        if (!sourceCheck.ok) {
          skipped.push({ scope: "portfolio", uid: item.sourceUid, reason: sourceCheck.reason });
          issues.push({
            code: sourceCheck.missing ? "PORTFOLIO_SOURCE_MISSING" : "UNSAFE_TARGET_PATH",
            layer: "portfolio",
            severity: "error",
            uid: item.sourceUid,
            file: item.sourcePath,
            message: `\u65E0\u6CD5\u5237\u65B0\u9AD8\u9636\u6761\u76EE ${item.sourceUid}\uFF1A${sourceCheck.reason}`,
            remediation: [`\u6838\u67E5 ${item.sourcePath} \u662F\u5426\u5B58\u5728\u4E14\u5408\u6CD5\u540E\u91CD\u8BD5\u3002`]
          });
          continue;
        }
        const nextSourceDigest = sourceCheck.digest;
        const allocations = Array.isArray(item.allocations) ? item.allocations : [];
        if (allocations.length === 0) {
          item.sourceDigest = nextSourceDigest;
          continue;
        }
        let anySymmetricVerified = false;
        for (const alloc of allocations) {
          if (alloc.allocationStatus === "absorbed") {
            continue;
          }
          const repoCheck = await resolveSafeRelatedRepo(rootReal, alloc.targetRepo);
          if (!repoCheck.ok || !repoCheck.exists) {
            const reason = !repoCheck.ok ? repoCheck.reason : `\u4E0B\u6E38\u4ED3\u5E93\u4E0D\u5B58\u5728\uFF1A${alloc.targetRepo}`;
            skipped.push({ scope: "portfolio", uid: `${item.sourceUid}->${alloc.targetUid}`, reason });
            issues.push({
              code: !repoCheck.ok ? "UNSAFE_TARGET_PATH" : "TARGET_REPO_UNREACHABLE",
              layer: "portfolio",
              severity: "error",
              uid: item.sourceUid,
              targetRepo: alloc.targetRepo,
              targetUid: alloc.targetUid,
              message: `\u8DF3\u8FC7\u5237\u65B0 ${item.sourceUid} -> ${alloc.targetRepo}#${alloc.targetUid}\uFF1A${reason}`,
              remediation: [`\u786E\u8BA4\u4E0B\u6E38\u4ED3\u5E93 ${alloc.targetRepo} \u8DEF\u5F84\u5B89\u5168\u53EF\u8FBE\u3002`]
            });
            continue;
          }
          const downstreamRoot = repoCheck.repoRealPath;
          const targetCheck = await readSafeFileDigest(downstreamRoot, alloc.targetPath);
          if (!targetCheck.ok) {
            skipped.push({ scope: "portfolio", uid: `${item.sourceUid}->${alloc.targetUid}`, reason: targetCheck.reason });
            issues.push({
              code: targetCheck.missing ? "DOWNSTREAM_TARGET_MISSING" : "UNSAFE_TARGET_PATH",
              layer: "portfolio",
              severity: "error",
              uid: item.sourceUid,
              targetRepo: alloc.targetRepo,
              targetUid: alloc.targetUid,
              file: alloc.targetPath,
              message: `\u4E0B\u6E38\u76EE\u6807\u6587\u4EF6\u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u5237\u65B0\uFF08${alloc.targetRepo}/${alloc.targetPath}\uFF09\uFF1A${targetCheck.reason}`,
              remediation: [`\u5728\u4E0B\u6E38\u4ED3\u5E93\u786E\u8BA4 ${alloc.targetPath} \u5B58\u5728\u4E14\u5408\u6CD5\u3002`]
            });
            continue;
          }
          if (alloc.readonlyTarget === true) {
            alloc.targetDigest = targetCheck.digest;
            anySymmetricVerified = true;
            refreshedAllocations += 1;
            continue;
          }
          let downstreamBundle = dirtyDownstreamBindings.get(downstreamRoot);
          if (!downstreamBundle) {
            const loadedBindings = await readJsonSafe(downstreamRoot, UPSTREAM_BINDINGS_PATH);
            if (!loadedBindings.exists || !loadedBindings.ok || !isValidUpstreamBindingsShape(loadedBindings.data)) {
              const reason = !loadedBindings.exists ? `\u4E0B\u6E38\u7F3A\u5C11 ${UPSTREAM_BINDINGS_PATH}` : !loadedBindings.ok ? loadedBindings.error : `${UPSTREAM_BINDINGS_PATH} \u7ED3\u6784\u65E0\u6548`;
              skipped.push({ scope: "portfolio", uid: `${item.sourceUid}->${alloc.targetUid}`, reason });
              issues.push({
                code: "UNRECIPROCATED_ALLOCATION",
                layer: "portfolio",
                severity: "error",
                uid: item.sourceUid,
                targetRepo: alloc.targetRepo,
                targetUid: alloc.targetUid,
                file: `${alloc.targetRepo}/${UPSTREAM_BINDINGS_PATH}`,
                message: `\u4EC5\u5355\u8FB9\u5B58\u5728\u5206\u914D\u58F0\u660E\uFF0C\u7981\u6B62\u4F2A\u9020\u56DE\u6307\uFF1A${reason}\u3002`,
                remediation: [`\u5148\u5728 ${alloc.targetRepo}/${UPSTREAM_BINDINGS_PATH} \u4E2D\u58F0\u660E\u5BF9\u79F0\u56DE\u6307\u6761\u76EE\uFF0C\u518D\u8FD0\u884C \`artifact-graph alignment-lock\`\u3002`]
              });
              continue;
            }
            downstreamBundle = { fullRealPath: loadedBindings.fullRealPath, doc: loadedBindings.data };
            dirtyDownstreamBindings.set(downstreamRoot, downstreamBundle);
          }
          const backRef = await resolveSafeRelatedRepo(downstreamRoot, downstreamBundle.doc.upstreamPortfolio);
          const matchedBinding = backRef.ok && backRef.exists && backRef.repoRealPath === rootReal ? downstreamBundle.doc.bindings.find((b) => b.localUid === alloc.targetUid && normalizeSlashPath(b.localPath ?? "") === targetCheck.relNormalized && b.upstreamUid === item.sourceUid && normalizeSlashPath(b.upstreamPath ?? "") === sourceCheck.relNormalized) : void 0;
          if (!matchedBinding) {
            skipped.push({
              scope: "portfolio",
              uid: `${item.sourceUid}->${alloc.targetUid}`,
              reason: "\u4E0B\u6E38 upstream-bindings.json \u4E2D\u5C1A\u672A\u58F0\u660E\u5BF9\u79F0\u56DE\u6307\u7ED1\u5B9A"
            });
            issues.push({
              code: "UNRECIPROCATED_ALLOCATION",
              layer: "portfolio",
              severity: "error",
              uid: item.sourceUid,
              targetRepo: alloc.targetRepo,
              targetUid: alloc.targetUid,
              file: `${alloc.targetRepo}/${UPSTREAM_BINDINGS_PATH}`,
              message: `\u62D2\u7EDD\u5355\u8FB9\u5237\u9501\uFF1A\u4E0B\u6E38 ${alloc.targetRepo}/${UPSTREAM_BINDINGS_PATH} \u7F3A\u5C11\u4E0E ${item.sourceUid} <-> ${alloc.targetUid} \u5BF9\u79F0\u7684\u7ED1\u5B9A\u58F0\u660E\u3002`,
              remediation: [`\u5148\u5728 ${alloc.targetRepo}/${UPSTREAM_BINDINGS_PATH} \u8865\u9F50\u5BF9\u79F0\u7ED1\u5B9A\u540E\u518D\u6267\u884C\u9501\u5237\u65B0\u3002`]
            });
            continue;
          }
          alloc.targetDigest = targetCheck.digest;
          matchedBinding.localDigest = targetCheck.digest;
          matchedBinding.upstreamDigest = nextSourceDigest;
          anySymmetricVerified = true;
          refreshedAllocations += 1;
          refreshedBindings += 1;
        }
        if (anySymmetricVerified) {
          item.sourceDigest = nextSourceDigest;
        }
      }
      if (await writeJsonIfChanged(loadedPortfolio.fullRealPath, portfolioDoc)) {
        updatedFiles.add(PORTFOLIO_ALLOCATIONS_PATH);
      }
      for (const [downstreamRoot, bundle] of dirtyDownstreamBindings.entries()) {
        if (await writeJsonIfChanged(bundle.fullRealPath, bundle.doc)) {
          updatedFiles.add(join15(relative8(rootReal, downstreamRoot) || ".", UPSTREAM_BINDINGS_PATH).split(sep2).join("/"));
        }
      }
    }
  }
  if (hasChildBindings) {
    const loadedBindings = await readJsonSafe(rootReal, UPSTREAM_BINDINGS_PATH);
    if (!loadedBindings.exists || !loadedBindings.ok || !isValidUpstreamBindingsShape(loadedBindings.data)) {
      issues.push({
        code: "INVALID_UPSTREAM_BINDINGS",
        layer: "child-upstream",
        severity: "error",
        file: UPSTREAM_BINDINGS_PATH,
        message: `${UPSTREAM_BINDINGS_PATH} \u65E0\u6CD5\u89E3\u6790\u6216\u7ED3\u6784\u65E0\u6548\uFF0C\u65E0\u6CD5\u5237\u65B0\u9501\u3002`,
        remediation: [`\u4FEE\u590D ${UPSTREAM_BINDINGS_PATH} \u7684 JSON \u683C\u5F0F\u540E\u91CD\u8BD5\u3002`]
      });
    } else {
      const bindingsDoc = loadedBindings.data;
      const upstreamCheck = opts.portfolioRoot ? await resolveExplicitPortfolioOverride(opts.portfolioRoot) : await resolveSafeRelatedRepo(rootReal, bindingsDoc.upstreamPortfolio);
      if (!upstreamCheck.ok || !upstreamCheck.exists || !existsSync4(join15(upstreamCheck.repoRealPath, PORTFOLIO_ALLOCATIONS_PATH))) {
        const reason = !upstreamCheck.ok ? upstreamCheck.reason : `\u4E0A\u6E38\u9AD8\u9636\u89C4\u5212\u4ED3\u4E0D\u53EF\u8FBE\uFF1A${bindingsDoc.upstreamPortfolio}`;
        skipped.push({ scope: "child-upstream", uid: "*", reason });
        issues.push({
          code: !upstreamCheck.ok ? "UNSAFE_TARGET_PATH" : "UPSTREAM_PORTFOLIO_UNREACHABLE",
          layer: "child-upstream",
          severity: "error",
          file: UPSTREAM_BINDINGS_PATH,
          message: `\u65E0\u6CD5\u5237\u65B0\u8DE8\u4ED3\u53CC\u5411\u7ED1\u5B9A\uFF1A${reason}\u3002`,
          remediation: ["\u786E\u4FDD\u672C\u673A\u5DE5\u4F5C\u533A\u5305\u542B\u4E0A\u6E38\u9AD8\u9636\u89C4\u5212\u4ED3\uFF0C\u6216\u901A\u8FC7 --portfolio-root \u4F20\u5165\u6B63\u786E\u7684\u4E0A\u6E38\u4ED3\u5E93\u8DEF\u5F84\u3002"]
        });
      } else {
        const upstreamRoot = upstreamCheck.repoRealPath;
        const loadedPortfolio = await readJsonSafe(upstreamRoot, PORTFOLIO_ALLOCATIONS_PATH);
        if (!loadedPortfolio.exists || !loadedPortfolio.ok || !isValidPortfolioFileShape(loadedPortfolio.data)) {
          issues.push({
            code: "INVALID_PORTFOLIO_ALLOCATIONS",
            layer: "child-upstream",
            severity: "error",
            file: `${bindingsDoc.upstreamPortfolio}/${PORTFOLIO_ALLOCATIONS_PATH}`,
            message: `\u4E0A\u6E38 ${PORTFOLIO_ALLOCATIONS_PATH} \u7ED3\u6784\u65E0\u6548\uFF0C\u65E0\u6CD5\u540C\u6B65\u5237\u65B0\u3002`,
            remediation: ["\u5148\u4FEE\u590D\u4E0A\u6E38\u9AD8\u9636\u4ED3\u5E93\u4E2D\u7684 portfolio-allocations.json\u3002"]
          });
        } else {
          const portfolioDoc = loadedPortfolio.data;
          for (const binding of bindingsDoc.bindings) {
            const localCheck = await readSafeFileDigest(rootReal, binding.localPath);
            if (!localCheck.ok) {
              skipped.push({ scope: "child-upstream", uid: binding.localUid, reason: localCheck.reason });
              issues.push({
                code: localCheck.missing ? "LOCAL_DESIGN_MISSING" : "UNSAFE_TARGET_PATH",
                layer: "child-upstream",
                severity: "error",
                uid: binding.localUid,
                file: binding.localPath,
                message: `\u672C\u5730\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF08${binding.localUid}\uFF09\uFF1A${localCheck.reason}`,
                remediation: [`\u786E\u8BA4\u672C\u5730\u6587\u4EF6 ${binding.localPath} \u5B58\u5728\u4E14\u5408\u6CD5\u3002`]
              });
              continue;
            }
            const upstreamFileCheck = await readSafeFileDigest(upstreamRoot, binding.upstreamPath);
            if (!upstreamFileCheck.ok) {
              skipped.push({ scope: "child-upstream", uid: binding.localUid, reason: upstreamFileCheck.reason });
              issues.push({
                code: upstreamFileCheck.missing ? "UPSTREAM_DESIGN_MISSING" : "UNSAFE_TARGET_PATH",
                layer: "child-upstream",
                severity: "error",
                uid: binding.localUid,
                targetUid: binding.upstreamUid,
                file: binding.upstreamPath,
                message: `\u4E0A\u6E38\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF08${binding.upstreamUid}\uFF09\uFF1A${upstreamFileCheck.reason}`,
                remediation: [`\u786E\u8BA4\u4E0A\u6E38 ${binding.upstreamPath} \u5B58\u5728\u4E14\u5408\u6CD5\u3002`]
              });
              continue;
            }
            const matchingItem = portfolioDoc.items.find((item) => item.sourceUid === binding.upstreamUid && normalizeSlashPath(item.sourcePath ?? "") === upstreamFileCheck.relNormalized && item.disposition === "allocated");
            let matchedAlloc;
            if (matchingItem && Array.isArray(matchingItem.allocations)) {
              for (const alloc of matchingItem.allocations) {
                if (alloc.targetUid === binding.localUid && normalizeSlashPath(alloc.targetPath ?? "") === localCheck.relNormalized) {
                  const targetCheck = await resolveSafeRelatedRepo(upstreamRoot, alloc.targetRepo);
                  if (targetCheck.ok && targetCheck.exists && targetCheck.repoRealPath === rootReal) {
                    matchedAlloc = alloc;
                    break;
                  }
                }
              }
            }
            if (!matchingItem || !matchedAlloc) {
              skipped.push({ scope: "child-upstream", uid: binding.localUid, reason: "\u4E0A\u6E38\u672A\u5BF9\u79F0\u58F0\u660E\u5BF9\u5E94 allocation" });
              issues.push({
                code: "UNRECIPROCATED_ALLOCATION",
                layer: "child-upstream",
                severity: "error",
                uid: binding.localUid,
                targetUid: binding.upstreamUid,
                file: UPSTREAM_BINDINGS_PATH,
                message: `\u62D2\u7EDD\u5355\u8FB9\u5237\u9501\uFF1A\u4E0A\u6E38 ${PORTFOLIO_ALLOCATIONS_PATH} \u7F3A\u5C11\u4E0E ${binding.localUid} <-> ${binding.upstreamUid} \u5BF9\u79F0\u7684\u5206\u914D\u6761\u76EE\u3002`,
                remediation: [`\u5148\u5728\u4E0A\u6E38 ${PORTFOLIO_ALLOCATIONS_PATH} \u4E2D\u5EFA\u7ACB\u5BF9\u5E94 allocation \u6761\u76EE\u540E\u518D\u6267\u884C\u5237\u9501\u3002`]
              });
              continue;
            }
            binding.localDigest = localCheck.digest;
            binding.upstreamDigest = upstreamFileCheck.digest;
            matchingItem.sourceDigest = upstreamFileCheck.digest;
            matchedAlloc.targetDigest = localCheck.digest;
            refreshedBindings += 1;
            refreshedAllocations += 1;
          }
          if (await writeJsonIfChanged(loadedBindings.fullRealPath, bindingsDoc)) {
            updatedFiles.add(UPSTREAM_BINDINGS_PATH);
          }
          if (await writeJsonIfChanged(loadedPortfolio.fullRealPath, portfolioDoc)) {
            updatedFiles.add(join15(relative8(rootReal, upstreamRoot) || ".", PORTFOLIO_ALLOCATIONS_PATH).split(sep2).join("/"));
          }
        }
      }
    }
  }
  return {
    schemaVersion: "1.0",
    root: rootReal,
    ok: issues.filter((item) => item.severity === "error").length === 0,
    updatedFiles: [...updatedFiles].sort((a, b) => a.localeCompare(b)),
    refreshedAllocations,
    refreshedBindings,
    skipped,
    issues
  };
}
function renderBidirectionalAlignmentAuditMarkdown(result) {
  const lines = [
    "# \u53CC\u5411\u4E00\u81F4\u6027\u5BF9\u9F50\u68C0\u67E5\u62A5\u544A\uFF08alignment-audit\uFF09",
    "",
    `- \u4ED3\u5E93\u6839\u76EE\u5F55\uFF1A\`${result.root}\``,
    `- \u68C0\u67E5\u6A21\u5F0F\uFF1A${[
      result.modes.intraRepo ? "\u5355\u4ED3\u8BE6\u8BBE\u2194\u4EE3\u7801\u6D4B\u8BD5" : null,
      result.modes.portfolio ? "\u9AD8\u9636\u89C4\u5212\u2194\u62C6\u5206\u6D3E\u53D1" : null,
      result.modes.childProject ? "\u5B50\u9879\u76EE\u8BE6\u8BBE\u2194\u4E0A\u6E38\u9AD8\u9636" : null
    ].filter(Boolean).join("\u3001") || "\u65E0"}`,
    `- \u4E25\u683C\u6A21\u5F0F\uFF1A${result.strict ? "\u5F00\u542F\uFF08--strict\uFF09" : "\u9ED8\u8BA4"}`,
    `- \u603B\u4F53\u7ED3\u679C\uFF1A${result.ok ? "\u901A\u8FC7\uFF08\u65E0\u963B\u65AD\u6F02\u79FB\uFF09" : `\u672A\u901A\u8FC7\uFF08\u53D1\u73B0 ${result.summary.errorCount} \u4E2A\u963B\u65AD\u95EE\u9898\uFF0C${result.summary.warningCount} \u4E2A\u63D0\u793A\uFF09`}`,
    ""
  ];
  if (result.modes.intraRepo) {
    lines.push("## \u4E00\u3001\u5355\u4ED3\u8BE6\u8BBE\u4E0E\u4EE3\u7801/\u6D4B\u8BD5\u5BF9\u9F50");
    lines.push("");
    lines.push(`- \u56FE\u6821\u9A8C\u9519\u8BEF\uFF1A${result.intraRepo.graphErrorCount}`);
    lines.push(`- \u8FFD\u6EAF\u7248\u672C\u9501\uFF1A\u5171 ${result.intraRepo.totalLocks} \u6761\uFF08\u65B0\u9C9C ${result.intraRepo.freshLocks} \u6761\uFF1Bimplements ${result.intraRepo.implementsLocksCount} \u6761\uFF0Cverifies ${result.intraRepo.verifiesLocksCount} \u6761\uFF09`);
    if (result.intraRepo.implementationSurfaceChecked) {
      lines.push(`- \u516C\u5F00\u5165\u53E3\u8BA4\u9886\uFF1A\u5171\u5339\u914D ${result.intraRepo.matchedEntries.length} \u4E2A\u5165\u53E3\u6587\u4EF6\uFF0C\u672A\u8BA4\u9886 ${result.intraRepo.unclaimedEntries.length} \u4E2A`);
    }
    lines.push("");
  }
  if (result.portfolio) {
    const s = result.portfolio.satisfactionSummary;
    const statusLabelMap = {
      verified_satisfied: "\u5DF2\u9A8C\u8BC1\u6EE1\u8DB3",
      traceability_locked: "\u8FFD\u6EAF\u53CC\u9501\u9F50\u5907",
      allocated_in_progress: "\u5B9E\u65BD\u63A8\u8FDB\u4E2D",
      partially_allocated: "\u90E8\u5206\u62C6\u5206",
      not_applicable: "\u6309\u5904\u7F6E\u4E0D\u8BA1\u6EE1\u8DB3"
    };
    lines.push("## \u4E8C\u3001\u9AD8\u9636\u89C4\u5212\u4E0E\u4E0B\u6E38\u62C6\u5206\u6D3E\u53D1\u5BF9\u9F50");
    lines.push("");
    lines.push(`- \u9AD8\u9636\u6E05\u5355\uFF1A\`${result.portfolio.filePath}\`\uFF08\u5171 ${result.portfolio.totalItems} \u9879\uFF09`);
    lines.push(
      `- \u673A\u5668\u6D3E\u751F\u6EE1\u8DB3\u6982\u51B5\uFF1A\u5DF2\u9A8C\u8BC1\u6EE1\u8DB3 ${s.verified_satisfied} | \u8FFD\u6EAF\u53CC\u9501\u9F50\u5907 ${s.traceability_locked} | \u5B9E\u65BD\u63A8\u8FDB\u4E2D ${s.allocated_in_progress} | \u90E8\u5206\u62C6\u5206 ${s.partially_allocated} | \u6309\u5904\u7F6E\u4E0D\u8BA1\u6EE1\u8DB3 ${s.not_applicable}`
    );
    lines.push(
      "- \u53E3\u5F84\u8BF4\u660E\uFF1A`\u8FFD\u6EAF\u53CC\u9501\u9F50\u5907` = \u4E0A\u4E0B\u6E38\u6458\u8981\u4E0E\u4EE3\u7801/\u6D4B\u8BD5\u9759\u6001\u53CC\u9501\u5DF2\u5BF9\u9F50\uFF0C\u5F85\u4E0B\u6E38\u751F\u6210\u901A\u8FC7\u7684 `sft-runs.json` \u6216 `testIntake` \u5B9E\u6D4B\u6536\u636E\u540E\u5347\u683C\u4E3A `\u5DF2\u9A8C\u8BC1\u6EE1\u8DB3`\u3002"
    );
    const nonVerifiedItems = result.portfolio.items.filter(
      (item) => item.computedSatisfaction !== "verified_satisfied"
    );
    if (nonVerifiedItems.length > 0) {
      lines.push("- \u672A\u8FBE `\u5DF2\u9A8C\u8BC1\u6EE1\u8DB3` \u6761\u76EE\u660E\u7EC6\uFF1A");
      for (const item of nonVerifiedItems) {
        const pendingReceiptRepos = Array.from(
          new Set(
            item.allocations.filter((alloc) => alloc.traceabilityLocked === true && alloc.allocationStatus !== "absorbed").map((alloc) => `${alloc.targetRepo}#${alloc.targetUid}`)
          )
        );
        const pendingAlignRepos = Array.from(
          new Set(
            item.allocations.filter((alloc) => !alloc.satisfied && !alloc.traceabilityLocked && alloc.allocationStatus !== "absorbed").map((alloc) => `${alloc.targetRepo}#${alloc.targetUid}`)
          )
        );
        const label = item.computedSatisfaction === "not_applicable" ? `${statusLabelMap[item.computedSatisfaction]}\uFF08disposition=${item.disposition}\uFF09` : statusLabelMap[item.computedSatisfaction];
        const parts = [`\u72B6\u6001\uFF1A${label}\uFF08\`${item.computedSatisfaction}\`\uFF09`];
        if (pendingReceiptRepos.length > 0) {
          parts.push(`\u5F85\u8865\u5B9E\u6D4B\u6536\u636E\u4E0B\u6E38\uFF1A${pendingReceiptRepos.map((r) => `\`${r}\``).join("\u3001")}`);
        }
        if (pendingAlignRepos.length > 0) {
          parts.push(`\u5F85\u5BF9\u9F50\u6216\u8865\u9759\u6001\u53CC\u9501\u4E0B\u6E38\uFF1A${pendingAlignRepos.map((r) => `\`${r}\``).join("\u3001")}`);
        }
        if (item.remainingScope.length > 0) {
          parts.push(`\u5F85\u62C6\u5206\u8303\u56F4\uFF1A${item.remainingScope.length} \u9879`);
        }
        lines.push(`  - \`${item.sourceUid}\`\uFF1A${parts.join("\uFF1B")}`);
      }
    }
    lines.push("");
  }
  if (result.childProject) {
    lines.push("## \u4E09\u3001\u5B50\u9879\u76EE\u8BE6\u8BBE\u4E0E\u4E0A\u6E38\u9AD8\u9636\u4E92\u9501");
    lines.push("");
    lines.push(`- \u7ED1\u5B9A\u6E05\u5355\uFF1A\`${result.childProject.filePath}\`\uFF08\u4E0A\u6E38 \`${result.childProject.upstreamPortfolio}\`\uFF09`);
    lines.push(`- \u4E0A\u6E38\u53EF\u8FBE\u6027\uFF1A${result.childProject.upstreamReachable ? "\u672C\u673A\u53EF\u8FBE\u5E76\u5DF2\u5B8C\u6574\u4E92\u6838" : "\u4E0D\u53EF\u8FBE\uFF08\u5DF2\u964D\u7EA7\u4E3A\u672C\u5730\u7ED3\u6784\u4E0E\u6458\u8981\u68C0\u67E5\uFF09"}`);
    lines.push(`- \u7ED1\u5B9A\u6761\u76EE\uFF1A\u5171 ${result.childProject.totalBindings} \u6761\uFF08\u5DF2\u4E92\u8BA4 ${result.childProject.matchedBindings} \u6761\uFF09`);
    lines.push("");
  }
  if (result.issues.length > 0) {
    lines.push("## \u95EE\u9898\u660E\u7EC6\u4E0E\u4FEE\u590D\u5EFA\u8BAE");
    lines.push("");
    result.issues.forEach((issue2, index) => {
      const badge = issue2.severity === "error" ? "\u963B\u65AD" : issue2.severity === "warning" ? "\u63D0\u793A" : "\u4FE1\u606F";
      lines.push(`### ${index + 1}. [${badge}] \`${issue2.code}\``);
      lines.push("");
      lines.push(`- \u5C42\u7EA7\uFF1A${issue2.layer}`);
      if (issue2.uid) lines.push(`- \u5BF9\u8C61\uFF1A\`${issue2.uid}\``);
      if (issue2.file) lines.push(`- \u4F4D\u7F6E\uFF1A\`${issue2.file}\``);
      lines.push(`- \u8BF4\u660E\uFF1A${issue2.message}`);
      if (issue2.remediation.length > 0) {
        lines.push("- \u5904\u7406\u6B65\u9AA4\uFF1A");
        issue2.remediation.forEach((step, idx) => {
          lines.push(`  ${idx + 1}. ${step}`);
        });
      }
      lines.push("");
    });
  } else {
    lines.push("\u672A\u53D1\u73B0\u53CC\u5411\u6F02\u79FB\u3001\u672A\u8BA4\u9886\u5B9E\u73B0\u5165\u53E3\u6216\u6F0F\u62C6\u8BC9\u6C42\u3002");
    lines.push("");
  }
  return `${lines.join("\n")}
`;
}
function renderBidirectionalAlignmentLockMarkdown(result) {
  const lines = [
    "# \u53CC\u5411\u7ED1\u5B9A\u6458\u8981\u5237\u65B0\u7ED3\u679C\uFF08alignment-lock\uFF09",
    "",
    `- \u4ED3\u5E93\u6839\u76EE\u5F55\uFF1A\`${result.root}\``,
    `- \u6267\u884C\u7ED3\u679C\uFF1A${result.ok ? "\u5B8C\u6210\uFF08\u53CC\u5411\u7ED1\u5B9A\u6458\u8981\u5DF2\u5BF9\u9F50\uFF09" : `\u5B58\u5728 ${result.issues.filter((i) => i.severity === "error").length} \u9879\u672A\u5B8C\u6210\u6761\u4EF6`}`,
    `- \u5DF2\u5237\u65B0\u6761\u76EE\uFF1A\u4E0A\u6E38\u5206\u914D ${result.refreshedAllocations} \u6761\uFF0C\u4E0B\u6E38\u7ED1\u5B9A ${result.refreshedBindings} \u6761`,
    `- \u53D1\u751F\u5199\u5165\u7684\u6587\u4EF6\uFF1A${result.updatedFiles.length > 0 ? result.updatedFiles.map((f) => `\`${f}\``).join("\u3001") : "\u65E0\u53D8\u66F4"}`,
    ""
  ];
  if (result.issues.length > 0) {
    lines.push("## \u672A\u5237\u65B0\u6216\u963B\u65AD\u8BF4\u660E");
    lines.push("");
    for (const issue2 of result.issues) {
      lines.push(`- [\`${issue2.code}\`] ${issue2.message}`);
      for (const step of issue2.remediation) {
        lines.push(`  - \u5EFA\u8BAE\uFF1A${step}`);
      }
    }
    lines.push("");
  }
  return `${lines.join("\n")}
`;
}
var PORTFOLIO_ALLOCATIONS_PATH, UPSTREAM_BINDINGS_PATH, SHA256_DIGEST_RE, VALID_DISPOSITIONS, HISTORICAL_REQUIREMENT_STATUSES, SKIPPED_WALK_DIRS2, FORBIDDEN_PATH_SEGMENTS, MAX_REPO_PARENT_HOPS, NON_REFINEMENT_EDGE_KINDS, FAIL_OR_PENDING_RECEIPT_STATUSES, PASSING_EXECUTION_DISPOSITIONS, ALLOWED_SFT_OVERALL_STATUSES;
var init_bidirectional_alignment = __esm({
  "src/bidirectional-alignment.ts"() {
    "use strict";
    init_index();
    init_file_walker();
    init_glob_matcher();
    init_versioned_traceability();
    PORTFOLIO_ALLOCATIONS_PATH = "artifacts/portfolio-allocations.json";
    UPSTREAM_BINDINGS_PATH = "artifacts/upstream-bindings.json";
    SHA256_DIGEST_RE = /^sha256:[a-f0-9]{64}$/;
    VALID_DISPOSITIONS = /* @__PURE__ */ new Set(["allocated", "deferred", "merged", "abandoned"]);
    HISTORICAL_REQUIREMENT_STATUSES = /* @__PURE__ */ new Set([
      "deprecated",
      "done",
      "superseded",
      "archived",
      "abandoned",
      "rejected"
    ]);
    SKIPPED_WALK_DIRS2 = SKIPPED_WALK_DIRS;
    FORBIDDEN_PATH_SEGMENTS = /* @__PURE__ */ new Set([".git", ".ssh", ".gnupg", ".aws", ".env", ".npmrc"]);
    MAX_REPO_PARENT_HOPS = 3;
    NON_REFINEMENT_EDGE_KINDS = /* @__PURE__ */ new Set(["derives-from", "supersedes", "partial-supersedes"]);
    FAIL_OR_PENDING_RECEIPT_STATUSES = /* @__PURE__ */ new Set([
      "failed",
      "fail",
      "error",
      "pending",
      "rejected",
      "blocked",
      "incomplete",
      "cancelled"
    ]);
    PASSING_EXECUTION_DISPOSITIONS = /* @__PURE__ */ new Set(["executed", "reused", "not-applicable"]);
    ALLOWED_SFT_OVERALL_STATUSES = /* @__PURE__ */ new Set(["all_required_passed", "passed_with_explicit_skips"]);
  }
});

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ALL_COMPLETENESS_DIMENSIONS: () => ALL_COMPLETENESS_DIMENSIONS,
  ALWAYS_PRESENT: () => ALWAYS_PRESENT_ITEMS,
  BASELINE_CONSTRAINTS: () => BASELINE_CONSTRAINTS,
  BASELINE_CONSTRAINTS_COUNT: () => BASELINE_CONSTRAINTS_COUNT,
  BASELINE_ITEMS_COUNT: () => BASELINE_ITEMS_COUNT,
  CONTRACTS_PACKAGE_NAME: () => CONTRACTS_PACKAGE_NAME2,
  CONTRACT_ERROR_CODES: () => CONTRACT_ERROR_CODES,
  ContractCatalog: () => ContractCatalog,
  ContractError: () => ContractError,
  ContractRegistry: () => ContractRegistry,
  DEFAULT_INBOX_RELATIVE_PATH: () => DEFAULT_INBOX_RELATIVE_PATH,
  DEFAULT_MAX_CHARS: () => DEFAULT_MAX_CHARS,
  DEFAULT_SCHEMA: () => DEFAULT_SCHEMA,
  E2E_NORMALIZER_CONFIG: () => E2E_NORMALIZER_CONFIG,
  FILE_SET_RESULT_OBJECT: () => FILE_SET_RESULT_OBJECT,
  FOUNDATION_PACKAGE_NAME: () => FOUNDATION_PACKAGE_NAME,
  GRAPH_DOMAIN_CODES: () => GRAPH_DOMAIN_CODES,
  GRAPH_PROVIDER_ENTRY: () => GRAPH_PROVIDER_ENTRY,
  GRAPH_PROVIDER_ID: () => GRAPH_PROVIDER_ID,
  INBOX_IDEA_STATUSES: () => INBOX_IDEA_STATUSES,
  InboxError: () => InboxError,
  MIN_PROMPT_CHARS: () => MIN_PROMPT_CHARS,
  PORTFOLIO_ALLOCATIONS_PATH: () => PORTFOLIO_ALLOCATIONS_PATH,
  PROFESSIONAL_CONCLUSION_OBJECT: () => PROFESSIONAL_CONCLUSION_OBJECT,
  ProfilePackError: () => ProfilePackError,
  ProfilePackRegistry: () => ProfilePackRegistry,
  RESTRUCTURE_MAX_OPERATIONS: () => RESTRUCTURE_MAX_OPERATIONS,
  RESTRUCTURE_MAX_TOTAL_BYTES: () => RESTRUCTURE_MAX_TOTAL_BYTES,
  RESTRUCTURE_PLAN_SCHEMA_VERSION: () => RESTRUCTURE_PLAN_SCHEMA_VERSION,
  RESTRUCTURE_QUALIFIED_ARCH: () => RESTRUCTURE_QUALIFIED_ARCH,
  RESTRUCTURE_QUALIFIED_FILESYSTEM: () => RESTRUCTURE_QUALIFIED_FILESYSTEM,
  RESTRUCTURE_QUALIFIED_PLATFORM: () => RESTRUCTURE_QUALIFIED_PLATFORM,
  RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH: () => RESTRUCTURE_RECOVERY_JOURNAL_REL_PATH,
  RESTRUCTURE_RECOVERY_REL_PATH: () => RESTRUCTURE_RECOVERY_REL_PATH,
  RESTRUCTURE_RECOVERY_ROOT_MODE: () => RESTRUCTURE_RECOVERY_ROOT_MODE,
  RESTRUCTURE_VALIDATION_TIMEOUT_MS: () => RESTRUCTURE_VALIDATION_TIMEOUT_MS,
  SPECIALIZED_PARSER_TYPES: () => SPECIALIZED_PARSER_TYPES,
  TARGET_ARTIFACT_TYPES: () => TARGET_ARTIFACT_TYPES,
  UPSTREAM_BINDINGS_PATH: () => UPSTREAM_BINDINGS_PATH,
  VALID_PACKET_TARGET_TYPES: () => VALID_PACKET_TARGET_TYPES,
  VERSION_INDEX_SCHEMA_VERSION: () => VERSION_INDEX_SCHEMA_VERSION,
  VERSION_LOCK_PATH: () => VERSION_LOCK_PATH,
  VERSION_LOCK_SCHEMA_VERSION: () => VERSION_LOCK_SCHEMA_VERSION,
  addInboxIdea: () => addInboxIdea,
  applyPreparedManagedHookBlocks: () => applyPreparedManagedHookBlocks,
  applyRestructure: () => applyRestructure,
  applyRestructureFileSet: () => applyRestructureFileSet,
  assemblePacket: () => assemblePacket,
  auditBidirectionalAlignment: () => auditBidirectionalAlignment,
  auditPackets: () => auditPackets,
  auditVersionLock: () => auditVersionLock,
  bootstrapVersionLock: () => bootstrapVersionLock,
  buildFileSetApplyRequest: () => buildFileSetApplyRequest,
  buildGraph: () => buildGraph,
  buildVersionIndex: () => buildVersionIndex,
  candidateByteDigest: () => candidateByteDigest,
  checkProfileDimensionCompleteness: () => checkProfileDimensionCompleteness,
  checkProjectProfilePacks: () => checkProjectProfilePacks,
  classifyArtifactDiff: () => classifyArtifactDiff,
  collectChangedPaths: () => collectChangedPaths,
  composeProfilePacks: () => composeProfilePacks,
  computeCoverageBoundary: () => computeCoverageBoundary,
  computeE2eCoverageStats: () => computeE2eCoverageStats,
  computeImpact: () => computeImpact,
  computeRevisionDigest: () => computeRevisionDigest,
  createModeForUmask: () => createModeForUmask,
  createProfilePackRegistry: () => createProfilePackRegistry,
  createRestructureRootBinding: () => createRestructureRootBinding,
  createRestructureValidationCallback: () => createRestructureValidationCallback,
  diagnoseConfigDocument: () => diagnoseConfigDocument,
  diagnoseProjectConfig: () => diagnoseProjectConfig,
  digestRestructureValue: () => digestRestructureValue,
  dirname: () => dirname10,
  discoverAndAuditPackets: () => discoverAndAuditPackets,
  discoverTargets: () => discoverTargets,
  doctorArtifactChain: () => doctorArtifactChain,
  ensureRestructureMechanismRoot: () => ensureRestructureMechanismRoot,
  explainProfilePack: () => explainProfilePack,
  extname: () => extname2,
  extractInformativeTerms: () => extractInformativeTerms,
  filterGraphByView: () => filterGraphByView,
  formatContextMarkdown: () => formatContextMarkdown,
  gateRestructureOperationPlan: () => gateRestructureOperationPlan,
  generateE2eRegistry: () => generateE2eRegistry,
  getArtifactTypeMetadata: () => getArtifactTypeMetadata,
  getConfigDiagnostics: () => getConfigDiagnostics,
  getDefaultProfilePackRegistry: () => getDefaultProfilePackRegistry,
  getExternalEntryInfo: () => getExternalEntryInfo,
  getInboxLockFilePath: () => getInboxLockFilePath,
  getProfilePack: () => getProfilePack,
  getTargetArtifactTypes: () => getTargetArtifactTypes,
  inspectRestructure: () => inspectRestructure,
  installManagedHookBlock: () => installManagedHookBlock,
  isKnowledgeAssetRelevantPath: () => isKnowledgeAssetRelevantPath,
  isOfficialNamespace: () => isOfficialNamespace,
  isPacketTargetType: () => isPacketTargetType,
  isPacketTargetTypeDynamic: () => isPacketTargetTypeDynamic,
  isTargetArtifactType: () => isTargetArtifactType,
  isVersionLockIssueBlocking: () => isVersionLockIssueBlocking,
  listBuiltInProfilePacks: () => listBuiltInProfilePacks,
  listInboxIdeas: () => listInboxIdeas,
  loadConfig: () => loadConfig,
  loadContract: () => loadContract,
  loadContractCatalog: () => loadContractCatalog,
  loadContractsFromDirectory: () => loadContractsFromDirectory,
  loadFoundationModule: () => loadFoundationModule,
  loadProfilePackFromFile: () => loadProfilePackFromFile,
  locateSoftwareRecord: () => locateSoftwareRecord,
  markdownRecordHeadings: () => markdownRecordHeadings,
  matchConfiguredArtifactTypes: () => matchConfiguredArtifactTypes,
  matchInboxIdea: () => matchInboxIdea,
  matchProfilePacksByAnswers: () => matchProfilePacksByAnswers,
  matchesConfiguredArtifactPath: () => matchesConfiguredArtifactPath,
  nextId: () => nextId,
  normalizeE2eLegacyArtifact: () => normalizeE2eLegacyArtifact,
  normalizeProfilePacksDeclaration: () => normalizeProfilePacksDeclaration,
  normalizeSha256Digest: () => normalizeSha256Digest,
  normalizeToCanonical: () => normalizeToCanonical,
  observeRestructureJournal: () => observeRestructureJournal,
  parseProfilePackSpec: () => parseProfilePackSpec,
  parseSafeFrontmatter: () => parseSafeFrontmatter,
  parseTargetSelector: () => parseTargetSelector,
  parseTargetsFile: () => parseTargetsFile,
  planRestructure: () => planRestructure,
  planningUmask: () => planningUmask,
  prepareManagedHookBlock: () => prepareManagedHookBlock,
  projectRestructureFileSetResult: () => projectRestructureFileSetResult,
  pruneRestructureFileSet: () => pruneRestructureFileSet,
  pruneRestructureRecovery: () => pruneRestructureRecovery,
  qualifyRestructureMechanism: () => qualifyRestructureMechanism,
  queryGraph: () => queryGraph,
  readInboxIdeasFile: () => readInboxIdeasFile,
  recoverRestructure: () => recoverRestructure,
  recoverRestructureFileSet: () => recoverRestructureFileSet,
  refreshBidirectionalAlignmentLocks: () => refreshBidirectionalAlignmentLocks,
  refreshVersionLock: () => refreshVersionLock,
  registerProfilePack: () => registerProfilePack,
  rejectInboxIdea: () => rejectInboxIdea,
  renderBidirectionalAlignmentAuditMarkdown: () => renderBidirectionalAlignmentAuditMarkdown,
  renderBidirectionalAlignmentLockMarkdown: () => renderBidirectionalAlignmentLockMarkdown,
  renderCoverageBoundaryMarkdown: () => renderCoverageBoundaryMarkdown,
  renderDoctorMarkdown: () => renderDoctorMarkdown,
  renderImpactMarkdown: () => renderImpactMarkdown,
  renderInboxAddMarkdown: () => renderInboxAddMarkdown,
  renderInboxListMarkdown: () => renderInboxListMarkdown,
  renderInboxMatchMarkdown: () => renderInboxMatchMarkdown,
  renderInboxRejectMarkdown: () => renderInboxRejectMarkdown,
  renderInboxResolveMarkdown: () => renderInboxResolveMarkdown,
  renderMermaid: () => renderMermaid,
  renderPacketMarkdown: () => renderPacketMarkdown,
  renderPacketPrompt: () => renderPacketPrompt,
  renderProfileCheckMarkdown: () => renderProfileCheckMarkdown,
  renderProfileComposeMarkdown: () => renderProfileComposeMarkdown,
  renderProfileExplainMarkdown: () => renderProfileExplainMarkdown,
  renderProfileListMarkdown: () => renderProfileListMarkdown,
  renderRepositoryChangeTriageMarkdown: () => renderRepositoryChangeTriageMarkdown,
  renderTraceVersionMarkdown: () => renderTraceVersionMarkdown,
  renderVersionLockAuditMarkdown: () => renderVersionLockAuditMarkdown,
  renderVersionLockRefreshMarkdown: () => renderVersionLockRefreshMarkdown,
  replaceSoftwareHeader: () => replaceSoftwareHeader,
  resolveArtifactContext: () => resolveArtifactContext,
  resolveArtifactGraphCli: () => resolveArtifactGraphCli,
  resolveArtifactTypeName: () => resolveArtifactTypeName,
  resolveCliTarget: () => resolveCliTarget,
  resolveGitHookPath: () => resolveGitHookPath,
  resolveInboxFilePath: () => resolveInboxFilePath,
  resolveInboxIdea: () => resolveInboxIdea,
  resolveMatrixEdges: () => resolveMatrixEdges,
  resolveNodeTimeView: () => resolveNodeTimeView,
  resolveRealRoot: () => resolveRealRoot,
  restructureBoundaryFindings: () => restructureBoundaryFindings,
  runCheckProfessional: () => runCheckProfessional,
  runReadProof: () => runReadProof,
  scanArtifacts: () => scanArtifacts,
  traceVersion: () => traceVersion,
  triageRepositoryChanges: () => triageRepositoryChanges,
  uninstallManagedHookBlock: () => uninstallManagedHookBlock,
  updateVersionLock: () => updateVersionLock,
  validateContractAgainstSchema: () => validateContractAgainstSchema,
  validateExecutableTraceability: () => validateExecutableTraceability,
  validateGraph: () => validateGraph,
  validateNamespaceAuthority: () => validateNamespaceAuthority,
  validatePacket: () => validatePacket,
  validatePacketMarkdown: () => validatePacketMarkdown,
  validatePacketPrompt: () => validatePacketPrompt,
  validatePolicyCompatibility: () => validatePolicyCompatibility,
  validateProfilePack: () => validateProfilePack,
  validateReviewResult: () => validateReviewResult,
  validateScenarioPrdLinkIndex: () => validateScenarioPrdLinkIndex,
  validateScenarioPrdLinks: () => validateScenarioPrdLinks,
  verifyDigest: () => verifyDigest,
  verifyMechanismResult: () => verifyMechanismResult,
  versionLockIssueSeverity: () => versionLockIssueSeverity,
  withInboxFileLock: () => withInboxFileLock,
  writeGraphCache: () => writeGraphCache
});
import matter from "gray-matter";
import yaml5 from "js-yaml";
import { accessSync, constants as fsConstants, existsSync as existsSync5, statSync } from "fs";
import { mkdir as mkdir6, readFile as readFile9, writeFile as writeFile4 } from "fs/promises";
import { basename as basename6, dirname as dirname10, extname as extname2, isAbsolute as isAbsolute12, join as join16, resolve as resolve13 } from "path";
function getConfigDiagnostics(schema) {
  return configDiagnosticsBySchema.get(schema);
}
function parseSafeFrontmatter(raw) {
  const headerMatch = /^\uFEFF?---(?!-)([^\r\n]*)/.exec(raw);
  if (headerMatch) {
    const lang = headerMatch[1].trim().toLowerCase();
    if (!SAFE_FRONTMATTER_LANGS.has(lang)) {
      throw new Error(`Unsafe or unsupported frontmatter language "${headerMatch[1].trim()}" is disabled`);
    }
  }
  return matter(raw, SAFE_FRONTMATTER_OPTIONS);
}
function edgeRule(from, to, kind) {
  return { from, to, kind };
}
function matchesEdgeRule(rule, fromType, toType, kind) {
  return rule.from === fromType && rule.to === toType && rule.kind === kind;
}
function cloneEdgeRules(rules) {
  return rules.map((rule) => ({ ...rule }));
}
function isEmptyAllowedEdgesValue(value) {
  return value === null || Array.isArray(value) && value.length === 0;
}
function resolveAllowedEdges(value) {
  if (isEmptyAllowedEdgesValue(value)) {
    return cloneEdgeRules(DEFAULT_ALLOWED_EDGES);
  }
  return cloneEdgeRules(value);
}
function isTargetArtifactType(type) {
  return isPacketTargetType(type);
}
function normalizeArtifactTypeRole(role) {
  if (typeof role === "string") {
    if (isTargetArtifactType(role)) return role;
    if (NON_TARGET_ROLES.includes(role)) return role;
  }
  return "context";
}
function getArtifactTypeMetadata(schema, type) {
  const definition = schema.types[type];
  const role = normalizeArtifactTypeRole(definition?.role);
  const aliases = Array.isArray(definition?.aliases) ? definition.aliases.filter((alias) => typeof alias === "string" && alias.trim().length > 0) : [];
  const legacyCoreRoleMatch = isTargetArtifactType(type) && role === type;
  const targetCapable = definition?.target === true || legacyCoreRoleMatch;
  return {
    type,
    displayName: definition?.displayName?.trim() || type,
    role,
    layer: definition?.layer?.trim() || "context",
    aliases,
    targetCapable
  };
}
function getTargetArtifactTypes(schema = DEFAULT_SCHEMA) {
  const legacy = TARGET_ARTIFACT_TYPES.filter((type) => getArtifactTypeMetadata(schema, type).targetCapable);
  const extras = Object.keys(schema.types).filter(
    (type) => getArtifactTypeMetadata(schema, type).targetCapable && !legacy.includes(type)
  );
  return [...legacy, ...extras];
}
function resolveArtifactTypeName(schema, token) {
  if (!token) return void 0;
  if (schema.types[token]) return token;
  for (const [type, definition] of Object.entries(schema.types)) {
    if (definition.aliases?.includes(token)) return type;
  }
  return void 0;
}
async function loadConfig(root) {
  const configPath = join16(root, "artifact-graph.config.yaml");
  let raw;
  try {
    raw = await readFile9(configPath, "utf-8");
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(`required configuration is missing: ${configPath}`);
    }
    throw error;
  }
  const document = yaml5.load(raw) ?? {};
  const shapeDiagnosis = diagnoseConfigDocument(document);
  if (shapeDiagnosis.errors.length > 0) {
    throw new Error(shapeDiagnosis.errors[0].message);
  }
  const parsed = document;
  const mergedE2e = parsed.e2e === void 0 ? DEFAULT_SCHEMA.e2e : {
    ...DEFAULT_SCHEMA.e2e,
    ...parsed.e2e,
    runners: (parsed.e2e.runners ?? DEFAULT_SCHEMA.e2e?.runners ?? []).map((runner) => ({
      kind: "e2e",
      ...runner
    }))
  };
  const merged = {
    ...DEFAULT_SCHEMA,
    ...parsed,
    types: mergeArtifactTypes(DEFAULT_SCHEMA.types, parsed.types),
    idPatterns: mergeRecord(DEFAULT_SCHEMA.idPatterns, parsed.idPatterns),
    relationFields: mergeRecord(DEFAULT_SCHEMA.relationFields, parsed.relationFields),
    allowedEdges: resolveAllowedEdges(parsed.allowedEdges),
    forbiddenEdges: parsed.forbiddenEdges ?? DEFAULT_SCHEMA.forbiddenEdges,
    statuses: parsed.statuses ?? DEFAULT_SCHEMA.statuses,
    idRanges: mergeRecord(DEFAULT_SCHEMA.idRanges, parsed.idRanges),
    e2e: mergedE2e
  };
  validateJsonArtifactTypes(merged.types);
  configDiagnosticsBySchema.set(merged, shapeDiagnosis);
  return merged;
}
function validateJsonArtifactTypes(types) {
  for (const [type, definition] of Object.entries(types)) {
    const raw = definition;
    const format = raw.format;
    const idField = raw.idField;
    if (format === void 0) {
      if (idField !== void 0) {
        throw new Error(`Invalid types.${type}.idField: idField requires format json.`);
      }
      continue;
    }
    if (format !== "json") {
      throw new Error(`Invalid types.${type}.format: only json is supported. Omit format to keep Markdown parsing.`);
    }
    if (SPECIALIZED_PARSER_TYPES.has(type)) {
      throw new Error(`Invalid types.${type}.format: JSON format applies only to custom types. ${type} keeps its dedicated parser.`);
    }
    if (typeof idField !== "string" || idField.length === 0 || idField.trim() !== idField) {
      throw new Error(`Invalid types.${type}.idField: format json requires the name of one root property.`);
    }
  }
}
function buildGraph(nodes, edges, diagnostics = [], root) {
  const graphNodes = nodes.map((node) => ({ ...node, uid: toUid(node.type, node.code) }));
  graphNodes.sort(compareNode);
  edges.sort(compareEdge);
  const seen = /* @__PURE__ */ new Set();
  const dedupedEdges = [];
  for (const e of edges) {
    const key = `${e.from}	${e.to}	${e.kind}	${e.source}	${e.sourcePath}	${e.sourceLine}	${JSON.stringify(e.attrs ?? {})}`;
    if (!seen.has(key)) {
      seen.add(key);
      dedupedEdges.push(e);
    }
  }
  return {
    nodes: graphNodes,
    edges: dedupedEdges,
    generatedAt: (/* @__PURE__ */ new Date(0)).toISOString(),
    ...root ? { root } : {},
    diagnostics: diagnostics.sort((left, right) => left.code.localeCompare(right.code) || left.path.localeCompare(right.path) || left.line - right.line)
  };
}
async function scanArtifacts(root, schema, options = {}) {
  const config = schema ?? await loadConfig(root);
  const nodes = [];
  const edges = [];
  const scanDiagnostics = [];
  const scannedFiles = /* @__PURE__ */ new Map();
  const contentOverrides = options.contents instanceof Map ? options.contents : new Map(Object.entries(options.contents ?? {}));
  const typeEntries = artifactTypeEntriesBySpecificity(config);
  const allConfiguredPatterns = typeEntries.flatMap(([, def]) => def.paths);
  const allDiskFiles = allConfiguredPatterns.length > 0 ? await walkFiles(root, root, void 0, collectExplicitHiddenDirSegments(allConfiguredPatterns)) : [];
  for (const [type, definition] of typeEntries) {
    const diskFiles = matchFilesFromList(allDiskFiles, definition.paths);
    const files = [.../* @__PURE__ */ new Set([
      ...diskFiles.filter((file) => contentOverrides.get(file) !== null),
      ...[...contentOverrides.keys()].filter((file) => contentOverrides.get(file) !== null && definition.paths.some((pattern) => matchesPattern(file, pattern)))
    ])].sort();
    for (const file of files) {
      if (scannedFiles.has(file)) {
        const existingType = scannedFiles.get(file);
        scanDiagnostics.push(issue(
          "ARTIFACT_PATH_OVERLAP",
          `File ${file} matched by both ${existingType} and ${type}; using most specific type`,
          file,
          1,
          { severity: "warning" }
        ));
        continue;
      }
      scannedFiles.set(file, type);
      const raw = contentOverrides.has(file) ? contentOverrides.get(file) : await readFile9(join16(root, file), "utf-8");
      const parsed = parseFile(type, file, raw, config);
      const semantic = isJsonOriginalType(type, config) ? { edges: [], diagnostics: [] } : parseConfiguredRelations(type, file, raw, parsed.nodes, config);
      nodes.push(...parsed.nodes);
      edges.push(...parsed.edges, ...semantic.edges);
      scanDiagnostics.push(...parsed.diagnostics, ...semantic.diagnostics);
    }
  }
  const absoluteRoot = isAbsolute12(root) ? root : resolve13(root);
  const graph = buildGraph(nodes, edges, scanDiagnostics, absoluteRoot);
  return resolveMatrixEdges(graph);
}
function artifactTypeEntriesBySpecificity(schema) {
  return Object.entries(schema.types).sort((left, right) => {
    const specificity = artifactTypePathSpecificity(right[1]) - artifactTypePathSpecificity(left[1]);
    return specificity !== 0 ? specificity : left[0].localeCompare(right[0]);
  });
}
function artifactTypePathSpecificity(definition) {
  return Math.max(...definition.paths.map((pathPattern) => {
    const wildcardPenalty = (pathPattern.match(/\*/g) ?? []).length * 1e3;
    const exactBonus = pathPattern.includes("*") ? 0 : 1e5;
    return exactBonus + pathPattern.length - wildcardPenalty;
  }), 0);
}
function resolveMatrixEdges(graph) {
  const idToArtifact = /* @__PURE__ */ new Map();
  for (const node of graph.nodes) {
    if (node.type === "traceability-matrix-v2") continue;
    const bare = node.code;
    if (bare && !idToArtifact.has(bare)) {
      idToArtifact.set(bare, node.uid);
    }
  }
  const matrixCodeToBareId = /* @__PURE__ */ new Map();
  for (const node of graph.nodes) {
    if (node.type === "traceability-matrix-v2") {
      const attrs = node.attrs;
      if (attrs?.id) {
        matrixCodeToBareId.set(node.code, attrs.id);
      }
    }
  }
  const resolved = [];
  for (const e of graph.edges) {
    if (e.to.startsWith("resolve:") && e.from.startsWith("traceability-matrix-v2:")) {
      const bareId = e.to.slice("resolve:".length);
      if (/^ADR-\d+$/i.test(bareId)) continue;
      if (/\.\w+$/.test(bareId)) continue;
      const artifactUid = idToArtifact.get(bareId);
      resolved.push({ ...e, to: artifactUid ?? e.to });
      continue;
    }
    resolved.push(e);
    if (e.from.startsWith("traceability-matrix-v2:") && e.to.startsWith("traceability-matrix-v2:")) {
      const targetMatrixCode = e.to.slice("traceability-matrix-v2:".length);
      const targetBareId = matrixCodeToBareId.get(targetMatrixCode);
      if (targetBareId) {
        const artifactUid = idToArtifact.get(targetBareId);
        if (artifactUid) {
          resolved.push({ ...e, to: artifactUid });
        }
      }
    }
  }
  return { ...graph, edges: resolved };
}
function validateGraph(graph, schema = DEFAULT_SCHEMA) {
  const issues = [];
  const byUid = /* @__PURE__ */ new Map();
  for (const node of graph.nodes) {
    const bucket = byUid.get(node.uid) ?? [];
    bucket.push(node);
    byUid.set(node.uid, bucket);
  }
  for (const duplicates of byUid.values()) {
    if (duplicates.length > 1) {
      for (const node of duplicates) {
        issues.push(issue("DUPLICATE_ID", `Duplicate artifact ID ${node.uid}`, node.path, node.line, {
          node: node.uid,
          severity: node.type.startsWith("e2e_") ? "warning" : "error"
        }));
      }
    }
  }
  for (const node of graph.nodes) {
    const pattern = schema.idPatterns[node.type];
    if (pattern && !new RegExp(pattern).test(node.code)) {
      issues.push(issue("INVALID_ID", `Artifact ${node.uid} does not match ${pattern}`, node.path, node.line, { node: node.uid }));
    }
    if (node.status && schema.statuses.length > 0 && !schema.statuses.includes(node.status)) {
      issues.push(issue("INVALID_STATUS", `Artifact ${node.uid} has invalid status "${node.status}"`, node.path, node.line, { node: node.uid }));
    }
    if (node.type === "feature" && Object.prototype.hasOwnProperty.call(node.attrs ?? {}, "entities")) {
      issues.push(issue(
        "FEATURE_ENTITY_FIELD_FORBIDDEN",
        "Feature frontmatter must not declare entities; entity traceability belongs in design specs and code comments",
        node.path,
        node.line,
        { node: node.uid }
      ));
    }
    const external = getExternalEntryInfo(node);
    if (external.external && (!external.targetProject || !external.targetRef)) {
      issues.push(issue(
        "EXTERNAL_REFERENCE_INCOMPLETE",
        `External artifact ${node.uid} must declare target_project and target_ref`,
        node.path,
        node.line,
        { node: node.uid }
      ));
    }
  }
  const builtInRelationKinds = /* @__PURE__ */ new Set([
    "references",
    "covers",
    "depends_on",
    "implements",
    "verifies",
    "tests",
    "contains",
    "maps_to",
    "external-reference"
  ]);
  for (const edge2 of graph.edges) {
    const sourceNode = byUid.get(edge2.from)?.[0];
    const external = sourceNode ? getExternalEntryInfo(sourceNode) : { external: false };
    const isExternalIdentityReference = edge2.kind === "external-reference" && external.external && external.targetProject && external.targetRef && edge2.to === `external:${external.targetProject}:${external.targetRef}`;
    if (!byUid.has(edge2.to) && !isExternalIdentityReference) {
      issues.push(issue("DANGLING_REFERENCE", `Reference target ${edge2.to} does not exist`, edge2.sourcePath, edge2.sourceLine, {
        edge: edge2,
        severity: edge2.from.startsWith("e2e_test:") ? "warning" : "error"
      }));
    }
    const fromType = edge2.from.split(":", 1)[0] ?? "";
    const toType = edge2.to.split(":", 1)[0] ?? "";
    const semantics = schema.relationSemantics?.[edge2.kind];
    if (!semantics && !builtInRelationKinds.has(edge2.kind)) {
      issues.push(issue(
        "UNKNOWN_RELATION_KIND",
        `Relation kind ${edge2.kind} is not declared in relationSemantics`,
        edge2.sourcePath,
        edge2.sourceLine,
        { edge: edge2, severity: "warning" }
      ));
    }
    if (semantics && semantics.targetTypes.length > 0 && !edge2.to.startsWith("resolve:") && !semantics.targetTypes.includes(toType)) {
      issues.push(issue(
        "RELATION_KIND_TYPE_MISMATCH",
        `Relation ${edge2.kind} from ${edge2.from} targets ${toType}, expected one of ${semantics.targetTypes.join(", ")}`,
        edge2.sourcePath,
        edge2.sourceLine,
        { edge: edge2 }
      ));
    }
    if (schema.forbiddenEdges.some((rule) => matchesEdgeRule(rule, fromType, toType, edge2.kind))) {
      issues.push(issue("FORBIDDEN_EDGE", `Forbidden ${fromType} -> ${toType} ${edge2.kind} relation`, edge2.sourcePath, edge2.sourceLine, { edge: edge2 }));
    } else if (!schema.allowedEdges.some((rule) => matchesEdgeRule(rule, fromType, toType, edge2.kind))) {
      issues.push(issue(
        "DISALLOWED_EDGE",
        `Disallowed ${fromType} -> ${toType} ${edge2.kind} relation`,
        edge2.sourcePath,
        edge2.sourceLine,
        { edge: edge2 }
      ));
    }
  }
  issues.push(...validateE2eTests(graph));
  issues.push(...validateE2eRegistry(graph));
  issues.push(...validateScenarioPrdLinksInternal(graph, schema, false));
  issues.push(...validateCodeCommentTraceabilityFormat(graph));
  issues.push(...validateCodeCommentScenarioFeatureConsistency(graph));
  for (const edge2 of graph.edges) {
    if (edge2.kind !== "covers" || !edge2.from.startsWith("feature:") || !edge2.to.startsWith("scenario:")) {
      continue;
    }
    const reverseExists = graph.edges.some((candidate) => candidate.from === edge2.to && candidate.to === edge2.from && candidate.kind === "references");
    if (!reverseExists) {
      issues.push(issue("BIDIRECTIONAL_MISMATCH", `${edge2.from} lists ${edge2.to}, but reverse scenario relation is missing`, edge2.sourcePath, edge2.sourceLine, { edge: edge2 }));
    }
  }
  for (const edge2 of graph.edges) {
    if (edge2.kind !== "references" || !edge2.from.startsWith("scenario:") || !edge2.to.startsWith("feature:")) {
      continue;
    }
    const reverseExists = graph.edges.some((candidate) => candidate.from === edge2.to && candidate.to === edge2.from && candidate.kind === "covers");
    if (!reverseExists) {
      issues.push(issue("BIDIRECTIONAL_MISMATCH", `${edge2.from} references ${edge2.to}, but PRD feature does not list the scenario`, edge2.sourcePath, edge2.sourceLine, { edge: edge2 }));
    }
  }
  for (const edge2 of graph.edges) {
    if (edge2.kind !== "references" || !edge2.from.startsWith("feature:") || !edge2.to.startsWith("design:")) {
      continue;
    }
    const reverseExists = graph.edges.some((candidate) => candidate.from === edge2.to && candidate.to === edge2.from && candidate.kind === "references");
    if (!reverseExists) {
      issues.push(issue("BIDIRECTIONAL_MISMATCH", `${edge2.from} lists ${edge2.to}, but reverse design relation is missing`, edge2.sourcePath, edge2.sourceLine, { edge: edge2 }));
    }
  }
  for (const edge2 of graph.edges) {
    if (edge2.kind !== "references" || !edge2.from.startsWith("design:") || !edge2.to.startsWith("feature:")) {
      continue;
    }
    const reverseExists = graph.edges.some((candidate) => candidate.from === edge2.to && candidate.to === edge2.from && candidate.kind === "references");
    if (!reverseExists) {
      issues.push(issue("BIDIRECTIONAL_MISMATCH", `${edge2.from} references ${edge2.to}, but PRD feature does not list the design doc`, edge2.sourcePath, edge2.sourceLine, { edge: edge2 }));
    }
  }
  for (const node of graph.nodes) {
    if (node.type !== "feature") {
      continue;
    }
    const hasDesignLink = graph.edges.some((edgeValue) => edgeValue.kind === "references" && (edgeValue.from === node.uid && edgeValue.to.startsWith("design:") || edgeValue.to === node.uid && edgeValue.from.startsWith("design:")));
    if (!hasDesignLink) {
      issues.push(issue("DESIGN_COVERAGE_MISSING", `${node.uid} has no linked design spec`, node.path, node.line, { node: node.uid, severity: "warning" }));
    }
  }
  for (const cycle of findDependsOnCycles(graph)) {
    issues.push(issue("CYCLE_DETECTED", `depends_on cycle detected: ${cycle.join(" -> ")}`, "", 1, { node: cycle[0] }));
  }
  const defaultTypeKeys = new Set(Object.keys(DEFAULT_SCHEMA.types));
  const uidsWithEdges = /* @__PURE__ */ new Set();
  for (const edge2 of graph.edges) {
    uidsWithEdges.add(edge2.from);
    uidsWithEdges.add(edge2.to);
  }
  for (const node of graph.nodes) {
    if (defaultTypeKeys.has(node.type)) continue;
    if (SPECIALIZED_PARSER_TYPES.has(node.type)) continue;
    if (!schema.types[node.type]) continue;
    if (!uidsWithEdges.has(node.uid)) {
      issues.push(issue(
        "CUSTOM_ARTIFACT_ISOLATED",
        `Custom artifact ${node.uid} has no incoming or outgoing traceability edges`,
        node.path,
        node.line,
        { node: node.uid, severity: "warning" }
      ));
    }
  }
  issues.push(...graph.diagnostics ?? []);
  issues.sort((left, right) => left.code.localeCompare(right.code) || left.path.localeCompare(right.path) || left.line - right.line);
  return issues;
}
function getExternalEntryInfo(node) {
  const attrs = node.attrs ?? {};
  const data = typeof attrs.rawFrontmatter === "object" && attrs.rawFrontmatter !== null && !Array.isArray(attrs.rawFrontmatter) ? attrs.rawFrontmatter : attrs;
  const external = data.external === true;
  const targetProject = typeof data.target_project === "string" && data.target_project.trim() ? data.target_project.trim() : void 0;
  const targetRef = typeof data.target_ref === "string" && data.target_ref.trim() ? data.target_ref.trim() : void 0;
  const targetVersion = typeof data.target_version === "string" && data.target_version.trim() ? data.target_version.trim() : void 0;
  return {
    external,
    ...targetProject ? { targetProject } : {},
    ...targetRef ? { targetRef } : {},
    ...targetVersion ? { targetVersion } : {}
  };
}
function validateScenarioPrdLinks(graph, schema = DEFAULT_SCHEMA) {
  return validateScenarioPrdLinksInternal(graph, schema, true);
}
function validateScenarioPrdLinksInternal(graph, schema, includeScanDiagnosedInvalid) {
  if (!schema.relationFields.scenario?.includes("\u5173\u8054\u529F\u80FD") || !schema.relationFields.feature?.includes("scenarios")) {
    return [];
  }
  const issues = [];
  const featurePattern = new RegExp(schema.idPatterns.feature ?? DEFAULT_SCHEMA.idPatterns.feature);
  const scenarioPattern = new RegExp(schema.idPatterns.scenario ?? DEFAULT_SCHEMA.idPatterns.scenario);
  const scenarioNodes = graph.nodes.filter((node) => node.type === "scenario");
  const featureNodes = graph.nodes.filter((node) => node.type === "feature");
  const scenarioMap = new Map(scenarioNodes.map((node) => [node.uid, node]));
  const featureMap = new Map(featureNodes.map((node) => [node.uid, node]));
  const scenarioFeatureRefs = /* @__PURE__ */ new Map();
  const featureScenarioRefs = /* @__PURE__ */ new Map();
  for (const node of scenarioNodes) {
    scenarioFeatureRefs.set(node.uid, relationOccurrences2(node, "\u5173\u8054\u529F\u80FD", "feature"));
    if (!scenarioPattern.test(node.code)) {
      issues.push(issue("FORMAT_ERROR", `scenario ID ${node.code} does not match ${schema.idPatterns.scenario}`, node.path, node.line, { node: node.uid }));
    }
  }
  for (const node of featureNodes) {
    featureScenarioRefs.set(node.uid, relationOccurrences2(node, "scenarios", "scenario"));
    if (!featurePattern.test(node.code)) {
      issues.push(issue("FORMAT_ERROR", `feature ID ${node.code} does not match ${schema.idPatterns.feature}`, node.path, node.line, { node: node.uid }));
    }
  }
  for (const [scenarioUid, refs] of scenarioFeatureRefs) {
    const node = scenarioMap.get(scenarioUid);
    if (!node) continue;
    const validRefs = refs.filter((ref) => featurePattern.test(ref.target));
    if (validRefs.length === 0) {
      issues.push(issue("ORPHAN_SCENARIO", `${scenarioUid} has no linked PRD feature`, node.path, node.line, { node: scenarioUid, severity: "warning" }));
    }
    pushDuplicateIssues(issues, scenarioUid, validRefs, "feature");
    for (const ref of refs) {
      if (ref.valid === false && !includeScanDiagnosedInvalid) continue;
      if (!featurePattern.test(ref.target)) {
        issues.push(issue("FORMAT_ERROR", `scenario ${scenarioUid} has invalid feature reference ${ref.target}`, ref.path, ref.line, { node: scenarioUid }));
      }
    }
  }
  for (const [featureUid, refs] of featureScenarioRefs) {
    const node = featureMap.get(featureUid);
    if (!node) continue;
    const validRefs = refs.filter((ref) => scenarioPattern.test(ref.target));
    if (validRefs.length === 0 && node.status !== "planned" && node.status !== "deprecated") {
      issues.push(issue("ORPHAN_FEATURE", `${featureUid} has no linked scenario`, node.path, node.line, { node: featureUid, severity: "warning" }));
    }
    pushDuplicateIssues(issues, featureUid, validRefs, "scenario");
    for (const ref of refs) {
      if (!scenarioPattern.test(ref.target)) {
        issues.push(issue("FORMAT_ERROR", `feature ${featureUid} has invalid scenario reference ${ref.target}`, ref.path, ref.line, { node: featureUid }));
      }
    }
  }
  for (const [scenarioUid, refs] of scenarioFeatureRefs) {
    for (const ref of refs) {
      if (!featurePattern.test(ref.target)) continue;
      const featureUid = toUid("feature", ref.target);
      if (!featureMap.has(featureUid)) continue;
      const reverseRefs = featureScenarioRefs.get(featureUid) ?? [];
      if (!reverseRefs.some((reverse) => toUid("scenario", reverse.target) === scenarioUid)) {
        issues.push(issue(
          "LINK_FORWARD_MISSING",
          `${scenarioUid} references ${featureUid}, but ${featureUid}.scenarios does not include ${scenarioUid}`,
          ref.path,
          ref.line,
          { node: scenarioUid }
        ));
      }
    }
  }
  for (const [featureUid, refs] of featureScenarioRefs) {
    for (const ref of refs) {
      if (!scenarioPattern.test(ref.target)) continue;
      const scenarioUid = toUid("scenario", ref.target);
      if (!scenarioMap.has(scenarioUid)) continue;
      const reverseRefs = scenarioFeatureRefs.get(scenarioUid) ?? [];
      if (!reverseRefs.some((reverse) => toUid("feature", reverse.target) === featureUid)) {
        issues.push(issue(
          "LINK_BACKWARD_MISSING",
          `${featureUid} covers ${scenarioUid}, but ${scenarioUid} does not reference ${featureUid}`,
          ref.path,
          ref.line,
          { node: featureUid }
        ));
      }
    }
  }
  return issues;
}
async function validateScenarioPrdLinkIndex(root, graph) {
  const indexPath = "artifacts/prd/feature-index.md";
  let raw = "";
  try {
    raw = await readFile9(join16(root, indexPath), "utf-8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
  const featureNodes = new Map(graph.nodes.filter((node) => node.type === "feature").map((node) => [node.code, node]));
  const issues = [];
  raw.split(/\r?\n/).forEach((line, index) => {
    const match = /\|\s*\[([A-Z]{1,4}\d+)\]\([^)]*\)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*(\d+)\s*\|/.exec(line);
    if (!match) {
      return;
    }
    const featureCode = match[1];
    const expectedCount = Number(match[2]);
    const feature = featureNodes.get(featureCode);
    if (!feature) {
      return;
    }
    const actualCount = relationOccurrences2(feature, "scenarios", "scenario").length;
    if (actualCount !== expectedCount) {
      issues.push(issue(
        "INDEX_MISMATCH",
        `feature:${featureCode} index scenario count=${expectedCount}, actual=${actualCount}`,
        indexPath,
        index + 1,
        { node: feature.uid, severity: "warning" }
      ));
    }
  });
  return issues;
}
function validateCodeCommentTraceabilityFormat(graph) {
  const issues = [];
  for (const node of graph.nodes) {
    if (node.type !== "test" && node.type !== "implementation") {
      continue;
    }
    const invalidComments = node.attrs?.invalidTraceabilityComments;
    if (Array.isArray(invalidComments)) {
      for (const invalid of invalidComments) {
        const line = typeof invalid?.line === "number" ? invalid.line : node.line;
        const reason = typeof invalid?.reason === "string" ? invalid.reason : "traceability tags must use standalone // comments";
        issues.push(issue(
          "CODE_COMMENT_TRACEABILITY_FORMAT",
          `${reason}: ${typeof invalid?.text === "string" ? invalid.text : ""}`.trim(),
          node.path,
          line,
          { node: node.uid }
        ));
      }
    }
    const deprecatedComments = node.attrs?.deprecatedTraceabilityComments;
    if (Array.isArray(deprecatedComments)) {
      for (const deprecated of deprecatedComments) {
        issues.push(issue(
          "E2E-TRACE-007",
          "@tc is deprecated; use @e2e_test instead",
          node.path,
          typeof deprecated?.line === "number" ? deprecated.line : node.line,
          { node: node.uid, severity: "warning" }
        ));
      }
    }
  }
  return issues;
}
function validateCodeCommentScenarioFeatureConsistency(graph) {
  const issues = [];
  const scenarioToFeatures = /* @__PURE__ */ new Map();
  for (const edgeValue of graph.edges) {
    if (edgeValue.kind === "references" && edgeValue.from.startsWith("scenario:") && edgeValue.to.startsWith("feature:")) {
      const features = scenarioToFeatures.get(edgeValue.from) ?? /* @__PURE__ */ new Set();
      features.add(edgeValue.to);
      scenarioToFeatures.set(edgeValue.from, features);
    }
    if (edgeValue.kind === "covers" && edgeValue.from.startsWith("feature:") && edgeValue.to.startsWith("scenario:")) {
      const features = scenarioToFeatures.get(edgeValue.to) ?? /* @__PURE__ */ new Set();
      features.add(edgeValue.from);
      scenarioToFeatures.set(edgeValue.to, features);
    }
  }
  const groups = /* @__PURE__ */ new Map();
  for (const edgeValue of graph.edges) {
    if (edgeValue.source !== "test-comment" || edgeValue.kind !== "verifies") {
      continue;
    }
    const targetType = edgeValue.to.split(":", 1)[0] ?? "";
    if (targetType !== "scenario" && targetType !== "feature") {
      continue;
    }
    const key = `${edgeValue.sourcePath}:${edgeValue.sourceLine}`;
    const group = groups.get(key) ?? { path: edgeValue.sourcePath, line: edgeValue.sourceLine, scenarios: [], features: [] };
    if (targetType === "scenario") {
      group.scenarios.push(edgeValue);
    } else {
      group.features.push(edgeValue);
    }
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    if (group.scenarios.length === 0 || group.features.length === 0) {
      continue;
    }
    const annotatedFeatures = new Set(group.features.map((edgeValue) => edgeValue.to));
    if (group.scenarios.length > 1 && annotatedFeatures.size > 1) {
      issues.push(issue(
        "CODE_COMMENT_AMBIGUOUS_TRACEABILITY",
        "Code traceability comment must not mix multiple scenarios with multiple features on one line; split into one mapping per line",
        group.path,
        group.line,
        { edge: group.scenarios[0] }
      ));
      continue;
    }
    for (const scenarioEdge of group.scenarios) {
      const expectedFeatures = scenarioToFeatures.get(scenarioEdge.to);
      if (!expectedFeatures || expectedFeatures.size === 0) {
        continue;
      }
      const hasMatchingFeature = [...expectedFeatures].some((featureUid) => annotatedFeatures.has(featureUid));
      if (!hasMatchingFeature) {
        issues.push(issue(
          "CODE_COMMENT_SCENARIO_FEATURE_MISMATCH",
          `${scenarioEdge.to} is linked to ${[...expectedFeatures].join(", ")}, but code comment lists ${[...annotatedFeatures].join(", ")}`,
          group.path,
          group.line,
          { edge: scenarioEdge }
        ));
      }
    }
  }
  return issues;
}
function statusTimeBucket(node, schema) {
  return node?.status ? schema.statusViews?.[node.status] : void 0;
}
function resolveNodeTimeView(node, graph, schema = DEFAULT_SCHEMA) {
  for (const candidate of graph.edges) {
    if (candidate.kind !== "supersedes" || candidate.to !== node.uid) continue;
    const supersedingNode = graph.nodes.find((item) => item.uid === candidate.from);
    if (statusTimeBucket(supersedingNode, schema) === "current") {
      return { bucket: "history", basis: `full-supersede-target:${candidate.from}` };
    }
  }
  if (!node.status) return { bucket: "uncategorized", basis: "no-status" };
  const bucket = schema.statusViews?.[node.status];
  return bucket ? { bucket, basis: `status:${node.status}` } : { bucket: "uncategorized", basis: `status-not-mapped:${node.status}` };
}
function filterGraphByView(graph, view, schema = DEFAULT_SCHEMA) {
  return filterSubgraphByView(graph, view, schema, graph);
}
function filterSubgraphByView(graph, view, schema, basisGraph) {
  if (view === void 0 || view === "all") {
    return { graph, excluded: [], partialSupersedes: [] };
  }
  const excluded = [];
  const included = /* @__PURE__ */ new Set();
  for (const node of graph.nodes) {
    const resolved = resolveNodeTimeView(node, basisGraph, schema);
    if (resolved.bucket === view) included.add(node.uid);
    else excluded.push({ uid: node.uid, ...resolved });
  }
  const nodes = graph.nodes.filter((node) => included.has(node.uid));
  const edges = graph.edges.filter((candidate) => included.has(candidate.from) && included.has(candidate.to));
  const partialSupersedes = basisGraph.edges.flatMap((candidate) => {
    if (candidate.kind !== "partial-supersedes" || !included.has(candidate.to)) return [];
    const supersedingNode = basisGraph.nodes.find((node) => node.uid === candidate.from);
    if (statusTimeBucket(supersedingNode, schema) !== "current") return [];
    const sections = toArray(candidate.attrs?.sections).map((item) => String(item).trim()).filter(Boolean);
    if (sections.length === 0) return [];
    return [{
      targetUid: candidate.to,
      supersededBy: candidate.from,
      sections,
      sourcePath: candidate.sourcePath,
      sourceLine: candidate.sourceLine
    }];
  }).sort((left, right) => left.targetUid.localeCompare(right.targetUid) || left.supersededBy.localeCompare(right.supersededBy));
  excluded.sort((left, right) => left.uid.localeCompare(right.uid));
  return { graph: { ...graph, nodes, edges }, excluded, partialSupersedes };
}
function queryGraph(graph, options) {
  const depth = options.depth ?? 1;
  const start = resolveQueryStartUid(graph, options.from ?? options.to ?? "");
  const reverse = Boolean(options.to && !options.from);
  const selected = /* @__PURE__ */ new Set([start]);
  let frontier = /* @__PURE__ */ new Set([start]);
  for (let level = 0; level < depth; level += 1) {
    const next = /* @__PURE__ */ new Set();
    for (const edge2 of graph.edges) {
      if (!reverse && frontier.has(edge2.from)) {
        next.add(edge2.to);
      }
      if (!reverse && frontier.has(edge2.to)) {
        next.add(edge2.from);
      }
      if (reverse && frontier.has(edge2.to)) {
        next.add(edge2.from);
      }
    }
    for (const uid of next) {
      selected.add(uid);
    }
    frontier = next;
  }
  const nodes = graph.nodes.filter((node) => selected.has(node.uid));
  const edges = graph.edges.filter((edge2) => selected.has(edge2.from) && selected.has(edge2.to));
  const result = { ...graph, nodes, edges };
  const filtered = filterSubgraphByView(result, options.view, options.schema ?? DEFAULT_SCHEMA, graph);
  if (options.view === void 0 || options.view === "all") return filtered.graph;
  return {
    ...filtered.graph,
    viewSelection: {
      view: options.view,
      excluded: filtered.excluded,
      partialSupersedes: filtered.partialSupersedes
    }
  };
}
function renderMermaid(graph) {
  const lines = ["graph LR"];
  for (const node of graph.nodes) {
    lines.push(`  "${node.uid}"["${node.uid}<br/>${escapeMermaid(node.title)}"]`);
  }
  for (const edge2 of graph.edges) {
    lines.push(`  "${edge2.from}" -->|"${edge2.kind}"| "${edge2.to}"`);
  }
  return `${lines.join("\n")}
`;
}
function nextId(graph, schema, type, rangeName) {
  const range = schema.idRanges[type]?.[rangeName];
  if (!range) {
    throw new Error(`Unknown ID range ${type}.${rangeName}`);
  }
  const used = new Set(
    graph.nodes.filter((node) => node.type === type && node.code.startsWith(range.prefix)).map((node) => Number(node.code.slice(range.prefix.length).replace(/\D+$/, "")))
  );
  for (let id = range.start; id <= range.end; id += 1) {
    if (!used.has(id)) {
      return `${range.prefix}${id}`;
    }
  }
  throw new Error(`ID range ${type}.${rangeName} is exhausted`);
}
async function writeGraphCache(root, graph) {
  const cacheDir = join16(root, ".artifact-graph");
  await mkdir6(cacheDir, { recursive: true });
  await writeFile4(join16(cacheDir, "index.json"), `${JSON.stringify(graph, null, 2)}
`);
  const { default: Database } = await import("better-sqlite3");
  const db = new Database(join16(cacheDir, "graph.sqlite"));
  try {
    db.exec(`
      DROP TABLE IF EXISTS nodes;
      DROP TABLE IF EXISTS edges;
      CREATE TABLE nodes (
        uid TEXT NOT NULL,
        type TEXT NOT NULL,
        code TEXT NOT NULL,
        title TEXT NOT NULL,
        path TEXT NOT NULL,
        line INTEGER NOT NULL,
        status TEXT,
        attrs TEXT,
        aliases TEXT
      );
      CREATE TABLE edges (
        from_uid TEXT NOT NULL,
        to_uid TEXT NOT NULL,
        kind TEXT NOT NULL,
        source TEXT NOT NULL,
        source_path TEXT NOT NULL,
        source_line INTEGER NOT NULL,
        attrs TEXT
      );
    `);
    const insertNode = db.prepare("INSERT INTO nodes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    const insertEdge = db.prepare("INSERT INTO edges VALUES (?, ?, ?, ?, ?, ?, ?)");
    const tx = db.transaction(() => {
      for (const node of graph.nodes) {
        insertNode.run(node.uid, node.type, node.code, node.title, node.path, node.line, node.status ?? null, JSON.stringify(node.attrs ?? {}), JSON.stringify(node.aliases ?? []));
      }
      for (const edge2 of graph.edges) {
        insertEdge.run(edge2.from, edge2.to, edge2.kind, edge2.source, edge2.sourcePath, edge2.sourceLine, JSON.stringify(edge2.attrs ?? {}));
      }
    });
    tx();
  } finally {
    db.close();
  }
}
function isJsonOriginalType(type, schema) {
  return schema.types[type]?.format === "json" && !SPECIALIZED_PARSER_TYPES.has(type);
}
function parseFile(type, path, raw, schema = DEFAULT_SCHEMA) {
  if (isJsonOriginalType(type, schema)) {
    return parseGenericJson(type, path, raw, schema);
  }
  if (type === "feature") {
    return { ...parseFeature(path, raw), diagnostics: [] };
  }
  if (type === "scenario") {
    return parseScenarios(path, raw, schema);
  }
  if (type === "entity") {
    return { ...parseEntityRegistry(path, raw), diagnostics: [] };
  }
  if (type === "decision") {
    return { ...parseDecisions(path, raw), diagnostics: [] };
  }
  if (type === "test") {
    return { ...parseTest(path, raw, schema), diagnostics: [] };
  }
  if (type === "design") {
    return parseDesign(path, raw, schema);
  }
  if (type === "e2e_test") {
    return { ...parseE2eTest(path, raw), diagnostics: [] };
  }
  if (type === "e2e_registry") {
    return { ...parseE2eRegistry(path, raw), diagnostics: [] };
  }
  if (type === "interface_contracts" || type === "data_contracts" || type === "application_state_machines" || type === "error_model") {
    return { ...parseContractTable(type, path, raw), diagnostics: [] };
  }
  if (type === "domain-glossary") {
    return { ...parseDomainGlossary(path, raw), diagnostics: [] };
  }
  if (type === "bounded-context-map") {
    return { ...parseBoundedContextMap(path, raw), diagnostics: [] };
  }
  if (type === "domain-invariants") {
    return { ...parseContractTable(type, path, raw), diagnostics: [] };
  }
  if (type === "generation-packet-spec") {
    return { ...parseGenerationPacketSpec(path, raw), diagnostics: [] };
  }
  if (type === "rule-golden-cases") {
    return { ...parseRuleGoldenCases(path, raw), diagnostics: [] };
  }
  if (type === "test-strategy") {
    return { ...parseTestStrategy(path, raw), diagnostics: [] };
  }
  if (type === "traceability-matrix-v2") {
    return { ...parseTraceabilityMatrixV2(path, raw), diagnostics: [] };
  }
  if (type === "traceability-version-lock") {
    return { ...parseTraceabilityVersionLock(path, raw), diagnostics: [] };
  }
  if (type === "report-contracts") {
    return { ...parseReportContracts(path, raw), diagnostics: [] };
  }
  if (type === "verification-fixtures") {
    return { ...parseVerificationFixtures(path, raw), diagnostics: [] };
  }
  if (type === "ui-flow-contracts") {
    return { ...parseUIFlowContracts(path, raw), diagnostics: [] };
  }
  if (type === "non-functional-budgets") {
    return { ...parseNonFunctionalBudgets(path, raw), diagnostics: [] };
  }
  if (type === "implementation-blueprint") {
    return { ...parseImplementationBlueprint(path, raw), diagnostics: [] };
  }
  return parseGenericMarkdown(type, path, raw, schema);
}
function isJsonObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function jsonRootKind(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value;
}
function parseGenericJson(type, path, raw, schema) {
  const diagnostics = [];
  const idField = schema.types[type]?.idField;
  if (typeof idField !== "string" || idField.length === 0 || idField.trim() !== idField) {
    diagnostics.push(issue(
      "INVALID_JSON",
      `types.${type}.idField must name one root property when format is json`,
      path,
      1
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    diagnostics.push(issue(
      "INVALID_JSON",
      `JSON artifact ${path} is not valid JSON: ${error.message}`,
      path,
      1
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  if (!isJsonObject(parsed)) {
    diagnostics.push(issue(
      "INVALID_JSON_ROOT",
      `JSON artifact ${path} must be one root object, got ${jsonRootKind(parsed)}`,
      path,
      1
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  if (!Object.prototype.hasOwnProperty.call(parsed, idField)) {
    diagnostics.push(issue(
      "ARTIFACT_ID_MISSING",
      `Artifact of type ${type} at ${path} has no root property ${idField}`,
      path,
      1,
      { severity: "warning" }
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  const idValue = parsed[idField];
  if (typeof idValue !== "string") {
    diagnostics.push(issue(
      "INVALID_ID",
      `Artifact of type ${type} at ${path} field ${idField} must be a non-empty string`,
      path,
      1
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  if (idValue.trim() === "") {
    diagnostics.push(issue(
      "ARTIFACT_ID_MISSING",
      `Artifact of type ${type} at ${path} field ${idField} must be a non-empty string`,
      path,
      1,
      { severity: "warning" }
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  const code = idValue;
  const idPattern = schema.idPatterns[type];
  if (idPattern && !new RegExp(idPattern).test(code)) {
    diagnostics.push(issue(
      "INVALID_ID",
      `Artifact ${type}:${code} field ${idField} does not match ${idPattern}`,
      path,
      1,
      { node: toUid(type, code) }
    ));
  }
  const node = {
    type,
    code,
    title: code,
    path,
    line: 1
  };
  const relations = jsonConfiguredRelations(type, path, parsed, schema, toUid(type, code));
  diagnostics.push(...relations.diagnostics);
  return { nodes: [node], edges: relations.edges, diagnostics };
}
function readJsonRelation(record, field) {
  const segments = field.split(".");
  if (segments.some((segment) => segment.length === 0)) {
    return { status: "illegal-path" };
  }
  let current = record;
  for (let index = 0; index < segments.length; index += 1) {
    const key = segments[index] ?? "";
    if (!isJsonObject(current)) {
      return { status: "type-error", at: segments.slice(0, index).join(".") };
    }
    if (!Object.prototype.hasOwnProperty.call(current, key)) {
      return { status: "absent" };
    }
    const next = current[key];
    const last = index === segments.length - 1;
    if (!last && !isJsonObject(next)) {
      return { status: "type-error", at: segments.slice(0, index + 1).join(".") };
    }
    current = next;
  }
  return { status: "value", value: current };
}
function jsonRelationTerminal(value, field, path, sourceUid, diagnostics) {
  const message = `Relation field ${field} in ${path} must be a non-empty string or an array of non-empty strings`;
  if (typeof value === "string") {
    if (value.trim() === "") {
      diagnostics.push(issue("RELATION_VALUE_TYPE", message, path, 1, { node: sourceUid }));
      return [];
    }
    return [value];
  }
  if (Array.isArray(value)) {
    const refs = [];
    for (const item of value) {
      if (typeof item !== "string" || item.trim() === "") {
        diagnostics.push(issue(
          "RELATION_VALUE_TYPE",
          `Relation field ${field} in ${path} must contain only non-empty strings`,
          path,
          1,
          { node: sourceUid }
        ));
        continue;
      }
      refs.push(item);
    }
    return refs;
  }
  diagnostics.push(issue("RELATION_VALUE_TYPE", message, path, 1, { node: sourceUid }));
  return [];
}
function jsonConfiguredRelations(type, path, record, schema, sourceUid) {
  const edges = [];
  const diagnostics = [];
  for (const [kind, spec] of Object.entries(schema.relationSemantics ?? {})) {
    for (const field of spec.fields) {
      const read = readJsonRelation(record, field);
      if (read.status === "absent") continue;
      if (read.status === "illegal-path") {
        diagnostics.push(issue(
          "INVALID_RELATION_FIELD",
          `Relation field ${field} is not a fixed path of own properties`,
          path,
          1,
          { node: sourceUid }
        ));
        continue;
      }
      if (read.status === "type-error") {
        diagnostics.push(issue(
          "RELATION_VALUE_TYPE",
          `Relation field ${field} in ${path} cannot be read at ${read.at}: expected an object`,
          path,
          1,
          { node: sourceUid }
        ));
        continue;
      }
      const values = jsonRelationTerminal(read.value, field, path, sourceUid, diagnostics);
      appendConfiguredRelationEdges(sourceUid, kind, field, values, spec, schema, path, "json", edges, diagnostics);
    }
  }
  return { edges, diagnostics };
}
function parseGenericMarkdown(type, path, raw, schema) {
  const diagnostics = [];
  const ext = extname2(path).toLowerCase();
  if (ext !== ".md" && ext !== ".markdown") {
    diagnostics.push(issue(
      "UNSUPPORTED_FORMAT",
      `Generic parser only supports .md/.markdown files, got ${ext}`,
      path,
      1,
      { severity: "warning" }
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  const parsed = parseSafeFrontmatter(raw);
  const data = parsed.data;
  const code = String(data.id ?? "").trim();
  if (!code) {
    diagnostics.push(issue(
      "ARTIFACT_ID_MISSING",
      `Artifact of type ${type} at ${path} has no id in frontmatter`,
      path,
      1,
      { severity: "warning" }
    ));
    return { nodes: [], edges: [], diagnostics };
  }
  const idPattern = schema.idPatterns[type];
  if (idPattern && !new RegExp(idPattern).test(code)) {
    diagnostics.push(issue(
      "INVALID_ID",
      `Artifact ${type}:${code} does not match ${idPattern}`,
      path,
      1,
      { node: toUid(type, code) }
    ));
  }
  const title = String(data.title ?? headingTitle(raw, code) ?? code);
  const typeDef = schema.types[type];
  const extraFields = typeDef?.extraFields ?? [];
  const indexedFields = {};
  for (const field of extraFields) {
    const value = data[field.name];
    if (value === void 0) continue;
    let mismatch = false;
    switch (field.type) {
      case "string":
        if (typeof value !== "string") mismatch = true;
        break;
      case "number":
        if (typeof value !== "number") mismatch = true;
        break;
      case "boolean":
        if (typeof value !== "boolean") mismatch = true;
        break;
      case "enum":
        if (!field.enum?.includes(value)) mismatch = true;
        break;
    }
    if (mismatch) {
      diagnostics.push(issue(
        "EXTRA_FIELD_TYPE_MISMATCH",
        `Field ${field.name} expects ${field.type}${field.type === "enum" ? ` [${field.enum?.join(", ")}]` : ""} but got ${JSON.stringify(value)}`,
        path,
        1,
        { node: toUid(type, code), severity: "warning" }
      ));
    } else {
      indexedFields[field.name] = value;
    }
  }
  const edges = [];
  for (const [fieldKey, fieldValue] of Object.entries(data)) {
    if (!fieldKey.startsWith("related_")) continue;
    const suffix = fieldKey.slice("related_".length);
    const resolvedType = resolveArtifactTypeName(schema, suffix);
    if (!resolvedType) continue;
    const targets = toArray(fieldValue);
    const targetPattern = schema.idPatterns[resolvedType];
    for (const target of targets) {
      const targetCode = String(target).trim();
      if (!targetCode) continue;
      if (targetPattern && !new RegExp(targetPattern).test(targetCode)) {
        diagnostics.push(issue(
          "INVALID_ID",
          `Relation target ${resolvedType}:${targetCode} in ${fieldKey} does not match ${targetPattern}`,
          path,
          1,
          { node: toUid(type, code) }
        ));
        continue;
      }
      edges.push(edge(toUid(type, code), toUid(resolvedType, targetCode), "references", "frontmatter", path, 1));
    }
  }
  const node = {
    type,
    code,
    title,
    path,
    line: 1,
    status: typeof data.status === "string" ? data.status : void 0,
    attrs: {
      rawFrontmatter: data,
      indexedFields
    }
  };
  return { nodes: [node], edges, diagnostics };
}
function parseConfiguredRelations(type, path, raw, nodes, schema) {
  const data = parseSafeFrontmatter(raw).data;
  const frontmatterCode = typeof data.id === "string" ? data.id.trim() : "";
  const sourceNode = nodes.find((node) => node.code === frontmatterCode) ?? (nodes.length === 1 ? nodes[0] : void 0);
  if (!sourceNode) return { edges: [], diagnostics: [] };
  const sourceUid = toUid(type, sourceNode.code);
  const edges = [];
  const diagnostics = [];
  for (const [kind, spec] of Object.entries(schema.relationSemantics ?? {})) {
    for (const field of spec.fields) {
      appendConfiguredRelationEdges(
        sourceUid,
        kind,
        field,
        toArray(data[field]),
        spec,
        schema,
        path,
        "frontmatter",
        edges,
        diagnostics
      );
    }
  }
  const external = getExternalEntryInfo({
    ...sourceNode,
    uid: sourceUid
  });
  if (external.external && external.targetProject && external.targetRef) {
    edges.push({
      ...edge(sourceUid, `external:${external.targetProject}:${external.targetRef}`, "external-reference", "frontmatter", path, 1),
      attrs: {
        targetProject: external.targetProject,
        targetRef: external.targetRef,
        ...external.targetVersion ? { targetVersion: external.targetVersion } : {}
      }
    });
  }
  return { edges, diagnostics };
}
function appendConfiguredRelationEdges(sourceUid, kind, field, values, spec, schema, path, edgeSource, edges, diagnostics) {
  for (const value of values) {
    const parsed = parseConfiguredRelationTarget(value, spec, schema);
    if (!parsed?.code) continue;
    const matchingTargetTypes = parsed.targetType ? [] : relationTargetTypeMatches(parsed.code, spec.targetTypes, schema);
    const targetType = parsed.targetType ?? inferRelationTargetType(parsed.code, spec.targetTypes, schema);
    if (!parsed.targetType && matchingTargetTypes.length > 1) {
      diagnostics.push(issue(
        "AMBIGUOUS_RELATION_TARGET",
        `${sourceUid} relation ${kind} target "${parsed.code}" matches ${matchingTargetTypes.join(", ")}; use a qualified type:id reference`,
        path,
        1,
        { node: sourceUid }
      ));
    }
    const targetUid = targetType ? toUid(targetType, parsed.code) : `resolve:${parsed.code}`;
    if (targetType) {
      const pattern = schema.idPatterns[targetType];
      if (pattern && !new RegExp(pattern).test(parsed.code)) {
        diagnostics.push(issue(
          "FORMAT_ERROR",
          `${sourceUid} has invalid ${targetType} reference "${parsed.code}" in field ${field} (expected ${pattern})`,
          path,
          1,
          { node: sourceUid }
        ));
      }
    }
    edges.push({
      ...edge(sourceUid, targetUid, kind, edgeSource, path, 1),
      ...parsed.sections.length > 0 ? { attrs: { sections: parsed.sections } } : {}
    });
  }
}
function parseConfiguredRelationTarget(value, spec, schema) {
  if (typeof value === "string" || typeof value === "number") {
    const raw = String(value).trim();
    if (!raw) return void 0;
    const qualified = splitQualifiedTarget(raw, schema);
    return { code: qualified?.code ?? raw, targetType: qualified?.type, sections: [] };
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return void 0;
  const record = value;
  const sections = spec.partial ? toArray(record[spec.partial.sectionField]).map((item) => String(item).trim()).filter(Boolean) : [];
  const directTarget = record.target;
  if (typeof directTarget === "string" || typeof directTarget === "number") {
    const raw = String(directTarget).trim();
    const qualified = splitQualifiedTarget(raw, schema);
    return raw ? { code: qualified?.code ?? raw, targetType: qualified?.type, sections } : void 0;
  }
  for (const [key, target] of Object.entries(record)) {
    if (key === spec.partial?.sectionField) continue;
    const targetType = resolveArtifactTypeName(schema, key);
    if (!targetType || spec.targetTypes.length > 0 && !spec.targetTypes.includes(targetType)) continue;
    if (typeof target === "string" || typeof target === "number") {
      const code = String(target).trim();
      if (code) return { code, targetType, sections };
    }
    if (typeof target === "object" && target !== null && !Array.isArray(target)) {
      const nested = target;
      const code = String(nested.id ?? nested.target ?? "").trim();
      const nestedSections = spec.partial ? toArray(nested[spec.partial.sectionField]).map((item) => String(item).trim()).filter(Boolean) : [];
      if (code) return { code, targetType, sections: nestedSections.length > 0 ? nestedSections : sections };
    }
  }
  return void 0;
}
function splitQualifiedTarget(value, schema) {
  const separator = value.indexOf(":");
  if (separator <= 0) return void 0;
  const type = resolveArtifactTypeName(schema, value.slice(0, separator));
  const code = value.slice(separator + 1).trim();
  return type && code ? { type, code } : void 0;
}
function inferRelationTargetType(code, targetTypes, schema) {
  const matches = relationTargetTypeMatches(code, targetTypes, schema);
  if (matches.length === 1) return matches[0];
  return matches.length === 0 && targetTypes.length === 1 ? targetTypes[0] : void 0;
}
function relationTargetTypeMatches(code, targetTypes, schema) {
  return targetTypes.filter((targetType) => {
    const pattern = schema.idPatterns[targetType];
    return pattern ? new RegExp(pattern).test(code) : false;
  });
}
function parseFeature(path, raw) {
  const parsed = parseSafeFrontmatter(raw);
  const data = parsed.data;
  const code = String(data.id ?? "").trim();
  if (!code) {
    return { nodes: [], edges: [] };
  }
  const title = String(data.title ?? headingTitle(raw, code) ?? code);
  const node = {
    type: "feature",
    code,
    title,
    path,
    line: 1,
    status: typeof data.status === "string" ? data.status : void 0,
    attrs: {
      ...data,
      acceptanceCriteria: parseAcceptanceCriteria(raw),
      relationOccurrences: {
        scenarios: frontmatterRelationOccurrences(path, "scenarios", data.scenarios, "scenario")
      }
    }
  };
  const edges = [
    ...frontmatterEdges(path, code, data.scenarios, "scenario", "covers"),
    ...frontmatterEdges(path, code, data.decisions, "decision", "references"),
    ...frontmatterEdges(path, code, data.depends_on, "feature", "depends_on"),
    ...frontmatterEdges(path, code, data.design_docs, "design", "references", normalizeDesignCode)
  ];
  return { nodes: [node], edges };
}
function parseScenarios(path, raw, schema = DEFAULT_SCHEMA) {
  const lines = raw.split(/\r?\n/);
  const codeLines = markdownCodeLineMask2(lines);
  const scenarioIdPattern = new RegExp(schema.idPatterns.scenario ?? DEFAULT_SCHEMA.idPatterns.scenario);
  const starts = [];
  lines.forEach((line, index) => {
    if (codeLines[index]) {
      return;
    }
    const match = /^#{2,3}\s+(.+?)\s*[:：]\s*(.+?)\s*$/.exec(line);
    const code = match?.[1].trim();
    if (match && code && scenarioIdPattern.test(code)) {
      starts.push({ code, title: match[2], line: index + 1, index });
    }
  });
  const nodes = [];
  const edges = [];
  const diagnostics = [];
  for (let i = 0; i < starts.length; i += 1) {
    const start = starts[i];
    const end = starts[i + 1]?.index ?? lines.length;
    const block = lines.slice(start.index, end);
    const featureRefs = markdownRelationOccurrences(path, start, block, codeLines, "\u5173\u8054\u529F\u80FD", "feature", schema);
    const decisionRefs = markdownRelationOccurrences(path, start, block, codeLines, "\u5173\u8054\u51B3\u7B56", "decision", schema);
    const entityRefs = markdownRelationOccurrences(path, start, block, codeLines, "\u5173\u8054\u5B9E\u4F53", "entity", schema);
    nodes.push({
      type: "scenario",
      code: start.code,
      title: start.title,
      path,
      line: start.line,
      attrs: {
        relationOccurrences: {
          "\u5173\u8054\u529F\u80FD": featureRefs,
          "\u5173\u8054\u51B3\u7B56": decisionRefs,
          "\u5173\u8054\u5B9E\u4F53": entityRefs
        }
      }
    });
    edges.push(...featureRefs.filter(isValidRelationOccurrence).map((ref) => edge(toUid("scenario", start.code), toUid("feature", ref.target), "references", "markdown", path, ref.line)));
    edges.push(...decisionRefs.filter(isValidRelationOccurrence).map((ref) => edge(toUid("scenario", start.code), toUid("decision", ref.target), "references", "markdown", path, ref.line)));
    edges.push(...entityRefs.filter(isValidRelationOccurrence).map((ref) => edge(toUid("scenario", start.code), toUid("entity", ref.target), "references", "markdown", path, ref.line)));
    for (const ref of [...featureRefs, ...decisionRefs, ...entityRefs]) {
      if (ref.valid === false) {
        diagnostics.push(issue(
          "FORMAT_ERROR",
          `scenario:${start.code} has invalid ${ref.targetType} reference "${ref.target}" in field ${ref.field} (expected ${schema.idPatterns[ref.targetType] ?? DEFAULT_SCHEMA.idPatterns[ref.targetType]})`,
          ref.path,
          ref.line,
          { node: toUid("scenario", start.code) }
        ));
      }
    }
  }
  return { nodes, edges, diagnostics };
}
function parseEntityRegistry(path, raw) {
  const nodes = [];
  const edges = [];
  raw.split(/\r?\n/).forEach((line, index) => {
    const match = /^\|\s*(E-\d{3,})\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|.*?\|\s*([^|]+?)\s*\|/.exec(line);
    if (!match) {
      return;
    }
    const code = match[1].trim();
    nodes.push({ type: "entity", code, title: match[2].trim(), path, line: index + 1, attrs: { entityType: match[3].trim() } });
    for (const decision of extractCodes(match[4], "decision")) {
      edges.push(edge(toUid("entity", code), toUid("decision", decision), "references", "markdown", path, index + 1));
    }
  });
  return { nodes, edges };
}
function parseDecisions(path, raw) {
  const parsed = parseSafeFrontmatter(raw);
  const data = parsed.data;
  const code = String(data.id ?? "").trim();
  if (code) {
    const title = String(data.title ?? headingTitle(raw, code) ?? code);
    const node = {
      type: "decision",
      code,
      title,
      path,
      line: 1,
      status: typeof data.status === "string" ? data.status : void 0,
      attrs: { ...data }
    };
    const edges = [
      ...decisionFrontmatterEdges(path, code, data.related_features, "feature", "references"),
      ...decisionFrontmatterEdges(path, code, data.related_scenarios, "scenario", "references")
    ];
    return { nodes: [node], edges };
  }
  const seen = /* @__PURE__ */ new Set();
  const nodes = [];
  raw.split(/\r?\n/).forEach((line, index) => {
    for (const decisionCode of extractCodes(line, "decision")) {
      if (seen.has(decisionCode)) {
        continue;
      }
      seen.add(decisionCode);
      nodes.push({ type: "decision", code: decisionCode, title: titleNearCode(line, decisionCode), path, line: index + 1 });
    }
  });
  return { nodes, edges: [] };
}
function isTestFile(filePath) {
  const normalized = filePath.replace(/\\/g, "/");
  const name = basename6(normalized);
  if (/\.(test|spec)\.[^.]+$/.test(name)) return true;
  if (/(^|\/)(tests|test|__tests__)\//.test(normalized)) return true;
  if (/\w+Tests?\.java$/.test(name)) return true;
  return false;
}
function parseTest(path, raw, schema = DEFAULT_SCHEMA) {
  const nodes = [];
  const edges = [];
  const traceabilityComments = scanTraceabilityComments(raw, schema);
  const isTest = isTestFile(path);
  const nodeType = isTest ? "test" : "implementation";
  const edgeKind = isTest ? "verifies" : "implements";
  const attrs = {};
  if (traceabilityComments.invalid.length > 0) attrs.invalidTraceabilityComments = traceabilityComments.invalid;
  if (traceabilityComments.deprecated.length > 0) attrs.deprecatedTraceabilityComments = traceabilityComments.deprecated;
  const node = {
    type: nodeType,
    code: path,
    title: path.split("/").at(-1) ?? path,
    path,
    line: 1,
    attrs
  };
  let hasTags = false;
  for (const { tags, lineNumber } of traceabilityComments.canonical) {
    hasTags = true;
    for (const [tagType, codes] of Object.entries(tags)) {
      for (const code of codes ?? []) {
        edges.push(edge(toUid(nodeType, path), toUid(tagType, code), edgeKind, "test-comment", path, lineNumber));
      }
    }
  }
  if (hasTags || traceabilityComments.invalid.length > 0 || traceabilityComments.deprecated.length > 0) {
    nodes.push(node);
  }
  return { nodes, edges };
}
function scanTraceabilityComments(raw, schema = DEFAULT_SCHEMA) {
  const canonical = [];
  const invalid = [];
  const deprecated = [];
  for (const comment of scanCodeComments(raw)) {
    if (!containsTraceabilityTag(comment.text, schema)) {
      continue;
    }
    if (comment.kind === "block") {
      invalid.push({ line: comment.lineNumber, text: comment.text.trim(), reason: "traceability tags must use standalone // comments" });
      continue;
    }
    if (!comment.standalone) {
      invalid.push({ line: comment.lineNumber, text: comment.text.trim(), reason: "traceability tags must use standalone // comments" });
      continue;
    }
    const parsed = parseTraceabilityTagLine(comment.text.trim(), schema);
    if (parsed.valid) {
      canonical.push({ tags: parsed.tags, lineNumber: comment.lineNumber });
      if (/(?:^|\s)@tc(?=\s|$)/.test(comment.text.trim())) {
        deprecated.push({ line: comment.lineNumber, text: comment.text.trim() });
      }
    } else {
      invalid.push({ line: comment.lineNumber, text: comment.text.trim(), reason: parsed.reason });
    }
  }
  for (const comment of scanMarkdownComments(raw)) {
    if (!containsTraceabilityTag(comment.text, schema)) {
      continue;
    }
    if (!comment.standalone) {
      invalid.push({ line: comment.lineNumber, text: comment.text.trim(), reason: "traceability tags in markdown must use standalone HTML comments" });
      continue;
    }
    const parsed = parseTraceabilityTagLine(comment.text.trim(), schema);
    if (parsed.valid) {
      canonical.push({ tags: parsed.tags, lineNumber: comment.lineNumber });
      if (/(?:^|\s)@tc(?=\s|$)/.test(comment.text.trim())) {
        deprecated.push({ line: comment.lineNumber, text: comment.text.trim() });
      }
    } else {
      invalid.push({ line: comment.lineNumber, text: comment.text.trim(), reason: parsed.reason });
    }
  }
  return { canonical, invalid, deprecated };
}
function scanCodeComments(raw) {
  const comments = [];
  let quote;
  let escaped = false;
  let lineNumber = 1;
  let lineStart = 0;
  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index];
    const next = raw[index + 1];
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === quote) {
        quote = void 0;
      }
      if (char === "\n") {
        lineNumber += 1;
        lineStart = index + 1;
      }
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "/" && next === "/") {
      const startLine = lineNumber;
      const standalone = raw.slice(lineStart, index).trim() === "";
      const start = index + 2;
      let end = start;
      while (end < raw.length && raw[end] !== "\n") {
        end += 1;
      }
      comments.push({ kind: "line", text: raw.slice(start, end), lineNumber: startLine, standalone });
      index = end - 1;
      continue;
    }
    if (char === "/" && next === "*") {
      const startLine = lineNumber;
      const standalone = raw.slice(lineStart, index).trim() === "";
      const start = index + 2;
      let end = start;
      while (end < raw.length - 1 && !(raw[end] === "*" && raw[end + 1] === "/")) {
        if (raw[end] === "\n") {
          lineNumber += 1;
          lineStart = end + 1;
        }
        end += 1;
      }
      comments.push({ kind: "block", text: raw.slice(start, end), lineNumber: startLine, standalone });
      index = end + 1;
      continue;
    }
    if (char === "\n") {
      lineNumber += 1;
      lineStart = index + 1;
    }
  }
  return comments;
}
function scanMarkdownComments(raw) {
  const comments = [];
  raw.split(/\r?\n/).forEach((line, index) => {
    const match = /^(\s*)<!--\s*([\s\S]*?)\s*-->\s*$/.exec(line);
    if (!match) {
      return;
    }
    comments.push({ text: match[2], lineNumber: index + 1, standalone: true });
  });
  return comments;
}
function parseTraceabilityTagLine(text, schema = DEFAULT_SCHEMA) {
  const trimmed = text.trim();
  const coreTags = ["scenario", "feature", "entity", "decision"];
  const allTypeAndAliasTokens = new Set(coreTags);
  for (const [type, definition] of Object.entries(schema.types)) {
    allTypeAndAliasTokens.add(type);
    for (const alias of definition.aliases ?? []) {
      allTypeAndAliasTokens.add(alias);
    }
  }
  const escapedTokens = [...allTypeAndAliasTokens].sort((a, b) => b.length - a.length).map((t) => t.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"));
  const tagPattern = new RegExp(`@(${escapedTokens.join("|")})\\b`, "g");
  const firstMatch = tagPattern.exec(trimmed);
  if (!firstMatch || firstMatch.index !== 0) {
    return { valid: false, reason: "traceability line must start with a recognized @type tag" };
  }
  const tags = {};
  const allMatches = [...trimmed.matchAll(new RegExp(tagPattern.source, tagPattern.flags))];
  for (let index = 0; index < allMatches.length; index += 1) {
    const match = allMatches[index];
    const rawTag = match[1];
    const resolvedType = resolveArtifactTypeName(schema, rawTag);
    if (!resolvedType) {
      return { valid: false, reason: `unknown traceability type @${rawTag}` };
    }
    const valueStart = (match.index ?? 0) + match[0].length;
    const valueEnd = index + 1 < allMatches.length ? allMatches[index + 1].index ?? trimmed.length : trimmed.length;
    const value = trimmed.slice(valueStart, valueEnd);
    const codes = extractTraceabilityCodes(value, resolvedType, schema);
    if (codes.length === 0) {
      return { valid: false, reason: `traceability tag @${rawTag} must contain at least one valid ID` };
    }
    tags[resolvedType] = [...tags[resolvedType] ?? [], ...codes];
  }
  return { valid: true, tags };
}
function extractTraceabilityCodes(text, resolvedType, schema = DEFAULT_SCHEMA) {
  const trimmed = text.trim();
  if (!trimmed) {
    return [];
  }
  const tokens = trimmed.split(/[\s,]+/).filter(Boolean);
  const expanded = tokens.flatMap((value) => expandTraceabilityToken(value, resolvedType, schema));
  if (expanded.length === 0 || expanded.includes("")) {
    return [];
  }
  return [...new Set(expanded)];
}
function expandTraceabilityToken(value, resolvedType, schema = DEFAULT_SCHEMA) {
  if (!traceabilityTokenPattern(resolvedType, schema).test(value)) {
    return [""];
  }
  return expandCodeRange(value);
}
function traceabilityTokenPattern(resolvedType, schema = DEFAULT_SCHEMA) {
  const corePatterns = {
    decision: /^D-[A-Z]+-\d+$/,
    entity: /^E-\d{3,}(?:~(?:E-)?\d{3,})?$/,
    feature: /^(?!AC\d+$)[A-Z]{1,4}\d+(?:~(?:[A-Z]{1,4})?\d+)?$/,
    scenario: /^S-\d+[a-z]?(?:~(?:S-)?\d+[a-z]?)?$/
  };
  const schemaOverride = schema.idPatterns[resolvedType];
  const defaultPattern = DEFAULT_SCHEMA.idPatterns[resolvedType];
  if (schemaOverride && schemaOverride !== defaultPattern) {
    return new RegExp(schemaOverride);
  }
  if (corePatterns[resolvedType]) {
    return corePatterns[resolvedType];
  }
  if (schemaOverride) {
    return new RegExp(schemaOverride);
  }
  return /(?!)/;
}
function expandCodeRange(value) {
  const range = value.match(/^([A-Z-]+)(\d+)([a-z]?)~([A-Z-]+)?(\d+)([a-z]?)$/);
  if (!range || range[3] || range[6]) {
    return [value];
  }
  const [, prefix, startRaw, , endPrefix, endRaw] = range;
  if (endPrefix && endPrefix !== prefix) {
    return [""];
  }
  const start = Number(startRaw);
  const end = Number(endRaw);
  if (!Number.isInteger(start) || !Number.isInteger(end) || end < start || end - start > 200) {
    return [value];
  }
  const width = startRaw.length;
  return Array.from({ length: end - start + 1 }, (_, index) => `${prefix}${String(start + index).padStart(width, "0")}`);
}
function containsTraceabilityTag(value, schema = DEFAULT_SCHEMA) {
  const tokens = /* @__PURE__ */ new Set();
  for (const [type, definition] of Object.entries(schema.types)) {
    tokens.add(type);
    for (const alias of definition.aliases ?? []) tokens.add(alias);
  }
  if (tokens.size === 0) return false;
  const alternatives = [...tokens].sort((a, b) => b.length - a.length).map((token) => token.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|");
  return new RegExp(`(?:^|\\s)@(?:${alternatives})(?=\\s|$)`).test(value);
}
function parseDesign(path, raw, schema = DEFAULT_SCHEMA) {
  const parsed = parseSafeFrontmatter(raw);
  const data = parsed.data;
  const code = normalizeDesignCode(path);
  const title = String(data.title ?? raw.match(/^#\s+(.+)$/m)?.[1] ?? code);
  const nodes = [{ type: "design", code, title, path, line: 1, attrs: data }];
  const edges = [
    ...designFrontmatterEdges(path, code, data.related_features, "feature", "references"),
    ...designFrontmatterEdges(path, code, data.related_scenarios, "scenario", "references")
  ];
  const diagnostics = [];
  const decisionPattern = relationIdPattern("decision", schema);
  const frontmatterDecisions = /* @__PURE__ */ new Set();
  for (const value of toArray(data.related_decisions)) {
    const candidate = String(value).trim();
    if (!candidate || EMPTY_RELATION_FIELD_VALUES.has(candidate.toLowerCase())) {
      continue;
    }
    if (!decisionPattern.test(candidate)) {
      diagnostics.push(issue(
        "FORMAT_ERROR",
        `design:${code} has invalid decision reference "${candidate}" in related_decisions (expected ${schema.idPatterns.decision ?? DEFAULT_SCHEMA.idPatterns.decision})`,
        path,
        1,
        { node: toUid("design", code) }
      ));
      continue;
    }
    if (frontmatterDecisions.has(candidate)) {
      continue;
    }
    frontmatterDecisions.add(candidate);
    edges.push(edge(toUid("design", code), toUid("decision", candidate), "references", "frontmatter", path, 1));
  }
  const hasFrontmatter = /^---\r?\n/.test(raw);
  const contentStart = hasFrontmatter && parsed.content ? Math.max(raw.indexOf(parsed.content), 0) : 0;
  const lineOffset = contentStart > 0 ? raw.slice(0, contentStart).split(/\r?\n/).length - 1 : 0;
  parsed.content.split(/\r?\n/).forEach((line, index) => {
    for (const codeValue of extractCodes(line, "entity")) {
      edges.push(edge(toUid("design", code), toUid("entity", codeValue), "references", "markdown", path, lineOffset + index + 1));
    }
    for (const codeValue of extractCodes(line, "decision")) {
      if (frontmatterDecisions.has(codeValue)) {
        continue;
      }
      edges.push(edge(toUid("design", code), toUid("decision", codeValue), "references", "markdown", path, lineOffset + index + 1));
    }
  });
  return { nodes, edges, diagnostics };
}
function parseE2eTest(path, raw) {
  const parsed = parseSafeFrontmatter(raw);
  const data = parsed.data;
  const lines = raw.split(/\r?\n/);
  const starts = extractE2eTestCaseStarts(lines);
  const nodes = [];
  const edges = [];
  const batch = String(data.test_batch ?? basename6(path, extname2(path))).trim();
  const frontmatterScenarios = toArray(data.related_scenarios).map((value) => String(value).trim()).filter(Boolean);
  const scopeFeatures = extractCodes(String(data.scope ?? ""), "feature");
  const frontmatterFeatures = [.../* @__PURE__ */ new Set([...Object.keys(asRecord2(data.ac_coverage)), ...scopeFeatures])];
  const frontmatterDecisions = toArray(data.related_decisions).map((value) => String(value).trim()).filter(Boolean);
  const frontmatterEntities = toArray(data.related_entities).map((value) => String(value).trim()).filter(Boolean);
  for (let index = 0; index < starts.length; index += 1) {
    const start = starts[index];
    const end = starts[index + 1]?.index ?? lines.length;
    const block = lines.slice(start.index, end);
    const fields = extractE2eTcFields(block);
    const code = `${batch}:${start.id}`;
    const attrs = {
      ...data,
      testCaseId: start.id,
      tcFields: fields,
      blockText: block.join("\n"),
      coveredFeatures: extractFeatureAcRefs(fields["\u8986\u76D6\u529F\u80FD"] ?? ""),
      coveredScenarios: extractCodes(fields["\u8986\u76D6\u573A\u666F"] ?? "", "scenario")
    };
    nodes.push({ type: "e2e_test", code, title: start.title, path, line: start.line, attrs });
    addE2eFrontmatterEdges(edges, code, path, frontmatterScenarios, frontmatterFeatures, frontmatterDecisions, frontmatterEntities);
    for (const scenario of extractCodes(fields["\u8986\u76D6\u573A\u666F"] ?? "", "scenario")) {
      edges.push(edge(toUid("e2e_test", code), toUid("scenario", scenario), "verifies", "markdown", path, start.line));
    }
    for (const feature of extractCodes(fields["\u8986\u76D6\u529F\u80FD"] ?? "", "feature")) {
      edges.push(edge(toUid("e2e_test", code), toUid("feature", feature), "verifies", "markdown", path, start.line));
    }
  }
  return { nodes, edges };
}
function extractE2eTestCaseStarts(lines) {
  const codeLines = markdownCodeLineMask2(lines);
  return lines.flatMap((line, index) => {
    if (codeLines[index]) {
      return [];
    }
    const match = /^#{2,3}\s+(TC-\d+[a-z]?)\s*[:：]?\s*(.*?)\s*$/.exec(line);
    return match ? [{ id: match[1], title: match[2].trim(), line: index + 1, index }] : [];
  });
}
function addE2eFrontmatterEdges(edges, code, path, scenarios, features, decisions, entities) {
  for (const scenario of scenarios) {
    edges.push(edge(toUid("e2e_test", code), toUid("scenario", scenario), "verifies", "frontmatter", path, 1));
  }
  for (const feature of features) {
    edges.push(edge(toUid("e2e_test", code), toUid("feature", feature), "verifies", "frontmatter", path, 1));
  }
  for (const decision of decisions) {
    edges.push(edge(toUid("e2e_test", code), toUid("decision", decision), "references", "frontmatter", path, 1));
  }
  for (const entityValue of entities) {
    edges.push(edge(toUid("e2e_test", code), toUid("entity", entityValue), "references", "frontmatter", path, 1));
  }
}
function parseE2eRegistry(path, raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    data = { parseError: error.message };
  }
  return {
    nodes: [{ type: "e2e_registry", code: basename6(path, extname2(path)), title: "E2E Test Registry", path, line: 1, attrs: data }],
    edges: []
  };
}
function parseContractTable(type, path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let sourceCol = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headerCols = splitMarkdownCells(line).map((c) => c.trim());
      sourceCol = headerCols.findIndex((c) => /source/i.test(c));
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line)) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const rawItemCode = cells[0]?.replace(/"/g, "") ?? "";
      const backtickMatch = /`([^`]+)`/.exec(rawItemCode);
      const itemCode = backtickMatch ? backtickMatch[1] : rawItemCode.replace(/`/g, "").trim().split(/\s+/)[0];
      if (!itemCode) {
        continue;
      }
      const title = cells[1] ?? itemCode;
      nodes.push({ type, code: itemCode, title, path, line: i + 1 });
      if (sourceCol >= 0 && sourceCol < cells.length) {
        const sourceText = cells[sourceCol].replace(/`/g, "");
        for (const decisionCode of extractCodes(sourceText, "decision")) {
          edges.push(edge(toUid(type, itemCode), toUid("decision", decisionCode), "references", "markdown", path, i + 1));
        }
        for (const entityCode of extractCodes(sourceText, "entity")) {
          edges.push(edge(toUid(type, itemCode), toUid("entity", entityCode), "references", "markdown", path, i + 1));
        }
      }
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
    }
  }
  return { nodes, edges };
}
function slugify(text) {
  return text.trim().toLowerCase().replace(/\s+/g, "-");
}
function parseDomainGlossary(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "term" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const termIdx = colIndex["term"];
      const term = cells[termIdx]?.trim() ?? "";
      if (!term) {
        continue;
      }
      const code = slugify(term);
      const lookup = (header) => cells[colIndex[header] ?? -1] ?? "";
      nodes.push({ type: "domain-glossary", code, title: term, path, line: i + 1, attrs: { definition: lookup("definition"), canonicalOwner: lookup("canonical owner"), avoid: lookup("avoid") } });
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseBoundedContextMap(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "context" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const contextIdx = colIndex["context"];
      const context = cells[contextIdx]?.trim() ?? "";
      if (!context) {
        continue;
      }
      const code = slugify(context);
      const lookup = (header) => cells[colIndex[header] ?? -1] ?? "";
      nodes.push({ type: "bounded-context-map", code, title: context, path, line: i + 1, attrs: { owns: lookup("owns"), consumes: lookup("consumes"), publishes: lookup("publishes") } });
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseGenerationPacketSpec(path, raw) {
  const nodes = [{ type: "generation-packet-spec", code: "generation-packet-spec", title: "Generation Packet Spec", path, line: 1 }];
  const edges = [];
  const seen = /* @__PURE__ */ new Set();
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const decisionCode of extractCodes(line, "decision")) {
      const key = `decision:${decisionCode}:${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push(edge(toUid("generation-packet-spec", "generation-packet-spec"), toUid("decision", decisionCode), "references", "markdown", path, i + 1));
      }
    }
    for (const entityCode of extractCodes(line, "entity")) {
      const key = `entity:${entityCode}:${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push(edge(toUid("generation-packet-spec", "generation-packet-spec"), toUid("entity", entityCode), "references", "markdown", path, i + 1));
      }
    }
  }
  return { nodes, edges };
}
function parseRuleGoldenCases(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "rule id" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const ruleIdIdx = colIndex["rule id"];
      const caseTypeIdx = colIndex["\u7528\u4F8B\u7C7B\u578B"] ?? -1;
      const ruleId = cells[ruleIdIdx]?.trim() ?? "";
      const caseType = cells[caseTypeIdx]?.trim().toLowerCase() ?? "";
      if (!ruleId || !["pass", "fail", "edge"].includes(caseType)) {
        continue;
      }
      const code = `${ruleId}:${caseType}`;
      const dimensionIdx = colIndex["\u7EF4\u5EA6"] ?? -1;
      const sourceIdx = colIndex["\u89C4\u5219\u6765\u6E90"] ?? -1;
      const noteIdx = colIndex["\u5907\u6CE8"] ?? -1;
      const skillIdx = colIndex["skill \u7247\u6BB5"] ?? -1;
      const expectedIdx = colIndex["\u9884\u671F\u5224\u5B9A"] ?? -1;
      nodes.push({
        type: "rule-golden-cases",
        code,
        title: `${ruleId} ${caseType}`,
        path,
        line: i + 1,
        attrs: {
          dimension: cells[dimensionIdx] ?? "",
          skillSnippet: cells[skillIdx] ?? "",
          expectedVerdict: cells[expectedIdx] ?? "",
          ruleSource: cells[sourceIdx] ?? "",
          note: cells[noteIdx] ?? ""
        }
      });
      if (sourceIdx >= 0 && sourceIdx < cells.length) {
        const sourceText = cells[sourceIdx] ?? "";
        if (/rule-catalog/.test(sourceText)) {
          edges.push(edge(toUid("rule-golden-cases", code), toUid("design", "rule-catalog"), "references", "markdown", path, i + 1));
        }
      }
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseTestStrategy(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "\u6D4B\u8BD5\u5C42\u7EA7" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const tierIdx = colIndex["\u6D4B\u8BD5\u5C42\u7EA7"];
      const tier = cells[tierIdx]?.trim() ?? "";
      if (!tier) {
        continue;
      }
      const nameIdx = colIndex["\u4E2D\u6587\u540D"] ?? -1;
      const scopeIdx = colIndex["\u8986\u76D6\u8303\u56F4"] ?? -1;
      const toolIdx = colIndex["\u5DE5\u5177"] ?? -1;
      const freqIdx = colIndex["\u6267\u884C\u9891\u7387"] ?? -1;
      const entryIdx = colIndex["\u5165\u53E3"] ?? -1;
      const noteIdx = colIndex["\u5907\u6CE8"] ?? -1;
      nodes.push({
        type: "test-strategy",
        code: tier,
        title: cells[nameIdx] ?? tier,
        path,
        line: i + 1,
        attrs: {
          coverage: cells[scopeIdx] ?? "",
          tool: cells[toolIdx] ?? "",
          frequency: cells[freqIdx] ?? "",
          entry: cells[entryIdx] ?? "",
          note: cells[noteIdx] ?? ""
        }
      });
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseTraceabilityMatrixV2(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  const rawRows = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "\u5C42\u7EA7" in colIndex && "id" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const layerIdx = colIndex["\u5C42\u7EA7"];
      const idIdx = colIndex["id"];
      const layer = cells[layerIdx]?.trim() ?? "";
      const id = cells[idIdx]?.trim() ?? "";
      if (!layer || !id) {
        continue;
      }
      const nameIdx = colIndex["\u540D\u79F0"] ?? -1;
      const upstreamIdx = colIndex["\u4E0A\u6E38\u4F9D\u8D56"] ?? -1;
      const downstreamIdx = colIndex["\u4E0B\u6E38\u8986\u76D6"] ?? -1;
      const statusIdx = colIndex["\u72B6\u6001"] ?? -1;
      const productIdx = colIndex["\u4EA7\u54C1\u5206\u5C42"] ?? -1;
      const code = `${layer}:${id}`;
      nodes.push({
        type: "traceability-matrix-v2",
        code,
        title: cells[nameIdx] ?? id,
        path,
        line: i + 1,
        attrs: {
          layer,
          id,
          upstreamDependencies: cells[upstreamIdx] ?? "",
          downstreamCoverage: cells[downstreamIdx] ?? "",
          status: cells[statusIdx] ?? "",
          productLayer: cells[productIdx] ?? ""
        }
      });
      rawRows.push({
        code,
        layer,
        id,
        upstreamRaw: upstreamIdx >= 0 && upstreamIdx < cells.length ? cells[upstreamIdx] : "",
        downstreamRaw: downstreamIdx >= 0 && downstreamIdx < cells.length ? cells[downstreamIdx] : "",
        line: i + 1
      });
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  const idToCode = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    const attrs = node.attrs;
    const bareId = attrs.id;
    if (bareId) {
      idToCode.set(bareId, node.code);
    }
  }
  const parseRefs = (raw2) => {
    return raw2.split(/[,;]+/).map((s) => s.replace(/`/g, "").trim()).filter((s) => s.length > 0 && !s.includes("~") && !s.includes("/") && !s.includes("*") && s !== "\u2014" && s !== "--");
  };
  for (const row of rawRows) {
    const fromUid = toUid("traceability-matrix-v2", row.code);
    for (const ref of parseRefs(row.upstreamRaw)) {
      const matrixCode = idToCode.get(ref);
      const targetUid = matrixCode ? toUid("traceability-matrix-v2", matrixCode) : `resolve:${ref}`;
      edges.push(edge(fromUid, targetUid, "references", "markdown", path, row.line));
    }
    for (const ref of parseRefs(row.downstreamRaw)) {
      const matrixCode = idToCode.get(ref);
      const targetUid = matrixCode ? toUid("traceability-matrix-v2", matrixCode) : `resolve:${ref}`;
      edges.push(edge(fromUid, targetUid, "covers", "markdown", path, row.line));
    }
  }
  return { nodes, edges };
}
function parseTraceabilityVersionLock(path, raw) {
  let attrs = {};
  try {
    const parsed = JSON.parse(raw);
    attrs = {
      schemaVersion: parsed.schemaVersion,
      lockCount: Array.isArray(parsed.locks) ? parsed.locks.length : 0
    };
  } catch (error) {
    attrs = { parseError: error.message };
  }
  return {
    nodes: [{
      type: "traceability-version-lock",
      code: "traceability-version-lock",
      title: "\u8FFD\u6EAF\u7248\u672C\u9501",
      path,
      line: 1,
      attrs
    }],
    edges: []
  };
}
function parseReportContracts(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let sourceCol = -1;
  let idCol = -1;
  let section = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+\d+\./.test(line)) {
      section += 1;
      inTable = false;
      headerParsed = false;
      continue;
    }
    if (/^#\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim());
      sourceCol = headers.findIndex((c) => /source/i.test(c));
      idCol = section === 1 ? headers.findIndex((c) => /report field/i.test(c)) : section === 2 ? headers.findIndex((c) => /^format$/i.test(c)) : headers.findIndex((c) => /error code/i.test(c));
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && idCol >= 0) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const rawCode = cells[idCol]?.replace(/`/g, "").trim() ?? "";
      if (!rawCode || /\(/.test(rawCode)) continue;
      const code = rawCode;
      const title = cells[1] ?? code;
      nodes.push({ type: "report-contracts", code, title, path, line: i + 1 });
      if (sourceCol >= 0 && sourceCol < cells.length) {
        const sourceText = cells[sourceCol].replace(/`/g, "");
        for (const ref of extractCodes(sourceText, "decision")) {
          edges.push(edge(toUid("report-contracts", code), toUid("decision", ref), "references", "markdown", path, i + 1));
        }
        for (const ref of extractCodes(sourceText, "entity")) {
          edges.push(edge(toUid("report-contracts", code), toUid("entity", ref), "references", "markdown", path, i + 1));
        }
        for (const ref of extractCodes(sourceText, "feature")) {
          edges.push(edge(toUid("report-contracts", code), toUid("feature", ref), "references", "markdown", path, i + 1));
        }
      }
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
    }
  }
  return { nodes, edges };
}
function parseVerificationFixtures(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^#\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "fixture id" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const idIdx = colIndex["fixture id"];
      const code = cells[idIdx]?.trim() ?? "";
      if (!code || !/^FIX-\d{3}$/.test(code)) continue;
      const nameIdx = colIndex["\u4E2D\u6587\u540D"] ?? -1;
      const catIdx = colIndex["category"] ?? -1;
      const sourceIdx = colIndex["source"] ?? -1;
      nodes.push({
        type: "verification-fixtures",
        code,
        title: cells[nameIdx] ?? code,
        path,
        line: i + 1,
        attrs: {
          category: cells[catIdx] ?? ""
        }
      });
      if (sourceIdx >= 0 && sourceIdx < cells.length) {
        const sourceText = cells[sourceIdx].replace(/`/g, "");
        if (/rule-catalog/.test(sourceText)) {
          edges.push(edge(toUid("verification-fixtures", code), toUid("design", "rule-catalog"), "references", "markdown", path, i + 1));
        }
      }
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseUIFlowContracts(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^#\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line)) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      if ("page id" in colIndex) {
        const idIdx = colIndex["page id"];
        const code = cells[idIdx]?.trim() ?? "";
        if (!code) {
          continue;
        }
        const nameIdx = colIndex["\u4E2D\u6587\u540D"] ?? -1;
        const sourceIdx = colIndex["source"] ?? -1;
        nodes.push({ type: "ui-flow-contracts", code, title: cells[nameIdx] ?? code, path, line: i + 1 });
        if (sourceIdx >= 0 && sourceIdx < cells.length) {
          const src = cells[sourceIdx].replace(/`/g, "");
          for (const ref of extractCodes(src, "decision")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("decision", ref), "references", "markdown", path, i + 1));
          for (const ref of extractCodes(src, "entity")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("entity", ref), "references", "markdown", path, i + 1));
          for (const ref of extractCodes(src, "feature")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("feature", ref), "references", "markdown", path, i + 1));
        }
      } else if ("flow id" in colIndex) {
        const idIdx = colIndex["flow id"];
        const code = cells[idIdx]?.trim() ?? "";
        if (!code) {
          continue;
        }
        const nameIdx = colIndex["\u4E2D\u6587\u540D"] ?? -1;
        const sourceIdx = colIndex["source"] ?? -1;
        const relatedScIdx = colIndex["related scenarios"] ?? -1;
        nodes.push({ type: "ui-flow-contracts", code, title: cells[nameIdx] ?? code, path, line: i + 1 });
        if (sourceIdx >= 0 && sourceIdx < cells.length) {
          const src = cells[sourceIdx].replace(/`/g, "");
          for (const ref of extractCodes(src, "decision")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("decision", ref), "references", "markdown", path, i + 1));
          for (const ref of extractCodes(src, "entity")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("entity", ref), "references", "markdown", path, i + 1));
          for (const ref of extractCodes(src, "feature")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("feature", ref), "references", "markdown", path, i + 1));
        }
        if (relatedScIdx >= 0 && relatedScIdx < cells.length) {
          const scText = cells[relatedScIdx].replace(/`/g, "");
          for (const ref of extractCodes(scText, "scenario")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("scenario", ref), "references", "markdown", path, i + 1));
        }
      } else if ("state" in colIndex && "trigger" in colIndex) {
        const idIdx = colIndex["state"];
        const rawCode = cells[idIdx]?.replace(/`/g, "").trim() ?? "";
        if (!rawCode) {
          continue;
        }
        const code = rawCode;
        const nameIdx = colIndex["\u4E2D\u6587\u540D"] ?? -1;
        const sourceIdx = colIndex["source"] ?? -1;
        nodes.push({ type: "ui-flow-contracts", code, title: cells[nameIdx] ?? code, path, line: i + 1 });
        if (sourceIdx >= 0 && sourceIdx < cells.length) {
          const src = cells[sourceIdx].replace(/`/g, "");
          for (const ref of extractCodes(src, "decision")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("decision", ref), "references", "markdown", path, i + 1));
          for (const ref of extractCodes(src, "entity")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("entity", ref), "references", "markdown", path, i + 1));
          for (const ref of extractCodes(src, "feature")) edges.push(edge(toUid("ui-flow-contracts", code), toUid("feature", ref), "references", "markdown", path, i + 1));
        }
      }
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseNonFunctionalBudgets(path, raw) {
  const nodes = [];
  const edges = [];
  const lines = raw.split(/\r?\n/);
  let inTable = false;
  let headerParsed = false;
  let colIndex = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^#\s+/.test(line)) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
      continue;
    }
    if (/^\|.*\|/.test(line) && !inTable) {
      inTable = true;
      const headers = splitMarkdownCells(line).map((c) => c.trim().toLowerCase());
      headers.forEach((h, idx) => {
        colIndex[h] = idx;
      });
      continue;
    }
    if (inTable && /^\|\s*-+/.test(line)) {
      headerParsed = true;
      continue;
    }
    if (inTable && headerParsed && /^\|.*\|/.test(line) && "budget id" in colIndex) {
      const cells = splitMarkdownCells(line).map((c) => c.trim());
      const idIdx = colIndex["budget id"];
      const code = cells[idIdx]?.trim() ?? "";
      if (!code || !/^NFB-\d{3}$/.test(code)) continue;
      const nameIdx = colIndex["\u4E2D\u6587\u540D"] ?? -1;
      const metricIdx = colIndex["metric"] ?? -1;
      const sourceIdx = colIndex["source"] ?? -1;
      nodes.push({
        type: "non-functional-budgets",
        code,
        title: cells[nameIdx] ?? code,
        path,
        line: i + 1,
        attrs: { metric: cells[metricIdx] ?? "" }
      });
      if (sourceIdx >= 0 && sourceIdx < cells.length) {
        const sourceText = cells[sourceIdx].replace(/`/g, "");
        for (const ref of extractCodes(sourceText, "decision")) {
          edges.push(edge(toUid("non-functional-budgets", code), toUid("decision", ref), "references", "markdown", path, i + 1));
        }
        for (const ref of extractCodes(sourceText, "feature")) {
          edges.push(edge(toUid("non-functional-budgets", code), toUid("feature", ref), "references", "markdown", path, i + 1));
        }
      }
    }
    if (inTable && !/^\|.*\|/.test(line) && line.trim().length > 0) {
      inTable = false;
      headerParsed = false;
      colIndex = {};
    }
  }
  return { nodes, edges };
}
function parseImplementationBlueprint(path, raw) {
  const nodes = [
    { type: "implementation-blueprint", code: "implementation-blueprint", title: "Implementation Blueprint", path, line: 1 }
  ];
  const edges = [];
  const seen = /* @__PURE__ */ new Set();
  const lines = raw.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const decisionCode of extractCodes(line, "decision")) {
      const key = `decision:${decisionCode}:${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push(edge(toUid("implementation-blueprint", "implementation-blueprint"), toUid("decision", decisionCode), "references", "markdown", path, i + 1));
      }
    }
    for (const featureCode of extractCodes(line, "feature")) {
      const key = `feature:${featureCode}:${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push(edge(toUid("implementation-blueprint", "implementation-blueprint"), toUid("feature", featureCode), "references", "markdown", path, i + 1));
      }
    }
  }
  return { nodes, edges };
}
function frontmatterEdges(path, featureCode, value, targetType, kind, normalize3 = (target) => String(target).trim()) {
  return toArray(value).flatMap((target) => {
    const code = normalize3(target);
    if (!code) {
      return [];
    }
    return [edge(toUid("feature", featureCode), toUid(targetType, code), kind, "frontmatter", path, 1)];
  });
}
function frontmatterRelationOccurrences(path, field, value, targetType) {
  return toArray(value).map((target) => String(target).trim()).filter(Boolean).map((target) => ({ field, targetType, target, path, line: 1 }));
}
function designFrontmatterEdges(path, designCode, value, targetType, kind) {
  return toArray(value).flatMap((target) => {
    const code = String(target).trim();
    if (!code) {
      return [];
    }
    return [edge(toUid("design", designCode), toUid(targetType, code), kind, "frontmatter", path, 1)];
  });
}
function decisionFrontmatterEdges(path, decisionCode, value, targetType, kind) {
  return toArray(value).flatMap((target) => {
    const code = String(target).trim();
    if (!code) {
      return [];
    }
    return [edge(toUid("decision", decisionCode), toUid(targetType, code), kind, "frontmatter", path, 1)];
  });
}
function matchExplicitRelationFieldLine(line, label) {
  const escaped = escapeRegExp(label);
  const match = new RegExp(`^ {0,3}(?:\\*\\*${escaped}\\*\\*|${escaped})[:\uFF1A]\\s*(.*?)\\s*$`).exec(line);
  return match?.[1] ?? null;
}
function markdownCodeLineMask2(lines) {
  const result = new Array(lines.length).fill(false);
  let fence;
  lines.forEach((line, index) => {
    if (fence) {
      result[index] = true;
      const closing = /^ {0,3}(`+|~+)[ \t]*$/.exec(line);
      if (closing && closing[1][0] === fence.marker && closing[1].length >= fence.length) {
        fence = void 0;
      }
      return;
    }
    const opening = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (opening) {
      result[index] = true;
      fence = { marker: opening[1][0], length: opening[1].length };
      return;
    }
    if (/^(?: {4,}| {0,3}\t)/.test(line)) {
      result[index] = true;
    }
  });
  return result;
}
function markdownRelationOccurrences(path, scenario, block, codeLines, label, targetType, schema = DEFAULT_SCHEMA) {
  const result = [];
  block.forEach((line, index) => {
    if (codeLines[scenario.index + index]) {
      return;
    }
    const relationText = matchExplicitRelationFieldLine(line, label);
    if (!relationText) {
      return;
    }
    const lineNumber = scenario.index + index + 1;
    const { valid, invalid } = parseExplicitRelationField(relationText, targetType, schema);
    for (const code of valid) {
      result.push({ field: label, targetType, target: code, path, line: lineNumber, raw: relationText, valid: true });
    }
    for (const code of invalid) {
      result.push({ field: label, targetType, target: code, path, line: lineNumber, raw: relationText, valid: false });
    }
  });
  return result;
}
function relationOccurrences2(node, field, targetType) {
  const relationRecord = asRecord2(node.attrs?.relationOccurrences);
  const rawOccurrences = toArray(relationRecord[field]);
  return rawOccurrences.flatMap((value) => {
    if (typeof value === "string") {
      return [{ field, targetType, target: value, path: node.path, line: node.line }];
    }
    const record = asRecord2(value);
    const target = String(record.target ?? "").trim();
    if (!target) {
      return [];
    }
    return [{
      field: String(record.field ?? field),
      targetType: String(record.targetType ?? targetType),
      target,
      path: typeof record.path === "string" ? record.path : node.path,
      line: typeof record.line === "number" ? record.line : node.line,
      raw: typeof record.raw === "string" ? record.raw : void 0,
      valid: typeof record.valid === "boolean" ? record.valid : void 0
    }];
  });
}
function pushDuplicateIssues(issues, nodeUid, refs, targetType) {
  const seen = /* @__PURE__ */ new Set();
  for (const ref of refs) {
    const targetUid = toUid(targetType, ref.target);
    if (seen.has(targetUid)) {
      issues.push(issue("DUPLICATE", `${nodeUid} repeats ${targetUid}`, ref.path, ref.line, { node: nodeUid }));
    }
    seen.add(targetUid);
  }
}
function isValidRelationOccurrence(ref) {
  if (ref.valid !== void 0) {
    return ref.valid;
  }
  return relationTargetPattern(ref.targetType).test(ref.target);
}
function relationIdPattern(targetType, schema) {
  return new RegExp(schema.idPatterns[targetType] ?? DEFAULT_SCHEMA.idPatterns[targetType] ?? "^.+$");
}
function stripRelationItemAnnotation(item) {
  let result = item.trim();
  let previous = "";
  while (result !== previous) {
    previous = result;
    result = result.replace(/\s*[（(][^（）()]*[)）]\s*$/, "").trim();
    result = result.replace(/\s+[—–-]\s+.*$/, "").trim();
  }
  return result;
}
function parseExplicitRelationField(text, targetType, schema) {
  const pattern = relationIdPattern(targetType, schema);
  const valid = [];
  const invalid = [];
  for (const item of text.split(/[,，、;；]/)) {
    const candidate = stripRelationItemAnnotation(item);
    if (!candidate || EMPTY_RELATION_FIELD_VALUES.has(candidate.toLowerCase())) {
      continue;
    }
    if (pattern.test(candidate)) {
      valid.push(candidate);
    } else if (!invalid.includes(candidate)) {
      invalid.push(candidate);
    }
  }
  return { valid, invalid };
}
function relationTargetPattern(targetType) {
  const patterns = {
    decision: /^D-[A-Z]+-\d+$/,
    entity: /^E-\d{3,}$/,
    feature: /^(?!AC\d+$)[A-Z]{1,4}\d+$/,
    scenario: /^S-\d+[a-z]?$/
  };
  return patterns[targetType] ?? /^.+$/;
}
function findDependsOnCycles(graph) {
  const adjacency = /* @__PURE__ */ new Map();
  for (const edgeValue of graph.edges) {
    if (edgeValue.kind === "depends_on") {
      adjacency.set(edgeValue.from, [...adjacency.get(edgeValue.from) ?? [], edgeValue.to]);
    }
  }
  const cycles = [];
  const visit = (node, stack) => {
    if (stack.includes(node)) {
      cycles.push([...stack.slice(stack.indexOf(node)), node]);
      return;
    }
    for (const next of adjacency.get(node) ?? []) {
      visit(next, [...stack, node]);
    }
  };
  for (const node of adjacency.keys()) {
    visit(node, []);
  }
  return cycles;
}
function validateE2eTests(graph) {
  const issues = [];
  const featureAcs = new Map(
    graph.nodes.filter((node) => node.type === "feature").map((node) => [node.code, toArray(node.attrs?.acceptanceCriteria).map((value) => String(value))])
  );
  const e2eNodes = graph.nodes.filter((node) => node.type === "e2e_test");
  const nodesByPath = groupBy(e2eNodes, (node) => node.path);
  for (const node of e2eNodes) {
    const attrs = node.attrs ?? {};
    for (const field of ["test_batch", "scope", "ac_coverage", "related_scenarios"]) {
      if (isEmptyValue(attrs[field])) {
        issues.push(issue("E2E_REQUIRED_FRONTMATTER", `${node.uid} missing required frontmatter ${field}`, node.path, 1, { node: node.uid, severity: "warning" }));
      }
    }
    const fields = asRecord2(attrs.tcFields);
    const requiredTcFields = [
      ["\u6807\u9898", node.title],
      ["\u524D\u7F6E\u6761\u4EF6", fields["\u524D\u7F6E\u6761\u4EF6"]],
      ["\u6D4B\u8BD5\u6B65\u9AA4", fields["\u6D4B\u8BD5\u6B65\u9AA4"]],
      ["\u540E\u7F6E\u6E05\u7406", fields["\u540E\u7F6E\u6E05\u7406"]],
      ["\u8986\u76D6\u573A\u666F", fields["\u8986\u76D6\u573A\u666F"]],
      ["\u8986\u76D6\u529F\u80FD", fields["\u8986\u76D6\u529F\u80FD"]],
      ["\u4F18\u5148\u7EA7", fields["\u4F18\u5148\u7EA7"]]
    ];
    for (const [field, value] of requiredTcFields) {
      if (isEmptyValue(value)) {
        issues.push(issue("E2E_REQUIRED_TC_FIELD", `${node.uid} missing required TC field ${field}`, node.path, node.line, { node: node.uid, severity: "warning" }));
      }
    }
    for (const reference of extractFeatureAcRefs(String(fields["\u8986\u76D6\u529F\u80FD"] ?? ""))) {
      const accepted = featureAcs.get(reference.feature);
      if (!accepted || accepted.length === 0 || !accepted.includes(reference.ac)) {
        issues.push(issue("E2E_AC_UNKNOWN", `${node.uid} references unknown AC ${reference.feature}(${reference.ac})`, node.path, node.line, { node: node.uid, severity: "warning" }));
      }
    }
    const tcStatus = String(fields["status"] ?? "").trim().toLowerCase();
    if (tcStatus && !VALID_TC_STATUSES.has(tcStatus)) {
      issues.push(issue("E2E_INVALID_TC_STATUS", `${node.uid} has invalid TC status "${tcStatus}"; allowed: ${[...VALID_TC_STATUSES].join(", ")}`, node.path, node.line, { node: node.uid, severity: "warning" }));
    }
    if (tcStatus === "waived") {
      const reason = String(fields["waived_reason"] ?? "").trim();
      if (!reason) {
        issues.push(issue("E2E_WAIVED_NO_REASON", `${node.uid} has status "waived" but no waived_reason`, node.path, node.line, { node: node.uid, severity: "warning" }));
      }
    }
    const rawChainType = String(fields["chain_type"] ?? "").trim();
    const chainType = rawChainType.toLowerCase();
    if (rawChainType) {
      if (!VALID_CHAIN_TYPES.has(chainType) && !(chainType in DEPRECATED_CHAIN_TYPE_ALIASES)) {
        issues.push(issue("E2E_INVALID_CHAIN_TYPE", `${node.uid} has invalid chain_type "${rawChainType}"; allowed: ${[...VALID_CHAIN_TYPES].join(", ")}`, node.path, node.line, { node: node.uid, severity: "warning" }));
      } else if (chainType in DEPRECATED_CHAIN_TYPE_ALIASES) {
        issues.push(issue("E2E_DEPRECATED_CHAIN_TYPE", `${node.uid} uses deprecated chain_type "${rawChainType}"; migrate to "${DEPRECATED_CHAIN_TYPE_ALIASES[chainType]}"`, node.path, node.line, { node: node.uid, severity: "warning" }));
      }
    }
    const rawAcCoverageRate = String(fields["ac_coverage_rate"] ?? "").trim();
    if (rawAcCoverageRate) {
      issues.push(issue("E2E_AC_COVERAGE_RATE_FREETEXT", `${node.uid} has handwritten ac_coverage_rate "${rawAcCoverageRate}"; this field must be derived from ac_coverage and the feature acceptance-criteria inventory`, node.path, node.line, { node: node.uid, severity: "warning" }));
    }
    if (needsDesktopChainWarning(node)) {
      issues.push(issue("E2E_DESKTOP_CHAIN_WARNING", `${node.uid} appears desktop-related but does not cover the full React/UI -> Tauri/IPC -> Node sidecar/JSON Lines -> core/engine -> SQLite/report data \u771F\u5B9E\u684C\u9762\u94FE\u8DEF`, node.path, node.line, { node: node.uid, severity: "warning" }));
    }
  }
  for (const [path, nodes] of nodesByPath) {
    const first = nodes[0];
    const declared = flattenAcCoverage(asRecord2(first.attrs?.ac_coverage));
    const covered = new Set(nodes.flatMap((node) => toArray(node.attrs?.coveredFeatures).map((value) => {
      const ref = value;
      return `${String(ref.feature)}:${String(ref.ac)}`;
    })));
    for (const reference of declared) {
      if (!covered.has(`${reference.feature}:${reference.ac}`)) {
        issues.push(issue("E2E_AC_UNVERIFIED", `${path} declares ${reference.feature}(${reference.ac}) but no TC verifies it`, path, 1, { severity: "warning" }));
      }
    }
  }
  return issues;
}
function validateE2eRegistry(graph) {
  const registry = graph.nodes.find((node) => node.type === "e2e_registry");
  if (!registry) {
    return [];
  }
  const attrs = registry.attrs ?? {};
  const e2eNodes = graph.nodes.filter((node) => node.type === "e2e_test");
  const e2eTestCaseNodes = e2eNodes.filter((node) => node.attrs?.fileLevelOnly !== true);
  const actualBatches = new Set(e2eNodes.map((node) => String(node.attrs?.test_batch ?? node.code.split(":")[0])));
  const byPath = groupBy(e2eNodes, (node) => node.path);
  const issues = [];
  compareRegistryNumber(issues, registry, "total_batches", actualBatches.size);
  compareRegistryNumber(issues, registry, "total_test_cases", e2eTestCaseNodes.length);
  const batches = toArray(attrs.batches).filter((value) => typeof value === "object" && value !== null);
  const registeredFiles = /* @__PURE__ */ new Set();
  for (const batch of batches) {
    const file = String(batch.file ?? "");
    if (file) {
      registeredFiles.add(file);
    }
    const actualNodes = byPath.get(file) ?? [];
    if (actualNodes.length === 0) {
      if (Number(batch.test_case_count ?? NaN) === 0) {
        continue;
      }
      issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? file)} file ${file || "<missing>"} does not match any E2E test file`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
      continue;
    }
    const first = actualNodes[0];
    compareRegistryValue(issues, registry, batch, "batch_id", first.attrs?.test_batch);
    compareRegistryValue(issues, registry, batch, "scope", first.attrs?.scope);
    compareRegistryAcCoverage(issues, registry, batch, asRecord2(first.attrs?.ac_coverage));
    compareRegistryArray(issues, registry, batch, "related_scenarios", toArray(first.attrs?.related_scenarios).map((value) => String(value)));
    compareRegistryValue(issues, registry, batch, "test_case_count", actualNodes.filter((node) => node.attrs?.fileLevelOnly !== true).length);
  }
  for (const path of byPath.keys()) {
    if (!registeredFiles.has(path)) {
      issues.push(issue("E2E_REGISTRY_MISMATCH", `${path} is missing from registry`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
    }
  }
  return issues;
}
async function validateExecutableTraceability(root, config) {
  const issues = [];
  const schema = config ?? await loadConfig(root);
  const e2eFiles = await findConfiguredE2eFiles(root, schema);
  if (e2eFiles.length === 0) {
    return [];
  }
  const mdToRef = /* @__PURE__ */ new Map();
  const allMdTcInfo = /* @__PURE__ */ new Map();
  const tcKeyToFields = /* @__PURE__ */ new Map();
  const mdBatches = /* @__PURE__ */ new Set();
  for (const relPath of e2eFiles) {
    const raw = await readFile9(join16(root, relPath), "utf-8");
    const parsed = parseSafeFrontmatter(raw);
    const data = parsed.data;
    const batch = String(data.test_batch ?? basename6(relPath, extname2(relPath))).trim();
    const lines = raw.split(/\r?\n/);
    const tcStarts = extractE2eTestCaseStarts(lines);
    for (let i = 0; i < tcStarts.length; i += 1) {
      const start = tcStarts[i];
      const end = tcStarts[i + 1]?.index ?? lines.length;
      const block = lines.slice(start.index, end);
      const fields = extractE2eTcFields(block);
      const tcKey = `${batch}:${start.id}`;
      mdBatches.add(batch);
      tcKeyToFields.set(tcKey, fields);
      const execRef = String(fields["executable_ref"] ?? "").trim();
      const chainType = String(fields["chain_type"] ?? "desktop_chain").trim();
      allMdTcInfo.set(tcKey, { chainType, path: relPath, line: start.line });
      if (execRef) {
        mdToRef.set(tcKey, { ref: execRef, chainType, path: relPath, line: start.line });
      }
    }
  }
  const allFiles = await walkFiles(root);
  const specFiles = /* @__PURE__ */ new Set();
  const configuredRunners = schema.e2e?.runners ?? [];
  if (configuredRunners.length > 0) {
    for (const file of allFiles) {
      if (configuredRunners.some((runner) => isRunnerIncludeCandidate(file, runner))) {
        specFiles.add(file);
      }
    }
  } else {
    for (const file of allFiles) {
      if (/\.(?:e2e\.)?spec\.(?:ts|tsx|js|jsx|mjs|cjs)$/.test(file)) {
        specFiles.add(file);
      }
    }
  }
  const refToSource = /* @__PURE__ */ new Map();
  const tcAnnotationRegex = /\/\/!?\s*@(?:e2e_test|tc)\s+(\S+?)\s+\[(\w+)\]/;
  const tcAnnotationNoLevelRegex = /\/\/!?\s*@(?:e2e_test|tc)\s+(\S+)/;
  for (const specFile of specFiles) {
    const fullSpecPath = join16(root, specFile);
    let content;
    try {
      content = await readFile9(fullSpecPath, "utf-8");
    } catch {
      continue;
    }
    const level = detectTestLevel(specFile, content);
    const specLines = content.split(/\r?\n/);
    const lineComments = scanCodeComments(content).filter((comment) => comment.kind === "line" && comment.standalone);
    for (const comment of lineComments) {
      const lineIndex = comment.lineNumber - 1;
      const commentText = comment.text.replace(/^!/, "");
      let match = tcAnnotationRegex.exec(`//${commentText}`);
      let annotatedLevel = "";
      if (match) {
        annotatedLevel = match[2];
      } else {
        match = tcAnnotationNoLevelRegex.exec(`//${commentText}`);
      }
      if (!match) {
        continue;
      }
      const tcRef = match[1];
      const colonIndex = tcRef.indexOf(":");
      if (colonIndex < 0) {
        continue;
      }
      const batch = tcRef.substring(0, colonIndex);
      const tcId = tcRef.substring(colonIndex + 1);
      const effectiveLevel = annotatedLevel || level;
      let testName = "";
      for (let j = lineIndex + 1; j < Math.min(lineIndex + 5, specLines.length); j += 1) {
        const testMatch = /^\s*(?:test|it)\s*\(\s*['"](.+?)['"]/.exec(specLines[j]);
        if (testMatch) {
          testName = testMatch[1];
          break;
        }
      }
      const annotation = {
        batch,
        tcId,
        level: effectiveLevel,
        file: specFile,
        testName,
        line: comment.lineNumber
      };
      const key = `${batch}:${tcId}`;
      const existing = refToSource.get(key) ?? [];
      existing.push(annotation);
      refToSource.set(key, existing);
    }
  }
  const tcValidRefFiles = /* @__PURE__ */ new Map();
  for (const [tcKey, { ref, chainType, path, line }] of mdToRef) {
    if (isPendingExecutableRef(ref)) {
      if (isDesktopChainType(chainType)) {
        issues.push(issue("E2E-TRACE-005", `desktop_chain TC ${tcKey} has pending executable_ref`, path, line, { node: tcKey, severity: "warning" }));
      }
      continue;
    }
    const refEntries = parseExecutableRefLines(ref);
    const validFiles = [];
    for (const entry of refEntries) {
      const normalizedRefFile = resolveExecutableRefFile(entry.file, allFiles);
      const fileExists = normalizedRefFile !== void 0 && specFiles.has(normalizedRefFile);
      if (!fileExists) {
        issues.push(issue("E2E-TRACE-001", `executable_ref target file not found: ${entry.file}`, path, line, { node: tcKey, severity: "warning" }));
        continue;
      }
      const runners = schema.e2e?.runners ?? [];
      if (runners.length > 0) {
        const acceptingRunners = await getAcceptingRunners(root, normalizedRefFile, runners);
        const hasE2eRunner = acceptingRunners.some((r) => r.kind === "e2e" || r.kind === "integration");
        const hasUnitRunner = acceptingRunners.some((r) => r.kind === "unit");
        if (hasUnitRunner && !hasE2eRunner && acceptingRunners.length > 0) {
          issues.push(issue("E2E-UNIT-TEST-NOT-E2E", `executable_ref target ${entry.file} is only accepted by unit runner(s) [${acceptingRunners.map((r) => r.name).join(", ")}], not by any e2e/integration runner`, path, line, { node: tcKey, severity: "warning" }));
        }
      }
      if (entry.testId) {
        let content;
        try {
          content = await readFile9(join16(root, normalizedRefFile), "utf-8");
        } catch {
          continue;
        }
        const testIdPattern = new RegExp(`(?:test|it)\\s*\\(\\s*['"].*?${escapeRegExp(entry.testId)}.*?['"]`);
        if (!testIdPattern.test(content)) {
          issues.push(issue("E2E-TRACE-001", `executable_ref target test "${entry.testId}" not found in ${entry.file}`, path, line, { node: tcKey, severity: "warning" }));
          continue;
        }
      }
      const annotationsForTc = refToSource.get(tcKey);
      const hasAnnotationInFile = annotationsForTc?.some((ann) => ann.file === normalizedRefFile) ?? false;
      if (!hasAnnotationInFile) {
        issues.push(issue("E2E-TRACE-003", `executable_ref target ${entry.file} has no E2E trace annotation ${tcKey}`, path, line, { node: tcKey, severity: "warning" }));
        continue;
      }
      validFiles.push(normalizedRefFile);
    }
    tcValidRefFiles.set(tcKey, validFiles);
  }
  for (const [tcKey, annotations] of refToSource) {
    const batch = tcKey.split(":")[0];
    if (!mdBatches.has(batch)) {
      for (const ann of annotations) {
        issues.push(issue("E2E-TRACE-002", `E2E trace annotation ${tcKey} references non-existent E2E batch "${batch}"`, ann.file, ann.line, { node: tcKey, severity: "warning" }));
      }
      continue;
    }
    if (!allMdTcInfo.has(tcKey)) {
      for (const ann of annotations) {
        issues.push(issue("E2E-TRACE-002", `E2E trace annotation ${tcKey} references non-existent Markdown TC`, ann.file, ann.line, { node: tcKey, severity: "warning" }));
      }
    }
  }
  for (const [tcKey, { ref, path, line }] of mdToRef) {
    if (isPendingExecutableRef(ref)) {
      continue;
    }
    const sourceAnnotations = refToSource.get(tcKey);
    if (!sourceAnnotations || sourceAnnotations.length === 0) {
      continue;
    }
    const validFiles = tcValidRefFiles.get(tcKey) ?? [];
    const refEntries = parseExecutableRefLines(ref);
    for (const ann of sourceAnnotations) {
      const matchesAnyRef = validFiles.some((vf) => ann.file === vf);
      if (matchesAnyRef) {
        continue;
      }
      const detail = `file: MD refs=[${refEntries.map((e) => e.file).join(", ")}] vs source=${ann.file}`;
      issues.push(issue("E2E-TRACE-003", `executable_ref \u2194 E2E trace annotation mismatch for ${tcKey}: ${detail}`, path, line, { node: tcKey, severity: "warning" }));
    }
  }
  for (const [tcKey, { chainType, path, line }] of allMdTcInfo) {
    const tcFields = tcKeyToFields.get(tcKey);
    const explicitChainType = String(tcFields?.["chain_type"] ?? "").trim().toLowerCase();
    if (explicitChainType !== "desktop_chain") {
      continue;
    }
    if (!mdToRef.has(tcKey)) {
      issues.push(issue("E2E-DESKTOP-CHAIN-MISSING", `desktop_chain TC ${tcKey} has no executable_ref`, path, line, { node: tcKey, severity: "warning" }));
    }
  }
  for (const [tcKey, { chainType, path, line }] of mdToRef) {
    const normalizedDeclaredChainType = chainType.trim().toLowerCase();
    const hasLegalNonDesktopDeclaration = normalizedDeclaredChainType.length > 0 && VALID_CHAIN_TYPES.has(normalizedDeclaredChainType) && normalizedDeclaredChainType !== "desktop_chain";
    if (hasLegalNonDesktopDeclaration) continue;
    const validFiles = new Set(tcValidRefFiles.get(tcKey) ?? []);
    const sourceAnnotations = refToSource.get(tcKey);
    if (!sourceAnnotations) {
      continue;
    }
    const tcFields = tcKeyToFields.get(tcKey);
    const explicitChainType = String(tcFields?.["chain_type"] ?? "").trim().toLowerCase();
    const hasExplicitDesktopChain = explicitChainType === "desktop_chain";
    if (hasExplicitDesktopChain) {
      continue;
    }
    for (const ann of sourceAnnotations) {
      if (!validFiles.has(ann.file)) {
        continue;
      }
      if (ann.level === "mock_playwright") {
        issues.push(issue("E2E-TRACE-004", `desktop_chain TC ${tcKey} points to mock_playwright test in ${ann.file}`, path, line, { node: tcKey, severity: "warning" }));
      }
    }
  }
  for (const [tcKey, { chainType, path, line }] of allMdTcInfo) {
    if (!isDesktopChainType(chainType)) {
      continue;
    }
    const tcFields = tcKeyToFields.get(tcKey);
    if (!tcFields) {
      continue;
    }
    const chainCoverage = String(tcFields["chain_coverage"] ?? "").trim().toLowerCase();
    const chainCoverageStatus = parseChainCoverageStatus(chainCoverage);
    const pendingField = String(tcFields["pending"] ?? "").trim();
    const isComplete = chainCoverageStatus === "complete";
    const hasPartialCoverage = chainCoverageStatus === "partial";
    const hasPendingField = pendingField.length > 0;
    if (!isComplete && !hasPartialCoverage && !hasPendingField) {
      continue;
    }
    const validFiles = new Set(tcValidRefFiles.get(tcKey) ?? []);
    const sourceAnnotations = refToSource.get(tcKey)?.filter((ann) => validFiles.has(ann.file));
    const hasDesktopChain = sourceAnnotations?.some((ann) => ann.level === "desktop_chain") ?? false;
    const hasBridge = sourceAnnotations?.some((ann) => ann.level === "ui_sidecar_bridge") ?? false;
    if (isComplete) {
      let evidenceDetail = "";
      let hasValidEvidence = false;
      if (hasDesktopChain) {
        hasValidEvidence = true;
      } else if (hasBridge) {
        const partialResult = await validatePartialRustEvidence(tcFields, tcKey, root, allFiles);
        if (partialResult.hasValidPartialRust) {
          hasValidEvidence = true;
        } else {
          evidenceDetail = partialResult.detail;
        }
      }
      if (hasValidEvidence && hasPendingField) {
        issues.push(issue(
          "E2E-TRACE-006",
          `desktop_chain TC ${tcKey} declared complete with valid evidence but has pending field: "${pendingField}"`,
          path,
          line,
          { node: tcKey, severity: "warning" }
        ));
      } else if (hasValidEvidence) {
        continue;
      } else if (hasPendingField) {
        issues.push(issue(
          "E2E-TRACE-006",
          `desktop_chain TC ${tcKey} declared complete but has pending field: "${pendingField}"${evidenceDetail ? `; ${evidenceDetail}` : ""}`,
          path,
          line,
          { node: tcKey, severity: "warning" }
        ));
      } else {
        issues.push(issue(
          "E2E-TRACE-006",
          `desktop_chain TC ${tcKey} declared complete but missing valid desktop_chain or ui_sidecar_bridge + partial_rust evidence${evidenceDetail ? `; ${evidenceDetail}` : ""}`,
          path,
          line,
          { node: tcKey, severity: "warning" }
        ));
      }
    } else {
      if (hasDesktopChain) {
        continue;
      }
      let partialDetail = "";
      if (hasBridge) {
        const partialResult = await validatePartialRustEvidence(tcFields, tcKey, root, allFiles);
        if (partialResult.hasValidPartialRust) {
          continue;
        }
        partialDetail = partialResult.detail;
      }
      issues.push(issue(
        "E2E-TRACE-006",
        `partial desktop_chain coverage \u2014 full desktop_chain harness pending for ${tcKey}${partialDetail ? `; ${partialDetail}` : ""}`,
        path,
        line,
        { node: tcKey, severity: "warning" }
      ));
    }
  }
  return issues;
}
async function computeE2eCoverageStats(graph, root, thresholds = {}) {
  const e2eNodes = graph.nodes.filter((n) => n.type === "e2e_test" && n.attrs?.fileLevelOnly !== true);
  const totalTestCases = e2eNodes.length;
  let withExecutableRef = 0;
  const statusBreakdown = {};
  const chainTypeBreakdown = {};
  const tcFieldsMap = new Map(e2eNodes.map((node) => [
    node.code,
    asRecord2(node.attrs?.tcFields)
  ]));
  for (const node of e2eNodes) {
    const tcKey = node.code;
    const fields = tcFieldsMap.get(tcKey) ?? asRecord2(node.attrs?.tcFields);
    const execRef = String(fields["executable_ref"] ?? "").trim();
    if (execRef && !isPendingExecutableRef(execRef)) {
      withExecutableRef++;
    }
    const status = String(fields["status"] ?? "created").trim().toLowerCase();
    statusBreakdown[status] = (statusBreakdown[status] ?? 0) + 1;
    const chainType = String(fields["chain_type"] ?? "").trim().toLowerCase() || "unspecified";
    chainTypeBreakdown[chainType] = (chainTypeBreakdown[chainType] ?? 0) + 1;
  }
  const executableRefRate = totalTestCases > 0 ? `${withExecutableRef}/${totalTestCases} (${(withExecutableRef / totalTestCases * 100).toFixed(1)}%)` : "0/0";
  const scenarioNodes = graph.nodes.filter((n) => n.type === "scenario");
  const featureNodes = graph.nodes.filter((n) => n.type === "feature");
  const linkedScenarios = /* @__PURE__ */ new Set();
  const linkedFeatures = /* @__PURE__ */ new Set();
  const acCoveredScenarios = /* @__PURE__ */ new Set();
  const acCoveredFeatures = /* @__PURE__ */ new Set();
  const verifiedScenarios = /* @__PURE__ */ new Set();
  const verifiedFeatures = /* @__PURE__ */ new Set();
  for (const edge2 of graph.edges) {
    if (edge2.kind === "verifies" && edge2.from.startsWith("e2e_test:")) {
      if (edge2.to.startsWith("scenario:")) {
        linkedScenarios.add(edge2.to.replace("scenario:", ""));
      }
      if (edge2.to.startsWith("feature:")) {
        linkedFeatures.add(edge2.to.replace("feature:", ""));
      }
    }
  }
  for (const node of e2eNodes) {
    const fields = tcFieldsMap.get(node.code) ?? asRecord2(node.attrs?.tcFields);
    const acCoverage = asRecord2(fields["ac_coverage"] ?? node.attrs?.ac_coverage);
    for (const feature of Object.keys(acCoverage)) {
      acCoveredFeatures.add(feature);
    }
    const relatedScenarios = toArray(fields["related_scenarios"] ?? node.attrs?.related_scenarios).map(String);
    for (const scenario of relatedScenarios) {
      acCoveredScenarios.add(scenario);
    }
  }
  const runners = (await loadConfig(root)).e2e?.runners ?? [];
  const allProjectFiles = await walkFiles(root);
  for (const node of e2eNodes) {
    const fields = tcFieldsMap.get(node.code) ?? asRecord2(node.attrs?.tcFields);
    const status = String(fields["status"] ?? "").trim().toLowerCase();
    const execRef = String(fields["executable_ref"] ?? "").trim();
    if (status !== "verified") continue;
    if (!execRef || isPendingExecutableRef(execRef)) continue;
    if (runners.length === 0) continue;
    let hasActiveE2eRef = false;
    for (const entry of parseExecutableRefLines(execRef)) {
      const normalized = resolveExecutableRefFile(entry.file, allProjectFiles);
      if (!normalized || !existsSync5(join16(root, normalized))) continue;
      const accepting = await getAcceptingRunners(root, normalized, runners);
      if (accepting.some((runner) => runner.kind === "e2e")) {
        hasActiveE2eRef = true;
        break;
      }
    }
    if (!hasActiveE2eRef) continue;
    const relatedScenarios = toArray(fields["related_scenarios"] ?? node.attrs?.related_scenarios).map(String);
    for (const scenario of relatedScenarios) {
      verifiedScenarios.add(scenario);
    }
    const acCoverage = asRecord2(fields["ac_coverage"] ?? node.attrs?.ac_coverage);
    for (const feature of Object.keys(acCoverage)) {
      verifiedFeatures.add(feature);
    }
  }
  const scenarioWaivers = new Set((thresholds.scenarioWaivers ?? []).map((w) => w.id));
  const featureWaivers = new Set((thresholds.featureWaivers ?? []).map((w) => w.id));
  const uncoveredScenarios = scenarioNodes.map((n) => n.code).filter((code) => !linkedScenarios.has(code) && !scenarioWaivers.has(code));
  const uncoveredFeatures = featureNodes.map((n) => n.code).filter((code) => !acCoveredFeatures.has(code) && !featureWaivers.has(code));
  const scenarioCoverage = {};
  for (const node of scenarioNodes) {
    scenarioCoverage[node.code] = {
      linked: linkedScenarios.has(node.code),
      acCovered: acCoveredScenarios.has(node.code),
      waived: scenarioWaivers.has(node.code),
      verified: !scenarioWaivers.has(node.code) && verifiedScenarios.has(node.code)
    };
  }
  const featureCoverage = {};
  for (const node of featureNodes) {
    featureCoverage[node.code] = {
      linked: linkedFeatures.has(node.code),
      acCovered: acCoveredFeatures.has(node.code),
      waived: featureWaivers.has(node.code),
      verified: !featureWaivers.has(node.code) && verifiedFeatures.has(node.code)
    };
  }
  const thresholdWarnings = [];
  const thresholdErrors = [];
  const warningRate = thresholds.executableRefWarning;
  const errorRate = thresholds.executableRefError;
  const actualRate = totalTestCases > 0 ? withExecutableRef / totalTestCases : 1;
  if (warningRate !== void 0 && actualRate < warningRate) {
    thresholdWarnings.push(`executable_ref coverage ${executableRefRate} < warning threshold ${(warningRate * 100).toFixed(0)}%`);
  }
  if (errorRate !== void 0 && actualRate < errorRate) {
    thresholdErrors.push(`executable_ref coverage ${executableRefRate} < error threshold ${(errorRate * 100).toFixed(0)}%`);
  }
  if (thresholds.reportUncoveredScenarios !== false && uncoveredScenarios.length > 0) {
    thresholdWarnings.push(`${uncoveredScenarios.length} scenario(s) have no E2E coverage: ${uncoveredScenarios.join(", ")}`);
  }
  if (thresholds.reportUncoveredFeatures !== false && uncoveredFeatures.length > 0) {
    thresholdWarnings.push(`${uncoveredFeatures.length} feature(s) have no E2E coverage: ${uncoveredFeatures.join(", ")}`);
  }
  const acCoverageRateByFeature = {};
  const featureAcMap = /* @__PURE__ */ new Map();
  for (const node of featureNodes) {
    const acs = parseAcceptanceCriteria(await readFile9(join16(root, node.path), "utf-8"));
    featureAcMap.set(node.code, new Set(acs));
  }
  const coveredAcByFeature = /* @__PURE__ */ new Map();
  for (const node of e2eNodes) {
    const fields = tcFieldsMap.get(node.code) ?? asRecord2(node.attrs?.tcFields);
    const acCoverage = asRecord2(fields["ac_coverage"] ?? node.attrs?.ac_coverage);
    for (const [feature, acs] of Object.entries(acCoverage)) {
      const existing = coveredAcByFeature.get(feature) ?? /* @__PURE__ */ new Set();
      for (const ac of toArray(acs)) {
        existing.add(String(ac));
      }
      coveredAcByFeature.set(feature, existing);
    }
  }
  for (const [feature, allAcs] of featureAcMap) {
    const denominator = allAcs.size;
    if (denominator === 0) continue;
    const coveredAcs = coveredAcByFeature.get(feature) ?? /* @__PURE__ */ new Set();
    const numerator = [...coveredAcs].filter((ac) => allAcs.has(ac)).length;
    acCoverageRateByFeature[feature] = {
      numerator,
      denominator,
      rate: denominator > 0 ? numerator / denominator : 0
    };
  }
  return {
    totalTestCases,
    withExecutableRef,
    executableRefRate,
    statusBreakdown,
    chainTypeBreakdown,
    uncoveredScenarios,
    uncoveredFeatures,
    thresholdWarnings,
    thresholdErrors,
    acCoverageRateByFeature,
    scenarioCoverage,
    featureCoverage
  };
}
async function generateE2eRegistry(root, opts) {
  const schema = await loadConfig(root);
  const files = await findConfiguredE2eFiles(root, schema);
  const batches = [];
  const batchIds = /* @__PURE__ */ new Set();
  let totalTestCases = 0;
  for (const file of files) {
    const filePath = join16(root, file);
    const raw = await readFile9(filePath, "utf-8");
    const parsed = parseSafeFrontmatter(raw);
    const data = parsed.data;
    const batch = String(data.test_batch ?? basename6(file, extname2(file))).trim();
    const relPath = file;
    const scope = String(data.scope ?? "").trim();
    const acCoverage = normalizeAcCoverageForRegistry(data.ac_coverage);
    const relatedScenarios = toArray(data.related_scenarios).map(String).filter(Boolean);
    const lines = raw.split(/\r?\n/);
    const tcStarts = extractE2eTestCaseStarts(lines);
    if (tcStarts.length > 0) {
      batchIds.add(batch);
    }
    const statusSummary = {};
    const blockingReasons = {};
    const frontmatterFixesBlock = String(data.fixes_block ?? "").trim();
    if (frontmatterFixesBlock && /no\s+(test\s+file|e2e)/i.test(frontmatterFixesBlock)) {
      for (const tc of tcStarts) {
        blockingReasons[tc.id] = frontmatterFixesBlock;
      }
    }
    for (let index = 0; index < tcStarts.length; index += 1) {
      const start = tcStarts[index];
      const end = tcStarts[index + 1]?.index ?? lines.length;
      const block = lines.slice(start.index, end);
      const fields = extractE2eTcFields(block);
      const status = String(fields["status"] ?? "created").trim().toLowerCase() || "created";
      statusSummary[status] = (statusSummary[status] ?? 0) + 1;
      if (status === "created" && !blockingReasons[start.id]) {
        const executableRef = String(fields["executable_ref"] ?? "").trim();
        const chainType = String(fields["chain_type"] ?? "").trim().toLowerCase();
        if (!executableRef && chainType === "desktop_chain") {
          blockingReasons[start.id] = "desktop_chain TC requires executable_ref";
        } else if (isPendingExecutableRef(executableRef)) {
          blockingReasons[start.id] = `pending: ${executableRef}`;
        }
      }
    }
    const testCaseCount = tcStarts.length;
    totalTestCases += testCaseCount;
    const batchStatus = Object.keys(blockingReasons).length > 0 ? "blocked" : void 0;
    batches.push({
      batch_id: batch,
      file: relPath,
      scope,
      ac_coverage: acCoverage,
      related_scenarios: relatedScenarios,
      test_case_count: testCaseCount,
      status_summary: statusSummary,
      status: batchStatus,
      blocking_reasons: Object.keys(blockingReasons).length > 0 ? blockingReasons : void 0
    });
  }
  return {
    registry_version: "1.0",
    generated_at: opts?.deterministic ? "1970-01-01T00:00:00.000Z" : (/* @__PURE__ */ new Date()).toISOString(),
    total_batches: batchIds.size,
    total_test_cases: totalTestCases,
    batches
  };
}
function normalizeAcCoverageForRegistry(value) {
  if (!value || typeof value !== "object") return {};
  const result = {};
  for (const [key, val] of Object.entries(value)) {
    if (Array.isArray(val)) {
      result[key] = val.map(String);
    } else if (typeof val === "string") {
      result[key] = val.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return result;
}
function isPendingExecutableRef(ref) {
  const stripped = ref.replace(/^[\s-*()]+/, "").trim();
  return /^pending\b/i.test(stripped);
}
function parseExecutableRefLines(ref) {
  const lines = ref.split("\n").filter((l) => l.trim().length > 0);
  const results = [];
  for (const line of lines.length === 0 ? [ref] : lines) {
    const codeMatch = /`([^`]+)`/.exec(line);
    const raw = codeMatch ? codeMatch[1] : line.replace(/^[-*]\s*/, "").trim();
    const parts = raw.split("::");
    const file = parts[0]?.trim();
    if (!file) continue;
    results.push({ file, testId: parts[1]?.trim() || void 0 });
  }
  return results;
}
function isDesktopChainType(chainType) {
  const normalizedChainType = chainType.trim().toLowerCase();
  return normalizedChainType === "desktop_chain" || normalizedChainType === "";
}
function parseChainCoverageStatus(chainCoverage) {
  return chainCoverage.trim().toLowerCase().match(/^[a-z_]+/)?.[0] ?? "";
}
async function validatePartialRustEvidence(tcFields, tcKey, root, allFiles) {
  const partialEvidence = String(tcFields["partial_evidence"] ?? "");
  if (!partialEvidence.trim()) {
    return { hasValidPartialRust: false, detail: "no partial_evidence field" };
  }
  const refEntries = [];
  for (const line of partialEvidence.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const codeMatch = /`([^`]+)`/.exec(trimmed);
    const raw = codeMatch ? codeMatch[1] : trimmed.replace(/^[-*]\s*/, "").trim();
    const filePath = raw.split("::")[0]?.split("\u2014")[0]?.split("\u2013")[0]?.trim();
    if (filePath) {
      refEntries.push({ file: filePath });
    }
  }
  if (refEntries.length === 0) {
    return { hasValidPartialRust: false, detail: "no file paths found in partial_evidence" };
  }
  const rustRefs = refEntries.filter((e) => e.file.endsWith(".rs"));
  if (rustRefs.length === 0) {
    return { hasValidPartialRust: false, detail: "no .rs file in partial_evidence" };
  }
  for (const ref of rustRefs) {
    const normalizedPath = resolveExecutableRefFile(ref.file, allFiles);
    if (!normalizedPath) {
      return { hasValidPartialRust: false, detail: `partial_rust file not found: ${ref.file}` };
    }
    const fullPath = join16(root, normalizedPath);
    let content;
    try {
      content = await readFile9(fullPath, "utf-8");
    } catch {
      return { hasValidPartialRust: false, detail: `partial_rust file not found: ${ref.file}` };
    }
    const tcAnnotationPattern = new RegExp(
      `//[/!]?\\s*@(?:e2e_test|tc)\\s+${escapeRegExp(tcKey)}\\s+\\[partial_rust\\]`
    );
    if (!tcAnnotationPattern.test(content)) {
      const noLevelPattern = new RegExp(`//[/!]?\\s*@(?:e2e_test|tc)\\s+${escapeRegExp(tcKey)}\\b`);
      if (noLevelPattern.test(content)) {
        return { hasValidPartialRust: false, detail: `partial_rust file ${ref.file} has E2E trace annotation ${tcKey} but not tagged [partial_rust]` };
      }
      return { hasValidPartialRust: false, detail: `partial_rust file ${ref.file} has no E2E trace annotation ${tcKey}` };
    }
  }
  return { hasValidPartialRust: true, detail: "ok" };
}
function detectTestLevel(specFile, content) {
  const isInCore = /packages\/core\//.test(specFile) || /packages\/engine-/.test(specFile);
  if (isInCore) {
    return "core_e2e";
  }
  const isInCli = /packages\/cli\//.test(specFile);
  if (isInCli) {
    return "cli_e2e";
  }
  const usesMock = /setupTauriMock|setupEmptyTauriMock|__TAURI_INTERNALS__/.test(content);
  if (usesMock) {
    return "mock_playwright";
  }
  return "desktop_chain";
}
function resolveExecutableRefFile(refFile, allFiles) {
  const normalized = refFile.replace(/\\/g, "/").replace(/^\.\//, "");
  if (!normalized || isAbsolute12(refFile) || normalized.split("/").includes("..")) {
    return void 0;
  }
  if (allFiles.includes(normalized)) {
    return normalized;
  }
  const suffix = `/${normalized}`;
  const matches = allFiles.filter((file) => file.endsWith(suffix));
  return matches.length === 1 ? matches[0] : void 0;
}
function isRunnerIncludeCandidate(filePath, runner) {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const runnerRoot = runner.root.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "") || ".";
  if (runnerRoot !== "." && !normalizedPath.startsWith(`${runnerRoot}/`)) {
    return false;
  }
  const relativePath = runnerRoot === "." ? normalizedPath : normalizedPath.slice(runnerRoot.length + 1);
  return runner.include.some((pattern) => matchesRunnerGlob(relativePath, pattern));
}
async function getAcceptingRunners(root, filePath, runners) {
  const accepting = [];
  for (const runner of runners) {
    const normalizedPath = filePath.replace(/\\/g, "/");
    const runnerRoot = runner.root.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "") || ".";
    const relativePath = runnerRoot === "." ? normalizedPath : normalizedPath.startsWith(runnerRoot + "/") ? normalizedPath.slice(runnerRoot.length + 1) : normalizedPath;
    if (runnerRoot !== "." && !normalizedPath.startsWith(`${runnerRoot}/`)) {
      continue;
    }
    const matchesInclude = runner.include.some((p) => matchesRunnerGlob(relativePath, p));
    if (!matchesInclude) continue;
    const matchesExclude = (runner.exclude ?? []).some((p) => matchesRunnerGlob(relativePath, p));
    if (matchesExclude) continue;
    const matchesTestIgnore = (runner.testIgnore ?? []).some((p) => matchesRunnerGlob(relativePath, p));
    if (matchesTestIgnore) continue;
    accepting.push(runner);
  }
  return accepting;
}
function splitMarkdownCells(line) {
  const cells = [];
  let current = "";
  let inCode = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "\\" && i + 1 < line.length && line[i + 1] === "|" && !inCode) {
      current += "|";
      i++;
      continue;
    }
    if (ch === "`") {
      inCode = !inCode;
      current += ch;
      continue;
    }
    if (ch === "|" && !inCode) {
      cells.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current);
  if (cells.length > 0 && cells[0].trim() === "") {
    cells.shift();
  }
  if (cells.length > 0 && cells[cells.length - 1].trim() === "") {
    cells.pop();
  }
  return cells;
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function matchFilesFromList(all, patterns) {
  if (patterns.length === 0 || all.length === 0) return [];
  const matched = /* @__PURE__ */ new Set();
  for (const pattern of patterns) {
    for (const file of all) {
      if (matchesPattern(file, pattern)) {
        matched.add(file);
      }
    }
  }
  return [...matched].sort();
}
async function findFiles(root, patterns) {
  if (patterns.length === 0) return [];
  const all = await walkFiles(root, root, void 0, collectExplicitHiddenDirSegments(patterns));
  return matchFilesFromList(all, patterns);
}
async function findConfiguredE2eFiles(root, schema) {
  const patterns = schema.types.e2e_test?.paths ?? [];
  return findFiles(root, patterns);
}
function matchConfiguredArtifactTypes(path, schema) {
  const normalizedPath = path.replace(/\\/g, "/").replace(/^\.\//, "");
  return Object.entries(schema.types).filter(([, definition]) => definition.paths.some((pattern) => matchesPattern(normalizedPath, pattern))).map(([typeName]) => typeName);
}
function matchesConfiguredArtifactPath(path, schema) {
  return matchConfiguredArtifactTypes(path, schema).length > 0;
}
function matchesPattern(file, pattern) {
  if (!pattern.includes("*")) {
    return file === pattern;
  }
  return globToRegExp(pattern).test(file);
}
function extractCodes(text, type, schema) {
  const corePatterns = {
    decision: /\bD-[A-Z]+-\d+\b/g,
    entity: /\bE-\d{3,}\b/g,
    feature: /\b(?!AC\d+\b)[A-Z]{1,4}\d+\b/g,
    scenario: /\bS-\d+[a-z]?\b/g
  };
  if (schema) {
    const defaultPattern = DEFAULT_SCHEMA.idPatterns[type];
    const schemaOverride = schema.idPatterns[type];
    if (schemaOverride && schemaOverride !== defaultPattern) {
      return [...text.matchAll(new RegExp(schemaOverride, "g"))].map((match) => match[0]);
    }
  }
  return [...text.matchAll(corePatterns[type] ?? /$a/g)].map((match) => match[0]);
}
function extractE2eTcFields(block) {
  const fields = {};
  const codeLines = markdownCodeLineMask2(block);
  let current = "";
  for (let index = 0; index < block.length; index += 1) {
    if (codeLines[index]) {
      continue;
    }
    const line = block[index];
    const match = /^\*\*([^*]+?)\*\*\s*[:：]\s*(.*)$/.exec(line);
    if (match) {
      current = match[1].trim();
      fields[current] = match[2].trim();
      continue;
    }
    if (/^---\s*$/.test(line) || /^#{2,3}\s+/.test(line)) {
      current = "";
      continue;
    }
    if (current) {
      fields[current] = [fields[current], line.trim()].filter(Boolean).join("\n");
    }
  }
  return fields;
}
function parseAcceptanceCriteria(raw) {
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+验收标准\s*$/.test(line.trim()));
  if (start < 0) {
    return [];
  }
  const result = /* @__PURE__ */ new Set();
  let numbered = 0;
  for (const line of lines.slice(start + 1)) {
    if (/^##\s+/.test(line)) {
      break;
    }
    if (/^\s*\d+[.)、]\s+/.test(line)) {
      numbered += 1;
      result.add(`AC${numbered}`);
    }
    for (const match of line.matchAll(/\bAC[-\s]?(\d+)\b/g)) {
      result.add(`AC${Number(match[1])}`);
    }
  }
  return [...result].sort((left, right) => Number(left.slice(2)) - Number(right.slice(2)));
}
function extractFeatureAcRefs(text) {
  const refs = [];
  for (const match of text.matchAll(/\b((?!AC\d+\b)[A-Z]{1,4}\d+)\s*[（(]([^）)]+)[）)]/g)) {
    for (const acMatch of match[2].matchAll(/\bAC[-\s]?(\d+)\b/g)) {
      refs.push({ feature: match[1], ac: `AC${Number(acMatch[1])}` });
    }
  }
  return refs;
}
function flattenAcCoverage(value) {
  return Object.entries(value).flatMap(([feature, refs]) => toArray(refs).map((ac) => ({ feature, ac: String(ac).replace(/^AC[-\s]?(\d+)$/i, (_match, digits) => `AC${Number(digits)}`) })));
}
function needsDesktopChainWarning(node) {
  const tcFields = asRecord2(node.attrs?.tcFields);
  const chainType = String(tcFields["chain_type"] ?? "").trim().toLowerCase();
  if (chainType && VALID_CHAIN_TYPES.has(chainType) && chainType !== "desktop_chain" || chainType in DEPRECATED_CHAIN_TYPE_ALIASES) {
    return false;
  }
  const chainCoverage = String(tcFields["chain_coverage"] ?? "").trim().toLowerCase();
  if (parseChainCoverageStatus(chainCoverage) === "complete") {
    return false;
  }
  const text = `${node.title}
${String(node.attrs?.blockText ?? "")}`;
  if (!/(desktop|桌面|Tauri|IPC|React UI)/i.test(text)) {
    return false;
  }
  const checks = [
    /(React|UI|界面|页面)/i,
    /(Tauri|IPC)/i,
    /(Node sidecar|sidecar|JSON Lines)/i,
    /(core|engine|核心|引擎)/i,
    /(SQLite|report data|报告)/i
  ];
  return checks.some((check) => !check.test(text)) || /\bCLI\b|heimdall scan|纯函数/i.test(text) && checks.some((check) => !check.test(text));
}
function compareRegistryNumber(issues, registry, field, actual) {
  const expected = registry.attrs?.[field];
  if (typeof expected !== "number") {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry ${field} cannot be determined`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
    return;
  }
  if (expected !== actual) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry ${field}=${expected} does not match actual ${actual}`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
  }
}
function compareRegistryValue(issues, registry, batch, field, actual) {
  if (!(field in batch)) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? "")} ${field} cannot be determined`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
    return;
  }
  if (String(batch[field]) !== String(actual)) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? "")} ${field}=${String(batch[field])} does not match actual ${String(actual)}`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
  }
}
function compareRegistryArray(issues, registry, batch, field, actual) {
  if (!(field in batch)) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? "")} ${field} cannot be determined`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
    return;
  }
  const expected = toArray(batch[field]).map((value) => String(value));
  if (expected.slice().sort().join(",") !== actual.slice().sort().join(",")) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? "")} ${field} does not match actual file`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
  }
}
function compareRegistryAcCoverage(issues, registry, batch, actual) {
  if (!("ac_coverage" in batch)) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? "")} ac_coverage cannot be determined`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
    return;
  }
  if (normalizeAcCoverage(asRecord2(batch.ac_coverage)) !== normalizeAcCoverage(actual)) {
    issues.push(issue("E2E_REGISTRY_MISMATCH", `registry batch ${String(batch.batch_id ?? "")} ac_coverage does not match actual file`, registry.path, registry.line, { node: registry.uid, severity: "warning" }));
  }
}
function normalizeAcCoverage(value) {
  return flattenAcCoverage(value).map((reference) => `${reference.feature}:${reference.ac}`).sort().join(",");
}
function groupBy(values, key) {
  const result = /* @__PURE__ */ new Map();
  for (const value of values) {
    const groupKey = key(value);
    result.set(groupKey, [...result.get(groupKey) ?? [], value]);
  }
  return result;
}
function asRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
}
function isEmptyValue(value) {
  if (value === void 0 || value === null) {
    return true;
  }
  if (typeof value === "string") {
    return value.trim() === "";
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }
  return false;
}
function globToRegExp(pattern) {
  let source = "^";
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    const next = pattern[index + 1];
    const afterNext = pattern[index + 2];
    if (char === "*" && next === "*" && afterNext === "/") {
      source += "(?:.*/)?";
      index += 2;
    } else if (char === "*" && next === "*") {
      source += ".*";
      index += 1;
    } else if (char === "*") {
      source += "[^/]*";
    } else {
      source += char.replace(/[\\^$+?.()|[\]{}]/g, "\\$&");
    }
  }
  return new RegExp(`${source}$`);
}
function resolveQueryStartUid(graph, value) {
  if (value.includes(":")) {
    return value;
  }
  const matches = graph.nodes.filter((node) => node.code === value);
  if (matches.length === 1) {
    return matches[0].uid;
  }
  if (matches.length > 1) {
    const candidates = matches.map((node) => node.uid).sort();
    throw new Error(
      `Ambiguous artifact id "${value}": matches ${candidates.join(", ")}. Use a fully qualified uid (type:id), for example ${candidates[0]}`
    );
  }
  return value;
}
function normalizeDesignCode(value) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return "";
  }
  return basename6(raw, extname2(raw));
}
function toUid(type, code) {
  return `${type}:${code}`;
}
function edge(from, to, kind, source, sourcePath, sourceLine) {
  return { from, to, kind, source, sourcePath, sourceLine };
}
function issue(code, message, path, line, extra = {}) {
  return { code, severity: "error", message, path, line, ...extra };
}
function compareNode(left, right) {
  return left.uid.localeCompare(right.uid) || left.path.localeCompare(right.path) || left.line - right.line;
}
function compareEdge(left, right) {
  return left.from.localeCompare(right.from) || left.to.localeCompare(right.to) || left.kind.localeCompare(right.kind);
}
function mergeRecord(base, override) {
  return { ...base, ...override ?? {} };
}
function mergeArtifactTypes(base, override) {
  const result = { ...base };
  for (const [type, definition] of Object.entries(override ?? {})) {
    const aliases = [
      ...base[type]?.aliases ?? [],
      ...definition.aliases ?? []
    ].filter((alias, index, all) => all.indexOf(alias) === index);
    result[type] = {
      ...base[type] ?? {},
      ...definition,
      ...aliases.length > 0 ? { aliases } : {}
    };
  }
  return result;
}
function toArray(value) {
  if (Array.isArray(value)) {
    return value;
  }
  if (value === void 0 || value === null) {
    return [];
  }
  return [value];
}
function headingTitle(raw, code) {
  return raw.match(new RegExp(`^#\\s+${code}:\\s+(.+)$`, "m"))?.[1];
}
function titleNearCode(line, code) {
  const cells = line.split("|").map((cell) => cell.trim()).filter(Boolean);
  const index = cells.indexOf(code);
  if (index >= 0 && cells[index + 1]) {
    return cells[index + 1];
  }
  return line.split(code).at(1)?.replace(/^[:\s|-]+/, "").trim() || code;
}
function escapeMermaid(value) {
  return value.replace(/"/g, '\\"');
}
function discoverTargets(graph, options) {
  const limit = options?.limit === void 0 ? 20 : options.limit === 0 ? Infinity : options.limit;
  const targetTypes = getTargetArtifactTypes(options?.schema ?? DEFAULT_SCHEMA);
  const groups = /* @__PURE__ */ new Map();
  for (const t of targetTypes) {
    groups.set(t, []);
  }
  for (const node of graph.nodes) {
    if (targetTypes.includes(node.type)) {
      groups.get(node.type).push({ type: node.type, id: node.code });
    }
  }
  for (const [, group] of groups) {
    group.sort((a, b) => a.id.localeCompare(b.id));
  }
  const allItems = targetTypes.flatMap((type) => groups.get(type) ?? []);
  if (allItems.length <= limit) {
    return allItems;
  }
  const result = [];
  const indices = /* @__PURE__ */ new Map();
  for (const t of targetTypes) {
    indices.set(t, 0);
  }
  while (result.length < limit) {
    let added = false;
    for (const t of targetTypes) {
      const group = groups.get(t) ?? [];
      const idx = indices.get(t) ?? 0;
      if (idx < group.length && result.length < limit) {
        result.push(group[idx]);
        indices.set(t, idx + 1);
        added = true;
      }
    }
    if (!added) break;
  }
  return result;
}
function resolveArtifactContext(graph, opts) {
  const mode = opts.mode ?? "full";
  const maxPerCategory = opts.maxPerCategory ?? 20;
  const universalBaseline = opts.universalBaseline ?? true;
  const root = opts.root ?? graph.root;
  const selectedView = opts.view === void 0 || opts.view === "all" ? void 0 : filterGraphByView(graph, opts.view, opts.schema ?? DEFAULT_SCHEMA);
  if (selectedView) graph = selectedView.graph;
  const viewSelection = selectedView ? {
    view: opts.view,
    excluded: selectedView.excluded,
    partialSupersedes: selectedView.partialSupersedes
  } : void 0;
  const legacyCount = [opts.feature, opts.scenario, opts.decision, opts.design, opts.e2e_test].filter(Boolean).length;
  if (opts.target && legacyCount > 0) {
    return {
      schemaVersion: "1.0",
      target: { type: "", id: "", uid: "" },
      context: {},
      missing: ["\u4E92\u65A5\uFF1Atarget \u4E0E --feature/--scenario/--decision/--design/--e2e-test \u4E0D\u80FD\u540C\u65F6\u4F7F\u7528"],
      missingDetails: [{
        ref: [opts.target.type + ":" + opts.target.id, opts.feature, opts.scenario, opts.decision, opts.design, opts.e2e_test].filter(Boolean).join(", "),
        from: "cli-options",
        kind: "multiple-targets",
        message: "\u4E92\u65A5\uFF1Atarget \u4E0E --feature/--scenario/--decision/--design/--e2e-test \u4E0D\u80FD\u540C\u65F6\u4F7F\u7528",
        suggestedAction: "\u53EA\u6307\u5B9A\u4E00\u79CD target \u5F62\u5F0F"
      }],
      omitted: [],
      ...viewSelection ? { viewSelection } : {}
    };
  }
  if (legacyCount > 1) {
    return {
      schemaVersion: "1.0",
      target: { type: "", id: "", uid: "" },
      context: {},
      missing: ["Only one of --feature, --scenario, --decision, --design, or --e2e-test may be specified"],
      missingDetails: [{
        ref: [opts.feature, opts.scenario, opts.decision, opts.design, opts.e2e_test].filter(Boolean).join(", "),
        from: "cli-options",
        kind: "multiple-targets",
        message: "Only one of --feature, --scenario, --decision, --design, or --e2e-test may be specified",
        suggestedAction: "\u53EA\u6307\u5B9A\u4E00\u4E2A --feature/--scenario/--decision/--design/--e2e-test"
      }],
      omitted: [],
      ...viewSelection ? { viewSelection } : {}
    };
  }
  let targetType;
  let targetId;
  if (opts.target) {
    targetType = opts.target.type;
    targetId = opts.target.id;
  } else if (opts.feature) {
    targetType = "feature";
    targetId = opts.feature;
  } else if (opts.scenario) {
    targetType = "scenario";
    targetId = opts.scenario;
  } else if (opts.decision) {
    targetType = "decision";
    targetId = opts.decision;
  } else if (opts.design) {
    targetType = "design";
    targetId = opts.design;
  } else if (opts.e2e_test) {
    targetType = "e2e_test";
    targetId = opts.e2e_test;
  }
  if (!targetType || !targetId) {
    return {
      schemaVersion: "1.0",
      target: { type: "", id: "", uid: "" },
      context: {},
      missing: ["No target specified (use --feature, --scenario, --decision, --design, or --e2e-test)"],
      missingDetails: [{
        ref: "",
        from: "cli-options",
        kind: "target-not-found",
        message: "No target specified (use --feature, --scenario, --decision, --design, or --e2e-test)",
        suggestedAction: "\u521B\u5EFA\u6587\u4EF6\u6216\u68C0\u67E5 ID \u62FC\u5199"
      }],
      omitted: [],
      ...viewSelection ? { viewSelection } : {}
    };
  }
  const targetUid = toUid(targetType, targetId);
  const targetNode = graph.nodes.find((n) => n.uid === targetUid);
  if (!targetNode) {
    return {
      schemaVersion: "1.0",
      target: { type: targetType, id: targetId, uid: targetUid },
      context: {},
      missing: [`Target artifact ${targetUid} not found in graph`],
      missingDetails: [{
        ref: targetId,
        from: targetType,
        kind: "target-not-found",
        message: `Target artifact ${targetUid} not found in graph`,
        suggestedAction: "\u521B\u5EFA\u6587\u4EF6\u6216\u68C0\u67E5 ID \u62FC\u5199"
      }],
      omitted: [],
      ...viewSelection ? { viewSelection } : {}
    };
  }
  const related = /* @__PURE__ */ new Map();
  const missing = [];
  const missingDetails = [];
  for (const e of graph.edges) {
    if (e.from === targetUid) {
      const nodes = graph.nodes.filter((n) => n.uid === e.to);
      for (const n of nodes) {
        if (!related.has(n.uid)) {
          related.set(n.uid, { node: n, reason: `${e.kind} \u2192 ${n.uid}` });
        }
      }
      if (e.kind !== "external-reference" && !graph.nodes.some((n) => n.uid === e.to) && !related.has(e.to)) {
        const msg = `Unresolved reference from ${e.from}: ${e.to}`;
        if (!missing.includes(msg)) {
          missing.push(msg);
          missingDetails.push({
            ref: e.to,
            from: e.from,
            kind: "unresolved-outgoing",
            message: msg,
            suggestedAction: "\u6DFB\u52A0\u5F15\u7528\u6216\u5220\u9664\u60AC\u6302\u5F15\u7528"
          });
        }
      }
    }
    if (e.to === targetUid) {
      const nodes = graph.nodes.filter((n) => n.uid === e.from);
      for (const n of nodes) {
        if (!related.has(n.uid)) {
          related.set(n.uid, { node: n, reason: `${e.kind} \u2190 ${n.uid}` });
        }
      }
    }
  }
  const directUids = new Set(related.keys());
  for (const n of graph.nodes) {
    if (n.type !== "traceability-matrix-v2") continue;
    const attrs = n.attrs;
    if (attrs?.id === targetId && !related.has(n.uid)) {
      related.set(n.uid, { node: n, reason: `matrix row for ${targetId}` });
    }
  }
  const transitiveUids = /* @__PURE__ */ new Set();
  for (const [, { node }] of [...related]) {
    if (node.type !== "traceability-matrix-v2") continue;
    const attrs = node.attrs;
    if (!attrs?.layer || !attrs?.id) continue;
    const realUid = toUid(attrs.layer, attrs.id);
    if (realUid !== targetUid && !related.has(realUid)) {
      const realNode = graph.nodes.find((n) => n.uid === realUid);
      if (realNode) {
        related.set(realUid, { node: realNode, reason: `represented by ${node.uid}` });
        transitiveUids.add(realUid);
      }
    }
  }
  function tierFor(uid) {
    if (directUids.has(uid)) return "direct";
    const node = graph.nodes.find((n) => n.uid === uid);
    if (node?.type === "traceability-matrix-v2") return "matrix";
    if (transitiveUids.has(uid)) return "transitive";
    return "direct";
  }
  const pathMap = /* @__PURE__ */ new Map();
  if (universalBaseline) {
    for (const ap of ALWAYS_PRESENT_ITEMS) {
      const existing = pathMap.get(ap.path);
      if (existing) {
        if (!existing.reasons.includes(ap.reason)) existing.reasons.push(ap.reason);
      } else {
        pathMap.set(ap.path, { path: ap.path, reasons: [ap.reason], category: "baseline", required: true, tier: "baseline" });
      }
    }
    if (root) {
      for (const ap of ALWAYS_PRESENT_ITEMS) {
        const fullPath = join16(root, ap.path);
        let stat3;
        try {
          stat3 = statSync(fullPath);
        } catch {
          stat3 = null;
        }
        if (!stat3) {
          const msg = `Required baseline artifact not found: ${ap.path}`;
          if (!missing.includes(msg)) {
            missing.push(msg);
            missingDetails.push({
              ref: ap.path,
              from: "baseline",
              kind: "missing-baseline",
              message: msg,
              suggestedAction: `\u521B\u5EFA\u6587\u4EF6 ${ap.path} \u6216\u914D\u7F6E\u8DF3\u8FC7 universal baseline`
            });
          }
        } else if (!stat3.isFile()) {
          const msg = `Required baseline artifact is not a regular file: ${ap.path}`;
          if (!missing.includes(msg)) {
            missing.push(msg);
            missingDetails.push({
              ref: ap.path,
              from: "baseline",
              kind: "missing-baseline",
              message: msg,
              suggestedAction: `\u5C06 ${ap.path} \u4ECE\u76EE\u5F55\u6539\u4E3A\u6587\u4EF6\uFF0C\u6216\u914D\u7F6E\u8DF3\u8FC7 universal baseline`
            });
          }
        } else {
          try {
            accessSync(fullPath, fsConstants.R_OK);
          } catch {
            const msg = `Required baseline artifact is not readable: ${ap.path}`;
            if (!missing.includes(msg)) {
              missing.push(msg);
              missingDetails.push({
                ref: ap.path,
                from: "baseline",
                kind: "missing-baseline",
                message: msg,
                suggestedAction: `\u4FEE\u590D ${ap.path} \u7684\u6587\u4EF6\u6743\u9650\uFF0C\u6216\u914D\u7F6E\u8DF3\u8FC7 universal baseline`
              });
            }
          }
        }
      }
    } else {
      for (const ap of ALWAYS_PRESENT_ITEMS) {
        const msg = `Cannot verify baseline without root: ${ap.path}`;
        if (!missing.includes(msg)) {
          missing.push(msg);
          missingDetails.push({
            ref: ap.path,
            from: "baseline",
            kind: "missing-baseline",
            message: msg,
            suggestedAction: `\u4F20\u9012 root \u53C2\u6570\u6216\u914D\u7F6E\u8DF3\u8FC7 universal baseline`
          });
        }
      }
    }
  }
  pathMap.set(targetNode.path, {
    path: targetNode.path,
    reasons: [`${targetType}:${targetId}`],
    category: "target",
    required: true,
    tier: "target"
  });
  for (const [uid, { node, reason }] of related) {
    const category = CONTEXT_CATEGORIES[node.type] ?? node.type;
    const tier = tierFor(uid);
    const existing = pathMap.get(node.path);
    if (existing) {
      if (!existing.reasons.includes(reason)) existing.reasons.push(reason);
      if (existing.category !== "baseline") {
        existing.category = category;
        const existingTierIdx = TIER_ORDER.indexOf(existing.tier);
        const newTierIdx = TIER_ORDER.indexOf(tier);
        if (newTierIdx < existingTierIdx) existing.tier = tier;
      }
    } else {
      pathMap.set(node.path, { path: node.path, reasons: [reason], category, required: false, tier });
    }
  }
  const omitted = [];
  if (mode === "implementation") {
    const categoryCounts = /* @__PURE__ */ new Map();
    for (const [, entry] of pathMap) {
      if (entry.category === "baseline" || entry.category === "target") {
        categoryCounts.set(entry.category, (categoryCounts.get(entry.category) ?? 0) + 1);
      }
    }
    const categoryBuckets = /* @__PURE__ */ new Map();
    for (const [path, entry] of pathMap) {
      if (entry.category === "baseline" || entry.category === "target") continue;
      const cat = entry.category;
      if (!categoryBuckets.has(cat)) categoryBuckets.set(cat, []);
      categoryBuckets.get(cat).push({ entry, uid: path });
    }
    for (const [cat, bucket] of categoryBuckets) {
      bucket.sort((a, b) => {
        const tierDiff = TIER_ORDER.indexOf(a.entry.tier) - TIER_ORDER.indexOf(b.entry.tier);
        if (tierDiff !== 0) return tierDiff;
        return a.entry.path < b.entry.path ? -1 : a.entry.path > b.entry.path ? 1 : 0;
      });
      const limit = maxPerCategory;
      if (bucket.length > limit) {
        for (let i = limit; i < bucket.length; i++) {
          const entry = bucket[i].entry;
          pathMap.delete(bucket[i].uid);
          omitted.push({
            path: entry.path,
            reason: entry.reasons.join("; "),
            required: false,
            tier: entry.tier,
            reasons: [...entry.reasons]
          });
        }
        categoryCounts.set(cat, limit);
      }
    }
  }
  omitted.sort((a, b) => {
    const tierDiff = TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier);
    if (tierDiff !== 0) return tierDiff;
    return a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
  });
  const context = {};
  for (const [, entry] of pathMap) {
    const category = entry.category;
    if (!context[category]) context[category] = [];
    context[category].push({
      path: entry.path,
      reason: entry.reasons.join("; "),
      required: entry.required,
      tier: entry.tier,
      reasons: [...entry.reasons]
    });
  }
  for (const key of Object.keys(context)) {
    context[key].sort((a, b) => {
      const tierDiff = TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier);
      if (tierDiff !== 0) return tierDiff;
      return a.path < b.path ? -1 : a.path > b.path ? 1 : a.reason < b.reason ? -1 : a.reason > b.reason ? 1 : 0;
    });
  }
  return {
    schemaVersion: "1.0",
    target: {
      type: targetType,
      id: targetId,
      uid: targetUid,
      title: targetNode.title,
      sourcePath: targetNode.path,
      status: targetNode.status
    },
    context,
    missing,
    missingDetails,
    omitted,
    baselinePolicy: universalBaseline,
    ...viewSelection ? { viewSelection } : {}
  };
}
function formatContextMarkdown(manifest) {
  const lines = [];
  lines.push(`# Implementation Context: ${manifest.target.type}:${manifest.target.id}`);
  lines.push("");
  const hasTiers = manifest.schemaVersion === "1.0";
  if (hasTiers) {
    const tierLabels = {
      baseline: "Baseline \u5FC5\u8BFB",
      direct: "Direct context",
      matrix: "Matrix context",
      transitive: "Transitive / tests",
      target: "Target"
    };
    const tierGroups = /* @__PURE__ */ new Map();
    for (const items of Object.values(manifest.context)) {
      for (const item of items) {
        const tier = item.tier ?? (item.required ? "baseline" : "direct");
        if (!tierGroups.has(tier)) tierGroups.set(tier, []);
        tierGroups.get(tier).push(item);
      }
    }
    const emitOrder = ["baseline", "target", "direct", "matrix", "transitive"];
    for (const tier of emitOrder) {
      const items = tierGroups.get(tier);
      if (!items || items.length === 0) continue;
      lines.push(`## ${tierLabels[tier] ?? tier}`);
      const seen = /* @__PURE__ */ new Set();
      for (const item of items) {
        const key = `${tier}:${item.path}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const req = item.required ? "[\u5FC5\u8BFB] " : "";
        lines.push(`- \`${item.path}\` \u2014 ${req}${item.reason}`);
      }
      lines.push("");
    }
  } else {
    for (const [category, items] of Object.entries(manifest.context)) {
      lines.push(`## ${category}`);
      for (const item of items) {
        const req = item.required ? "[\u5FC5\u8BFB] " : "";
        lines.push(`- \`${item.path}\` \u2014 ${req}${item.reason}`);
      }
      lines.push("");
    }
  }
  if (manifest.omitted && manifest.omitted.length > 0) {
    lines.push("## Omitted");
    for (const item of manifest.omitted) {
      const tierLabel = item.tier ? ` (${item.tier})` : "";
      lines.push(`- \`${item.path}\` \u2014 ${item.reason}${tierLabel}`);
    }
    lines.push("");
  }
  if (manifest.missing.length > 0) {
    lines.push("## Missing");
    for (const m of manifest.missing) {
      lines.push(`- ${m}`);
    }
    lines.push("");
  }
  if (manifest.viewSelection) {
    lines.push(`## Time view: ${manifest.viewSelection.view}`);
    lines.push("");
    for (const item of manifest.viewSelection.excluded) {
      lines.push(`- Excluded \`${item.uid}\` (${item.bucket}; ${item.basis})`);
    }
    for (const item of manifest.viewSelection.partialSupersedes) {
      lines.push(`- \`${item.targetUid}\`: sections ${item.sections.map((section) => `\`${section}\``).join(", ")} are superseded by \`${item.supersededBy}\` (${item.sourcePath}:${item.sourceLine})`);
    }
    lines.push("");
  }
  return lines.join("\n");
}
var configDiagnosticsBySchema, SAFE_FRONTMATTER_LANGS, DISABLED_FRONTMATTER_ENGINE, SAFE_FRONTMATTER_OPTIONS, DEFAULT_ALLOWED_EDGES, TARGET_ARTIFACT_TYPES, NON_TARGET_ROLES, DEFAULT_SCHEMA, SPECIALIZED_PARSER_TYPES, EMPTY_RELATION_FIELD_VALUES, VALID_TC_STATUSES, VALID_CHAIN_TYPES, DEPRECATED_CHAIN_TYPE_ALIASES, CONTEXT_CATEGORIES, TIER_ORDER;
var init_index = __esm({
  "src/index.ts"() {
    "use strict";
    init_packet_constants();
    init_packet_validator();
    init_glob_matcher();
    init_file_walker();
    init_doctor();
    init_doctor();
    init_packet_constants();
    init_target_selector();
    init_impact();
    init_coverage();
    init_packet_assembler();
    init_packet_audit();
    init_packet_validator();
    init_packet_prompt();
    init_packet_prompt_validator();
    init_versioned_traceability();
    init_cli_resolver();
    init_git_changes();
    init_git_hook_path();
    init_hook_installer();
    init_inbox();
    init_professional_conclusion();
    init_review_result_validator();
    init_contract_kernel();
    init_restructure();
    init_restructure_file_set();
    init_restructure_software();
    init_bidirectional_alignment();
    init_profile_pack_registry();
    init_semantic_change_triage();
    configDiagnosticsBySchema = /* @__PURE__ */ new WeakMap();
    SAFE_FRONTMATTER_LANGS = /* @__PURE__ */ new Set(["", "yaml", "yml", "json"]);
    DISABLED_FRONTMATTER_ENGINE = {
      parse() {
        throw new Error("Executable frontmatter engines (js/javascript/coffee) are disabled");
      },
      stringify() {
        throw new Error("Executable frontmatter engines (js/javascript/coffee) are disabled");
      }
    };
    SAFE_FRONTMATTER_OPTIONS = {
      engines: {
        yaml: {
          parse: (str) => yaml5.load(str) ?? {},
          stringify: (data) => yaml5.dump(data)
        },
        json: {
          parse: (str) => JSON.parse(str) ?? {},
          stringify: (data) => JSON.stringify(data, null, 2)
        },
        js: DISABLED_FRONTMATTER_ENGINE,
        javascript: DISABLED_FRONTMATTER_ENGINE,
        coffee: DISABLED_FRONTMATTER_ENGINE,
        coffeescript: DISABLED_FRONTMATTER_ENGINE,
        cson: DISABLED_FRONTMATTER_ENGINE
      }
    };
    DEFAULT_ALLOWED_EDGES = [
      edgeRule("feature", "scenario", "covers"),
      edgeRule("feature", "decision", "references"),
      edgeRule("feature", "feature", "depends_on"),
      edgeRule("feature", "design", "references"),
      edgeRule("scenario", "feature", "references"),
      edgeRule("scenario", "decision", "references"),
      edgeRule("scenario", "entity", "references"),
      edgeRule("entity", "decision", "references"),
      edgeRule("decision", "feature", "references"),
      edgeRule("decision", "scenario", "references"),
      edgeRule("design", "feature", "references"),
      edgeRule("design", "scenario", "references"),
      edgeRule("design", "decision", "references"),
      edgeRule("design", "entity", "references"),
      edgeRule("test", "feature", "verifies"),
      edgeRule("test", "scenario", "verifies"),
      edgeRule("test", "decision", "verifies"),
      edgeRule("test", "entity", "verifies"),
      edgeRule("implementation", "feature", "implements"),
      edgeRule("implementation", "scenario", "implements"),
      edgeRule("implementation", "decision", "implements"),
      edgeRule("implementation", "entity", "implements"),
      edgeRule("e2e_test", "scenario", "verifies"),
      edgeRule("e2e_test", "feature", "verifies"),
      edgeRule("e2e_test", "decision", "references"),
      edgeRule("e2e_test", "entity", "references"),
      edgeRule("rule-golden-cases", "design", "references"),
      edgeRule("traceability-matrix-v2", "traceability-matrix-v2", "references"),
      edgeRule("traceability-matrix-v2", "traceability-matrix-v2", "covers"),
      edgeRule("traceability-matrix-v2", "resolve", "references"),
      edgeRule("traceability-matrix-v2", "resolve", "covers"),
      ...["feature", "scenario", "decision", "design", "entity", "test", "e2e_test"].flatMap((to) => [
        edgeRule("traceability-matrix-v2", to, "references"),
        edgeRule("traceability-matrix-v2", to, "covers")
      ])
    ];
    TARGET_ARTIFACT_TYPES = VALID_PACKET_TARGET_TYPES;
    NON_TARGET_ROLES = ["context", "candidate", "not-recommended"];
    DEFAULT_SCHEMA = {
      types: {
        decision: { paths: ["artifacts/decisions/**/*.md"], displayName: "\u51B3\u7B56\u6587\u6863", role: "decision", layer: "decision", aliases: ["decisions", "adr"] },
        entity: { paths: ["artifacts/entities/entity-registry.md"], displayName: "\u5B9E\u4F53\u6CE8\u518C\u8868", role: "context", layer: "domain", aliases: ["entity-registry"] },
        feature: { paths: ["artifacts/prd/features/**/*.md"], displayName: "\u529F\u80FD\u7279\u6027", role: "feature", layer: "prd", aliases: ["prd-feature", "prd_features"] },
        scenario: { paths: ["artifacts/scenarios/**/*.md"], displayName: "\u573A\u666F\u5267\u672C", role: "scenario", layer: "scenario", aliases: ["scenarios", "scenario-script"] },
        design: { paths: ["artifacts/design/**/*.md"], displayName: "\u8BBE\u8BA1\u89C4\u683C", role: "design", layer: "design", aliases: ["design-spec", "design_docs"] },
        test: { paths: ["heimdall/packages/**/*.test.ts"], displayName: "\u4EE3\u7801\u6CE8\u91CA\u8FFD\u6EAF", role: "context", layer: "implementation", aliases: ["code-test", "code-trace", "unit-test"] },
        e2e_test: { paths: ["artifacts/tests/e2e/*.md"], displayName: "E2E \u6D4B\u8BD5\u89C4\u683C", role: "e2e_test", layer: "verification", aliases: ["e2e-test", "e2e_tests", "tc"] },
        e2e_registry: { paths: ["artifacts/tests/e2e/e2e-test-registry.json"], displayName: "E2E \u6D4B\u8BD5\u6CE8\u518C\u8868", role: "context", layer: "verification", aliases: ["e2e-registry"] },
        "rule-golden-cases": { paths: ["artifacts/tests/rule-golden-cases.md"], displayName: "\u89C4\u5219\u9EC4\u91D1\u6D4B\u8BD5\u7528\u4F8B", role: "context", layer: "verification", aliases: ["rule_golden_cases"] },
        "test-strategy": { paths: ["artifacts/design/test-strategy.md"], displayName: "\u6D4B\u8BD5\u7B56\u7565", role: "context", layer: "verification", aliases: ["test_strategy"] },
        "traceability-matrix-v2": { paths: ["artifacts/traceability-matrix-v2.md"], displayName: "\u8FFD\u6EAF\u77E9\u9635 v2", role: "context", layer: "traceability", aliases: ["traceability_matrix_v2"] }
      },
      idPatterns: {
        decision: "^D-[A-Z]+-\\d+$",
        entity: "^E-\\d{3,}$",
        feature: "^[A-Z]{1,4}\\d+$",
        scenario: "^S-\\d+[a-z]?$",
        design: "^[A-Za-z0-9._-]+$",
        test: "^.+\\.test\\.ts$",
        e2e_test: "^.+:(TC-\\d+[a-z]?|FILE)$",
        e2e_registry: "^e2e-test-registry$",
        "rule-golden-cases": "^[A-Z]+-\\d{3}:(pass|fail|edge)$",
        "test-strategy": "^(unit|integration|e2e|desktop_chain|rule|contract)$",
        "traceability-matrix-v2": "^.+$"
      },
      relationFields: {
        feature: ["scenarios", "decisions", "depends_on", "design_docs"],
        scenario: ["\u5173\u8054\u529F\u80FD", "\u5173\u8054\u51B3\u7B56", "\u5173\u8054\u5B9E\u4F53"],
        design: ["related_features", "related_scenarios", "related_decisions"],
        test: ["@scenario", "@feature", "@entity", "@decision"],
        e2e_test: ["test_batch", "scope", "ac_coverage", "related_scenarios", "related_decisions", "related_entities", "\u8986\u76D6\u573A\u666F", "\u8986\u76D6\u529F\u80FD"],
        e2e_registry: ["batches"]
      },
      allowedEdges: DEFAULT_ALLOWED_EDGES,
      forbiddenEdges: [{ from: "scenario", to: "entity", kind: "references" }],
      statuses: ["planned", "active", "done", "deprecated"],
      idRanges: {},
      e2e: {
        report_uncovered_scenarios: true,
        report_uncovered_features: true,
        runners: []
      }
    };
    SPECIALIZED_PARSER_TYPES = /* @__PURE__ */ new Set([
      "feature",
      "scenario",
      "entity",
      "decision",
      "test",
      "design",
      "e2e_test",
      "e2e_registry",
      "rule-golden-cases",
      "test-strategy",
      "traceability-matrix-v2",
      "traceability-version-lock",
      "interface_contracts",
      "data_contracts",
      "application_state_machines",
      "error_model",
      "domain-glossary",
      "bounded-context-map",
      "domain-invariants",
      "generation-packet-spec",
      "report-contracts",
      "verification-fixtures",
      "ui-flow-contracts",
      "non-functional-budgets",
      "implementation-blueprint"
    ]);
    EMPTY_RELATION_FIELD_VALUES = /* @__PURE__ */ new Set(["\u65E0", "none", "n/a", "-"]);
    VALID_TC_STATUSES = /* @__PURE__ */ new Set(["created", "automated", "verified", "waived"]);
    VALID_CHAIN_TYPES = /* @__PURE__ */ new Set([
      "desktop_chain",
      "mock_playwright",
      "core_e2e",
      "cli_e2e",
      "ui_sidecar_bridge",
      "partial_sidecar",
      "partial_rust"
    ]);
    DEPRECATED_CHAIN_TYPE_ALIASES = {
      core_only: "core_e2e",
      frontend_only: "mock_playwright"
    };
    CONTEXT_CATEGORIES = {
      feature: "prd",
      scenario: "scenario",
      decision: "decision",
      design: "design",
      entity: "entity",
      "interface_contracts": "contract",
      "data_contracts": "contract",
      "application_state_machines": "contract",
      "error_model": "contract",
      "report-contracts": "contract",
      "ui-flow-contracts": "contract",
      "non-functional-budgets": "contract",
      "domain-glossary": "domain",
      "bounded-context-map": "domain",
      "domain-invariants": "domain",
      "generation-packet-spec": "domain",
      "rule-golden-cases": "verification",
      "test-strategy": "verification",
      "verification-fixtures": "verification",
      "implementation-blueprint": "blueprint",
      "traceability-matrix-v2": "matrix"
    };
    TIER_ORDER = ["baseline", "target", "direct", "matrix", "transitive"];
  }
});

// src/packet-prompt-audit.ts
import { mkdir as mkdir7, writeFile as writeFile5 } from "fs/promises";
import { join as join17 } from "path";
function promptFilename(target) {
  return `prompt-${target.type}-${target.id}.md`;
}
async function auditSinglePromptTarget(target, graph, options) {
  const entry = {
    type: target.type,
    id: target.id,
    ok: true,
    length: 0,
    issues: []
  };
  try {
    const manifest = resolveArtifactContext(graph, {
      target: { type: target.type, id: target.id },
      mode: "implementation",
      root: options.root,
      universalBaseline: options.universalBaseline
    });
    if (manifest.missing.length > 0) {
      entry.ok = false;
      for (const m of manifest.missing) {
        entry.issues.push({ code: "MISSING", message: `\u7F3A\u5931\u5236\u54C1: ${m}`, severity: "error" });
      }
      return entry;
    }
    const packet = assemblePacket(manifest, { mode: "implementation" });
    const promptResult = renderPacketPrompt(packet, {
      maxChars: options.maxChars ?? DEFAULT_MAX_CHARS,
      root: options.root
    });
    if (typeof promptResult === "object" && "ok" in promptResult && !promptResult.ok) {
      const e = promptResult;
      entry.ok = false;
      entry.issues.push({
        code: "RENDER",
        message: `${e.reason}\u3002\u5B9E\u9645\u957F\u5EA6 ${e.actualLength}\uFF0C\u6700\u5C0F\u9700\u8981 ${e.minRequired} \u5B57\u7B26`,
        severity: "error"
      });
      return entry;
    }
    const prompt = promptResult;
    entry.length = prompt.length;
    const validation = validatePacketPrompt(prompt);
    for (const issue2 of validation.issues) {
      entry.issues.push({ code: issue2.code, message: issue2.message, severity: issue2.severity });
      if (issue2.severity === "error") {
        entry.ok = false;
      }
    }
    if (options.outDir) {
      const filename = promptFilename(target);
      const outPath = join17(options.outDir, filename);
      await writeFile5(outPath, prompt, "utf-8");
      entry.outputPath = outPath;
    }
  } catch (error) {
    entry.ok = false;
    entry.issues.push({
      code: "INTERNAL",
      message: error.message,
      severity: "error"
    });
  }
  return entry;
}
function renderPromptAuditSummaryMarkdown(summary) {
  const lines = [];
  lines.push("# Packet Prompt Audit Summary");
  lines.push("");
  lines.push(`> schemaVersion: ${summary.schemaVersion} | generatedAt: ${summary.generatedAt}`);
  lines.push(`> maxChars: ${summary.maxChars}`);
  lines.push("");
  lines.push("| \u6307\u6807 | \u6570\u503C |");
  lines.push("|---|---|");
  lines.push(`| \u603B\u8BA1 | ${summary.total} |`);
  lines.push(`| \u901A\u8FC7 | ${summary.passed} |`);
  lines.push(`| \u5931\u8D25 | ${summary.failed} |`);
  lines.push(`| \u8B66\u544A | ${summary.warnings} |`);
  if (summary.totalOmitted !== void 0) {
    lines.push(`| \u7701\u7565 | ${summary.totalOmitted} |`);
  }
  lines.push("");
  if (summary.countsByType) {
    lines.push("## \u6309\u7C7B\u578B\u7EDF\u8BA1");
    lines.push("");
    lines.push("| \u7C7B\u578B | \u603B\u8BA1 | \u901A\u8FC7 | \u5931\u8D25 |");
    lines.push("|------|------|------|------|");
    for (const [t, c] of Object.entries(summary.countsByType)) {
      lines.push(`| ${t} | ${c.total} | ${c.passed} | ${c.failed} |`);
    }
    lines.push("");
  }
  const isCompact = summary.totalOmitted !== void 0 && summary.totalOmitted > 0;
  const displayTargets = isCompact ? summary.targets.filter((t) => !t.ok) : summary.targets;
  lines.push("## Targets");
  lines.push("");
  if (isCompact && displayTargets.length === 0) {
    lines.push("\uFF08\u5168\u90E8\u901A\u8FC7\uFF0C\u65E0\u5931\u8D25 target\uFF09");
  }
  for (const t of displayTargets) {
    const icon = t.ok ? "PASS" : "FAIL";
    const issueStr = t.issues.length > 0 ? ` (${t.issues.length} issues)` : "";
    lines.push(`- [${icon}] \`${t.type}:${t.id}\` \u2014 length=${t.length}${issueStr}`);
    if (t.outputPath) lines.push(`  -> ${t.outputPath}`);
    for (const issue2 of t.issues) {
      const sev = issue2.severity === "error" ? "ERROR" : "WARN";
      lines.push(`  - [${sev}] ${issue2.code}: ${issue2.message}`);
    }
  }
  lines.push("");
  return lines.join("\n");
}
function computeCountsByType(entries) {
  const result = {};
  for (const e of entries) {
    if (!result[e.type]) {
      result[e.type] = { total: 0, passed: 0, failed: 0 };
    }
    result[e.type].total++;
    if (e.ok) result[e.type].passed++;
    else result[e.type].failed++;
  }
  return result;
}
async function auditPromptBatch(root, targets, options, graph) {
  const resolvedGraph = graph ?? await scanArtifacts(root);
  if (options.outDir) {
    await mkdir7(options.outDir, { recursive: true });
  }
  const entries = [];
  for (const target of targets) {
    const singleOptions = options.summaryOnly ? { ...options, outDir: void 0 } : options;
    const entry = await auditSinglePromptTarget(target, resolvedGraph, singleOptions);
    entries.push(entry);
  }
  const passed = entries.filter((e) => e.ok).length;
  const failed = entries.filter((e) => !e.ok).length;
  const warnings = entries.reduce((sum, e) => sum + e.issues.filter((i) => i.severity === "warning").length, 0);
  const countsByType = computeCountsByType(entries);
  const isCompact = options.summaryDetail === "compact";
  const summaryTargets = isCompact ? entries.filter((e) => !e.ok) : entries;
  const totalOmitted = isCompact ? entries.filter((e) => e.ok).length : 0;
  const summary = {
    schemaVersion: "1.1",
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    total: entries.length,
    passed,
    failed,
    warnings,
    countsByType,
    totalOmitted,
    sourceTargetsPath: options.sourceTargetsPath,
    maxChars: options.maxChars ?? DEFAULT_MAX_CHARS,
    targets: summaryTargets
  };
  if (options.outDir) {
    await mkdir7(options.outDir, { recursive: true });
    const jsonPath = join17(options.outDir, "prompt-audit-summary.json");
    await writeFile5(jsonPath, JSON.stringify(summary, null, 2) + "\n", "utf-8");
    const mdPath = join17(options.outDir, "prompt-audit-summary.md");
    await writeFile5(mdPath, renderPromptAuditSummaryMarkdown(summary), "utf-8");
  }
  return summary;
}
async function discoverAndAuditPromptBatch(root, options) {
  const config = await loadConfig(root);
  const graph = await scanArtifacts(root, config);
  const discovered = discoverTargets(graph, { limit: options.limit, schema: config });
  const targets = discovered.map((d) => ({
    type: d.type,
    id: d.id
  }));
  const effectiveBaseline = options.universalBaseline ?? config.context?.universal_baseline;
  return auditPromptBatch(root, targets, {
    root,
    outDir: options.outDir,
    format: options.format,
    maxChars: options.maxChars,
    summaryOnly: options.summaryOnly,
    summaryDetail: options.summaryDetail,
    universalBaseline: effectiveBaseline
  }, graph);
}
var init_packet_prompt_audit = __esm({
  "src/packet-prompt-audit.ts"() {
    "use strict";
    init_index();
    init_packet_prompt();
    init_packet_prompt_validator();
    init_packet_audit();
  }
});

// src/refactor-id.ts
var refactor_id_exports = {};
__export(refactor_id_exports, {
  refactorId: () => refactorId,
  renderRefactorIdMarkdown: () => renderRefactorIdMarkdown
});
import { chmod as chmod2, readFile as readFile10, rename as rename3, rm, readdir as readdir6, stat as stat2, writeFile as writeFile6 } from "fs/promises";
import { randomBytes } from "crypto";
import { basename as basename7, dirname as dirname11, join as join18, relative as relative9 } from "path";
import yaml6 from "js-yaml";
function escapeRegExp2(value) {
  return value.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
}
function idTokenPattern(id) {
  return new RegExp(`(?<![\\w-])${escapeRegExp2(id)}(?![\\w-])`, "g");
}
function replaceIdToken(text, oldId, newId) {
  return text.replace(idTokenPattern(oldId), newId);
}
function containsIdToken(text, id) {
  return idTokenPattern(id).test(text);
}
function lineEndingOf(line) {
  if (line.endsWith("\r\n")) return "\r\n";
  if (line.endsWith("\n")) return "\n";
  if (line.endsWith("\r")) return "\r";
  return "";
}
function splitLinesPreserveEndings(text) {
  const lines = [];
  const length = text.length;
  let index = 0;
  while (index < length) {
    let cursor = index;
    while (cursor < length && text[cursor] !== "\r" && text[cursor] !== "\n") cursor += 1;
    let end = cursor;
    if (cursor < length) {
      end = text[cursor] === "\r" && text[cursor + 1] === "\n" ? cursor + 2 : cursor + 1;
    }
    lines.push(text.slice(index, end));
    index = end;
    if (cursor >= length) break;
  }
  return lines;
}
function sortEdges(edges) {
  return edges.map((edge2) => ({ from: edge2.from, to: edge2.to, kind: edge2.kind, source: edge2.source, sourcePath: edge2.sourcePath, sourceLine: edge2.sourceLine })).sort((a, b) => a.sourcePath.localeCompare(b.sourcePath) || a.sourceLine - b.sourceLine || a.from.localeCompare(b.from) || a.kind.localeCompare(b.kind));
}
function frontmatterRelationFields(type, config) {
  const fields = /* @__PURE__ */ new Set();
  const declared = config.relationFields?.[type];
  if (declared) {
    for (const field of declared) {
      if (!field.startsWith("@")) fields.add(field);
    }
  }
  if (type === "feature") {
    for (const field of ["scenarios", "decisions", "depends_on", "design_docs"]) fields.add(field);
  }
  if (type === "decision") {
    for (const field of ["related_features", "related_scenarios"]) fields.add(field);
  }
  if (type === "design") {
    for (const field of ["related_features", "related_scenarios", "related_decisions"]) fields.add(field);
  }
  if (!declared) {
    fields.add("related_*");
  }
  return fields;
}
function fieldWhitelisted(fieldName, whitelist) {
  if (whitelist.has(fieldName)) return true;
  if (whitelist.has("related_*") && fieldName.startsWith("related_")) return true;
  return false;
}
function findFrontmatterBlock(lines) {
  if (lines[0]?.trim() !== "---") return null;
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === "---") {
      return { startLine: 0, endLine: index, text: lines.slice(1, index).join("\n") };
    }
  }
  return null;
}
function artifactTypeOfPath(path, config) {
  for (const [type, definition] of Object.entries(config.types)) {
    for (const pattern of definition.paths) {
      if (globLikeMatch(pattern, path)) return type;
    }
  }
  return null;
}
function globLikeMatch(pattern, path) {
  const regex = pattern.split("/").map((segment) => {
    if (segment === "**") return "<<DOUBLESTAR>>";
    return segment.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]");
  }).join("/");
  const flattened = regex.replace(/<<DOUBLESTAR>>\//g, "(?:[^/]+/)*").replace(/\/<<DOUBLESTAR>>/g, "(?:/[^/]+)*").replace(/<<DOUBLESTAR>>/g, ".*");
  return new RegExp(`^${flattened}$`).test(path);
}
function planFrontmatterEdits(path, raw, fileType, oldId, newId, config, isOwnFile) {
  const lines = raw.split(/\r?\n/);
  const block = findFrontmatterBlock(lines);
  if (!block) return [];
  let data;
  try {
    const loaded = yaml6.load(block.text);
    if (typeof loaded !== "object" || loaded === null || Array.isArray(loaded)) return [];
    data = loaded;
  } catch {
    return [];
  }
  const whitelist = frontmatterRelationFields(fileType, config);
  const edits = [];
  let currentField = null;
  let inEligibleField = false;
  const eligibleByValue = /* @__PURE__ */ new Set();
  for (const [fieldName, fieldValue] of Object.entries(data)) {
    if (fieldName === "title" || fieldName === "status") continue;
    if (fieldName === "id") continue;
    if (!fieldWhitelisted(fieldName, whitelist)) continue;
    const serialized = JSON.stringify(fieldValue ?? null);
    if (containsIdToken(serialized.replace(/\\u/g, "u"), oldId) || serialized.includes(`"${oldId}"`)) {
      eligibleByValue.add(fieldName);
    }
  }
  for (let index = block.startLine + 1; index < block.endLine; index += 1) {
    const line = lines[index];
    const topLevel = /^([A-Za-z_][\w-]*):(.*)$/.exec(line);
    if (topLevel) {
      currentField = topLevel[1];
      const valueText = topLevel[2];
      if (currentField === "id" && isOwnFile && valueText.trim().replace(/^["']|["']$/g, "") === oldId) {
        const newLine = line.replace(valueText, ` ${newId}`);
        edits.push({ path, line: index + 1, oldLine: line, newLine, kind: "frontmatter-id" });
        inEligibleField = false;
        continue;
      }
      inEligibleField = currentField !== null && eligibleByValue.has(currentField);
      if (inEligibleField && containsIdToken(valueText, oldId)) {
        edits.push({ path, line: index + 1, oldLine: line, newLine: replaceIdToken(line, oldId, newId), kind: "frontmatter-relation" });
      }
      continue;
    }
    if (!inEligibleField || currentField === null) continue;
    if (/^\S/.test(line)) {
      inEligibleField = false;
      currentField = null;
      continue;
    }
    if (!containsIdToken(line, oldId)) continue;
    if (currentField === "ac_coverage") {
      const keyMatch = /^(\s+)([^:\s]+)(\s*[:：].*)$/.exec(line);
      if (keyMatch && keyMatch[2] === oldId) {
        edits.push({ path, line: index + 1, oldLine: line, newLine: `${keyMatch[1]}${newId}${keyMatch[3]}`, kind: "frontmatter-relation" });
      }
      continue;
    }
    edits.push({ path, line: index + 1, oldLine: line, newLine: replaceIdToken(line, oldId, newId), kind: "frontmatter-relation" });
  }
  return edits;
}
function planE2eBlockEdits(path, raw, oldId, newId) {
  const lines = raw.split(/\r?\n/);
  const edits = [];
  let tcHeadingIndex = -1;
  lines.forEach((line, index) => {
    if (/^#{2,3}\s+TC-\d+[a-z]?\s*[:：]?\s*/.test(line)) {
      tcHeadingIndex = index;
      return;
    }
    if (tcHeadingIndex < 0) return;
    const field = /^\*\*(覆盖场景|覆盖功能)\*\*\s*[:：]\s*(.*)$/.exec(line);
    if (field && containsIdToken(line, oldId)) {
      edits.push({ path, line: index + 1, oldLine: line, newLine: replaceIdToken(line, oldId, newId), kind: "markdown-relation" });
    }
  });
  return edits;
}
async function walkTextFiles(root) {
  const found = [];
  async function visit(dir) {
    const entries = await readdir6(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".") && PROSE_SCAN_SKIP_DIRS.has(entry.name)) continue;
      if (PROSE_SCAN_SKIP_DIRS.has(entry.name)) continue;
      const full = join18(dir, entry.name);
      if (entry.isDirectory()) {
        await visit(full);
      } else if (entry.isFile()) {
        const ext = entry.name.includes(".") ? `.${entry.name.split(".").slice(-1)[0]}` : "";
        if (TEXT_EXTENSIONS2.has(ext.toLowerCase())) {
          found.push(relative9(root, full).replace(/\\/g, "/"));
        }
      }
    }
  }
  await visit(root);
  return found.sort();
}
async function computeLockImpact(root, type, oldId) {
  const lockPath = join18(root, VERSION_LOCK_PATH);
  const impact = {
    lockPath: VERSION_LOCK_PATH,
    affectedImplementationLocks: [],
    affectedRelationLocks: [],
    suggestion: "artifact-graph version-lock refresh --root . --changed-only --worktree"
  };
  let raw;
  try {
    raw = await readFile10(lockPath, "utf-8");
  } catch {
    return impact;
  }
  let lockFile;
  try {
    lockFile = JSON.parse(raw);
  } catch {
    return impact;
  }
  for (const lock of lockFile.locks ?? []) {
    if (lock.artifact && lock.artifact.type === type && lock.artifact.id === oldId) {
      impact.affectedImplementationLocks.push(lock.edgeId);
    }
  }
  for (const relation of lockFile.artifactRelations ?? []) {
    const endpoints = [relation.source, relation.target];
    if (endpoints.some((endpoint) => endpoint && endpoint.type === type && endpoint.id === oldId)) {
      impact.affectedRelationLocks.push(relation.edgeId);
    }
  }
  impact.affectedImplementationLocks.sort();
  impact.affectedRelationLocks.sort();
  return impact;
}
async function refactorId(options) {
  const root = options.root;
  const fail = (code, message, details) => ({
    ok: false,
    error: { code, message, ...details !== void 0 ? { details } : {} }
  });
  const colonIndex = options.from.indexOf(":");
  const config = await loadConfig(root);
  if (colonIndex <= 0) {
    const graph2 = await scanArtifacts(root, config);
    const candidates = graph2.nodes.filter((node) => node.code === options.from).map((node) => `${node.type}:${node.code}`);
    if (candidates.length === 0) {
      return fail("TARGET_MISSING", `\u65E7\u6807\u8BC6 "${options.from}" \u4E0D\u5B58\u5728\uFF1B--from \u5FC5\u987B\u4F7F\u7528\u7CBE\u786E type:id \u5F62\u5F0F`);
    }
    return fail("BARE_ID_AMBIGUOUS", `--from \u5FC5\u987B\u4F7F\u7528\u7CBE\u786E type:id \u5F62\u5F0F\uFF1B\u88F8\u7F16\u53F7 "${options.from}" \u5019\u9009\uFF1A${candidates.join(", ")}`, { candidates });
  }
  const typeToken = options.from.slice(0, colonIndex);
  const oldId = options.from.slice(colonIndex + 1);
  const resolvedType = resolveArtifactTypeName(config, typeToken);
  if (!resolvedType) {
    return fail("UNKNOWN_TYPE", `\u672A\u77E5\u5236\u54C1\u7C7B\u578B "${typeToken}"`);
  }
  if (!oldId) {
    return fail("TARGET_MISSING", `--from \u7F3A\u5C11 ID \u90E8\u5206\uFF1A${options.from}`);
  }
  if (resolvedType !== "feature" && resolvedType !== "decision" && resolvedType !== "scenario") {
    return fail(
      "UNSUPPORTED_RENAME_TARGET",
      `\u9996\u7248\u53EA\u652F\u6301 frontmatter/\u8282\u6807\u9898\u627F\u8F7D ID \u7684\u7C7B\u578B\u6539\u540D\uFF08feature/decision/scenario\uFF09\uFF1B${resolvedType} \u7684 ID \u7531\u8DEF\u5F84\u6D3E\u751F\uFF0C\u6539\u540D\u7B49\u4EF7\u4E8E\u6587\u4EF6\u6539\u540D\uFF0C\u4E0D\u5728\u9996\u7248\u8303\u56F4`
    );
  }
  const newId = options.to.trim();
  if (!newId || newId.includes(":")) {
    return fail("INVALID_NEW_ID", "--to \u5FC5\u987B\u662F\u4E0D\u542B\u7C7B\u578B\u524D\u7F00\u7684\u65B0\u7F16\u53F7");
  }
  const idPattern = config.idPatterns?.[resolvedType];
  if (idPattern && !new RegExp(idPattern).test(newId)) {
    return fail("INVALID_NEW_ID", `\u65B0 ID "${newId}" \u4E0D\u7B26\u5408 ${resolvedType} \u7684 idPattern\uFF1A${idPattern}`);
  }
  if (newId === oldId) {
    return fail("INVALID_NEW_ID", "\u65B0 ID \u4E0E\u65E7 ID \u76F8\u540C");
  }
  const graph = await scanArtifacts(root, config);
  const oldUid = `${resolvedType}:${oldId}`;
  const newUid = `${resolvedType}:${newId}`;
  const oldNode = graph.nodes.find((node) => node.uid === oldUid);
  if (!oldNode) {
    return fail("TARGET_MISSING", `\u65E7\u6807\u8BC6 ${oldUid} \u5728\u56FE\u4E2D\u4E0D\u5B58\u5728`);
  }
  if (graph.nodes.some((node) => node.uid === newUid)) {
    return fail("ID_CONFLICT", `\u65B0 ID ${newUid} \u5728\u56FE\u4E2D\u5DF2\u5B58\u5728`);
  }
  const incoming = graph.edges.filter((edge2) => edge2.to === oldUid);
  const outgoing = graph.edges.filter((edge2) => edge2.from === oldUid);
  const edits = [];
  const fileContents = /* @__PURE__ */ new Map();
  const readArtifactFile = async (path) => {
    if (!fileContents.has(path)) {
      fileContents.set(path, await readFile10(join18(root, path), "utf-8"));
    }
    return fileContents.get(path);
  };
  if (resolvedType === "scenario") {
    const raw = await readArtifactFile(oldNode.path);
    const lines = raw.split(/\r?\n/);
    const headingIndex = lines.findIndex((line) => {
      const match = /^#{2,3}\s+(S-\d+[a-z]?)\s*[:：]/.exec(line);
      return match !== null && match[1] === oldId;
    });
    if (headingIndex < 0) {
      return fail("PLAN_DRIFT", `\u573A\u666F ${oldUid} \u7684\u8282\u6807\u9898\u5728 ${oldNode.path} \u4E2D\u672A\u627E\u5230`);
    }
    edits.push({
      path: oldNode.path,
      line: headingIndex + 1,
      oldLine: lines[headingIndex],
      newLine: replaceIdToken(lines[headingIndex], oldId, newId),
      kind: "frontmatter-id"
    });
  } else {
    edits.push(...planFrontmatterEdits(oldNode.path, await readArtifactFile(oldNode.path), resolvedType, oldId, newId, config, true));
  }
  const frontmatterTargets = /* @__PURE__ */ new Set();
  const lineEditsByFile = /* @__PURE__ */ new Map();
  for (const edge2 of incoming) {
    if (edge2.source === "frontmatter") {
      frontmatterTargets.add(edge2.sourcePath);
      continue;
    }
    const lines = lineEditsByFile.get(edge2.sourcePath) ?? /* @__PURE__ */ new Set();
    lines.add(edge2.sourceLine);
    lineEditsByFile.set(edge2.sourcePath, lines);
  }
  for (const path of [...frontmatterTargets].sort()) {
    if (path === oldNode.path) continue;
    const fileType = artifactTypeOfPath(path, config) ?? resolvedType;
    edits.push(...planFrontmatterEdits(path, await readArtifactFile(path), fileType, oldId, newId, config, false));
  }
  for (const [path, lineNumbers] of [...lineEditsByFile.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const raw = await readArtifactFile(path);
    const lines = raw.split(/\r?\n/);
    const isE2eFile = artifactTypeOfPath(path, config) === "e2e_test";
    if (isE2eFile) {
      edits.push(...planE2eBlockEdits(path, raw, oldId, newId));
      for (const lineNumber of [...lineNumbers].sort((a, b) => a - b)) {
        const line = lines[lineNumber - 1];
        if (line === void 0) continue;
        if (/^#{2,3}\s+TC-\d+/.test(line)) continue;
        if (containsIdToken(line, oldId)) {
          edits.push({ path, line: lineNumber, oldLine: line, newLine: replaceIdToken(line, oldId, newId), kind: "markdown-relation" });
        }
      }
      continue;
    }
    for (const lineNumber of [...lineNumbers].sort((a, b) => a - b)) {
      const line = lines[lineNumber - 1];
      if (line === void 0 || !containsIdToken(line, oldId)) continue;
      const isComment = /^\s*(\/\/|<!--)/.test(line);
      edits.push({
        path,
        line: lineNumber,
        oldLine: line,
        newLine: replaceIdToken(line, oldId, newId),
        kind: isComment ? "traceability-comment" : "markdown-relation"
      });
    }
  }
  edits.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line);
  const structuredPositions = new Set(edits.map((edit) => `${edit.path}:${edit.line}`));
  const proseHits = [];
  const approveSet = new Set((options.approveProse ?? []).map((entry) => entry.trim()));
  for (const relativePath of await walkTextFiles(root)) {
    if (relativePath === VERSION_LOCK_PATH) continue;
    if (relativePath === "artifact-graph.config.yaml") continue;
    const raw = await readFile10(join18(root, relativePath), "utf-8");
    if (!containsIdToken(raw, oldId)) continue;
    const lines = raw.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (!containsIdToken(line, oldId)) return;
      if (structuredPositions.has(`${relativePath}:${index + 1}`)) return;
      proseHits.push({ path: relativePath, line: index + 1, context: line.trim().slice(0, 160), approved: false });
    });
  }
  proseHits.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line);
  const proseKeys = new Set(proseHits.map((hit) => `${hit.path}:${hit.line}`));
  const unknownApprovals = [...approveSet].filter((entry) => entry && !proseKeys.has(entry)).sort();
  if (unknownApprovals.length > 0) {
    return fail("APPROVE_PROSE_MISMATCH", "--approve-prose \u5305\u542B\u4E0E\u5B9E\u9645 prose \u547D\u4E2D\u4E0D\u5339\u914D\u7684\u6761\u76EE", { unknownApprovals });
  }
  for (const hit of proseHits) {
    hit.approved = approveSet.has(`${hit.path}:${hit.line}`);
    if (hit.approved) {
      const raw = await readArtifactFile(hit.path);
      const oldLine = raw.split(/\r?\n/)[hit.line - 1] ?? "";
      edits.push({
        path: hit.path,
        line: hit.line,
        oldLine,
        newLine: replaceIdToken(oldLine, oldId, newId),
        kind: "prose-approved"
      });
    }
  }
  edits.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line);
  const lockImpact = await computeLockImpact(root, resolvedType, oldId);
  const targetFiles = [...new Set(edits.map((edit) => edit.path))].sort();
  const plan = {
    from: oldUid,
    to: newUid,
    type: resolvedType,
    oldSummary: { type: resolvedType, id: oldId, title: oldNode.title, status: oldNode.status, path: oldNode.path },
    targetFiles,
    edits,
    incomingEdges: sortEdges(incoming),
    outgoingEdges: sortEdges(outgoing),
    proseHits,
    lockImpact
  };
  if (!options.apply) {
    return { ok: true, mode: "dry-run", plan };
  }
  const newContents = /* @__PURE__ */ new Map();
  for (const path of targetFiles) {
    const original = fileContents.has(path) ? fileContents.get(path) : await readArtifactFile(path);
    const linesWithEndings = splitLinesPreserveEndings(original);
    const fileEdits = edits.filter((edit) => edit.path === path);
    for (const edit of fileEdits) {
      const currentIndex = edit.line - 1;
      const element = linesWithEndings[currentIndex];
      if (element === void 0) {
        return fail("PLAN_DRIFT", `\u8BA1\u5212\u4E0E\u6587\u4EF6\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF08apply \u4E2D\u6B62\uFF0C\u96F6\u5199\u5165\uFF09\uFF1A${path}:${edit.line}`, { path, line: edit.line });
      }
      const ending = lineEndingOf(element);
      const content = element.slice(0, element.length - ending.length);
      if (content !== edit.oldLine) {
        return fail("PLAN_DRIFT", `\u8BA1\u5212\u4E0E\u6587\u4EF6\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF08apply \u4E2D\u6B62\uFF0C\u96F6\u5199\u5165\uFF09\uFF1A${path}:${edit.line}`, { path, line: edit.line });
      }
      linesWithEndings[currentIndex] = `${edit.newLine}${ending}`;
    }
    const updated = linesWithEndings.join("");
    for (const edit of fileEdits) {
      const applied = updated.split(/\r?\n/)[edit.line - 1];
      if (containsIdToken(applied ?? "", oldId)) {
        return fail("WHITELIST_RESIDUE", `\u767D\u540D\u5355\u4F4D\u7F6E\u66FF\u6362\u6821\u9A8C\u5931\u8D25\uFF08apply \u4E2D\u6B62\uFF0C\u96F6\u5199\u5165\uFF09\uFF1A${path}:${edit.line}`);
      }
    }
    newContents.set(path, updated);
  }
  if (options.__beforeWriteVerify) await options.__beforeWriteVerify();
  for (const path of targetFiles) {
    const disk = await readFile10(join18(root, path), "utf-8");
    if (disk !== fileContents.get(path)) {
      return fail("PLAN_DRIFT", `\u8BA1\u5212\u4E0E\u5199\u5165\u4E4B\u95F4\u76EE\u6807\u6587\u4EF6\u53D1\u751F\u53D8\u5316\uFF08apply \u4E2D\u6B62\uFF0C\u96F6\u5199\u5165\uFF09\uFF1A${path}`, { path });
    }
  }
  const written = [];
  const createdTempPaths = [];
  let tempSequence = 0;
  const tempPathFor = options.__tempPathFor ?? ((targetPath) => {
    tempSequence += 1;
    const suffix = randomBytes(4).toString("hex");
    return join18(dirname11(targetPath), `.${basename7(targetPath)}.${process.pid}.${tempSequence}.${suffix}.refactor-id.tmp`);
  });
  let stage = "write";
  try {
    for (const path of targetFiles) {
      stage = "write";
      if (options.__injectWriteFailure?.(path)) {
        throw Object.assign(new Error(`injected write failure: ${path}`), { code: "EINJECTED" });
      }
      const original = fileContents.has(path) ? fileContents.get(path) : await readFile10(join18(root, path), "utf-8");
      const targetPath = join18(root, path);
      const originalMode = (await stat2(targetPath)).mode & 4095;
      const tempPath = tempPathFor(targetPath);
      await writeFile6(tempPath, newContents.get(path), { encoding: "utf-8", flag: "wx" });
      createdTempPaths.push(tempPath);
      await chmod2(tempPath, originalMode);
      stage = "rename";
      if (options.__injectRenameFailure?.(tempPath, targetPath)) {
        throw Object.assign(new Error(`injected rename failure: ${tempPath} -> ${targetPath}`), { code: "ERENAMEINJECTED" });
      }
      await rename3(tempPath, targetPath);
      written.push({ path, original, originalMode });
    }
  } catch (error) {
    for (const tempPath of createdTempPaths) {
      await rm(tempPath, { force: true });
    }
    const rollbackErrors = [];
    for (const entry of [...written].reverse()) {
      try {
        if (options.__injectRollbackFailure?.(entry.path)) {
          throw Object.assign(new Error(`injected rollback failure: ${entry.path}`), { code: "EROLLBACKINJECTED" });
        }
        await writeFile6(join18(root, entry.path), entry.original, "utf-8");
        await chmod2(join18(root, entry.path), entry.originalMode);
      } catch (rollbackError) {
        rollbackErrors.push({ path: entry.path, message: rollbackError.message });
      }
    }
    const failure2 = error;
    const writeCode = failure2.code === "EEXIST" ? "TEMP_FILE_COLLISION" : stage === "rename" || failure2.code === "ERENAMEINJECTED" ? "RENAME_FAILED" : "WRITE_FAILED";
    if (rollbackErrors.length > 0) {
      return {
        ok: false,
        error: {
          code: "ROLLBACK_FAILED",
          message: `apply \u5199\u5165\u5931\u8D25\uFF08${writeCode}\uFF09\u4E14\u56DE\u6EDA\u672A\u5B8C\u5168\u6210\u529F\uFF0C\u9700\u4EBA\u5DE5\u590D\u6838\uFF1A${failure2.message}`,
          details: { writeError: { code: writeCode, message: failure2.message }, rollbackErrors }
        }
      };
    }
    return {
      ok: false,
      error: {
        code: writeCode,
        message: `apply \u5199\u5165\u5931\u8D25\u5E76\u5DF2\u56DE\u6EDA\uFF1A${failure2.message}`,
        details: { stage }
      }
    };
  }
  const rescanGraph = await scanArtifacts(root, config);
  const residue = [
    ...rescanGraph.nodes.filter((node) => node.uid === oldUid)
  ];
  const residueEdges = rescanGraph.edges.filter((edge2) => edge2.to === oldUid || edge2.from === oldUid);
  const newNodePresent = rescanGraph.nodes.some((node) => node.uid === newUid);
  const mapEdgeForCompare = (edge2, renameFrom, renameTo) => `${edge2.from === renameFrom ? renameTo : edge2.from}->${edge2.to === renameFrom ? renameTo : edge2.to}:${edge2.kind}:${edge2.source}:${edge2.sourcePath}`;
  const oldIncomingKeys = sortEdges(incoming).map((edge2) => mapEdgeForCompare(edge2, oldUid, newUid)).sort();
  const newIncoming = sortEdges(rescanGraph.edges.filter((edge2) => edge2.to === newUid));
  const newIncomingKeys = newIncoming.map((edge2) => mapEdgeForCompare(edge2, oldUid, newUid)).sort();
  const incomingDiffs = symmetricDifference(oldIncomingKeys, newIncomingKeys);
  const oldOutgoingKeys = sortEdges(outgoing).map((edge2) => mapEdgeForCompare(edge2, oldUid, newUid)).sort();
  const newOutgoing = sortEdges(rescanGraph.edges.filter((edge2) => edge2.from === newUid));
  const newOutgoingKeys = newOutgoing.map((edge2) => mapEdgeForCompare(edge2, oldUid, newUid)).sort();
  const outgoingDiffs = symmetricDifference(oldOutgoingKeys, newOutgoingKeys);
  const structuredResidue = residue.length + residueEdges.length;
  const rescanResult = {
    structuredResidue,
    incomingEquivalence: incomingDiffs.length === 0 ? "equal" : incomingDiffs,
    outgoingEquivalence: outgoingDiffs.length === 0 ? "equal" : outgoingDiffs,
    newNodePresent
  };
  if (structuredResidue > 0 || incomingDiffs.length > 0 || outgoingDiffs.length > 0 || !newNodePresent) {
    return {
      ok: false,
      error: {
        code: "RESCAN_FAILED",
        message: "apply \u5DF2\u5B8C\u6210\u4F46\u6539\u540E\u8BC1\u660E\u672A\u901A\u8FC7\uFF1A\u8BF7\u4EBA\u5DE5\u590D\u6838\u7ED3\u6784\u5316\u6B8B\u7559\u4E0E\u5173\u7CFB\u7B49\u4EF7\u6027",
        details: rescanResult
      }
    };
  }
  return { ok: true, mode: "apply", plan, rescan: rescanResult };
}
function symmetricDifference(left, right) {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  const diffs = [];
  for (const item of leftSet) if (!rightSet.has(item)) diffs.push(`- ${item}`);
  for (const item of rightSet) if (!leftSet.has(item)) diffs.push(`+ ${item}`);
  return diffs.sort();
}
function renderRefactorIdMarkdown(result) {
  if (!result.ok) {
    return [`# refactor-id \u5931\u8D25`, "", `- \u9519\u8BEF\u7801\uFF1A${result.error.code}`, `- \u8BF4\u660E\uFF1A${result.error.message}`, ""].join("\n");
  }
  const { plan } = result;
  const lines = [];
  lines.push(`# refactor-id ${result.mode === "apply" ? "apply \u62A5\u544A" : "dry-run \u8BA1\u5212"}`);
  lines.push("");
  lines.push(`- \u65E7\u6807\u8BC6\uFF1A\`${plan.from}\``);
  lines.push(`- \u65B0\u6807\u8BC6\uFF1A\`${plan.to}\``);
  lines.push(`- \u65E7\u6458\u8981\uFF1A${plan.oldSummary.title}\uFF08status: ${plan.oldSummary.status ?? "\u672A\u58F0\u660E"}\uFF0C\u8DEF\u5F84\uFF1A${plan.oldSummary.path}\uFF09`);
  lines.push("");
  lines.push(`## \u76EE\u6807\u6587\u4EF6\uFF08${plan.targetFiles.length}\uFF09`);
  for (const file of plan.targetFiles) lines.push(`- ${file}`);
  lines.push("");
  lines.push(`## \u62DF\u8BAE diff\uFF08${plan.edits.length} \u5904\uFF09`);
  for (const edit of plan.edits) {
    lines.push(`- ${edit.path}:${edit.line} [${edit.kind}]`);
    lines.push(`  - \u65E7\uFF1A${edit.oldLine.trim()}`);
    lines.push(`  - \u65B0\uFF1A${edit.newLine.trim()}`);
  }
  lines.push("");
  lines.push(`## \u5165\u8FB9\uFF08${plan.incomingEdges.length}\uFF09`);
  for (const edge2 of plan.incomingEdges) lines.push(`- ${edge2.from} --${edge2.kind}--> \uFF08${edge2.sourcePath}:${edge2.sourceLine}\uFF0C\u6765\u6E90 ${edge2.source}\uFF09`);
  lines.push("");
  lines.push(`## \u51FA\u8FB9\uFF08${plan.outgoingEdges.length}\uFF09`);
  for (const edge2 of plan.outgoingEdges) lines.push(`- \uFF08${edge2.sourcePath}\uFF09--${edge2.kind}--> ${edge2.to}`);
  lines.push("");
  lines.push(`## prose \u7591\u4F3C\u547D\u4E2D\uFF08${plan.proseHits.length}\uFF0C\u9ED8\u8BA4\u53EA\u62A5\u544A\u4E0D\u66FF\u6362\uFF09`);
  for (const hit of plan.proseHits) {
    lines.push(`- ${hit.path}:${hit.line}${hit.approved ? "\uFF08\u5DF2\u6279\u51C6\u66FF\u6362\uFF09" : ""}\uFF1A${hit.context}`);
  }
  lines.push("");
  lines.push("## \u7248\u672C\u9501\u5F71\u54CD");
  lines.push(`- \u53D7\u5F71\u54CD\u5B9E\u73B0\u9501\uFF1A${plan.lockImpact.affectedImplementationLocks.length} \u6761`);
  lines.push(`- \u53D7\u5F71\u54CD\u5173\u7CFB\u9501\uFF1A${plan.lockImpact.affectedRelationLocks.length} \u6761`);
  lines.push(`- \u672C\u547D\u4EE4\u4E0D\u81EA\u52A8\u5237\u65B0\u9501\uFF1Bapply \u6210\u529F\u540E\u8BF7\u4EBA\u5DE5\u5BA1\u67E5\u5E76\u8FD0\u884C\uFF1A\`${plan.lockImpact.suggestion}\``);
  if (result.mode === "apply" && result.rescan) {
    lines.push("");
    lines.push("## \u6539\u540E\u8BC1\u660E");
    lines.push(`- \u65E7 ID \u7ED3\u6784\u5316\u6B8B\u7559\uFF1A${result.rescan.structuredResidue}`);
    lines.push(`- \u5165\u8FB9\u96C6\u5408\u7B49\u4EF7\uFF1A${result.rescan.incomingEquivalence === "equal" ? "\u662F" : "\u5426"}`);
    lines.push(`- \u51FA\u8FB9\u96C6\u5408\u7B49\u4EF7\uFF1A${result.rescan.outgoingEquivalence === "equal" ? "\u662F" : "\u5426"}`);
    lines.push(`- \u65B0\u8282\u70B9\u5B58\u5728\uFF1A${result.rescan.newNodePresent ? "\u662F" : "\u5426"}`);
  }
  lines.push("");
  return lines.join("\n");
}
var TEXT_EXTENSIONS2, PROSE_SCAN_SKIP_DIRS;
var init_refactor_id = __esm({
  "src/refactor-id.ts"() {
    "use strict";
    init_index();
    TEXT_EXTENSIONS2 = /* @__PURE__ */ new Set([".md", ".markdown", ".ts", ".tsx", ".mts", ".mjs", ".js", ".yaml", ".yml", ".json"]);
    PROSE_SCAN_SKIP_DIRS = /* @__PURE__ */ new Set(["node_modules", ".git", "dist", "coverage", ".tmp", ".codex", ".worktrees", ".qoder", ".agents"]);
  }
});

// src/cli.ts
var cli_exports = {};
__export(cli_exports, {
  runCli: () => runCli
});
import yaml7 from "js-yaml";
import { createHash as createHash6 } from "crypto";
import { realpathSync as realpathSync5 } from "fs";
import { access as access3, mkdir as mkdir8, readFile as readFile11, writeFile as writeFile7 } from "fs/promises";
import { dirname as dirname12, isAbsolute as isAbsolute13, join as join19, relative as relative10, sep as sep3 } from "path";
import { fileURLToPath as fileURLToPath4 } from "url";
async function runCli(argv, io = {}) {
  const parsed = parseArgs(argv);
  const cwd = io.cwd ?? process.cwd();
  const out = io.stdout ?? ((chunk) => process.stdout.write(chunk));
  const err = io.stderr ?? ((chunk) => process.stderr.write(chunk));
  const root = String(parsed.flags.root ?? cwd);
  const sqliteBindingGate = () => {
    const runningInstallRoot = runningArtifactGraphInstallRoot();
    const probe = probeNativeBinding(runningInstallRoot ? { installRoot: runningInstallRoot } : {});
    if (probe.ok) {
      return void 0;
    }
    err(renderStructuredNativeBindingError(probe, {
      probedFrom: runningInstallRoot ?? "(current artifact-graph package)"
    }));
    return 1;
  };
  try {
    const hasHelpFlag = parsed.flags.help === true || parsed.positional.some((p) => p === "--help" || p === "-h");
    if (parsed.command === "--help" || parsed.command === "-h" || parsed.command === "help" || hasHelpFlag) {
      out(helpText());
      return 0;
    }
    const hasVersionFlag = parsed.flags.version === true || parsed.positional.some((p) => p === "--version" || p === "-V");
    if (parsed.command === "--version" || parsed.command === "-V" || hasVersionFlag) {
      const pkgJson = JSON.parse(await readFile11(new URL("../package.json", import.meta.url), "utf-8"));
      out(`${pkgJson.version ?? "0.0.0"}
`);
      return 0;
    }
    switch (parsed.command) {
      case "init": {
        await initConfig(root);
        out(`Created ${join19(root, "artifact-graph.config.yaml")}
`);
        return 0;
      }
      case "scan": {
        const gate = sqliteBindingGate();
        if (gate !== void 0) return gate;
        const graph = await scanArtifacts(root);
        await writeGraphCache(root, graph);
        out(`Scanned ${graph.nodes.length} artifacts and ${graph.edges.length} relations
`);
        return 0;
      }
      case "check-professional": {
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "json";
        if (format !== "json") {
          err(`Invalid --format: "${String(parsed.flags.format)}". Allowed values: json
`);
          return 2;
        }
        const conclusionOutput = parsed.flags["conclusion-output"];
        if (conclusionOutput === true || conclusionOutput !== void 0 && typeof conclusionOutput !== "string") {
          err("Usage: artifact-graph check-professional --root <target> --format json [--conclusion-output <absolute-path>]\n");
          return 1;
        }
        if (typeof conclusionOutput === "string" && !isAbsolute13(conclusionOutput)) {
          err("--conclusion-output must be an absolute path\n");
          return 1;
        }
        const { conclusion, writeError } = await runCheckProfessional({
          root,
          conclusionOutput: typeof conclusionOutput === "string" ? conclusionOutput : void 0
        });
        out(`${JSON.stringify(conclusion, null, 2)}
`);
        if (writeError) {
          err(`${writeError}
`);
          return 1;
        }
        return 0;
      }
      case "read-proof": {
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "json";
        if (format !== "json") {
          err(`Invalid --format: "${String(parsed.flags.format)}". Allowed values: json
`);
          return 2;
        }
        const proofRoot = parsed.flags["proof-root"];
        const proof = parsed.flags.proof;
        if (typeof proofRoot !== "string" || typeof proof !== "string") {
          err("Usage: artifact-graph read-proof --proof-root <root> --proof <relative> --format json\n");
          return 1;
        }
        const { result, exitCode } = await runReadProof({ proofRoot, proof });
        out(`${JSON.stringify(result, null, 2)}
`);
        return exitCode;
      }
      case "validate": {
        const includes = new Set(
          typeof parsed.flags.include === "string" ? parsed.flags.include.split(",") : []
        );
        const config = await loadConfig(root);
        const graph = await scanArtifacts(root, config);
        const issues = validateGraph(graph, config);
        issues.push(...await validateScenarioPrdLinkIndex(root, graph));
        issues.push(...await validateExecutableTraceability(root, config));
        const includeCoverage = includes.has("e2e-coverage") || config.e2e?.executable_ref_warning !== void 0 || config.e2e?.executable_ref_error !== void 0;
        let coverageStats = null;
        if (includeCoverage) {
          const e2eConfig = config.e2e ?? {};
          coverageStats = await computeE2eCoverageStats(graph, root, {
            executableRefWarning: e2eConfig.executable_ref_warning,
            executableRefError: e2eConfig.executable_ref_error,
            reportUncoveredScenarios: e2eConfig.report_uncovered_scenarios,
            reportUncoveredFeatures: e2eConfig.report_uncovered_features,
            scenarioWaivers: e2eConfig.scenario_waivers,
            featureWaivers: e2eConfig.feature_waivers
          });
          for (const msg of coverageStats.thresholdWarnings) {
            issues.push({
              code: "E2E_COVERAGE_WARNING",
              severity: "warning",
              message: msg,
              path: "e2e-coverage",
              line: 1
            });
          }
          for (const msg of coverageStats.thresholdErrors) {
            issues.push({
              code: "E2E_COVERAGE_ERROR",
              severity: "error",
              message: msg,
              path: "e2e-coverage",
              line: 1
            });
          }
        }
        if (parsed.flags.format === "json") {
          if (coverageStats) {
            const output = {
              issues,
              e2eCoverage: {
                totalTestCases: coverageStats.totalTestCases,
                withExecutableRef: coverageStats.withExecutableRef,
                executableRefRate: coverageStats.executableRefRate,
                statusBreakdown: coverageStats.statusBreakdown,
                chainTypeBreakdown: coverageStats.chainTypeBreakdown,
                uncoveredScenarios: coverageStats.uncoveredScenarios,
                uncoveredFeatures: coverageStats.uncoveredFeatures,
                acCoverageRateByFeature: coverageStats.acCoverageRateByFeature,
                scenarioCoverage: coverageStats.scenarioCoverage,
                featureCoverage: coverageStats.featureCoverage
              }
            };
            out(`${JSON.stringify(output, null, 2)}
`);
          } else {
            out(`${JSON.stringify(issues, null, 2)}
`);
          }
        } else {
          if (coverageStats) {
            out(`E2E Coverage: ${coverageStats.executableRefRate} executable_ref
`);
            out(`  Status: ${JSON.stringify(coverageStats.statusBreakdown)}
`);
            out(`  Chain types: ${JSON.stringify(coverageStats.chainTypeBreakdown)}
`);
            if (coverageStats.uncoveredScenarios.length > 0) {
              out(`  Uncovered scenarios (${coverageStats.uncoveredScenarios.length}): ${coverageStats.uncoveredScenarios.join(", ")}
`);
            }
            if (coverageStats.uncoveredFeatures.length > 0) {
              out(`  Uncovered features (${coverageStats.uncoveredFeatures.length}): ${coverageStats.uncoveredFeatures.join(", ")}
`);
            }
            if (Object.keys(coverageStats.acCoverageRateByFeature).length > 0) {
              out(`  AC coverage by feature:
`);
              for (const [feature, rate] of Object.entries(coverageStats.acCoverageRateByFeature)) {
                out(`    ${feature}: ${rate.numerator}/${rate.denominator} (${(rate.rate * 100).toFixed(1)}%)
`);
              }
            }
            const scenarioStats = Object.values(coverageStats.scenarioCoverage);
            const featureStats = Object.values(coverageStats.featureCoverage);
            if (scenarioStats.length > 0) {
              const linked = scenarioStats.filter((s) => s.linked).length;
              const acCovered = scenarioStats.filter((s) => s.acCovered).length;
              const waived = scenarioStats.filter((s) => s.waived).length;
              const verified = scenarioStats.filter((s) => s.verified).length;
              out(`  Scenario coverage: linked=${linked}, acCovered=${acCovered}, waived=${waived}, verified=${verified}
`);
            }
            if (featureStats.length > 0) {
              const linked = featureStats.filter((s) => s.linked).length;
              const acCovered = featureStats.filter((s) => s.acCovered).length;
              const waived = featureStats.filter((s) => s.waived).length;
              const verified = featureStats.filter((s) => s.verified).length;
              out(`  Feature coverage: linked=${linked}, acCovered=${acCovered}, waived=${waived}, verified=${verified}
`);
            }
          }
          if (issues.length === 0) {
            out("No validation issues\n");
          } else {
            out(issues.map((issue2) => `${issue2.code} ${issue2.path}:${issue2.line} ${issue2.message}`).join("\n") + "\n");
          }
        }
        return issues.some((issue2) => issue2.severity === "error") && !parsed.flags["warning-only"] ? 1 : 0;
      }
      case "query": {
        const gate = sqliteBindingGate();
        if (gate !== void 0) return gate;
        const config = await loadConfig(root);
        const view = parseTimeViewFlag(parsed.flags.view, err);
        if (view === null) return 2;
        const graph = await scanArtifacts(root, config);
        const result = queryGraph(graph, {
          from: typeof parsed.flags.from === "string" ? parsed.flags.from : parsed.positional[0],
          to: typeof parsed.flags.to === "string" ? parsed.flags.to : void 0,
          depth: typeof parsed.flags.depth === "string" ? Number(parsed.flags.depth) : void 0,
          view,
          schema: config
        });
        if (parsed.flags.format === "json") {
          out(`${JSON.stringify(result, null, 2)}
`);
        } else {
          const lines = result.nodes.map((node) => `${node.uid} ${node.path}:${node.line}`);
          if (result.viewSelection) {
            lines.push(...result.viewSelection.excluded.map((item) => `excluded ${item.uid} ${item.bucket} ${item.basis}`));
            lines.push(...result.viewSelection.partialSupersedes.map((item) => `partial-supersede ${item.targetUid} sections=${item.sections.join(",")} by=${item.supersededBy} ${item.sourcePath}:${item.sourceLine}`));
          }
          out(`${lines.join("\n")}
`);
        }
        return 0;
      }
      case "impact": {
        if (parsed.flags.base === true || parsed.flags.paths === true || parsed.flags.worktree !== void 0 && parsed.flags.worktree !== true || parsed.flags.staged !== void 0 && parsed.flags.staged !== true) {
          err("Impact mode flags --base and --paths require values; --worktree and --staged do not accept values.\n");
          return 2;
        }
        const modeFlags = [
          parsed.flags.worktree === true ? "worktree" : void 0,
          parsed.flags.staged === true ? "staged" : void 0,
          typeof parsed.flags.base === "string" ? "base" : void 0,
          typeof parsed.flags.paths === "string" ? "paths" : void 0
        ].filter((value) => value !== void 0);
        if (modeFlags.length > 1) {
          err("Choose only one impact mode: --worktree, --staged, --base <ref>, or --paths <p1,p2>.\n");
          return 2;
        }
        const mode = modeFlags[0] ?? "worktree";
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (!["json", "markdown"].includes(format)) {
          err(`Invalid --format: "${format}". Allowed values: json, markdown
`);
          return 2;
        }
        const report = await computeImpact(root, {
          mode,
          ...mode === "base" ? { base: parsed.flags.base } : {},
          ...mode === "paths" ? { paths: parsed.flags.paths.split(",") } : {},
          ...parsed.flags.triage === true ? { triage: true } : {}
        });
        out(format === "json" ? `${JSON.stringify(report, null, 2)}
` : renderImpactMarkdown(report));
        return 0;
      }
      case "coverage": {
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (!["json", "markdown"].includes(format)) {
          err(`Invalid --format: "${format}". Allowed values: json, markdown
`);
          return 2;
        }
        const releaseInput = typeof parsed.flags["release-input"] === "string" ? await readReleaseInput(root, parsed.flags["release-input"]) : void 0;
        const report = await computeCoverageBoundary(root, { releaseInput });
        out(format === "json" ? `${JSON.stringify(report, null, 2)}
` : renderCoverageBoundaryMarkdown(report));
        return 0;
      }
      case "render": {
        const graph = await scanArtifacts(root);
        const view = typeof parsed.flags.from === "string" || typeof parsed.flags.to === "string" ? queryGraph(graph, {
          from: typeof parsed.flags.from === "string" ? parsed.flags.from : void 0,
          to: typeof parsed.flags.to === "string" ? parsed.flags.to : void 0
        }) : graph;
        if (parsed.flags.format && parsed.flags.format !== "mermaid") {
          throw new Error(`Unsupported render format ${String(parsed.flags.format)}`);
        }
        out(renderMermaid(view));
        return 0;
      }
      case "next-id": {
        const type = parsed.positional[0];
        const range = parsed.flags.range;
        if (!type || typeof range !== "string") {
          throw new Error("Usage: artifact-graph next-id <type> --range <name>");
        }
        const config = await loadConfig(root);
        const graph = await scanArtifacts(root, config);
        out(`${nextId(graph, config, type, range)}
`);
        return 0;
      }
      case "context": {
        const config = await loadConfig(root);
        let resolvedTarget;
        try {
          resolvedTarget = resolveCliTarget(parsed.flags, config);
        } catch (e) {
          err(`${e.message}
`);
          err("Usage: artifact-graph context (--target <type>:<id> | --feature <id> | --scenario <id> | --decision <id> | --design <id> | --e2e-test <id>) [--mode full|implementation] [--max-per-category <n>] [--format json]\n");
          return 1;
        }
        const contextMode = typeof parsed.flags.mode === "string" ? parsed.flags.mode : "implementation";
        const view = parseTimeViewFlag(parsed.flags.view, err);
        if (view === null) return 2;
        if (contextMode !== "implementation" && contextMode !== "full") {
          err(`Invalid --mode: "${parsed.flags.mode}". Allowed values: implementation, full
`);
          return 1;
        }
        const maxPerCategory = typeof parsed.flags["max-per-category"] === "string" ? Number(parsed.flags["max-per-category"]) : void 0;
        if (typeof parsed.flags["max-per-category"] === "string") {
          const raw = parsed.flags["max-per-category"];
          const num = Number(raw);
          if (!Number.isFinite(num) || num < 1 || !Number.isInteger(num)) {
            err(`Invalid --max-per-category: "${raw}". Must be a positive integer
`);
            return 1;
          }
        }
        const graph = await scanArtifacts(root, config);
        const manifest = resolveArtifactContext(graph, {
          target: resolvedTarget,
          mode: contextMode,
          maxPerCategory,
          universalBaseline: config.context?.universal_baseline,
          root,
          view,
          schema: config
        });
        if (parsed.flags.format === "json") {
          out(`${JSON.stringify(manifest, null, 2)}
`);
        } else {
          out(formatContextMarkdown(manifest));
        }
        return manifest.missing.length > 0 ? 1 : 0;
      }
      case "packet": {
        const config = await loadConfig(root);
        let resolvedTarget;
        try {
          resolvedTarget = resolveCliTarget(parsed.flags, config);
        } catch (e) {
          err(`${e.message}
`);
          err("Usage: artifact-graph packet (--target <type>:<id> | --feature <id> | --scenario <id> | --decision <id> | --design <id> | --e2e-test <id>) [--mode full|implementation] [--max-per-category <n>] [--format json|markdown] [--out <path>] [--no-validate]\n");
          return 1;
        }
        const packetMode = typeof parsed.flags.mode === "string" ? parsed.flags.mode : "implementation";
        const view = parseTimeViewFlag(parsed.flags.view, err);
        if (view === null) return 2;
        if (packetMode !== "implementation" && packetMode !== "full") {
          err(`Invalid --mode: "${parsed.flags.mode}". Allowed values: implementation, full
`);
          return 1;
        }
        const packetMaxPerCategory = typeof parsed.flags["max-per-category"] === "string" ? Number(parsed.flags["max-per-category"]) : void 0;
        if (typeof parsed.flags["max-per-category"] === "string") {
          const raw2 = parsed.flags["max-per-category"];
          const num2 = Number(raw2);
          if (!Number.isFinite(num2) || num2 < 1 || !Number.isInteger(num2)) {
            err(`Invalid --max-per-category: "${raw2}". Must be a positive integer
`);
            return 1;
          }
        }
        const graph = await scanArtifacts(root, config);
        const manifest = resolveArtifactContext(graph, {
          target: resolvedTarget,
          mode: packetMode,
          maxPerCategory: packetMaxPerCategory,
          universalBaseline: config.context?.universal_baseline,
          root,
          view,
          schema: config
        });
        if (manifest.missing.length > 0) {
          err("Missing artifacts detected \u2014 cannot generate packet:\n");
          for (const m of manifest.missing) {
            err(`  - ${m}
`);
          }
          err("\nFix the traceability gaps above before generating an implementation packet.\n");
          if (typeof parsed.flags.out === "string") {
            const errorReport = JSON.stringify({ error: "missing", missing: manifest.missing }, null, 2);
            await writeFile7(parsed.flags.out, errorReport + "\n");
          }
          return 1;
        }
        const packet = assemblePacket(manifest, {
          mode: packetMode,
          maxPerCategory: packetMaxPerCategory
        });
        const skipValidate = parsed.flags["no-validate"] === true;
        if (!skipValidate) {
          const vResult = validatePacket(packet, config);
          if (vResult.issues.length > 0) {
            for (const issue2 of vResult.issues) {
              err(`[${issue2.severity.toUpperCase()}] ${issue2.code}: ${issue2.message}
`);
            }
          }
          if (!vResult.ok) {
            err("Packet validation failed. Use --no-validate to skip.\n");
            return 1;
          }
        }
        const packetFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        let output;
        if (packetFormat === "json") {
          output = JSON.stringify(packet, null, 2) + "\n";
        } else if (packetFormat === "markdown") {
          output = renderPacketMarkdown(packet);
        } else {
          err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
          return 1;
        }
        if (typeof parsed.flags.out === "string") {
          await writeFile7(parsed.flags.out, output);
          out(`Packet written to ${parsed.flags.out}
`);
        } else {
          out(output);
        }
        return 0;
      }
      case "packet-prompt": {
        const promptFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : void 0;
        if (promptFormat && promptFormat !== "markdown") {
          err(`\u4E0D\u652F\u6301\u7684 --format: "${promptFormat}". packet-prompt \u4EC5\u652F\u6301 --format markdown
`);
          return 1;
        }
        const packetJsonPath = typeof parsed.flags.packet === "string" ? parsed.flags.packet : void 0;
        const hasAnyTarget = typeof parsed.flags.target === "string" || typeof parsed.flags.feature === "string" || typeof parsed.flags.scenario === "string" || typeof parsed.flags.decision === "string" || typeof parsed.flags.design === "string" || typeof parsed.flags["e2e-test"] === "string";
        if (packetJsonPath && hasAnyTarget) {
          err("\u9519\u8BEF\uFF1A--packet \u4E0E --target/--feature/--scenario/--decision/--design/--e2e-test \u4E92\u65A5\uFF0C\u53EA\u80FD\u6307\u5B9A\u4E00\u79CD\u8F93\u5165\u65B9\u5F0F\n");
          return 1;
        }
        if (!packetJsonPath && !hasAnyTarget) {
          err("Usage: artifact-graph packet-prompt (--target <type>:<id> | --feature <id> | --scenario <id> | --decision <id> | --design <id> | --e2e-test <id> | --packet <path>) [--max-chars <n>] [--format markdown] [--out <path>]\n");
          return 1;
        }
        const maxChars = typeof parsed.flags["max-chars"] === "string" ? Number(parsed.flags["max-chars"]) : DEFAULT_MAX_CHARS;
        if (typeof parsed.flags["max-chars"] === "string") {
          const rawMc = parsed.flags["max-chars"];
          const numMc = Number(rawMc);
          if (!Number.isFinite(numMc) || numMc < MIN_PROMPT_CHARS || !Number.isInteger(numMc)) {
            err(`Invalid --max-chars: "${rawMc}". Must be an integer >= ${MIN_PROMPT_CHARS}
`);
            return 1;
          }
        }
        let promptPacket;
        if (packetJsonPath) {
          let rawJson;
          try {
            rawJson = await readFile11(packetJsonPath, "utf-8");
          } catch (readErr) {
            err(`\u9519\u8BEF\uFF1A\u65E0\u6CD5\u8BFB\u53D6 packet \u6587\u4EF6: "${packetJsonPath}" \u2014 ${readErr.message}
`);
            return 1;
          }
          let parsedPacket;
          try {
            parsedPacket = JSON.parse(rawJson);
          } catch {
            err(`\u9519\u8BEF\uFF1Apacket \u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 JSON: "${packetJsonPath}"
`);
            return 1;
          }
          const pp = parsedPacket;
          const missingFields = [];
          if (pp.schemaVersion !== "1.0") missingFields.push('schemaVersion (\u9700\u8981 "1.0")');
          if (!pp.target || typeof pp.target !== "object") missingFields.push("target");
          if (!pp.requiredBaseline || typeof pp.requiredBaseline !== "object") missingFields.push("requiredBaseline");
          if (!pp.contextByTier || typeof pp.contextByTier !== "object") missingFields.push("contextByTier");
          if (!Array.isArray(pp.validationCommands)) missingFields.push("validationCommands");
          if (!pp.implementationBlueprintDraft || typeof pp.implementationBlueprintDraft !== "object") missingFields.push("implementationBlueprintDraft");
          if (missingFields.length > 0) {
            err(`\u9519\u8BEF\uFF1Apacket JSON \u7F3A\u5931\u6216\u65E0\u6548\u5B57\u6BB5:
`);
            for (const f of missingFields) {
              err(`  - ${f}
`);
            }
            return 1;
          }
          promptPacket = parsedPacket;
        } else {
          const config = await loadConfig(root);
          let resolvedTarget;
          try {
            resolvedTarget = resolveCliTarget(parsed.flags, config);
          } catch (e) {
            err(`${e.message}
`);
            return 1;
          }
          const graph = await scanArtifacts(root);
          const promptManifest = resolveArtifactContext(graph, {
            target: resolvedTarget,
            mode: "implementation",
            universalBaseline: config.context?.universal_baseline,
            root
          });
          if (promptManifest.missing.length > 0) {
            err("Missing artifacts detected \u2014 cannot generate prompt:\n");
            for (const m of promptManifest.missing) {
              err(`  - ${m}
`);
            }
            return 1;
          }
          promptPacket = assemblePacket(promptManifest, {
            mode: "implementation",
            generatedAt: typeof parsed.flags["generated-at"] === "string" ? parsed.flags["generated-at"] : void 0
          });
        }
        const promptResult = renderPacketPrompt(promptPacket, {
          maxChars,
          generatedAt: typeof parsed.flags["generated-at"] === "string" ? parsed.flags["generated-at"] : void 0,
          root
        });
        if (typeof promptResult === "object" && "ok" in promptResult && !promptResult.ok) {
          const e = promptResult;
          err(`\u9519\u8BEF\uFF1A${e.reason}\u3002\u5B9E\u9645\u957F\u5EA6 ${e.actualLength}\uFF0C\u6700\u5C0F\u9700\u8981 ${e.minRequired} \u5B57\u7B26\u3002
`);
          return 1;
        }
        const prompt = promptResult;
        const promptValidation = validatePacketPrompt(prompt);
        const promptErrors = promptValidation.issues.filter((issue2) => issue2.severity === "error");
        if (promptErrors.length > 0) {
          err("\u9519\u8BEF\uFF1A\u751F\u6210\u7684 packet-prompt \u672A\u901A\u8FC7\u8D28\u91CF\u6821\u9A8C\uFF1A\n");
          for (const issue2 of promptErrors) {
            err(`  - ${issue2.code}: ${issue2.message}
`);
          }
          return 1;
        }
        const promptWarnings = promptValidation.issues.filter((issue2) => issue2.severity === "warning");
        for (const issue2 of promptWarnings) {
          err(`\u8B66\u544A\uFF1A${issue2.code}: ${issue2.message}
`);
        }
        if (typeof parsed.flags.out === "string") {
          await writeFile7(parsed.flags.out, prompt);
          out(`Prompt written to ${parsed.flags.out}
`);
        } else {
          out(prompt);
        }
        return 0;
      }
      case "packet-audit": {
        const targetsFile = typeof parsed.flags["targets-file"] === "string" ? parsed.flags["targets-file"] : void 0;
        const discover = parsed.flags.discover === true;
        if (targetsFile && discover) {
          err("Error: --discover and --targets-file are mutually exclusive\n");
          return 1;
        }
        if (!targetsFile && !discover) {
          err("Usage: artifact-graph packet-audit (--targets-file <path> | --discover) [--out-dir <path>] [--limit <n>] [--format json|markdown] [--mode full|implementation] [--max-per-category <n>] [--summary-only] [--sample-targets <csv>] [--summary-detail full|compact]\n");
          return 1;
        }
        const summaryOnly = parsed.flags["summary-only"] === true;
        const sampleTargetsRaw = typeof parsed.flags["sample-targets"] === "string" ? parsed.flags["sample-targets"] : void 0;
        if (summaryOnly && sampleTargetsRaw) {
          err("Error: --summary-only and --sample-targets are mutually exclusive\n");
          return 1;
        }
        let sampleTargets;
        if (sampleTargetsRaw) {
          sampleTargets = sampleTargetsRaw.split(",").map((s) => s.trim()).filter(Boolean);
          const auditConfig = await loadConfig(root);
          const validTargetTypes = getTargetArtifactTypes(auditConfig);
          for (const st of sampleTargets) {
            const colonIdx = st.indexOf(":");
            if (colonIdx < 0) {
              err(`Invalid --sample-targets entry: "${st}". Expected format "type:id"
`);
              return 1;
            }
            const stType = st.slice(0, colonIdx).trim();
            if (!validTargetTypes.includes(stType)) {
              err(`Invalid --sample-targets entry: "${st}". Type must be one of: ${validTargetTypes.join(", ")}
`);
              return 1;
            }
            const stId = st.slice(colonIdx + 1).trim();
            if (!stId) {
              err(`Invalid --sample-targets entry: "${st}". ID is empty
`);
              return 1;
            }
          }
        }
        const auditOutDir = typeof parsed.flags["out-dir"] === "string" ? parsed.flags["out-dir"] : void 0;
        if (!auditOutDir && !summaryOnly) {
          err("Usage: artifact-graph packet-audit (--targets-file <path> | --discover) [--out-dir <path>] [--limit <n>] [--format json|markdown] [--mode full|implementation] [--max-per-category <n>] [--summary-only] [--sample-targets <csv>] [--summary-detail full|compact]\n");
          err("  --out-dir is required unless --summary-only is set\n");
          return 1;
        }
        const auditFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (auditFormat !== "json" && auditFormat !== "markdown") {
          err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
          return 1;
        }
        const auditMode = typeof parsed.flags.mode === "string" ? parsed.flags.mode : "implementation";
        if (auditMode !== "implementation" && auditMode !== "full") {
          err(`Invalid --mode: "${parsed.flags.mode}". Allowed values: implementation, full
`);
          return 1;
        }
        const auditMaxPerCategory = typeof parsed.flags["max-per-category"] === "string" ? Number(parsed.flags["max-per-category"]) : void 0;
        if (typeof parsed.flags["max-per-category"] === "string") {
          const raw3 = parsed.flags["max-per-category"];
          const num3 = Number(raw3);
          if (!Number.isFinite(num3) || num3 < 1 || !Number.isInteger(num3)) {
            err(`Invalid --max-per-category: "${raw3}". Must be a positive integer
`);
            return 1;
          }
        }
        const limit = typeof parsed.flags.limit === "string" ? Number(parsed.flags.limit) : void 0;
        if (typeof parsed.flags.limit === "string") {
          const rawLimit = parsed.flags.limit;
          const numLimit = Number(rawLimit);
          if (!Number.isFinite(numLimit) || numLimit < 0 || !Number.isInteger(numLimit)) {
            err(`Invalid --limit: "${rawLimit}". Must be a non-negative integer (0 = no limit)
`);
            return 1;
          }
        }
        const summaryDetail = typeof parsed.flags["summary-detail"] === "string" ? parsed.flags["summary-detail"] : void 0;
        if (summaryDetail && summaryDetail !== "full" && summaryDetail !== "compact") {
          err(`Invalid --summary-detail: "${parsed.flags["summary-detail"]}". Allowed values: full, compact
`);
          return 1;
        }
        let summary;
        if (discover) {
          const discoverConfig = await loadConfig(root);
          summary = await discoverAndAuditPackets(root, {
            root,
            outDir: auditOutDir,
            format: auditFormat,
            mode: auditMode,
            maxPerCategory: auditMaxPerCategory,
            limit: limit === 0 ? Infinity : limit,
            summaryOnly,
            sampleTargets,
            summaryDetail,
            universalBaseline: discoverConfig.context?.universal_baseline
          });
        } else {
          const targetsContent = await readFile11(targetsFile, "utf-8");
          const auditConfig2 = await loadConfig(root);
          const parseResult = parseTargetsFile(targetsContent, auditConfig2);
          if (parseResult.errors.length > 0) {
            for (const e of parseResult.errors) {
              err(`Parse error (line ${e.line}): ${e.message} \u2014 ${e.raw}
`);
            }
            return 1;
          }
          if (parseResult.targets.length === 0) {
            err(`No valid targets found in ${targetsFile}
`);
            return 1;
          }
          summary = await auditPackets(root, parseResult.targets, {
            root,
            outDir: auditOutDir,
            format: auditFormat,
            mode: auditMode,
            maxPerCategory: auditMaxPerCategory,
            sourceTargetsPath: targetsFile,
            summaryOnly,
            sampleTargets,
            summaryDetail,
            schema: auditConfig2,
            universalBaseline: auditConfig2.context?.universal_baseline
          });
        }
        if (parsed.flags.format === "json") {
          out(`${JSON.stringify(summary, null, 2)}
`);
        } else {
          out(`Packet Audit Summary
`);
          out(`Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed} | Missing: ${summary.missing}
`);
          for (const t of summary.targets) {
            const statusIcon = t.status === "passed" ? "PASS" : t.status === "failed" ? "FAIL" : "MISS";
            out(`  [${statusIcon}] ${t.type}:${t.id} items=${t.itemsCount} baseline=${t.baselineCount} missing=${t.missingCount} omitted=${t.omittedCount}`);
            if (t.outputPath) out(` -> ${t.outputPath}`);
            out("\n");
            for (const err2 of t.errors) {
              out(`        ${err2}
`);
            }
          }
        }
        if (discover && summary.total === 0) {
          err(`Error: discover mode found 0 targets in ${root}. Is this a valid artifact root?
`);
          return 1;
        }
        return summary.failed > 0 ? 1 : 0;
      }
      case "packet-prompt-audit": {
        const ppaTargetsFile = typeof parsed.flags["targets-file"] === "string" ? parsed.flags["targets-file"] : void 0;
        const ppaDiscover = parsed.flags.discover === true;
        if (ppaTargetsFile && ppaDiscover) {
          err("\u9519\u8BEF\uFF1A--discover \u4E0E --targets-file \u4E92\u65A5\uFF0C\u53EA\u80FD\u9009\u62E9\u4E00\u79CD\u65B9\u5F0F\n");
          return 1;
        }
        if (!ppaTargetsFile && !ppaDiscover) {
          err("Usage: artifact-graph packet-prompt-audit (--targets-file <path> | --discover) [--out-dir <path>] [--format json|markdown] [--max-chars <n>] [--limit <n>] [--summary-only] [--summary-detail full|compact]\n");
          return 1;
        }
        if (parsed.flags.packet) {
          err("\u9519\u8BEF\uFF1Apacket-prompt-audit \u4E0D\u652F\u6301 --packet\uFF0C\u4EC5\u63A5\u53D7 --targets-file \u6216 --discover\n");
          return 1;
        }
        const ppaFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "json";
        if (ppaFormat !== "json" && ppaFormat !== "markdown") {
          err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
          return 1;
        }
        const ppaMaxChars = typeof parsed.flags["max-chars"] === "string" ? Number(parsed.flags["max-chars"]) : DEFAULT_MAX_CHARS;
        if (typeof parsed.flags["max-chars"] === "string") {
          const rawPpa = parsed.flags["max-chars"];
          const numPpa = Number(rawPpa);
          if (!Number.isFinite(numPpa) || numPpa < MIN_PROMPT_CHARS || !Number.isInteger(numPpa)) {
            err(`Invalid --max-chars: "${rawPpa}". Must be an integer >= ${MIN_PROMPT_CHARS}
`);
            return 1;
          }
        }
        const ppaOutDir = typeof parsed.flags["out-dir"] === "string" ? parsed.flags["out-dir"] : void 0;
        const ppaSummaryOnly = parsed.flags["summary-only"] === true;
        const ppaSummaryDetail = typeof parsed.flags["summary-detail"] === "string" ? parsed.flags["summary-detail"] : void 0;
        if (ppaSummaryDetail && ppaSummaryDetail !== "full" && ppaSummaryDetail !== "compact") {
          err(`Invalid --summary-detail: "${parsed.flags["summary-detail"]}". Allowed values: full, compact
`);
          return 1;
        }
        const ppaLimit = typeof parsed.flags.limit === "string" ? Number(parsed.flags.limit) : void 0;
        if (typeof parsed.flags.limit === "string") {
          const rawPpaLimit = parsed.flags.limit;
          const numPpaLimit = Number(rawPpaLimit);
          if (!Number.isFinite(numPpaLimit) || numPpaLimit < 0 || !Number.isInteger(numPpaLimit)) {
            err(`Invalid --limit: "${rawPpaLimit}". Must be a non-negative integer (0 = no limit)
`);
            return 1;
          }
        }
        let ppaSummary;
        if (ppaDiscover) {
          const ppaDiscoverConfig = await loadConfig(root);
          ppaSummary = await discoverAndAuditPromptBatch(root, {
            root,
            outDir: ppaOutDir,
            format: ppaFormat,
            maxChars: ppaMaxChars,
            limit: ppaLimit === 0 ? Infinity : ppaLimit,
            summaryOnly: ppaSummaryOnly,
            summaryDetail: ppaSummaryDetail,
            universalBaseline: ppaDiscoverConfig.context?.universal_baseline
          });
          if (ppaSummary.total === 0) {
            err(`\u9519\u8BEF\uFF1Adiscover \u6A21\u5F0F\u5728 ${root} \u4E2D\u672A\u627E\u5230\u4EFB\u4F55 target\u3002\u8BF7\u786E\u8BA4\u8FD9\u662F\u4E00\u4E2A\u6709\u6548\u7684 artifact root\u3002
`);
            return 1;
          }
        } else {
          let ppaTargetsContent;
          try {
            ppaTargetsContent = await readFile11(ppaTargetsFile, "utf-8");
          } catch (readErr) {
            err(`\u9519\u8BEF\uFF1A\u65E0\u6CD5\u8BFB\u53D6 targets \u6587\u4EF6: "${ppaTargetsFile}" \u2014 ${readErr.message}
`);
            return 1;
          }
          if (ppaTargetsContent.trim().length === 0) {
            err(`\u9519\u8BEF\uFF1Atargets \u6587\u4EF6\u4E3A\u7A7A: "${ppaTargetsFile}"
`);
            return 1;
          }
          const ppaConfig = await loadConfig(root);
          const ppaParseResult = parseTargetsFile(ppaTargetsContent, ppaConfig);
          if (ppaParseResult.errors.length > 0) {
            for (const e of ppaParseResult.errors) {
              err(`Parse error (line ${e.line}): ${e.message} \u2014 ${e.raw}
`);
            }
            return 1;
          }
          if (ppaParseResult.targets.length === 0) {
            err(`No valid targets found in ${ppaTargetsFile}
`);
            return 1;
          }
          ppaSummary = await auditPromptBatch(root, ppaParseResult.targets, {
            root,
            outDir: ppaOutDir,
            format: ppaFormat,
            maxChars: ppaMaxChars,
            sourceTargetsPath: ppaTargetsFile,
            summaryOnly: ppaSummaryOnly,
            summaryDetail: ppaSummaryDetail,
            universalBaseline: ppaConfig.context?.universal_baseline
          });
        }
        if (ppaFormat === "json") {
          out(`${JSON.stringify(ppaSummary, null, 2)}
`);
        } else {
          out(`Packet Prompt Audit Summary
`);
          out(`\u603B\u8BA1: ${ppaSummary.total} | \u901A\u8FC7: ${ppaSummary.passed} | \u5931\u8D25: ${ppaSummary.failed} | \u8B66\u544A: ${ppaSummary.warnings}
`);
          if (ppaSummary.totalOmitted !== void 0 && ppaSummary.totalOmitted > 0) {
            out(`\uFF08compact \u6A21\u5F0F\uFF1A\u5DF2\u7701\u7565 ${ppaSummary.totalOmitted} \u4E2A\u901A\u8FC7\u7684 target \u8BE6\u60C5\uFF09
`);
          }
          if (ppaSummary.countsByType) {
            const cbt = ppaSummary.countsByType;
            const typeEntries = Object.entries(cbt).map(([t, c]) => `${t}=${c.total}/${c.passed}`);
            out(`\u6309\u7C7B\u578B: ${typeEntries.join(" ")}
`);
          }
          for (const t of ppaSummary.targets) {
            const icon = t.ok ? "PASS" : "FAIL";
            out(`  [${icon}] ${t.type}:${t.id} length=${t.length}`);
            if (t.outputPath) out(` -> ${t.outputPath}`);
            out("\n");
            for (const issue2 of t.issues) {
              const sev = issue2.severity === "error" ? "ERROR" : "WARN";
              out(`        [${sev}] ${issue2.code}: ${issue2.message}
`);
            }
          }
        }
        return ppaSummary.failed > 0 ? 1 : 0;
      }
      case "version-index": {
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "json";
        if (format !== "json") {
          err(`Invalid --format: "${parsed.flags.format}". Allowed values: json
`);
          return 1;
        }
        const index = await buildVersionIndex(root);
        const output = `${JSON.stringify(index, null, 2)}
`;
        if (typeof parsed.flags.out === "string") {
          await writeFile7(parsed.flags.out, output);
          out(`Version index written to ${parsed.flags.out}
`);
        } else {
          out(output);
        }
        return 0;
      }
      case "version-lock": {
        const action = parsed.positional[0];
        const lockPath = typeof parsed.flags["lock-path"] === "string" ? parsed.flags["lock-path"] : VERSION_LOCK_PATH;
        if (action === "audit") {
          const versionLockAuditFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
          if (versionLockAuditFormat !== "json" && versionLockAuditFormat !== "markdown") {
            err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
            return 1;
          }
          const config = await loadConfig(root);
          const result = await auditVersionLock(root, lockPath, void 0, config);
          if (versionLockAuditFormat === "json") {
            out(`${JSON.stringify(result, null, 2)}
`);
          } else {
            out(renderVersionLockAuditMarkdown(result, { strictMissingLock: parsed.flags["strict-missing-lock"] === true }));
          }
          return hasBlockingVersionIssues(result.issues, parsed.flags["strict-missing-lock"] === true) && !parsed.flags["warning-only"] ? 1 : 0;
        }
        if (action === "update") {
          const target = typeof parsed.flags.target === "string" ? parsed.flags.target : void 0;
          const source = typeof parsed.flags.source === "string" ? parsed.flags.source : void 0;
          if (!target || !source) {
            err("Usage: artifact-graph version-lock update --target <type:id> --source <path> [--verified-by <path,path>] [--lock-path <path>]\n");
            return 1;
          }
          const verifiedBy = typeof parsed.flags["verified-by"] === "string" ? parsed.flags["verified-by"].split(",").map((item) => item.trim()).filter(Boolean) : void 0;
          const next = await updateVersionLock(root, {
            target,
            source,
            verifiedBy,
            lockPath
          });
          out(`Updated ${lockPath} (${next.locks.length} locks)
`);
          return 0;
        }
        if (action === "bootstrap") {
          const next = await bootstrapVersionLock(root, {
            lockPath,
            force: parsed.flags.force === true
          });
          out(`Bootstrapped ${lockPath} (${next.locks.length} locks)
`);
          return 0;
        }
        if (action === "refresh") {
          const refreshFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
          if (refreshFormat !== "json" && refreshFormat !== "markdown") {
            err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
            return 1;
          }
          const refreshAll = parsed.flags.all === true;
          const refreshChangedOnly = parsed.flags["changed-only"] === true;
          const removeOrphanEdges = parsed.multiFlags["remove-orphan-edge"] ?? [];
          if (!refreshAll && !refreshChangedOnly) {
            err("Usage: artifact-graph version-lock refresh (--all | --changed-only (--staged | --worktree | --base <ref>)) [--remove-orphans | --remove-orphan-edge <edgeId>...] [--format json|markdown] [--lock-path <path>]\n");
            return 1;
          }
          if (parsed.flags.help === true) {
            out("Usage: artifact-graph version-lock refresh (--all | --changed-only (--staged | --worktree | --base <ref>)) [--remove-orphans | --remove-orphan-edge <edgeId>...] [--format json|markdown] [--lock-path <path>]\n");
            return 0;
          }
          if (refreshAll && refreshChangedOnly) {
            err("Error: --all and --changed-only are mutually exclusive\n");
            return 1;
          }
          if (parsed.flags["remove-orphan-edge"] === true) {
            err("Error: --remove-orphan-edge requires an edgeId\n");
            return 1;
          }
          if (parsed.flags["remove-orphans"] === true && removeOrphanEdges.length > 0) {
            err("Error: --remove-orphans and --remove-orphan-edge are mutually exclusive\n");
            return 1;
          }
          let changedPaths = [];
          if (refreshChangedOnly) {
            const changeModeFlags = [
              parsed.flags.staged === true ? "staged" : null,
              parsed.flags.worktree === true ? "worktree" : null,
              typeof parsed.flags.base === "string" ? "base" : null
            ].filter(Boolean);
            if (changeModeFlags.length !== 1) {
              err("Usage: artifact-graph version-lock refresh --changed-only (--staged | --worktree | --base <ref>) [--remove-orphans | --remove-orphan-edge <edgeId>...] [--format json|markdown] [--lock-path <path>]\n");
              return 1;
            }
            const changeResult = await collectChangedPaths(root, {
              mode: changeModeFlags[0],
              base: typeof parsed.flags.base === "string" ? parsed.flags.base : void 0
            });
            if (changeResult.stagedUnstagedConflictPaths.length > 0) {
              err("Cannot refresh staged version locks because these paths have both staged and unstaged changes:\n");
              for (const conflictPath of changeResult.stagedUnstagedConflictPaths) {
                err(`  - ${conflictPath}
`);
              }
              err("Stage or stash the unstaged changes before running changed-only staged refresh.\n");
              return 1;
            }
            const schema = await loadConfig(root);
            const unstagedGraphPaths = [];
            const assetCheckCache = {};
            for (const candidatePath of changeResult.unstagedPaths) {
              if (isGraphRelevantPath(candidatePath, schema) || await isKnowledgeAssetRelevantPath(root, candidatePath, schema, lockPath, assetCheckCache)) {
                unstagedGraphPaths.push(candidatePath);
              }
            }
            if (unstagedGraphPaths.length > 0) {
              err("Cannot refresh staged version locks because graph-relevant unstaged changes may affect working-tree hashes:\n");
              for (const conflictPath of unstagedGraphPaths) {
                err(`  - ${conflictPath}
`);
              }
              err("Stage or stash graph-relevant unstaged changes before running changed-only staged refresh.\n");
              return 1;
            }
            changedPaths = changeResult.changedPaths;
          }
          const result = await refreshVersionLock(root, {
            lockPath,
            changedOnly: refreshChangedOnly,
            changedPaths,
            all: refreshAll,
            removeOrphans: parsed.flags["remove-orphans"] === true,
            removeOrphanEdges
          });
          if (refreshFormat === "json") {
            out(`${JSON.stringify(result, null, 2)}
`);
          } else {
            out(renderVersionLockRefreshMarkdown(result));
          }
          return hasBlockingVersionIssues(result.postAudit.issues, true) && !parsed.flags["warning-only"] ? 1 : 0;
        }
        err("Usage: artifact-graph version-lock audit|update|bootstrap|refresh [options]\n");
        return 1;
      }
      case "trace-version": {
        const target = typeof parsed.flags.target === "string" ? parsed.flags.target : parsed.positional[0];
        if (!target) {
          err("Usage: artifact-graph trace-version --target <type:id> [--format json|markdown] [--lock-path <path>]\n");
          return 1;
        }
        const lockPath = typeof parsed.flags["lock-path"] === "string" ? parsed.flags["lock-path"] : VERSION_LOCK_PATH;
        const traceVersionFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (traceVersionFormat !== "json" && traceVersionFormat !== "markdown") {
          err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
          return 1;
        }
        const result = await traceVersion(root, target, lockPath);
        if (traceVersionFormat === "json") {
          out(`${JSON.stringify(result, null, 2)}
`);
        } else {
          out(renderTraceVersionMarkdown(result));
        }
        return hasBlockingVersionIssues(result.issues, parsed.flags["strict-missing-lock"] === true) && !parsed.flags["warning-only"] ? 1 : 0;
      }
      case "inbox": {
        const subcommand = parsed.positional[0];
        if (subcommand !== "add" && subcommand !== "list" && subcommand !== "match" && subcommand !== "resolve" && subcommand !== "reject") {
          err("\u7528\u6CD5\uFF1Aartifact-graph inbox <add|list|match|resolve|reject> [options]\n");
          return 1;
        }
        const allowedFlagsBySubcommand = {
          add: /* @__PURE__ */ new Set(["root", "inbox", "format", "help", "text", "context", "tags", "tag", "source", "created-at", "limit", "min-score", "lock-timeout-ms"]),
          list: /* @__PURE__ */ new Set(["root", "inbox", "format", "help", "status", "tag", "limit"]),
          match: /* @__PURE__ */ new Set(["root", "inbox", "format", "help", "text", "context", "limit", "min-score"]),
          resolve: /* @__PURE__ */ new Set(["root", "inbox", "format", "help", "id", "promoted-to", "status", "note", "resolved-at", "lock-timeout-ms"]),
          reject: /* @__PURE__ */ new Set(["root", "inbox", "format", "help", "id", "note", "reason", "rejected-at", "lock-timeout-ms"])
        };
        const allowedFlags = allowedFlagsBySubcommand[subcommand];
        const allowedHint = [...allowedFlags].filter((name) => name !== "help").map((name) => `--${name}`).join(", ");
        for (const [flagName, flagValue] of Object.entries(parsed.flags)) {
          if (!allowedFlags.has(flagName)) {
            const displayFlag = flagName.length === 1 ? `-${flagName}` : `--${flagName}`;
            err(`\u672A\u77E5\u9009\u9879 ${displayFlag}\uFF1B\u5B50\u547D\u4EE4 inbox ${subcommand} \u4EC5\u652F\u6301\u4EE5\u4E0B\u9009\u9879\uFF1A${allowedHint}
`);
            return 1;
          }
          if (flagName !== "help" && flagValue === true) {
            err(`\u9009\u9879 --${flagName} \u7F3A\u5C11\u53C2\u6570\u503C\uFF0C\u8BF7\u8865\u5145\u5177\u4F53\u53D6\u503C\u540E\u91CD\u8BD5\u3002
`);
            return 1;
          }
        }
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (format !== "json" && format !== "markdown") {
          err(`\u53C2\u6570 --format \u53D6\u503C\u975E\u6CD5\uFF1A"${String(parsed.flags.format)}"\uFF1B\u4EC5\u5141\u8BB8 json \u6216 markdown\u3002
`);
          return 1;
        }
        const inboxFlag = typeof parsed.flags.inbox === "string" ? parsed.flags.inbox : void 0;
        let limitFlag;
        if (typeof parsed.flags.limit === "string") {
          const rawLimit = parsed.flags.limit.trim();
          const parsedLimit = Number(rawLimit);
          if (!/^[1-9]\d*$/.test(rawLimit) || !Number.isSafeInteger(parsedLimit)) {
            err(`\u53C2\u6570 --limit \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\uFF08\u6536\u5230\uFF1A"${parsed.flags.limit}"\uFF09\uFF0C\u4F8B\u5982 --limit 5\u3002
`);
            return 1;
          }
          limitFlag = parsedLimit;
        }
        let lockTimeoutMsFlag;
        if (typeof parsed.flags["lock-timeout-ms"] === "string") {
          const rawLockTimeout = parsed.flags["lock-timeout-ms"].trim();
          const parsedLockTimeout = Number(rawLockTimeout);
          if (!/^[1-9]\d*$/.test(rawLockTimeout) || !Number.isSafeInteger(parsedLockTimeout)) {
            err(`\u53C2\u6570 --lock-timeout-ms \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\uFF08\u6536\u5230\uFF1A"${parsed.flags["lock-timeout-ms"]}"\uFF09\uFF0C\u4F8B\u5982 --lock-timeout-ms 5000\u3002
`);
            return 1;
          }
          lockTimeoutMsFlag = parsedLockTimeout;
        }
        let minScoreFlag;
        if (typeof parsed.flags["min-score"] === "string") {
          const rawMinScore = parsed.flags["min-score"].trim();
          const parsedMinScore = Number(rawMinScore);
          if (rawMinScore === "" || !Number.isFinite(parsedMinScore) || parsedMinScore < 0 || parsedMinScore > 1) {
            err(`\u53C2\u6570 --min-score \u5FC5\u987B\u4E3A 0 \u5230 1 \u4E4B\u95F4\u7684\u5408\u6CD5\u6570\u503C\uFF08\u6536\u5230\uFF1A"${parsed.flags["min-score"]}"\uFF09\uFF0C\u4F8B\u5982 --min-score 0.2\u3002
`);
            return 1;
          }
          minScoreFlag = parsedMinScore;
        }
        if (subcommand === "add") {
          const textFromFlag = typeof parsed.flags.text === "string" ? parsed.flags.text : void 0;
          const positionalText = parsed.positional.slice(1).join(" ").trim();
          const text = (textFromFlag ?? positionalText).trim();
          if (!text) {
            err("\u7528\u6CD5\uFF1Aartifact-graph inbox add <text> [--context <note>] [--tags <t1,t2> | --tag <tag>...] [--source <src>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]\n");
            return 1;
          }
          const rawTagValues = [
            ...parsed.multiFlags.tags ?? [],
            ...parsed.multiFlags.tag ?? []
          ];
          const tags = rawTagValues.length > 0 ? rawTagValues.flatMap((entry) => entry.split(",")).map((item) => item.trim()).filter(Boolean) : void 0;
          const result2 = await addInboxIdea({
            root,
            inboxPath: inboxFlag,
            text,
            context: typeof parsed.flags.context === "string" ? parsed.flags.context : void 0,
            tags,
            source: typeof parsed.flags.source === "string" ? parsed.flags.source : void 0,
            createdAt: typeof parsed.flags["created-at"] === "string" ? parsed.flags["created-at"] : void 0,
            limit: limitFlag,
            minScore: minScoreFlag,
            lockTimeoutMs: lockTimeoutMsFlag
          });
          out(format === "json" ? `${JSON.stringify(result2, null, 2)}
` : renderInboxAddMarkdown(result2));
          return 0;
        }
        if (subcommand === "list") {
          if (parsed.positional.length > 1) {
            err(`inbox list \u4E0D\u63A5\u53D7\u989D\u5916\u4F4D\u7F6E\u53C2\u6570\uFF1A"${parsed.positional.slice(1).join(" ")}"\uFF1B\u7528\u6CD5\uFF1Aartifact-graph inbox list [--status <status>] [--tag <tag>] [--inbox <path>] [--limit <n>] [--format json|markdown]
`);
            return 1;
          }
          const result2 = await listInboxIdeas({
            root,
            inboxPath: inboxFlag,
            status: typeof parsed.flags.status === "string" ? parsed.flags.status : void 0,
            tag: typeof parsed.flags.tag === "string" ? parsed.flags.tag : void 0,
            limit: limitFlag
          });
          out(format === "json" ? `${JSON.stringify(result2, null, 2)}
` : renderInboxListMarkdown(result2));
          return 0;
        }
        if (subcommand === "resolve") {
          if (parsed.positional.length > 2) {
            err(`inbox resolve \u4E0D\u63A5\u53D7\u989D\u5916\u4F4D\u7F6E\u53C2\u6570\uFF1A"${parsed.positional.slice(2).join(" ")}"\uFF1B\u7528\u6CD5\uFF1Aartifact-graph inbox resolve <id> [--promoted-to <req-id>] [--status promoted|resolved] [--note <text>] [--resolved-at <iso>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]
`);
            return 1;
          }
          const positionalId = typeof parsed.positional[1] === "string" ? parsed.positional[1].trim() : "";
          const flagId = typeof parsed.flags.id === "string" ? parsed.flags.id.trim() : "";
          if (positionalId && flagId && positionalId !== flagId) {
            err(`inbox resolve \u6536\u5230\u51B2\u7A81\u7684\u6761\u76EE\u7F16\u53F7\uFF1A\u4F4D\u7F6E\u53C2\u6570 "${positionalId}" \u4E0E --id "${flagId}" \u4E0D\u4E00\u81F4\u3002
`);
            return 1;
          }
          const id = flagId || positionalId;
          if (!id) {
            err("\u7528\u6CD5\uFF1Aartifact-graph inbox resolve <id> [--promoted-to <req-id>] [--status promoted|resolved] [--note <text>] [--resolved-at <iso>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]\n");
            return 1;
          }
          const result2 = await resolveInboxIdea({
            root,
            inboxPath: inboxFlag,
            id,
            promotedTo: typeof parsed.flags["promoted-to"] === "string" ? parsed.flags["promoted-to"] : void 0,
            status: typeof parsed.flags.status === "string" ? parsed.flags.status : void 0,
            note: typeof parsed.flags.note === "string" ? parsed.flags.note : void 0,
            resolvedAt: typeof parsed.flags["resolved-at"] === "string" ? parsed.flags["resolved-at"] : void 0,
            lockTimeoutMs: lockTimeoutMsFlag
          });
          out(format === "json" ? `${JSON.stringify(result2, null, 2)}
` : renderInboxResolveMarkdown(result2));
          return 0;
        }
        if (subcommand === "reject") {
          if (parsed.positional.length > 2) {
            err(`inbox reject \u4E0D\u63A5\u53D7\u989D\u5916\u4F4D\u7F6E\u53C2\u6570\uFF1A"${parsed.positional.slice(2).join(" ")}"\uFF1B\u7528\u6CD5\uFF1Aartifact-graph inbox reject <id> (--note <text> | --reason <text>) [--rejected-at <iso>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]
`);
            return 1;
          }
          const positionalId = typeof parsed.positional[1] === "string" ? parsed.positional[1].trim() : "";
          const flagId = typeof parsed.flags.id === "string" ? parsed.flags.id.trim() : "";
          if (positionalId && flagId && positionalId !== flagId) {
            err(`inbox reject \u6536\u5230\u51B2\u7A81\u7684\u6761\u76EE\u7F16\u53F7\uFF1A\u4F4D\u7F6E\u53C2\u6570 "${positionalId}" \u4E0E --id "${flagId}" \u4E0D\u4E00\u81F4\u3002
`);
            return 1;
          }
          const id = flagId || positionalId;
          const noteFlag = typeof parsed.flags.note === "string" ? parsed.flags.note.trim() : void 0;
          const reasonFlag = typeof parsed.flags.reason === "string" ? parsed.flags.reason.trim() : void 0;
          if (noteFlag !== void 0 && reasonFlag !== void 0 && noteFlag !== reasonFlag) {
            err(`inbox reject \u53C2\u6570\u51B2\u7A81\uFF1A--note "${noteFlag}" \u4E0E --reason "${reasonFlag}" \u53D6\u503C\u4E0D\u4E00\u81F4\u3002
`);
            return 1;
          }
          const note = noteFlag ?? reasonFlag ?? "";
          if (!id || !note) {
            err("\u7528\u6CD5\uFF1Aartifact-graph inbox reject <id> (--note <text> | --reason <text>) [--rejected-at <iso>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]\n");
            return 1;
          }
          const result2 = await rejectInboxIdea({
            root,
            inboxPath: inboxFlag,
            id,
            note,
            rejectedAt: typeof parsed.flags["rejected-at"] === "string" ? parsed.flags["rejected-at"] : void 0,
            lockTimeoutMs: lockTimeoutMsFlag
          });
          out(format === "json" ? `${JSON.stringify(result2, null, 2)}
` : renderInboxRejectMarkdown(result2));
          return 0;
        }
        const queryFromFlag = typeof parsed.flags.text === "string" ? parsed.flags.text : void 0;
        const positionalQuery = parsed.positional.slice(1).join(" ").trim();
        const query = (queryFromFlag ?? positionalQuery).trim();
        if (!query) {
          err("\u7528\u6CD5\uFF1Aartifact-graph inbox match <query> [--context <note>] [--inbox <path>] [--limit <n>] [--min-score <0..1>] [--format json|markdown]\n");
          return 1;
        }
        const result = await matchInboxIdea({
          root,
          inboxPath: inboxFlag,
          query,
          context: typeof parsed.flags.context === "string" ? parsed.flags.context : void 0,
          limit: limitFlag,
          minScore: minScoreFlag
        });
        out(format === "json" ? `${JSON.stringify(result, null, 2)}
` : renderInboxMatchMarkdown(result));
        return 0;
      }
      case "hooks": {
        const action = parsed.positional[0];
        if (action !== "install-git" && action !== "uninstall" && action !== "uninstall-git") {
          err("Usage: artifact-graph hooks <install-git|uninstall> [--hook pre-commit|pre-push|all] [--uninstall] [--format text|json]\n");
          return 1;
        }
        const isUninstall = action === "uninstall" || action === "uninstall-git" || parsed.flags.uninstall === true;
        const hookFlag = typeof parsed.flags.hook === "string" ? parsed.flags.hook : "all";
        if (hookFlag !== "all" && hookFlag !== "pre-commit" && hookFlag !== "pre-push") {
          err(`Unsupported hook: ${hookFlag} (allowed: pre-commit, pre-push, all)
`);
          return 1;
        }
        const hookFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "text";
        if (hookFormat !== "text" && hookFormat !== "json") {
          err(`Invalid --format: "${String(parsed.flags.format)}". Allowed values: text, json
`);
          return 1;
        }
        const hooks = hookFlag === "all" ? ["pre-commit", "pre-push"] : [hookFlag];
        const prepared = [];
        for (const hookName of hooks) {
          let block = "";
          if (!isUninstall) {
            const templatePath = fileURLToPath4(new URL(`../templates/git-hooks/${hookName}.sh`, import.meta.url));
            block = await readFile11(templatePath, "utf-8");
          }
          prepared.push(await prepareManagedHookBlock({
            hookPath: await resolveGitHookPath(root, hookName),
            block,
            uninstall: isUninstall
          }));
        }
        const results = await applyPreparedManagedHookBlocks(prepared);
        if (hookFormat === "json") {
          out(`${JSON.stringify({ ok: true, results }, null, 2)}
`);
        } else {
          for (const result of results) {
            out(`${result.action}: ${result.hookPath}
`);
          }
        }
        return 0;
      }
      case "doctor": {
        const doctorFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (doctorFormat !== "json" && doctorFormat !== "markdown") {
          err(`Invalid --format: "${parsed.flags.format}". Allowed values: json, markdown
`);
          return 1;
        }
        const report = await doctorArtifactChain(root);
        if (doctorFormat === "json") {
          out(`${JSON.stringify(report, null, 2)}
`);
        } else {
          out(renderDoctorMarkdown(report));
          const config = await loadConfig(root);
          out(`Types: ${Object.keys(config.types).sort().join(", ")}
`);
          out(`Forbidden edges: ${config.forbiddenEdges.length}
`);
        }
        if (!report.nativeBinding.ok) {
          return 1;
        }
        return 0;
      }
      case "validate-review-result": {
        const filePath = typeof parsed.flags.file === "string" ? parsed.flags.file : void 0;
        if (!filePath) {
          err("Usage: artifact-graph validate-review-result --file <path> [--verify-target-digests [json-or-paths]] [--targets <p1,p2>] [--format json]\n");
          return 1;
        }
        const resolvedPath = isAbsolute13(filePath) ? filePath : join19(root, filePath);
        let content;
        try {
          content = await readFile11(resolvedPath, "utf-8");
        } catch (readErr) {
          err(`Error: Cannot read file: "${resolvedPath}" \u2014 ${readErr.message}
`);
          return 1;
        }
        let parsed_json;
        try {
          parsed_json = JSON.parse(content);
        } catch (parseErr) {
          err(`Error: Invalid JSON in "${resolvedPath}" \u2014 ${parseErr.message}
`);
          return 1;
        }
        const digestCheck = await resolveCliExpectedTargetDigests(root, parsed_json, parsed.flags);
        const validationErrors = [
          ...validateReviewResult(
            parsed_json,
            digestCheck.expectedTargetDigests ? { expectedTargetDigests: digestCheck.expectedTargetDigests } : void 0
          ),
          ...digestCheck.precheckErrors
        ];
        if (parsed.flags.format === "json") {
          out(`${JSON.stringify({ valid: validationErrors.length === 0, errors: validationErrors }, null, 2)}
`);
        } else if (validationErrors.length === 0) {
          out("Review result is valid\n");
        } else {
          out(`Review result has ${validationErrors.length} error(s):
`);
          for (const errItem of validationErrors) {
            out(`  ${errItem.path}: ${errItem.message}
`);
          }
        }
        return validationErrors.length === 0 ? 0 : 1;
      }
      case "generate-e2e-registry": {
        const checkMode = parsed.flags.check === true;
        const deterministic = checkMode || parsed.flags.deterministic === true;
        const registry = await generateE2eRegistry(root, { deterministic });
        const output = JSON.stringify(registry, null, 2) + "\n";
        const outPath = typeof parsed.flags.out === "string" ? parsed.flags.out : join19(root, "artifacts/tests/e2e/e2e-test-registry.json");
        if (checkMode) {
          let existing = "";
          try {
            existing = await readFile11(outPath, "utf-8");
          } catch {
            err(`Check failed: ${outPath} does not exist or is not readable
`);
            return 1;
          }
          if (existing !== output) {
            err(`Registry drift detected: ${outPath} differs from deterministic generation
`);
            return 1;
          }
          out(`Registry check passed: ${outPath} matches deterministic generation
`);
          return 0;
        }
        if (typeof parsed.flags.out === "string") {
          await writeFile7(parsed.flags.out, output);
          out(`Registry written to ${parsed.flags.out} (${registry.total_batches} batches, ${registry.total_test_cases} TCs)
`);
        } else {
          out(output);
        }
        return 0;
      }
      case "restructure": {
        const action = parsed.positional[0];
        const format = typeof parsed.flags.format === "string" ? parsed.flags.format : "json";
        const {
          applyRestructure: applyRestructure2,
          gateRestructureOperationPlan: gateRestructureOperationPlan2,
          inspectRestructure: inspectRestructure2,
          planRestructure: planRestructure2,
          pruneRestructureRecovery: pruneRestructureRecovery2,
          recoverRestructure: recoverRestructure2
        } = await Promise.resolve().then(() => (init_restructure(), restructure_exports));
        if (format !== "json") {
          out(`${JSON.stringify({ ok: false, error: { code: "INVALID_FORMAT", message: `Invalid --format: "${format}". Allowed values: json` } }, null, 2)}
`);
          return 1;
        }
        const mechanismOperation = action === "apply" || action === "recover" || action === "prune-recovery" ? action : void 0;
        if (mechanismOperation) {
          const planFlag = typeof parsed.flags.plan === "string" ? parsed.flags.plan : void 0;
          if (!planFlag) {
            out(`${JSON.stringify({ ok: false, error: { code: "PLAN_REQUIRED", message: `restructure ${mechanismOperation} requires --plan <plan.json>` } }, null, 2)}
`);
            return 1;
          }
          const planPath = isAbsolute13(planFlag) ? planFlag : join19(cwd, planFlag);
          let planDocument;
          try {
            planDocument = JSON.parse(await readFile11(planPath, "utf8"));
          } catch (planError) {
            out(`${JSON.stringify({ ok: false, error: { code: "PLAN_UNREADABLE", message: `Cannot read a plan document from ${planPath}: ${planError.message}` } }, null, 2)}
`);
            return 1;
          }
          const gate = await gateRestructureOperationPlan2(mechanismOperation, planDocument);
          if (!gate.ok) {
            out(`${JSON.stringify(gate, null, 2)}
`);
            return 1;
          }
          const confirmCooperativeWriters = parsed.flags["confirm-cooperative-writers"] === true;
          const confirmAllParticipantsStopped = parsed.flags["confirm-all-participants-stopped"] === true;
          const confirmExclusiveMaintenance = parsed.flags["confirm-exclusive-maintenance"] === true;
          if (mechanismOperation === "apply" && !confirmCooperativeWriters) {
            out(`${JSON.stringify({ ok: false, error: { code: "COOPERATIVE_WRITERS_UNCONFIRMED", message: "restructure apply requires --confirm-cooperative-writers" } }, null, 2)}
`);
            return 1;
          }
          if (mechanismOperation === "recover" && !(confirmAllParticipantsStopped && confirmExclusiveMaintenance)) {
            out(`${JSON.stringify({ ok: false, error: { code: "MAINTENANCE_CONFIRMATION_REQUIRED", message: "restructure recover requires both --confirm-all-participants-stopped and --confirm-exclusive-maintenance" } }, null, 2)}
`);
            return 1;
          }
          if (mechanismOperation === "prune-recovery") {
            if (!confirmCooperativeWriters) {
              out(`${JSON.stringify({ ok: false, error: { code: "COOPERATIVE_WRITERS_UNCONFIRMED", message: "restructure prune-recovery requires --confirm-cooperative-writers" } }, null, 2)}
`);
              return 1;
            }
            if (confirmAllParticipantsStopped !== confirmExclusiveMaintenance) {
              out(`${JSON.stringify({ ok: false, error: { code: "MAINTENANCE_CONFIRMATION_REQUIRED", message: "A fault takeover needs --confirm-all-participants-stopped and --confirm-exclusive-maintenance together; neither is accepted alone" } }, null, 2)}
`);
              return 1;
            }
          }
          const result2 = mechanismOperation === "apply" ? await applyRestructure2({ root, planPath, confirmCooperativeWriters }) : mechanismOperation === "recover" ? await recoverRestructure2({
            root,
            planPath,
            allParticipantsStopped: confirmAllParticipantsStopped,
            exclusiveMaintenance: confirmExclusiveMaintenance
          }) : await pruneRestructureRecovery2({
            root,
            planPath,
            confirmCooperativeWriters,
            allParticipantsStopped: confirmAllParticipantsStopped,
            exclusiveMaintenance: confirmExclusiveMaintenance
          });
          out(`${JSON.stringify(result2, null, 2)}
`);
          return result2.ok ? 0 : 1;
        }
        if (action !== "inspect" && action !== "plan") {
          out(`${JSON.stringify({ ok: false, error: { code: "INVALID_COMMAND", message: "Usage: artifact-graph restructure inspect|plan --root <project> --input <file> --format json; restructure apply|recover|prune-recovery --root <project> --plan <plan.json> [--format json]" } }, null, 2)}
`);
          return 1;
        }
        const inputPath = typeof parsed.flags.input === "string" ? parsed.flags.input : void 0;
        if (!inputPath) {
          out(`${JSON.stringify({ ok: false, error: { code: "INPUT_REQUIRED", message: "--input is required" } }, null, 2)}
`);
          return 1;
        }
        const resolvedInput = isAbsolute13(inputPath) ? inputPath : join19(cwd, inputPath);
        let input;
        try {
          input = JSON.parse(await readFile11(resolvedInput, "utf8"));
        } catch (inputError) {
          out(`${JSON.stringify({ ok: false, error: { code: "INPUT_INVALID", message: `Cannot read valid JSON from ${inputPath}: ${inputError.message}` } }, null, 2)}
`);
          return 1;
        }
        if (action === "inspect") {
          const result2 = await inspectRestructure2(root, input);
          out(`${JSON.stringify(result2, null, 2)}
`);
          return result2.ok ? 0 : 1;
        }
        const result = await planRestructure2(root, input);
        out(`${JSON.stringify(result, null, 2)}
`);
        return result.ok && result.data.applicable ? 0 : 1;
      }
      case "contract": {
        const contractAction = parsed.positional[0];
        const contractFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "json";
        if (contractFormat !== "json") {
          out(`${JSON.stringify({ ok: false, error: { code: "INVALID_FORMAT", path: "/format", message: `Invalid --format: "${contractFormat}". Allowed values: json` } }, null, 2)}
`);
          return 1;
        }
        const packageDir = dirname12(fileURLToPath4(import.meta.url));
        const contractsDir = typeof parsed.flags["contracts-dir"] === "string" ? parsed.flags["contracts-dir"] : join19(packageDir, "..", "contracts");
        const revisionDigest = typeof parsed.flags["revision-digest"] === "string" ? parsed.flags["revision-digest"] : void 0;
        async function resolveContract(contractId) {
          const catalog = await loadContractCatalog(contractsDir);
          if (revisionDigest) {
            return catalog.resolveByDigest(contractId, revisionDigest);
          }
          try {
            return catalog.resolve(contractId);
          } catch (e) {
            if (e instanceof ContractError && e.code === "AMBIGUOUS_REVISION") {
              throw e;
            }
            return void 0;
          }
        }
        if (contractAction === "list") {
          const catalog = await loadContractCatalog(contractsDir);
          out(`${JSON.stringify({ ok: true, data: catalog.toJSON() }, null, 2)}
`);
          return 0;
        }
        if (contractAction === "explain") {
          const contractId = typeof parsed.flags.contract === "string" ? parsed.flags.contract : void 0;
          if (!contractId) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: "--contract is required" } }, null, 2)}
`);
            return 1;
          }
          let contract;
          try {
            contract = await resolveContract(contractId);
          } catch (e) {
            if (e instanceof ContractError && e.code === "AMBIGUOUS_REVISION") {
              out(`${JSON.stringify({ ok: false, error: { code: "AMBIGUOUS_REVISION", path: "/contract", message: e.message, details: e.details } }, null, 2)}
`);
              return 1;
            }
            contract = void 0;
          }
          if (!contract) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: `Contract "${contractId}" not found` } }, null, 2)}
`);
            return 1;
          }
          out(`${JSON.stringify({ ok: true, data: {
            identity: contract.identity,
            schema: { $id: contract.schema.$id, title: contract.schema.title, version: contract.schema.version }
          } }, null, 2)}
`);
          return 0;
        }
        if (contractAction === "validate") {
          const contractId = typeof parsed.flags.contract === "string" ? parsed.flags.contract : void 0;
          const dataRaw = typeof parsed.flags.data === "string" ? parsed.flags.data : void 0;
          if (!contractId || !dataRaw) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: "--contract and --data are required" } }, null, 2)}
`);
            return 1;
          }
          let contract;
          try {
            contract = await resolveContract(contractId);
          } catch (e) {
            if (e instanceof ContractError && e.code === "AMBIGUOUS_REVISION") {
              out(`${JSON.stringify({ ok: false, error: { code: "AMBIGUOUS_REVISION", path: "/contract", message: e.message, details: e.details } }, null, 2)}
`);
              return 1;
            }
            contract = void 0;
          }
          if (!contract) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: `Contract "${contractId}" not found` } }, null, 2)}
`);
            return 1;
          }
          let data;
          try {
            data = JSON.parse(dataRaw);
          } catch {
            out(`${JSON.stringify({ ok: false, error: { code: "SCHEMA_VALIDATION_FAILED", path: "/data", message: "--data is not valid JSON" } }, null, 2)}
`);
            return 1;
          }
          const schemaResult = validateContractAgainstSchema(data, contract);
          if (!schemaResult.valid) {
            out(`${JSON.stringify({ ok: false, errors: schemaResult.errors.map((e) => ({ code: "SCHEMA_VALIDATION_FAILED", path: "/", message: e })) }, null, 2)}
`);
            return 1;
          }
          const dataObj = data;
          if (Array.isArray(dataObj.relations)) {
            const relationResult = validateRelations(dataObj.relations, contract);
            if (!relationResult.valid) {
              out(`${JSON.stringify({ ok: false, errors: relationResult.issues }, null, 2)}
`);
              return 1;
            }
          }
          out(`${JSON.stringify({ ok: true, data: { valid: true, issues: [] } }, null, 2)}
`);
          return 0;
        }
        if (contractAction === "check-policy") {
          const contractId = typeof parsed.flags.contract === "string" ? parsed.flags.contract : void 0;
          const policyRaw = typeof parsed.flags.policy === "string" ? parsed.flags.policy : void 0;
          if (!contractId || !policyRaw) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: "--contract and --policy are required" } }, null, 2)}
`);
            return 1;
          }
          let contract;
          try {
            contract = await resolveContract(contractId);
          } catch (e) {
            if (e instanceof ContractError && e.code === "AMBIGUOUS_REVISION") {
              out(`${JSON.stringify({ ok: false, error: { code: "AMBIGUOUS_REVISION", path: "/contract", message: e.message, details: e.details } }, null, 2)}
`);
              return 1;
            }
            contract = void 0;
          }
          if (!contract) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: `Contract "${contractId}" not found` } }, null, 2)}
`);
            return 1;
          }
          let policy;
          try {
            policy = JSON.parse(policyRaw);
          } catch {
            out(`${JSON.stringify({ ok: false, error: { code: "SCHEMA_VALIDATION_FAILED", path: "/policy", message: "--policy is not valid JSON" } }, null, 2)}
`);
            return 1;
          }
          const result = validatePolicyCompatibility(policy, contract);
          if (!result.compatible) {
            out(`${JSON.stringify({ ok: false, errors: result.errors.map((message) => ({ code: "POLICY_INCOMPATIBLE", path: "/policy", message })) }, null, 2)}
`);
            return 1;
          }
          out(`${JSON.stringify({ ok: true, data: { compatible: true, warnings: result.warnings } }, null, 2)}
`);
          return 0;
        }
        if (contractAction === "normalize") {
          const contractId = typeof parsed.flags.contract === "string" ? parsed.flags.contract : void 0;
          const dataRaw = typeof parsed.flags.data === "string" ? parsed.flags.data : void 0;
          if (!contractId || !dataRaw) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: "--contract and --data are required" } }, null, 2)}
`);
            return 1;
          }
          let data;
          try {
            data = JSON.parse(dataRaw);
          } catch {
            out(`${JSON.stringify({ ok: false, error: { code: "SCHEMA_VALIDATION_FAILED", path: "/data", message: "--data is not valid JSON" } }, null, 2)}
`);
            return 1;
          }
          let contract;
          try {
            contract = await resolveContract(contractId);
          } catch (e) {
            if (e instanceof ContractError && e.code === "AMBIGUOUS_REVISION") {
              out(`${JSON.stringify({ ok: false, error: { code: "AMBIGUOUS_REVISION", path: "/contract", message: e.message, details: e.details } }, null, 2)}
`);
              return 1;
            }
            contract = void 0;
          }
          if (!contract) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: `Contract "${contractId}" not found` } }, null, 2)}
`);
            return 1;
          }
          const { normalizeE2eLegacyArtifact: normalizeE2eLegacyArtifact2 } = await Promise.resolve().then(() => (init_contract_kernel(), contract_kernel_exports));
          const result = normalizeE2eLegacyArtifact2(data, contract);
          if (!result.success) {
            out(`${JSON.stringify({ ok: false, errors: result.errors }, null, 2)}
`);
            return 1;
          }
          out(`${JSON.stringify({ ok: true, data: result }, null, 2)}
`);
          return 0;
        }
        if (contractAction === "validate-markers") {
          const contractId = typeof parsed.flags.contract === "string" ? parsed.flags.contract : void 0;
          const markdownPath = typeof parsed.flags.markdown === "string" ? parsed.flags.markdown : void 0;
          if (!contractId || !markdownPath) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: "--contract and --markdown are required" } }, null, 2)}
`);
            return 1;
          }
          let contract;
          try {
            contract = await resolveContract(contractId);
          } catch (e) {
            if (e instanceof ContractError && e.code === "AMBIGUOUS_REVISION") {
              out(`${JSON.stringify({ ok: false, error: { code: "AMBIGUOUS_REVISION", path: "/contract", message: e.message, details: e.details } }, null, 2)}
`);
              return 1;
            }
            contract = void 0;
          }
          if (!contract) {
            out(`${JSON.stringify({ ok: false, error: { code: "CONTRACT_NOT_FOUND", path: "/contract", message: `Contract "${contractId}" not found` } }, null, 2)}
`);
            return 1;
          }
          let markdownContent;
          try {
            markdownContent = await readFile11(markdownPath, "utf-8");
          } catch {
            out(`${JSON.stringify({ ok: false, error: { code: "SCHEMA_VALIDATION_FAILED", path: "/markdown", message: `Could not read markdown file "${markdownPath}"` } }, null, 2)}
`);
            return 1;
          }
          const { validateSemanticMarkers: validateSemanticMarkers2 } = await Promise.resolve().then(() => (init_contract_kernel(), contract_kernel_exports));
          const result = validateSemanticMarkers2(markdownContent, contract);
          if (!result.valid) {
            out(`${JSON.stringify({ ok: false, errors: result.errors.map((e) => ({ code: "MARKER_VALIDATION_FAILED", path: "/", message: e })) }, null, 2)}
`);
            return 1;
          }
          out(`${JSON.stringify({ ok: true, data: { valid: true, issues: [] } }, null, 2)}
`);
          return 0;
        }
        out(`${JSON.stringify({ ok: false, error: { code: "INVALID_COMMAND", path: "/command", message: "Usage: artifact-graph contract list|explain|validate|normalize|check-policy|validate-markers [options]" } }, null, 2)}
`);
        return 1;
      }
      case "refactor-id": {
        const { refactorId: refactorId2, renderRefactorIdMarkdown: renderRefactorIdMarkdown2 } = await Promise.resolve().then(() => (init_refactor_id(), refactor_id_exports));
        if (typeof parsed.flags.format !== "string" && parsed.flags.format !== void 0) {
          out(`${JSON.stringify({ ok: false, error: { code: "INVALID_FORMAT", path: "/format", message: 'Invalid --format: "" (missing value). Allowed values: json, markdown' } }, null, 2)}
`);
          err('Invalid --format: "" (missing value). Allowed values: json, markdown\n');
          return 1;
        }
        const refactorIdFormat = typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (refactorIdFormat !== "json" && refactorIdFormat !== "markdown") {
          out(`${JSON.stringify({ ok: false, error: { code: "INVALID_FORMAT", path: "/format", message: `Invalid --format: "${refactorIdFormat}". Allowed values: json, markdown` } }, null, 2)}
`);
          err(`Invalid --format: "${refactorIdFormat}". Allowed values: json, markdown
`);
          return 1;
        }
        for (const forbidden of ["force", "all", "recursive"]) {
          if (parsed.flags[forbidden] !== void 0) {
            err(`refactor-id \u4E0D\u652F\u6301 --${forbidden}\uFF1A\u9996\u7248\u53EA\u6709\u4E00\u5BF9\u4E00\u6539\u540D\uFF0CD-ACA-29 \u5DF2\u51BB\u7ED3\u547D\u4EE4\u9762
`);
            return 1;
          }
        }
        const from = typeof parsed.flags.from === "string" ? parsed.flags.from : "";
        const to = typeof parsed.flags.to === "string" ? parsed.flags.to : "";
        if (!from || !to) {
          err("Usage: artifact-graph refactor-id --from <type:id> --to <new-id> [--apply] [--approve-prose <file:line,...>] [--format json|markdown]\n");
          return 1;
        }
        const approveProse = typeof parsed.flags["approve-prose"] === "string" ? String(parsed.flags["approve-prose"]).split(",").map((entry) => entry.trim()).filter(Boolean) : [];
        const result = await refactorId2({
          root,
          from,
          to,
          apply: parsed.flags.apply === true,
          approveProse,
          format: refactorIdFormat
        });
        if (refactorIdFormat === "json") {
          out(`${JSON.stringify(result, null, 2)}
`);
        } else {
          out(renderRefactorIdMarkdown2(result));
        }
        return result.ok ? 0 : 1;
      }
      case "alignment-audit": {
        if (parsed.flags["portfolio-root"] === true) {
          err("\u9009\u9879 --portfolio-root \u7F3A\u5C11\u8DEF\u5F84\u53C2\u6570\uFF0C\u8BF7\u4F20\u5165\u9AD8\u9636\u89C4\u5212\u4ED3\u76EE\u5F55\u8DEF\u5F84\u3002\n");
          return 1;
        }
        const rawFormat = parsed.flags.json === true ? "json" : typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (rawFormat !== "json" && rawFormat !== "markdown") {
          err(`\u53C2\u6570 --format \u53D6\u503C\u975E\u6CD5\uFF1A"${rawFormat}"\uFF1B\u4EC5\u5141\u8BB8 json \u6216 markdown\u3002
`);
          return 1;
        }
        const portfolioRoot = typeof parsed.flags["portfolio-root"] === "string" ? parsed.flags["portfolio-root"] : void 0;
        const result = await auditBidirectionalAlignment(root, {
          portfolioRoot,
          strict: parsed.flags.strict === true
        });
        if (rawFormat === "json") {
          out(`${JSON.stringify(result, null, 2)}
`);
        } else {
          out(renderBidirectionalAlignmentAuditMarkdown(result));
        }
        return result.ok ? 0 : 1;
      }
      case "alignment-lock": {
        if (parsed.flags["portfolio-root"] === true) {
          err("\u9009\u9879 --portfolio-root \u7F3A\u5C11\u8DEF\u5F84\u53C2\u6570\uFF0C\u8BF7\u4F20\u5165\u9AD8\u9636\u89C4\u5212\u4ED3\u76EE\u5F55\u8DEF\u5F84\u3002\n");
          return 1;
        }
        const rawFormat = parsed.flags.json === true ? "json" : typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (rawFormat !== "json" && rawFormat !== "markdown") {
          err(`\u53C2\u6570 --format \u53D6\u503C\u975E\u6CD5\uFF1A"${rawFormat}"\uFF1B\u4EC5\u5141\u8BB8 json \u6216 markdown\u3002
`);
          return 1;
        }
        const portfolioRoot = typeof parsed.flags["portfolio-root"] === "string" ? parsed.flags["portfolio-root"] : void 0;
        const result = await refreshBidirectionalAlignmentLocks(root, {
          portfolioRoot
        });
        if (rawFormat === "json") {
          out(`${JSON.stringify(result, null, 2)}
`);
        } else {
          out(renderBidirectionalAlignmentLockMarkdown(result));
        }
        return result.ok ? 0 : 1;
      }
      case "profile": {
        const format = parsed.flags.json === true ? "json" : typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (parsed.flags.format === true || format !== "json" && format !== "markdown") {
          err(`Invalid --format: "${String(parsed.flags.format)}". Allowed values: json, markdown
`);
          return 2;
        }
        const action = parsed.positional[0];
        const allowedFlagsByAction = {
          list: /* @__PURE__ */ new Set(["format", "json", "root", "help"]),
          explain: /* @__PURE__ */ new Set(["tier", "format", "json", "root", "help"]),
          compose: /* @__PURE__ */ new Set(["format", "json", "root", "help"]),
          check: /* @__PURE__ */ new Set(["format", "json", "root", "help"])
        };
        const allowedFlags = action ? allowedFlagsByAction[action] : void 0;
        if (!allowedFlags) {
          err("Usage: artifact-graph profile <list|explain|compose|check> [options]\n");
          return 2;
        }
        const unknownFlags = Object.keys(parsed.flags).filter((flag) => !allowedFlags.has(flag));
        if (unknownFlags.length > 0) {
          err(`Unknown flag(s) for profile ${action}: ${unknownFlags.map((f) => `--${f}`).join(", ")}
`);
          return 2;
        }
        if (typeof parsed.flags.tier === "boolean") {
          err("Flag --tier requires a non-empty tier name.\n");
          return 2;
        }
        try {
          if (action === "list") {
            if (parsed.positional.length > 1) {
              err("Usage: artifact-graph profile list [--format json|markdown]\n");
              return 2;
            }
            const packs = listBuiltInProfilePacks();
            if (format === "json") {
              out(`${JSON.stringify({ schemaVersion: "1.0", packs }, null, 2)}
`);
            } else {
              out(renderProfileListMarkdown(packs));
            }
            return 0;
          }
          if (action === "explain") {
            const packId = parsed.positional[1];
            if (!packId || parsed.positional.length > 2) {
              err("Usage: artifact-graph profile explain <packId> [--tier <tier>] [--format json|markdown]\n");
              return 2;
            }
            const tier = typeof parsed.flags.tier === "string" ? parsed.flags.tier : void 0;
            const explained = explainProfilePack(packId, tier);
            if (format === "json") {
              out(`${JSON.stringify(explained, null, 2)}
`);
            } else {
              out(renderProfileExplainMarkdown(explained));
            }
            return 0;
          }
          if (action === "compose") {
            const specs = parsed.positional.slice(1);
            if (specs.length === 0) {
              err("Usage: artifact-graph profile compose <packSpec...> [--format json|markdown]\n");
              return 2;
            }
            const composed = composeProfilePacks(specs);
            if (format === "json") {
              out(`${JSON.stringify(composed, null, 2)}
`);
            } else {
              out(renderProfileComposeMarkdown(composed));
            }
            return 0;
          }
          if (action === "check") {
            if (parsed.positional.length > 1) {
              err("Usage: artifact-graph profile check [--root <dir>] [--format json|markdown]\n");
              return 2;
            }
            const report = await checkProjectProfilePacks(root);
            if (format === "json") {
              out(`${JSON.stringify(report, null, 2)}
`);
            } else {
              out(renderProfileCheckMarkdown(report));
            }
            return report.valid ? 0 : 1;
          }
          err("Usage: artifact-graph profile <list|explain|compose|check> [options]\n");
          return 2;
        } catch (error) {
          if (error instanceof ProfilePackError) {
            if (format === "json") {
              out(`${JSON.stringify({ ok: false, error: { code: error.code, message: error.message, ...error.details ? { details: error.details } : {} } }, null, 2)}
`);
            } else {
              err(`[${error.code}] ${error.message}
`);
            }
            return 1;
          }
          throw error;
        }
      }
      case "triage": {
        if (parsed.flags.base === true || parsed.flags.paths === true || parsed.flags.worktree !== void 0 && parsed.flags.worktree !== true || parsed.flags.staged !== void 0 && parsed.flags.staged !== true) {
          err("Triage flags --base and --paths require values; --worktree and --staged do not accept values.\n");
          return 2;
        }
        const modeFlags = [
          parsed.flags.worktree === true ? "worktree" : void 0,
          parsed.flags.staged === true ? "staged" : void 0,
          typeof parsed.flags.base === "string" ? "base" : void 0,
          typeof parsed.flags.paths === "string" ? "paths" : void 0
        ].filter((value) => value !== void 0);
        if (modeFlags.length > 1) {
          err("Choose only one triage mode: --worktree, --staged, --base <ref>, or --paths <p1,p2>.\n");
          return 2;
        }
        const format = parsed.flags.json === true ? "json" : typeof parsed.flags.format === "string" ? parsed.flags.format : "markdown";
        if (parsed.flags.format === true || format !== "json" && format !== "markdown") {
          err(`Invalid --format: "${String(parsed.flags.format)}". Allowed values: json, markdown
`);
          return 2;
        }
        const mode = modeFlags[0] ?? "worktree";
        const report = await triageRepositoryChanges({
          root,
          mode,
          ...mode === "staged" ? { staged: true } : {},
          ...mode === "base" ? { base: parsed.flags.base } : {},
          ...mode === "paths" ? { paths: parsed.flags.paths.split(",").map((s) => s.trim()).filter(Boolean) } : {}
        });
        out(format === "json" ? `${JSON.stringify(report, null, 2)}
` : renderRepositoryChangeTriageMarkdown(report));
        return 0;
      }
      default:
        err(helpText());
        return 1;
    }
  } catch (error) {
    if (parsed.command === "contract") {
      const contractError = error;
      out(`${JSON.stringify({ ok: false, error: {
        code: contractError.code ?? "CONTRACT_INTERNAL_ERROR",
        path: "/contract",
        message: contractError.message,
        ...contractError.details ? { details: contractError.details } : {}
      } }, null, 2)}
`);
      return 1;
    }
    err(`${error.message}
`);
    return 1;
  }
}
function hasBlockingVersionIssues(issues, strictMissingLock) {
  return issues.some((issue2) => isVersionLockIssueBlocking({
    status: issue2.status,
    message: issue2.message ?? "",
    severity: issue2.severity
  }, strictMissingLock));
}
function isGraphRelevantPath(path, schema) {
  return path === "artifact-graph.config.yaml" || path === VERSION_LOCK_PATH || matchesConfiguredArtifactPath(path, schema);
}
async function initConfig(root) {
  const configPath = join19(root, "artifact-graph.config.yaml");
  try {
    await access3(configPath);
    throw new Error(`Config already exists: ${configPath}`);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
  await mkdir8(root, { recursive: true });
  await writeFile7(configPath, yaml7.dump(DEFAULT_SCHEMA, { lineWidth: 120 }));
}
function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  const multiFlags = {};
  const positional = [];
  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[index + 1];
      const nextLooksLikeFlag = next && next.startsWith("-") && next.length > 1 && !/\d/.test(next[1]);
      if (next && !nextLooksLikeFlag) {
        flags[key] = next;
        const values = multiFlags[key] ?? [];
        values.push(next);
        multiFlags[key] = values;
        index += 1;
      } else {
        flags[key] = true;
      }
    } else if (token === "-h") {
      flags.help = true;
    } else if (token === "-V") {
      flags.version = true;
    } else if (token.startsWith("-") && token.length > 1) {
      const key = token.slice(1);
      flags[key] = true;
    } else {
      positional.push(token);
    }
  }
  return { command, positional, flags, multiFlags };
}
function parseTimeViewFlag(value, err) {
  if (value === void 0) return void 0;
  if (typeof value !== "string" || !["current", "planned", "history", "all"].includes(value)) {
    err(`Invalid --view: "${String(value)}". Allowed values: current, planned, history, all
`);
    return null;
  }
  return value;
}
async function readReleaseInput(root, value) {
  if (value.includes(",")) return value.split(",");
  const candidate = isAbsolute13(value) ? value : join19(root, value);
  try {
    await access3(candidate);
  } catch {
    return [value];
  }
  const raw = await readFile11(candidate, "utf-8");
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) return parsed;
  } catch {
  }
  return raw.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
}
async function resolveCliExpectedTargetDigests(root, parsedJson, flags) {
  const verifyFlag = flags["expected-target-digests"] ?? flags["verify-target-digests"];
  if (verifyFlag === void 0 || verifyFlag === false) {
    return { precheckErrors: [] };
  }
  const precheckErrors = [];
  const toRelativeKey = (rawPath) => {
    const abs = isAbsolute13(rawPath) ? rawPath : join19(root, rawPath);
    const rel = relative10(root, abs);
    return (!rel.startsWith("..") && !isAbsolute13(rel) ? rel : rawPath).split(sep3).join("/").replace(/^\.\//, "");
  };
  const computeDiskDigests = async (paths) => {
    const map = {};
    for (const rawPath of paths) {
      const trimmed = rawPath.trim();
      if (!trimmed) continue;
      const abs = isAbsolute13(trimmed) ? trimmed : join19(root, trimmed);
      try {
        const bytes = await readFile11(abs);
        map[toRelativeKey(trimmed)] = `sha256:${createHash6("sha256").update(bytes).digest("hex")}`;
      } catch (error) {
        precheckErrors.push({
          path: `$.review.target_digests[${JSON.stringify(toRelativeKey(trimmed))}]`,
          message: `\u5F85\u6838\u5BF9\u7684\u76EE\u6807\u6587\u4EF6\u65E0\u6CD5\u8BFB\u53D6\uFF1A"${trimmed}" \u2014 ${error.message}`
        });
      }
    }
    return Object.keys(map).length > 0 ? map : void 0;
  };
  if (typeof verifyFlag === "string") {
    const trimmed = verifyFlag.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return { expectedTargetDigests: parsed, precheckErrors };
        }
      } catch (error) {
        precheckErrors.push({
          path: "$.options.expectedTargetDigests",
          message: `\u65E0\u6CD5\u89E3\u6790\u76EE\u6807\u6458\u8981\u6620\u5C04 JSON\uFF1A${error.message}`
        });
        return { precheckErrors };
      }
    }
    const candidateJsonPath = isAbsolute13(trimmed) ? trimmed : join19(root, trimmed);
    if (trimmed.endsWith(".json")) {
      try {
        const fileContent = JSON.parse(await readFile11(candidateJsonPath, "utf-8"));
        if (fileContent && typeof fileContent === "object" && !Array.isArray(fileContent)) {
          return { expectedTargetDigests: fileContent, precheckErrors };
        }
      } catch {
      }
    }
    const expectedTargetDigests2 = await computeDiskDigests(trimmed.split(","));
    return { expectedTargetDigests: expectedTargetDigests2, precheckErrors };
  }
  if (typeof flags.targets === "string" && flags.targets.trim().length > 0) {
    const expectedTargetDigests2 = await computeDiskDigests(flags.targets.split(","));
    return { expectedTargetDigests: expectedTargetDigests2, precheckErrors };
  }
  const declaredPaths = /* @__PURE__ */ new Set();
  if (parsedJson && typeof parsedJson === "object" && !Array.isArray(parsedJson)) {
    const obj = parsedJson;
    if (obj.review && typeof obj.review === "object" && !Array.isArray(obj.review)) {
      const reviewObj = obj.review;
      if (reviewObj.target_digests && typeof reviewObj.target_digests === "object" && !Array.isArray(reviewObj.target_digests)) {
        for (const k of Object.keys(reviewObj.target_digests)) declaredPaths.add(k);
      }
      for (const field of ["files", "source_files"]) {
        const arr = reviewObj[field];
        if (Array.isArray(arr)) {
          for (const item of arr) if (typeof item === "string" && item.trim()) declaredPaths.add(item);
        }
      }
    }
    if (Array.isArray(obj.evidence)) {
      for (const ev of obj.evidence) {
        if (ev && typeof ev === "object" && !Array.isArray(ev)) {
          const item = ev;
          if ((item.type === "reviewed-input" || item.type === "target-digest") && typeof item.path === "string") {
            declaredPaths.add(item.path);
          }
        }
      }
    }
  }
  if (declaredPaths.size === 0) {
    precheckErrors.push({
      path: "$.review.target_digests",
      message: "\u5DF2\u5F00\u542F --verify-target-digests\uFF0C\u4F46\u5BA1\u9605\u7ED3\u679C\u672A\u58F0\u660E\u4EFB\u4F55\u76EE\u6807\u6587\u4EF6\u6216 target_digests \u6458\u8981\u7ED1\u5B9A\uFF08\u9632\u4E32\u5355\u62E6\u622A\uFF09"
    });
    return { precheckErrors };
  }
  const expectedTargetDigests = await computeDiskDigests([...declaredPaths]);
  return { expectedTargetDigests, precheckErrors };
}
function helpText() {
  return `artifact-graph <command>

Commands:
  init
  scan
  validate [--format json] [--warning-only] [--include scenario-prd-links,e2e-coverage]
  check-professional --root <target> --format json [--conclusion-output <absolute-path>]
      Read-only composition of validate, version-lock audit, and coverage. Does not write graph cache.
      Absent artifact-graph.config.yaml is GRAPH_CHECK_UNAVAILABLE / not-performed; default loadConfig is not used here.
      Optional proof file is created exclusively and never overwrites an existing proof.
  read-proof --proof-root <root> --proof <relative> --format json
      Read one artifact-graph professional proof. Does not rescan the target or treat review-result as this contract.
  query [<target> | --from <code>] [--to <code>] [--depth <n>] [--view current|planned|history|all] [--format json]
  context (--target <type>:<id> | --feature <id> | --scenario <id> | --decision <id> | --design <id> | --e2e-test <id>) [--mode full|implementation] [--max-per-category <n>] [--view current|planned|history|all] [--format json]
  packet (--target <type>:<id> | --feature <id> | --scenario <id> | --decision <id> | --design <id> | --e2e-test <id>) [--mode full|implementation] [--max-per-category <n>] [--view current|planned|history|all] [--format json|markdown] [--out <path>] [--no-validate]
  impact [--worktree|--staged|--base <ref>|--paths <p1,p2>] [--triage] [--format json|markdown]
      Read-only impact report with direct/related artifacts, optional semantic triage, and explicit unmapped path categories.
  triage [--root <dir>] [--worktree|--staged|--base <ref>|--paths <p1,p2>] [--format json|markdown]
      Semantic change triage: classifies diffs as structural_relation, substantive_semantic, or cosmetic_prose and derives downstream sync targets.
  profile list [--format json|markdown]
  profile explain <packId> [--tier <tier>] [--format json|markdown]
  profile compose <packSpec...> [--format json|markdown]
  profile check [--root <dir>] [--format json|markdown]
      Manage and compose pluggable domain profile packs (skill-family, software-engineering, portfolio-governance, process-governance).
  coverage [--release-input <file-or-comma-list>] [--format json|markdown]
      Reports graph and scan boundaries. Declarations and file lists never imply behavior or release success.
  packet-prompt (--target <type>:<id> | --feature <id> | --scenario <id> | --decision <id> | --design <id> | --e2e-test <id> | --packet <path>) [--max-chars <n>] [--format markdown] [--out <path>]
  packet-audit (--targets-file <path> | --discover) [--out-dir <path>] [--limit <n>] [--format json|markdown] [--mode full|implementation] [--max-per-category <n>] [--summary-only] [--sample-targets <type:id,...>] [--summary-detail full|compact]
  packet-prompt-audit (--targets-file <path> | --discover) [--out-dir <path>] [--format json|markdown] [--max-chars <n>] [--limit <n>] [--summary-only] [--summary-detail full|compact]
  version-index [--format json] [--out <path>]
  version-lock audit [--format json|markdown] [--warning-only] [--strict-missing-lock] [--lock-path <path>]
      Checks declared relationships, not complete release-file or artifact coverage.
      Source annotations: standalone // @feature A1 or <!-- @feature A1 -->;
      configure types.test.paths. See INSTALL.md: Code Traceability And Coverage Boundaries.
  version-lock update --target <type:id> --source <path> [--verified-by <path,path>] [--lock-path <path>]
  version-lock bootstrap [--force] [--lock-path <path>]
  version-lock refresh (--all | --changed-only (--staged | --worktree | --base <ref>)) [--remove-orphans | --remove-orphan-edge <edgeId>...] [--format json|markdown] [--lock-path <path>]
      --remove-orphans  delete locks whose artifact, source, or traceability edge no longer
                        exists (default: retain them). Typical cleanup after deleting or
                        splitting artifacts:
                          artifact-graph version-lock refresh --all --remove-orphans --format markdown
                          git diff artifacts/traceability-version-lock.json   # review
                          git add artifacts/traceability-version-lock.json    # stage, then commit
      --remove-orphan-edge <edgeId>
                        delete only the named edge when it is still orphaned; repeat for
                        multiple edges. Mutually exclusive with --remove-orphans.
  alignment-audit [--root <dir>] [--portfolio-root <dir>] [--strict] [--json] [--format json|markdown]
      \u8DE8\u5C42\u53CC\u5411\u4E00\u81F4\u6027\u673A\u68B0\u68C0\u67E5\uFF1A\u6838\u67E5\u5355\u4ED3\u516C\u5F00\u5165\u53E3\u8BA4\u9886\uFF08implementationSurface\uFF09\u4E0E\u4EE3\u7801/\u6D4B\u8BD5\u9501\u3001\u9AD8\u9636\u62C6\u5206\u6E05\u5355\uFF08portfolio-allocations.json\uFF09\u4E0E\u673A\u5668\u6D3E\u751F\u6EE1\u8DB3\u6001\u3001\u5B50\u9879\u76EE\u4E0A\u6E38\u56DE\u6307\u7ED1\u5B9A\uFF08upstream-bindings.json\uFF09\u3002
  alignment-lock [--root <dir>] [--portfolio-root <dir>] [--json] [--format json|markdown]
      \u5F53\u9AD8\u9636\u89C4\u5212\u4E0E\u4E0B\u6E38\u8BE6\u8BBE\u4E24\u7AEF\u6587\u4EF6\u5747\u771F\u5B9E\u5B58\u5728\u4E14\u5DF2\u58F0\u660E\u5BF9\u79F0\u7ED1\u5B9A\u65F6\uFF0C\u540C\u6B65\u5237\u65B0\u53CC\u5411 SHA-256 \u6458\u8981\u3002
  trace-version --target <type:id> [--format json|markdown] [--warning-only] [--strict-missing-lock] [--lock-path <path>]
  inbox add <text> [--context <note>] [--tags <t1,t2> | --tag <tag>...] [--source <src>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]
  inbox list [--status <status>] [--tag <tag>] [--inbox <path>] [--limit <n>] [--format json|markdown]
  inbox match <query> [--context <note>] [--inbox <path>] [--limit <n>] [--min-score <0..1>] [--format json|markdown]
  inbox resolve <id> [--promoted-to <req-id>] [--status promoted|resolved] [--note <text>] [--resolved-at <iso>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]
  inbox reject <id> (--note <text> | --reason <text>) [--rejected-at <iso>] [--inbox <path>] [--lock-timeout-ms <ms>] [--format json|markdown]
      \u8F7B\u91CF\u8DE8\u9879\u76EE\u60F3\u6CD5\u9700\u6C42\u6C60\uFF1A\u652F\u6301\u96F6\u914D\u7F6E\u4FDD\u5B58\uFF08captured\uFF09\u3001\u67E5\u91CD\u68C0\u7D22\u3001\u5E76\u53D1\u6392\u4ED6\u9501\u4E0E\u539F\u5B50\u72B6\u6001\u6D41\u8F6C\uFF08promoted / resolved / rejected\uFF09\u3002
  hooks install-git [--hook pre-commit|pre-push|all] [--uninstall] [--format text|json]
  hooks uninstall [--hook pre-commit|pre-push|all] [--format text|json]
      \u5E42\u7B49\u79FB\u9664\u53D7\u7BA1 Git Hook \u7247\u6BB5\uFF0C\u5B8C\u6574\u4FDD\u7559\u7528\u6237\u81EA\u5B9A\u4E49 Hook \u5185\u5BB9\u4E0E\u6587\u4EF6\u6743\u9650\u3002
  next-id <type> --range <name>
  render [--format mermaid]
  doctor [--format json|markdown]
  refactor-id --from <type:id> --to <new-id> [--apply] [--approve-prose <file:line,...>] [--format json|markdown]
      \u5B89\u5168\u5236\u54C1\u6807\u8BC6\u4E00\u5BF9\u4E00\u91CD\u6784\uFF1A\u7F3A\u7701 dry-run \u53EA\u8F93\u51FA\u8BA1\u5212\uFF1B--apply \u4EE5\u5355\u4E00\u4E8B\u52A1\u6539\u5199\u7ED3\u6784\u5316
      \u767D\u540D\u5355\u4F4D\u7F6E\u5E76\u81EA\u52A8 rescan \u8BC1\u660E\u3002\u9501\u4E0D\u81EA\u52A8\u5237\u65B0\uFF0Capply \u540E\u6309\u63D0\u793A\u8FD0\u884C
      version-lock refresh --changed-only --worktree\u3002
  restructure inspect --root <project> --input <request.json> [--format json]
  restructure plan --root <project> --input <mapping.json> [--format json]
  restructure apply --root <project> --plan <plan.json> --confirm-cooperative-writers [--format json]
  restructure recover --root <project> --plan <plan.json> --confirm-all-participants-stopped --confirm-exclusive-maintenance [--format json]
  restructure prune-recovery --root <project> --plan <plan.json> --confirm-cooperative-writers [--confirm-all-participants-stopped --confirm-exclusive-maintenance] [--format json]
      apply \u5DF2\u5F00\u653E\u5E76\u5728\u5408\u683C\u73AF\u5883\u771F\u5B9E\u5199\u5165\uFF1A\u5E73\u53F0\u8D44\u683C\u4EC5 Darwin/arm64/APFS\uFF0C\u5176\u4ED6\u5E73\u53F0\u4ECD\u53EF\u7528 inspect/plan\uFF0C
      apply \u4EE5 APPLY_ENVIRONMENT_UNSUPPORTED \u62D2\u7EDD\uFF0C\u4E0D\u4F1A\u964D\u7EA7\u6210\u65E0\u4E8B\u52A1\u5199\u5165\u3002\u6587\u4EF6\u96C6\u5408\u5199\u5165\u80FD\u529B\u7684\u6210\u719F\u5EA6\u4E3A
      candidate\uFF1A\u4EE5\u5408\u4F5C\u5F0F\u5199\u8005\u4E3A\u524D\u63D0\u4E14\u4E0D\u81EA\u8BC1\u8BE5\u524D\u63D0\uFF0Capply \u4E0E prune-recovery \u5FC5\u987B\u7ED9\u51FA
      --confirm-cooperative-writers\uFF0C\u7F3A\u5931\u5373\u62D2\u7EDD\u5199\u5165\uFF1Brecover \u5FC5\u987B\u540C\u65F6\u7ED9\u51FA
      --confirm-all-participants-stopped \u4E0E --confirm-exclusive-maintenance\u3002\u6062\u590D\u6750\u6599\u9ED8\u8BA4\u4FDD\u7559\uFF0C
      \u53EA\u6709\u663E\u5F0F prune-recovery \u624D\u6E05\u7406\u3002\u8BA1\u5212\u6587\u6863\u4FDD\u5B58\u5728\u5199\u96C6\u4E4B\u5916\u7684\u666E\u901A\u76EE\u5F55\uFF1A\u6062\u590D\u53EA\u4F9D\u8D56\u8BE5\u6587\u6863\uFF0C
      \u4E0D\u4F9D\u8D56\u8FDB\u7A0B\u72B6\u6001\u3002
  validate-review-result --file <path> [--verify-target-digests [json-or-paths]] [--targets <p1,p2>] [--format json]
      \u6821\u9A8C\u5BA1\u9605\u7ED3\u679C\u534F\u8BAE\u7ED3\u6784\u4E0E\u8EAB\u4EFD\u72EC\u7ACB\u6027\uFF1B\u4F20\u5165 --verify-target-digests \u65F6\u989D\u5916\u6838\u5BF9\u76EE\u6807\u6587\u4EF6 SHA-256 \u6458\u8981\uFF0C\u62E6\u622A\u65E7\u5FEB\u7167\u6DF7\u5165\u4E0E\u4E32\u5355\u3002
  generate-e2e-registry [--deterministic] [--out <path>] [--check]
  contract list [--contracts-dir <path>] [--format json]
  contract explain --contract <major-id> [--contracts-dir <path>] [--format json]
  contract validate --contract <major-id> --data <json> [--contracts-dir <path>] [--format json]
  contract normalize --contract <major-id> --data <json> [--format json]
  contract check-policy --contract <major-id> --policy <json> [--contracts-dir <path>] [--format json]
  contract validate-markers --contract <major-id> --markdown <path> [--contracts-dir <path>] [--format json]

Options:
  --version, -V  Print package version and exit
  --help, -h     Print this help message and exit
`;
}
function isCliEntrypoint(argvPath) {
  if (!argvPath) {
    return false;
  }
  try {
    return realpathSync5(argvPath) === realpathSync5(fileURLToPath4(import.meta.url));
  } catch {
    return false;
  }
}
var init_cli = __esm({
  "src/cli.ts"() {
    init_index();
    init_impact();
    init_coverage();
    init_contract_kernel();
    init_target_selector();
    init_packet_audit();
    init_packet_validator();
    init_packet_prompt();
    init_packet_prompt_validator();
    init_packet_prompt_audit();
    init_cli_resolver();
    init_native_binding_diagnostics();
    init_review_result_validator();
    init_git_changes();
    init_git_hook_path();
    init_hook_installer();
    init_inbox();
    init_versioned_traceability();
    init_professional_conclusion();
    init_bidirectional_alignment();
    init_profile_pack_registry();
    init_semantic_change_triage();
    if (isCliEntrypoint(process.argv[1])) {
      void runCli(process.argv.slice(2)).then((code) => {
        process.exitCode = code;
      });
    }
  }
});
init_cli();
export {
  runCli
};
