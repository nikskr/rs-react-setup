import { Link } from '@tanstack/react-router';

const NotFound = () => {
  return (
    <div>
      <h1>404 - Page not found</h1>
      <Link to="/">Return to Home page</Link>
    </div>
  );
};

export default NotFound;
