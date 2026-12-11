# Evidence before removal

For every candidate, preserve a small record: repository and revision, file or symbol, finding source, proposed removal, inspected entry points and consumers, dynamic references, side effects, compatibility limits, decision and verification recipe. A decision needs evidence about the candidate, not only a tool's aggregate result.

## Trace the roots

Inspect the roots the project actually uses: application and package entry points, exported types and symbols, CLI commands, routes, jobs, migrations, build and release scripts, test runners, generated code, registration tables and deployment configuration. Follow imports and callers from those roots, then check convention-based and runtime-discovered paths that static tools can miss.

Read the analyzer's configuration and documented limitations. A skipped workspace, missing generated source, inaccessible consumer or unresolved framework convention narrows its conclusion. Keep that limit in the candidate record. Do not expand analyzer exclusions merely to produce a clean report.

| Candidate | Evidence needed before removal |
|---|---|
| Unread local or private helper | No live caller in the scoped graph, with initializer and property-access effects preserved. |
| Unimported module or file | Not an entry point, resource, convention-discovered module, generated input, side-effect import or tool/deployment reference. |
| Unused export | Local and cross-repository consumers checked, public package surfaces accounted for, and compatibility obligations settled. A test consumer also counts. |
| Dependency | No source, runtime, tool, script, plugin, asset, type, codegen, install or deployment use; peer and optional obligations accounted for; clean installation exercised. |
| Apparently unreachable branch | Its condition is impossible under the supported runtime contract, rather than merely absent from test coverage. Preserve error and fallback behavior. |
| Duplicate implementation | Callers agree on semantics, ownership and lifecycle; names and similar bodies do not prove interchangeability. |

## Dynamic and external consumers

Search configuration values, strings, manifests, reflection, dependency-injection registration and framework naming conventions. Runtime discovery may load a file without any import referring to it. A CLI invoked by a build script may require a dependency that application source never imports.

A barrel export is an interface even when its implementation has no internal callers. Check package export maps, supported import paths, generated clients, documented examples and other repositories named by the system baseline. Type-only exports have consumers too. An external consumer cannot be disproved by a local search; retain the interface or use a separately authorized deprecation process.

Do not infer that a disabled feature, an old migration, a disaster-recovery script or an environment-specific adapter is dead. Check its support and deployment contract first. Documentation can identify a consumer but does not by itself establish that every consumer was inspected.

## Preserve initialization effects

BEFORE, with an unread local binding:

```ts
const registration = registerHandlers();
startServer();
```

AFTER, only when the binding is unused and the initialization remains required:

```ts
registerHandlers();
startServer();
```

Deleting the whole first statement would change the registration that precedes startup. The same distinction applies to bare imports, destructuring getters and dependency initialization. A return value being unused does not make evaluating the expression unnecessary.

## Verify the delivered form

When a manifest or package boundary changes, test the form users receive. Install into a fresh owned environment using the resulting lockfile, build the package or executable, and run the consumer or workflow. Preserve the original dependency graph and review unrelated resolution drift before accepting a new lockfile.

A successful run inside a workspace with old artifacts proves less than a clean install. Likewise, a compiler can establish type consistency without exercising a plugin, process startup or published import path. Name the boundary each check actually reached.
