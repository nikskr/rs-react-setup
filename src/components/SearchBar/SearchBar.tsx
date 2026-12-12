import { useState } from 'react';
import type { Units } from '../../types/types';
import { isUnits } from '../../utils/typeGuard';

type Props = {
  onSearch: (city: string, units: Units) => void;
};

export const SearchBar = (props: Props) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [errorMessage, setErrorMessage] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const value = city.trim();
        if (value) {
          setErrorMessage('');
          props.onSearch(value, units);
          setCity('');
        } else {
          setErrorMessage('Enter valid location, please');
        }
      }}
    >
      <div>
        <label>
          <span>Location</span>
          <input
            type="text"
            placeholder="Enter location..."
            onChange={(e) => setCity(e.target.value)}
            value={city}
          />
        </label>
        <label>
          <span>Units</span>
          <select
            onChange={(e) => {
              if (isUnits(e.target.value)) {
                setUnits(e.target.value);
              }
            }}
            name="units"
            value={units}
          >
            <option value="metric">Metric</option>
            <option value="imperial">Imperial</option>
          </select>
        </label>
        {errorMessage && <div role="alert">{errorMessage}</div>}
      </div>
      <button type="submit">Search</button>
    </form>
  );
};
