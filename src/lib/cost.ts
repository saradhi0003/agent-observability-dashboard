export const MODEL_PRICES: Record<
  string,
  { inputPerMillion: number; outputPerMillion: number }
> = {
  "harbor-mini": { inputPerMillion: 0.15, outputPerMillion: 0.6 },
  "harbor-pro": { inputPerMillion: 1.25, outputPerMillion: 5 },
  "harbor-reason": { inputPerMillion: 3, outputPerMillion: 12 },
};

export function estimateCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const price = MODEL_PRICES[model] ?? MODEL_PRICES["harbor-pro"];
  return (
    (inputTokens / 1_000_000) * price.inputPerMillion +
    (outputTokens / 1_000_000) * price.outputPerMillion
  );
}
