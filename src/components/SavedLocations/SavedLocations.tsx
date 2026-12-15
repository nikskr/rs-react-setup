import type { SavedLocation } from '../../types/types';
import SavedLocationItem from '../SavedLocationItem/SavedLocationItem';
import classes from './SavedLocations.module.css';

type Props = {
  savedLocations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: NonNullable<SavedLocation['weather']>) => void;
  onRefetchError: (id: string, error: string) => void;
};

const SavedLocations = (props: Props) => {
  return (
    <div className={classes.container}>
      {props.savedLocations.length ? (
        <>
          <h3 className={classes.title}>Saved locations</h3>
          <ul className={classes.list}>
            {props.savedLocations.map((item) => {
              return (
                <li key={item.id}>
                  <SavedLocationItem
                    onRefetchError={props.onRefetchError}
                    onRefetchSuccess={props.onRefetchSuccess}
                    onRefetch={props.onRefetch}
                    onRemove={props.onRemove}
                    location={item}
                  />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <h3 className={classes.title}>Saved locations not found</h3>
      )}
    </div>
  );
};

export default SavedLocations;
