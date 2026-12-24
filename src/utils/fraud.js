export function getRiskLevelFromScore(score) {
  if (score >= 70) {
    return "High";
  }

  if (score >= 40) {
    return "Medium";
  }

  return "Low";
}

export function requiresVerification(riskLevel) {
  return riskLevel === "High";
}

