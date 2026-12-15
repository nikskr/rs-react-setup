import { useCallback, useEffect, useReducer, useState } from 'react';
import { SearchBar } from './components/SearchBar/SearchBar';
import { type SavedLocation, type SearchResult, type Units } from './types/types';
import ResultArea from './components/ResultArea/ResultArea';
import { useForecastData } from './hooks/useForecastData';
import { savedLocationsReducer } from './reducers/reducer';
import { toSavedLocation } from './utils/toSavedLocation';
import SavedLocations from './components/SavedLocations/SavedLocations';
import { useLocalStorage } from './hooks/useLocalStorage';
import { isSavedLocationArray } from './utils/typeGuard';
import { setStatusForInitialLocations } from './utils/setStatusForInitialLocations';
import { CrashTest } from './components/CrashTest/CrashTest';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import './styles.css';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'weather-saved-locations',
    [],
    isSavedLocationArray,
  );

  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const { status, data, fetchError } = useForecastData(city, units);
  const [savedLocations, dispatch] = useReducer(
    savedLocationsReducer,
    storedLocations,
    setStatusForInitialLocations,
  );

  useEffect(() => {
    setStoredLocations(savedLocations);
  }, [savedLocations, setStoredLocations]);

  function handleSave(result: SearchResult) {
    const location = toSavedLocation(result);
    dispatch({ type: 'added', location });
  }

  function handleRemove(id: string) {
    dispatch({ type: 'removed', id });
  }

  function handleRefetch(id: string) {
    dispatch({ type: 'refetch_started', id });
  }

  const handleRefetchError = useCallback((id: string, error: string) => {
    dispatch({ type: 'refetch_failed', id, error });
  }, []);

  const handleRefetchSuccess = useCallback(
    (id: string, weather: NonNullable<SavedLocation['weather']>) => {
      dispatch({ type: 'refetch_succeeded', id, weather });
    },
    [],
  );

  return (
    <div className="app-container">
      <header className="header">
        <SearchBar
          onSearch={(city, units) => {
            setCity(city);
            setUnits(units);
          }}
        />
      </header>
      <main className="main">
        <h1 className="main__title">Weather dashboard</h1>

        <ErrorBoundary fallbackMessage="Failed to display weather results.">
          <ResultArea status={status} data={data} fetchError={fetchError} onSave={handleSave} />
          <CrashTest />
        </ErrorBoundary>
        <ErrorBoundary>
          <SavedLocations
            onRefetchError={handleRefetchError}
            onRefetchSuccess={handleRefetchSuccess}
            onRefetch={handleRefetch}
            onRemove={handleRemove}
            savedLocations={savedLocations}
          />
        </ErrorBoundary>
      </main>
    </div>
  );
}
