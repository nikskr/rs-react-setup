import { useState } from 'react';
import type { Units } from '../../types/types';
import { isUnits } from '../../utils/typeGuard';
import classes from './SearchBar.module.css';

type Props = {
  onSearch: (city: string, units: Units) => void;
};

export const SearchBar = (props: Props) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [errorMessage, setErrorMessage] = useState('');

  return (
    <form
      className={classes.form}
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
      <div className={classes.container}>
        <label className={classes.label}>
          <span>Location</span>
          <input
            className={classes.input}
            type="text"
            placeholder="Enter location..."
            onChange={(e) => setCity(e.target.value)}
            value={city}
          />
        </label>
        <label className={classes.label}>
          <span>Units</span>
          <select
            className={classes.select}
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
        {errorMessage && (
          <div className={classes.errorInfo} role="alert">
            {errorMessage}
          </div>
        )}
      </div>
      <button className={`btn ${classes.searchBtn}`} type="submit">
        Search
      </button>
    </form>
  );
};
