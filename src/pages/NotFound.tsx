import { Link } from '@tanstack/react-router';

const NotFound = () => {
  return (
    <div>
      <h1>404 - Page not found</h1>
      <Link to="/" search={{ page: 1 }}>
        Return to Home page
      </Link>
    </div>
  );
};

export default NotFound;
