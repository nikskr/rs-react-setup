import { isUnits, isStatus, isWeatherData, isSavedLocationArray } from './typeGuard';

const validLocation = {
  id: '1',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  status: 'success',
  weather: { tempC: 20, code: 0, fetchedAt: 1700000000 },
};

describe('typeGuards', () => {
  it('validates units and status literals', () => {
    expect(isUnits('metric')).toBe(true);
    expect(isUnits('imperial')).toBe(true);
    expect(isUnits('kelvin')).toBe(false);

    expect(isStatus('idle')).toBe(true);
    expect(isStatus('loading')).toBe(true);
    expect(isStatus('success')).toBe(true);
    expect(isStatus('error')).toBe(true);
    expect(isStatus('unknown')).toBe(false);
  });

  it('validates weather data objects and rejects invalid values', () => {
    expect(isWeatherData(validLocation.weather)).toBe(true);
    expect(isWeatherData(null)).toBe(false);
    expect(isWeatherData([])).toBe(false);
    expect(isWeatherData({ tempC: Number.NaN, code: 0, fetchedAt: 1 })).toBe(false);
  });

  it('validates SavedLocation arrays with and without weather', () => {
    const withoutWeather = { ...validLocation, weather: undefined };

    expect(isSavedLocationArray([validLocation, withoutWeather])).toBe(true);
    expect(isSavedLocationArray('not-an-array')).toBe(false);
    expect(isSavedLocationArray([null])).toBe(false);
    expect(isSavedLocationArray([{ ...validLocation, units: 'kelvin' }])).toBe(false);
    expect(isSavedLocationArray([{ ...validLocation, weather: { tempC: 'hot' } }])).toBe(false);
  });
});
