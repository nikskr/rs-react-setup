export function celsiusToFahrenheit(tempC: number): number {
  if (!Number.isFinite(tempC)) {
    throw new Error('Invalid tempC');
  }
  const result = tempC * 1.8 + 32;
  return Math.round(result * 10) / 10;
}

export function fahrenheitToCelsius(tempF: number): number {
  if (!Number.isFinite(tempF)) {
    throw new Error('Invalid tempF');
  }
  const result = (tempF - 32) / 1.8;
  return Math.round(result * 10) / 10;
}
