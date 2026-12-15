import { celsiusToFahrenheit, fahrenheitToCelsius } from './degreesConversion';

describe('temperature converters', () => {
  it('converts between Celsius and Fahrenheit with 1 decimal rounding', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
    expect(celsiusToFahrenheit(21.4)).toBe(70.5);

    expect(fahrenheitToCelsius(32)).toBe(0);
    expect(fahrenheitToCelsius(70.5)).toBe(21.4);
  });

  it('throws on non-finite inputs', () => {
    expect(() => celsiusToFahrenheit(Number.NaN)).toThrow('Invalid tempC');
    expect(() => celsiusToFahrenheit(Infinity)).toThrow('Invalid tempC');

    expect(() => fahrenheitToCelsius(Number.NaN)).toThrow('Invalid tempF');
    expect(() => fahrenheitToCelsius(-Infinity)).toThrow('Invalid tempF');
  });
});
