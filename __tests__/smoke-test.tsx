import { render, screen } from '@testing-library/react-native';

import TabOneScreen from '@/app/(tabs)/index';

describe('smoke', () => {
  it('renders the first tab', async () => {
    await render(<TabOneScreen />);
    expect(screen.getByText('Tab One')).toBeOnTheScreen();
  });
});
