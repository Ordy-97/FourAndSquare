import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IosShareIcon from '@mui/icons-material/IosShare';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import LaptopIcon from '@mui/icons-material/Laptop';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { useTranslation } from 'react-i18next';
import type { PwaPlatform } from './usePwaInstall.js';

interface StepItemProps {
  readonly number: number;
  readonly icon: ReactNode;
  readonly text: string;
}

function StepItem({ number, icon, text }: StepItemProps): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          fontWeight: 700,
          fontSize: '0.85rem',
        }}
      >
        {number}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.4 }}>
          {text}
        </Typography>
      </Box>
      <Box sx={{ color: 'primary.main', flexShrink: 0, display: 'flex', pt: 0.25 }}>{icon}</Box>
    </Box>
  );
}

function getStepIcons(platform: PwaPlatform): [ReactNode, ReactNode, ReactNode] {
  if (platform === 'ios') {
    return [
      <IosShareIcon key="1" fontSize="small" />,
      <AddBoxOutlinedIcon key="2" fontSize="small" />,
      <CheckCircleOutlineIcon key="3" fontSize="small" />,
    ];
  }
  if (platform === 'android') {
    return [
      <MoreVertIcon key="1" fontSize="small" />,
      <InstallMobileIcon key="2" fontSize="small" />,
      <CheckCircleOutlineIcon key="3" fontSize="small" />,
    ];
  }
  return [
    <LaptopIcon key="1" fontSize="small" />,
    <DownloadOutlinedIcon key="2" fontSize="small" />,
    <CheckCircleOutlineIcon key="3" fontSize="small" />,
  ];
}

export function PwaInstallSteps({ platform }: { readonly platform: PwaPlatform }): ReactNode {
  const { t } = useTranslation();
  const [icon1, icon2, icon3] = getStepIcons(platform);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, my: 1.5 }}>
      <StepItem number={1} icon={icon1} text={t(`pwa.dialog.${platform}.step1`)} />
      <StepItem number={2} icon={icon2} text={t(`pwa.dialog.${platform}.step2`)} />
      <StepItem number={3} icon={icon3} text={t(`pwa.dialog.${platform}.step3`)} />
    </Box>
  );
}
