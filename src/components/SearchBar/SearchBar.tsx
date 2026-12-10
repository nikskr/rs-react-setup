import { useState } from 'react';
import type { Units } from '../../types/types';
import { isUnits } from '../../utils/typeGuard';

type Props = {
  onSearch: (city: string, unit: Units) => void;
};

const SearchBar = (props: Props) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState('metric');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setCity('');
        if (isUnits(units)) {
          props.onSearch(city, units);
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
              if (isUnits(e.target.value)) setUnits(e.target.value);
            }}
            name="units"
            value={units}
          >
            <option value="metric">Metric</option>
            <option value="imperial">Imperial</option>
          </select>
        </label>
      </div>
      <button type="submit">Search</button>
    </form>
  );
};

export default SearchBar;
