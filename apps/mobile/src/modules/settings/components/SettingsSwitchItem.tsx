import type { ReactNode } from 'react';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';

export interface SettingsSwitchItemProps {
  readonly title: string;
  readonly description?: string;
  readonly checked: boolean;
  readonly icon: ReactNode;
  readonly testId: string;
  readonly onToggle: () => void;
}

export function SettingsSwitchItem({
  title,
  description,
  checked,
  icon,
  testId,
  onToggle,
}: SettingsSwitchItemProps): ReactNode {
  return (
    <ListItem
      disableGutters
      onClick={onToggle}
      sx={{ cursor: 'pointer', userSelect: 'none', py: 0.25, minHeight: 44 }}
      secondaryAction={
        <Switch
          edge="end"
          size="small"
          checked={checked}
          onClick={(e) => e.stopPropagation()}
          onChange={onToggle}
          inputProps={{ 'aria-label': title }}
          data-testid={testId}
        />
      }
    >
      <ListItemIcon sx={{ minWidth: 34, color: checked ? 'primary.main' : 'text.disabled' }}>
        {icon}
      </ListItemIcon>
      <ListItemText
        primary={title}
        secondary={description}
        sx={{ my: 0.25, pr: 5 }}
        primaryTypographyProps={{ variant: 'body2', fontWeight: 600, lineHeight: 1.25 }}
        secondaryTypographyProps={{ variant: 'caption', sx: { lineHeight: 1.25 } }}
      />
    </ListItem>
  );
}
