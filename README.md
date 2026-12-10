# PriorAuth Bridge Capstone

Independent capstone repository for a bounded lumbar spine MRI documentation workflow. This is separate from the original PriorAuth Bridge repository. **Synthetic demonstration only. No clinical, coverage, or payer decision.**

## Stage 2 core

The main loop imports a bundled synthetic case, extracts candidate evidence, checks same-patient source lines, evaluates a fictional documentation policy, presents the evidence for human review, re-evaluates corrections, binds approval to the SHA-256 digest and policy version, and sends a local simulated receipt. The audit includes raw candidates, the original pre-review packet and the final packet. The fictional policy simply requires three documentation markers; it does not represent actual medical criteria.

## Run locally

Requires Node.js 20+; no dependencies.

```sh
node --test
node cli.mjs complete
node cli.mjs complete --review
node cli.mjs missing --review
node cli.mjs conflict --review
node cli.mjs negative --review
node cli.mjs isolation
```

For a complete case, inspect all records and enter `confirm`, a reviewer name, and `approve`. No approval means no simulated submission. Missing/conflicting/negative cases cannot be approved. Isolation intentionally exits with an error. Add `--fail` to an approved run to simulate a technical failure. `audit-local.json` is local output and is ignored by Git. Reviewer names are self-asserted local operator labels, not authentication.

## Optional live AI extraction

Set MODEL_BASE_URL to an authorized OpenAI-compatible HTTPS API base (including its API version path if required), MODEL_NAME to a model supported by that provider, and MODEL_API_KEY in your shell environment. Review provider terms before using it. Only bundled synthetic fixtures are sent.

```sh
node cli.mjs complete --ai --review
```

The default offline baseline is deterministic, not AI. The optional model path requests structured candidate JSON and stops on provider or parsing failure; it does not silently replace a failed model with a mock. The reviewer may explicitly correct candidates with the conventional extraction after inspecting sources. The validator only handles the deliberately constrained fixture language, not general clinical semantics. The baseline is intentionally sufficient for these smoke fixtures.

## Evaluation status and boundaries

- Smoke scenarios: complete, missing, conflicting, negative, isolation; tests also inject fabricated citations, stale approval, omitted evidence and simulated failure.
- The planned 100-case held-out evaluation and 95% packet correctness are future targets, not measured results.
- No real patient records, Carelon policy, real payer integration, FHIR server, external clinical claims, or production readiness. No hosted application or authentication. Audit/approval are local, in-memory prototype controls, not durable production transaction guarantees.
- Live AI extraction requires separately configured provider credentials and has not been demonstrated by the offline smoke checks.
- See [scope](docs/SCOPE.md) for remaining acceptance gates.
