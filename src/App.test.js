import { render } from '@testing-library/react';
import App from './App';

// Smoke test: App renders without crashing.
// Full routing tests will be added in dedicated test files.
test('renders without crashing', () => {
  render(<App />);
});
