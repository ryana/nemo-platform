// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import type { EvaluationModelUsage } from '@nemo/sdk/generated/platform/schema';
import { Stack, Text } from '@nvidia/foundations-react-core';

const count = (value?: number) => value?.toLocaleString() ?? '—';

export function ModelUsageTable({
  usage,
  allAttempts = false,
}: {
  usage?: EvaluationModelUsage[];
  allAttempts?: boolean;
}) {
  if (!usage?.length) {
    return null;
  }

  const calls = usage.reduce((sum, row) => sum + row.calls, 0);
  const complete = usage.every((row) => row.input_tokens != null && row.output_tokens != null);
  const tokens = usage.reduce(
    (sum, row) => sum + (row.input_tokens ?? 0) + (row.output_tokens ?? 0),
    0
  );
  const showCache = usage.some((row) => row.cached_tokens != null);

  return (
    <Stack gap="density-sm" className="min-w-0 shrink-0 rounded-sm border border-base p-density-lg">
      <Text kind="label/bold/lg">Model usage</Text>
      <Text kind="body/regular/sm" className="text-secondary">
        {count(calls)} recorded gateway {calls === 1 ? 'call' : 'calls'}
        {allAttempts && ' across all attempts'}
        {complete ? ` · ${count(tokens)} tokens` : ' · Incomplete token counts'}
      </Text>
      <div className="max-h-64 overflow-auto">
        <table className="w-full text-right text-sm tabular-nums" aria-label="Model usage">
          <thead className="text-secondary">
            <tr>
              <th scope="col" className="text-left">
                Model
              </th>
              <th scope="col">Calls</th>
              <th scope="col">Input tokens</th>
              {showCache && <th scope="col">Of which cached</th>}
              <th scope="col">Output tokens</th>
              <th scope="col">Total tokens</th>
            </tr>
          </thead>
          <tbody>
            {usage.map((row) => (
              <tr key={row.model ?? ''} className="border-t border-base">
                <th scope="row" className="break-all py-density-sm text-left font-normal">
                  {row.model ?? 'Unattributed'}
                </th>
                <td>{count(row.calls)}</td>
                <td>{count(row.input_tokens)}</td>
                {showCache && <td>{count(row.cached_tokens)}</td>}
                <td>{count(row.output_tokens)}</td>
                <td>
                  {row.input_tokens != null && row.output_tokens != null
                    ? count(row.input_tokens + row.output_tokens)
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Stack>
  );
}
