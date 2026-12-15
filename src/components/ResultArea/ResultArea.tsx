import type { SearchResult, Status } from '../../types/types';
import classes from './ResultArea.module.css';

type Props = {
  status: Status;
  data: SearchResult | undefined;
  fetchError: string;
  onSave: (data: SearchResult) => void;
};

const ResultArea = (props: Props) => {
  if (props.status === 'idle') {
    return <div className={classes.stub}>Enter location to get forecast</div>;
  }

  if (props.status === 'loading') {
    return <output className={classes.stub}>Loading...</output>;
  }

  if (props.status === 'error') {
    return (
      <div className={classes.stub} role="alert">
        {props.fetchError}
      </div>
    );
  }

  const { data } = props;

  if (!data) {
    return null;
  }

  return (
    <div className={classes.container}>
      <div className={classes.weatherInfo}>
        <h3>{props.data?.name}</h3>
        {props.data?.units === 'metric' && `${props.data?.temperature} ℃`}
        {props.data?.units === 'imperial' && `${props.data?.temperature} ℉`}
      </div>
      <button className={`btn ${classes.saveBtn}`} onClick={() => props.onSave(data)}>
        Save
      </button>
    </div>
  );
};

export default ResultArea;
