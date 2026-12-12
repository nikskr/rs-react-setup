import type { Status, WeatherDataResponse } from '../../types/types';

type Props = {
  status: Status;
  data: WeatherDataResponse | undefined;
  fetchError: string;
};

const ResultArea = (props: Props) => {
  return (
    <>
      {props.status === 'idle' && <div>Enter name for search</div>}
      {props.status === 'loading' && <output>Loading</output>}
      {props.status === 'error' && <div role="alert">{props.fetchError}</div>}
      {props.status === 'success' && (
        <div>
          {props.data?.current.temperature_2m} {props.data?.current_units.temperature_2m}
        </div>
      )}
    </>
  );
};

export default ResultArea;
