import type { SearchResult, Status } from '../../types/types';

type Props = {
  status: Status;
  data: SearchResult | undefined;
  fetchError: string;
  onSave: (data: SearchResult) => void;
};

const ResultArea = (props: Props) => {
  if (props.status === 'idle') {
    return <div>Enter location to get forecast</div>;
  }

  if (props.status === 'loading') {
    return <output>Loading...</output>;
  }

  if (props.status === 'error') {
    return <div role="alert">{props.fetchError}</div>;
  }

  const { data } = props;

  if (!data) {
    return null;
  }

  return (
    <div>
      <div>
        {props.data?.units === 'metric' && `${props.data?.temperature} ℃`}
        {props.data?.units === 'imperial' && `${props.data?.temperature} ℉`}
      </div>
      <button onClick={() => props.onSave(data)}>Save</button>
    </div>
  );
};

export default ResultArea;
