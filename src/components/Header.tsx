import { Link } from '@tanstack/react-router';
import { useTheme } from '../context/ThemeContext';
import CartSummary from './CartSummary';

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <header>
      <div>The best things</div>
      <nav>
        <Link to="/">Products</Link>
        <Link to="/cart">Cart</Link>
      </nav>
      <CartSummary />
      <div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? 'Light' : 'Dark'}
        </button>
      </div>
    </header>
  );
};

export default Header;
