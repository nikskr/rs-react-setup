import type { ErrorComponentProps } from '@tanstack/react-router';

const ErrorComponent = ({ error }: ErrorComponentProps) => {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'An unexpected error occurred';

  return (
    <div role="alert">
      <h2>Something went wrong</h2>
      <p>{message}</p>
    </div>
  );
};

export default ErrorComponent;
