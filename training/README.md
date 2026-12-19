# REP Neural — training starter
This is an executable LoRA training recipe, not trained model weights. The synthetic dataset is a small behavioral smoke test; it contains no actual athlete logs and is not suitable for production fine-tuning.

Use a licensed chat model that supports the Transformers chat template and all-linear LoRA. Select and document its model revision, license, architecture, inference cost, and data retention. A CUDA GPU and owner-approved compute budget are required. Install compatible PyTorch, transformers, datasets, peft and accelerate versions in an isolated environment; record exact versions and model revision before a real run.

Smoke run: python training/train_rep_neural.py --model YOUR_APPROVED_MODEL --data training/seed.jsonl --smoke --out rep-neural-smoke

Before training for release: curate and independently review a much larger dataset with exercise equipment constraints, nutrition uncertainty, age-appropriate coaching, multilingual examples, command validation, and refusal to fabricate app writes. Deduplicate train/evaluation examples and use a separately held-out evaluation set with human review. Compare base vs adapter and document regressions. Do not deploy smoke weights.

The current app's online preview uses its configured provider. An independently served compatible model, per-user identity, quotas, abuse handling, and authenticated service integration remain prerequisites for a public proprietary AI release.
