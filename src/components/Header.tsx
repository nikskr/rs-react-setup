import { useTheme } from '../context/ThemeContext';
import CartBadge from './CartBadge';

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <header>
      <div>The best things</div>
      <CartBadge />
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
