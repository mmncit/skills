# Credits

`domain-functors` is derived from Adam Dueck's [Practical uses for functional programming with NLP](https://adueck.github.io/blog/practical-uses-for-functional-programming-with-nlp/), with a tagged encoding in place of the post's bare union.

`policy-as-data` is based on Jay Freestone's [Ship the policy, not the code](https://www.jayfreestone.com/writing/share-the-policy-not-the-code).

`draw-calls` is based on Dan Greenheck's [Draw calls: the silent killer](https://threejsroadmap.com/blog/draw-calls-the-silent-killer), restated in this repository's own words. Its README says what was added here.

The design skills `architect`, `arena`, `interrogate`, `tdd`, `strong-typescript` and `no-comments` are adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack), copyright (c) 2026 Lauren Tan and released under the MIT license, whose full text is in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md). The adaptations keep every multi-model step on Claude models and drop the parts that depend on one editor.

Other ideas in the design skills are restated in this repository's own words, with nothing copied, and each skill's README says which came from where. They come from Matt Pocock's [skills](https://github.com/mattpocock/skills), which build on John Ousterhout's deep modules and "design it twice"; Addy Osmani's [agent-skills](https://github.com/addyosmani/agent-skills); and [rdf](https://github.com/rfxn/rdf) by R-fx Networks, which is also where the methods behind `fact-check`, `prune-tests` and `agent-context` come from.

`system-context` combines methods from [DiUS codebase-discovery](https://github.com/DiUS/agent-toolkit), [DeepInit](https://github.com/deepfusionlabs/deep-init) and [Reversa](https://github.com/sandeco/reversa), restated in this repository's own words. Its README links the inspected revisions and explains which methods informed it.

`user-qa` combines methods from [opslane/verify](https://github.com/opslane/verify), [enhance-qa](https://github.com/rohanvijaykumar/enhance-qa), [gstack](https://github.com/garrytan/gstack), [agent-browser dogfood](https://github.com/vercel-labs/agent-browser) and [Qualiow](https://github.com/willcoliveira/qualiow-exploratory-testing-skills). The workflow is restated in this repository's own words; its README names the inspected revisions and the method taken from each.

`proof-of-done`, `one-way-doors` and `corrections-to-checks`, and the excuse case in `no-comments`, restate ideas collected in Nate Herk's video [SpaceX Engineer Explains: The New Rules of Building With AI](https://www.youtube.com/watch?v=M7DZS0WnrGA). The video takes turning corrections into deterministic checks from a talk by Lauren Tan at the AI Engineer conference, credits Matt Pocock with the door test for which changes need careful review, and draws the rest from the Claude Code documentation, Anthropic's engineering team and its own experiments. The one-way and two-way door terms were popularized by Jeff Bezos's 2015 letter to Amazon shareholders. Each skill's README says which idea it took, and all of it is restated in this repository's own words.

`capture-intent` and `sdlc` follow Anthropic's [AI-native SDLC playbook](https://academy.claude.com/courses/ai-native-sdlc-playbook) course on Claude Academy, restated in this repository's own words with nothing copied. Each README says what was added here. The hook formats in `sdlc` follow the Claude Code hooks reference.
