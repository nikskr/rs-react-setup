import type { SavedLocation } from '../../types/types';
import SavedLocationItem from '../SavedLocationItem/SavedLocationItem';

type Props = {
  savedLocations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: NonNullable<SavedLocation['weather']>) => void;
  onRefetchError: (id: string, error: string) => void;
};

const SavedLocations = (props: Props) => {
  return (
    <ul>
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
  );
};

export default SavedLocations;
