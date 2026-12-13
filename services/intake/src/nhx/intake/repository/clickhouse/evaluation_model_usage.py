# SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
# SPDX-License-Identifier: Apache-2.0

"""Gateway call counts and token sums across all attempts of an evaluation or trial."""

from typing import Any

from nemo_helix_plugin.intake.types import EvaluationModelUsage

# Intake stores the response separately only when it differs from the normalized request.
ACCOUNTING_MODEL = "coalesce(nullIf(attributes_string['gen_ai.response.model'], ''), attributes_string[%(model_key)s])"

# sumMap's parallel arrays keep the intermediate state proportional to distinct models.
# Only tier 1 represents gateway calls. Agent spans and routing parents can repeat the
# same usage. Count missing fields separately so zero remains distinguishable from missing.
TRACE_MODEL_USAGE = """sumMapIf(
    [model_name], [toUInt64(1)],
    [input_tokens_value], [output_tokens_value], [cached_tokens_value],
    [toUInt64(reports_input_tokens)], [toUInt64(reports_output_tokens)], [toUInt64(reports_cached_tokens)],
    usage_tier = 1
)"""


def merge_model_usage(column: str) -> str:
    """Merge the same eight arrays through trace, session and test case groups."""
    return "sumMap(" + ", ".join(f"{column}.{index}" for index in range(1, 9)) + ")"


def model_usage(columns: Any) -> list[EvaluationModelUsage]:
    if not columns:
        return []
    return [
        EvaluationModelUsage(
            model=name or None,
            calls=calls,
            input_tokens=int(inputs) if n_inputs == calls else None,
            output_tokens=int(outputs) if n_outputs == calls else None,
            cached_tokens=int(cached) if n_cached == calls else None,
        )
        for name, calls, inputs, outputs, cached, n_inputs, n_outputs, n_cached in zip(*columns, strict=True)
    ]
