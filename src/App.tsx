import { RouterProvider } from '@tanstack/react-router';
import { router } from './router';
import './styles.css';

export function App() {
  return (
    <div className="container">
      <RouterProvider router={router} />;
    </div>
  );
}
