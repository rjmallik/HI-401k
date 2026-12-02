// Pure projection math, shared by the frontend UI and the backend tests.
// Projections assume a constant salary and a fixed annual return until
// retirement age. No React or server code lives here on purpose.
export function computeProjection({
  age,
  retirementAge,
  annualReturn,
  currentBalance,
  salary,
  contributionPercent
}) {
  if (
    age == null ||
    retirementAge == null ||
    salary == null ||
    currentBalance == null
  ) {
    return null;
  }

  const years = retirementAge - age;
  const r = annualReturn;
  const yearlyContribution = salary * (contributionPercent / 100);

  if (years <= 0) {
    // already at or past retirement age
    return currentBalance + yearlyContribution;
  }

  const futureBalance = currentBalance * Math.pow(1 + r, years);
  const annuityFactor = r === 0 ? years : (Math.pow(1 + r, years) - 1) / r;
  const futureContributions = yearlyContribution * annuityFactor;

  return futureBalance + futureContributions;
}
