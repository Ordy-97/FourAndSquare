import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import StarIcon from '@mui/icons-material/Star';

export function StarRating({ stars }: { readonly stars: number }): ReactNode {
  return (
    <Box sx={{ display: 'flex', gap: 0.25, justifyContent: 'center', mt: 0.25 }}>
      {[1, 2, 3].map((starIndex) => (
        <StarIcon
          key={starIndex}
          sx={{
            fontSize: 14,
            color: starIndex <= stars ? 'warning.main' : 'text.disabled',
          }}
        />
      ))}
    </Box>
  );
}
