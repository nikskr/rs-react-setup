import { useState } from 'react';
import { SearchBar } from './components/SearchBar/SearchBar';
import { type Units } from './types/types';
import ResultArea from './components/ResultArea/ResultArea';
import { useForecastData } from './hooks/useForecastData';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const { status, data, fetchError } = useForecastData(city, units);

  return (
    <main>
      <h1>Weather dashboard</h1>
      <SearchBar
        onSearch={(city, units) => {
          setCity(city);
          setUnits(units);
        }}
      />
      <ResultArea status={status} data={data} fetchError={fetchError} />
    </main>
  );
}
