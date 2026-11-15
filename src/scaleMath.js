export const toDisplayUnits = (meters, unit) => unit === 'ft' ? meters / .3048 : meters;
export const fromDisplayUnits = (value, unit) => unit === 'ft' ? value * .3048 : value;
export const formatDimension = (meters, unit) => `${Number(toDisplayUnits(meters, unit).toFixed(1))} ${unit}`;
export function scaleMaximum(items, unit, fit, reference = 0) {
  const value = Math.max(reference, ...items.map(item => item.meters), .1);
  const steps = unit === 'ft' ? [5, 10, 20, 40, 70] : [2, 5, 10, 20];
  return fit ? steps.find(step => step >= toDisplayUnits(value, unit)) ?? steps.at(-1) : steps.at(-1);
}
export function estimateResult(guess, actual) {
  const difference = guess - actual;
  return {difference: Math.abs(difference), percent: Math.abs(difference) / actual * 100,
    direction: Math.abs(difference) < .00001 ? 'equal' : difference < 0 ? 'under' : 'over'};
}
