import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { MapCloudHorizon } from './MapCloudHorizon.js';

describe('MapCloudHorizon', () => {
  it('renders nothing when no chapters are hidden', () => {
    const { container } = render(
      <ThemeProvider theme={theme}>
        <MapCloudHorizon hiddenChaptersCount={0} nextRevealChapterNumber={null} />
      </ThemeProvider>,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders cloud horizon card with remaining count and next chapter hint', () => {
    render(
      <ThemeProvider theme={theme}>
        <MapCloudHorizon hiddenChaptersCount={4} nextRevealChapterNumber={4} />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('map-cloud-horizon')).toBeTruthy();
    expect(screen.getByText('+4 chapitres à découvrir')).toBeTruthy();
    expect(screen.getByText('La suite se cache dans les nuages')).toBeTruthy();
    expect(screen.getByText('Atteignez le Chapitre 4 pour dissiper la brume.')).toBeTruthy();
  });
});
