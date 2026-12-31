# Choosing a skill

Four of these skills deal with types that vary, and the boundaries between them are the thing people get wrong.

`discriminated-unions` is about the *type*: a bag of correlated optional fields becomes a union of arms tagged by a discriminant.

`entity-factory` is about *building* values of such a union. Many kinds, one shared output contract, a registry instead of a growing `switch`. These two are ordered: a registry is worth building once the type is a proper tagged union, so if the variants are still an object with optional fields, fix the type first. The other two have no such dependency. A sum or a config merge needs no union at all, and a wrapper with one shape, such as a value per locale, needs no discriminant.

`domain-functors` is about *mapping over* one wrapper whose slots all hold the same kind of payload. The arms are not different things, they are the same thing held two or three ways, so one `map` serves every operation.

`algebraic-composition` is about *combining* many values into one. Folding a list of events into a state, merging two config objects, collecting every validation error rather than stopping at the first.

Two more pairs worth separating. `effects-as-values` owns failure and I/O as values (`Result`, `Task`), so anything about where to put a `try/catch` or how to test without mocks goes there, not to `functional-architecture`. And `policy-as-data` is the only one of the code-shape skills that is a boundary problem rather than a code-shape problem: a rule can be perfectly pure, perfectly composed, and still exist twice in two separately deployable units.

The design skills overlap in a different way. Most of them hand some of the work to a fresh-context subagent, because the agent that made something is the worst placed to doubt it, and three of them are easy to confuse.

`architect` settles the shape: two sketches, four tests, one pick, and on expensive designs a fresh agent challenging the pick before any code. It is where a change that needs any design at all starts, and it decides whether the others are needed.

`arena` runs the same brief several times on different models before the decision is made, then merges. The candidates are builders, each trying to produce the best version.

`interrogate` runs after the change exists, and its agents are adversaries, each trying to break it. Only failures a command reproduces survive, so it is not a review of style or structure.

`tdd` and `interrogate` meet at the finding. An adversary's reproduction command is the natural first failing test, and `tdd` turns it into a regression test before the fix.

`fact-check` is the same discipline applied to prose. `interrogate` attacks the code, and `fact-check` checks what the PR description and reports say about the code, including whether "covered by tests" means a test someone saw fail.

`tdd` and `prune-tests` look at tests from opposite ends. `tdd` writes one test and proves it can fail. `prune-tests` takes a suite that already exists and finds the tests that cannot, then reports before anything is removed.

`agent-context` applies the claims discipline to what an agent loads before it starts: a context line or a memory is a claim that keeps getting acted on long after the change that made it true.

`system-context` reconstructs the deeper model those instructions point at: business rules, domain language, platform boundaries and contracts across repositories. It separates observed code from approved requirements, pins evidence per repository, and checks proposed features and changed implementations against that baseline. `agent-context` keeps the entry point lean; `fact-check` checks the prose shipped with one change.

`proof-of-done` sits between `tdd` and `interrogate`. `tdd` pins one behaviour with a test seen failing, and `interrogate` tries to break the finished change. `proof-of-done` asks a plainer question: what was promised, and where is the run that shows it, taken through the surface a user touches. `fact-check` then checks that the report describes that run and not a remembered one.

`user-qa` organizes an assessment of an app or connected apps. It uses `system-context` for requirements, checks customer access and data foundations before dependent journeys, provisions missing test fixtures, and drives the running product without changing existing tests. `proof-of-done` names the proof for one task; `user-qa` maintains scenario-level coverage, independent verification and gaps. Its final report goes through `fact-check`.

`code-cleanup` starts with a `system-context` audit, proves removal candidates against entry points and consumers, then removes unused code or dependencies and simplifies implementation in small batches. It uses `tdd` for discriminating behavior guards, `interrogate` for materially risky changes and `user-qa` for actual workflows. It preserves existing expectations; `prune-tests` is a separate coverage decision and `no-comments` is a narrower comment pass.

`api-first` works on a whole app rather than one change. It audits the service, its clients, its assistant tools and its gateway against a fixed checklist, then moves one item per pass with state kept in a file, so it can loop across many apps. It hands the map of contracts and consumers to `system-context`, rules that live in a client to `policy-as-data`, ids and publishing to `one-way-doors`, and its acceptance checks to `proof-of-done`. A single new endpoint is a design question for `architect` instead.

`capture-intent` and `sdlc` sit before and around the rest. `capture-intent` writes down why a change should exist, interviews the requester until it is concrete and leaves acceptance to the owner; `system-context` then checks that intent against existing rules. `sdlc` is the map of the whole lifecycle: which of these skills runs in each phase, which agent role does the work, what starts it and what gate stops it, and whether a rule belongs in a context file, a skill, an agent or a hook.

`one-way-doors` is the run-time counterpart of the section on shapes that are expensive to reverse in `architect`. `architect` gives a persisted format or a public API extra care at design time. `one-way-doors` gives a send, a delete, a payment or a publish the same care when an agent or an automation is the one acting, and says which changes still need a person to review them.

`corrections-to-checks` picks up where `agent-context` stops. `agent-context` decides where a fact belongs and says a rule the code can enforce belongs in the code. `corrections-to-checks` is how the rule gets there: state the correction as something true or false, pick the cheapest mechanism that can fail, see it fail, and delete the line it replaces. `no-comments` does the same for a rule that only a comment was guarding.

`arena` and `interrogate` use Claude models only, Fable, Opus and Sonnet, so their judges and adversaries cannot come from another vendor. Each compensates in its own way: the arena's judge is blinded to which model wrote what, and each adversary gets a different line of attack.

`draw-calls` stands apart from both families, because it is about one kind of program and not about code in general. It applies when a three.js, WebGL or WebGPU scene is slow because of how many objects it draws. It ends with a picture comparison, and `proof-of-done` covers playing the scene afterwards.
