# Executed verification

Implementation commit: `444466f4a55e329790dff4328b5836b466d6e520`

Node.js v22.16.0. The execution environment could not clone GitHub due to DNS resolution, so the three published source files were retrieved through the GitHub connection, reconstructed locally, and checked using git hash-object. All three local blob hashes matched the published repository tree:

| File | Git blob SHA |
|---|---|
| core.mjs | a12fb63ec5842e232c4e1a42be095f21d8740b2b |
| core.test.mjs | 9288af5f4b1cbb84715932a7ea8bc618609ed6b3 |
| cli.mjs | 91b675fdff8cd479f4c3a14bd0ccf79fcdaaf88b |

## Unit test execution

`node --test`: 2 test groups passed, 0 failed. The first group contains 17 core scenario assertions; the second checks SHA-256 digest format.

## Interactive CLI smoke execution

| Scenario | Observed result |
|---|---|
| Complete, explicitly reviewed and approved | Ready; synthetic receipt returned |
| Missing evidence | Not ready; no receipt |
| Conflicting evidence | Not ready; no receipt |
| Explicit negative documentation | Not ready; no receipt |
| Approved case with injected adapter failure | Failure recorded; no receipt |
| Cross-patient fixture | Exit 1; isolation violation |
| AI mode without provider configuration | Exit 1; extraction stopped, no fake model response |

The first five executions used terminal input to exercise the review prompts and inspected the resulting local audit JSON. The last two exercised error paths. These are authored smoke fixtures, not held-out clinical data.

## Not verified

No live model request was made. The model connector needs an authorized provider and credentials. The 100-case held-out evaluation, comparative AI metrics, general narrative extraction, real workflow outcomes, production authentication and durable submission guarantees are not established. These results do not measure the planned 95% packet correctness target or certify clinical or production safety.
