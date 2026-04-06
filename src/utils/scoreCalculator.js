function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function calculateScore(travelData) {
  if (!travelData.length) {
    return {
      score: 0,
      trafficMultiplier: 1,
      label: 'Moderate',
    };
  }

  const validRows = travelData.filter(
    (row) =>
      typeof row.avgValue === 'number' &&
      typeof row.bestValue === 'number' &&
      typeof row.peakValue === 'number',
  );

  if (!validRows.length) {
    return {
      score: 0,
      trafficMultiplier: 1,
      label: 'Moderate',
    };
  }

  const averageAvgMinutes =
    validRows.reduce((total, row) => total + row.avgValue / 60, 0) / validRows.length;

  const trafficMultiplier =
    validRows.reduce((total, row) => total + row.peakValue / Math.max(row.bestValue, 60), 0) /
    validRows.length;

  const placeCoverageBonus = clamp(validRows.length * 2.5, 0, 20);
  const timePenalty = clamp(averageAvgMinutes * 1.8, 0, 55);
  const trafficPenalty = clamp((trafficMultiplier - 1) * 22, 0, 35);

  const score = clamp(Math.round(100 - timePenalty - trafficPenalty + placeCoverageBonus), 0, 100);

  let label = 'High';
  if (score >= 75) {
    label = 'Low';
  } else if (score >= 45) {
    label = 'Moderate';
  }

  return {
    score,
    trafficMultiplier: Number(trafficMultiplier.toFixed(2)),
    label,
  };
}
