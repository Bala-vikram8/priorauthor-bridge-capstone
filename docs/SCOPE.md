# Capstone scope

Target user: provisional prior authorization coordinator in an outpatient orthopedic or spine clinic. The agent is intended to reduce manual evidence assembly; actual customer demand, workload and savings are not validated.

Boundary: lumbar spine MRI without contrast, synthetic records only, self-authored fictional documentation policy, explicit human approval, simulated payer receipt.

Reference context: [AMA physician survey](https://www.ama-assn.org/system/files/prior-authorization-survey.pdf), [CMS electronic prior authorization](https://www.cms.gov/priorities/electronic-prior-authorization/overview), [South Shore Orthopedics MRI workflow](https://www.southshoreorthopedics.com/our-services/magnetic-resonance-imaging-mri/), [Synthea downloads](https://synthetichealth.github.io/downloads.html). Bundled fixtures are researcher-authored, not imported Synthea records.

Stage 2 core is a small executable slice. Before full evaluation: inspect and version selected synthetic data, expand narrative extraction and source verification, define independent reference labels and a frozen 100-case challenge set, compare structured and conventional document baselines to the actual AI extractor, implement stronger access controls and durable audit if needed, and measure raw/pre-review/post-review quality separately.

Proposed targets: >=95% pre-review packet correctness on 100 held-out cases; >=95% extraction precision and recall and missing-evidence recall; 100% confirmed source traceability and defined deterministic rule tests; zero observed accepted critical unsupported assertions, unauthorized simulated submissions or cross-patient contamination. Targets are not achieved results. AI is optional if it fails to outperform the strongest conventional baseline under a prespecified comparison.

No actual patient data, coverage decisions, urgent cases, live insurance requests, production deployment, HIPAA compliance claims, clinic savings or denial reduction.
