import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SendIcon from '@mui/icons-material/Send';
import { useTranslation } from 'react-i18next';
import {
  dispatchOpenPushPromptEvent,
  pickClientPushMessage,
  useGamePushSnapshot,
  type PushScenario,
} from '../../notifications/index.js';
import { sendTestNotification } from '../services/testPushNotification.js';

const SCENARIOS: readonly PushScenario[] = [
  'auto',
  'streak_at_risk',
  'lives_full',
  'arena_unlocked',
  'level_progress',
  'comeback_3d',
  'comeback_7d',
  'daily_general',
];

const BOX_SX = { mt: 1, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' } as const;
const PREVIEW_SX = { p: 1, borderRadius: 1.5, bgcolor: 'action.hover', my: 1 } as const;

function ScenarioPreview({
  scenario,
  locale,
  snapshot,
}: {
  readonly scenario: PushScenario;
  readonly locale: 'fr' | 'en';
  readonly snapshot: ReturnType<typeof useGamePushSnapshot>;
}): ReactNode {
  const daysInactive = scenario === 'comeback_7d' ? 7 : scenario === 'comeback_3d' ? 3 : 2;
  const preview = pickClientPushMessage(
    { locale, ...snapshot, daysInactive },
    { scenario, random: 0 },
  );
  return (
    <Box sx={PREVIEW_SX} data-testid="dev-push-preview">
      <Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }}>
        {preview.title}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {preview.body}
      </Typography>
    </Box>
  );
}

function DevActionsRow({
  testing,
  onSend,
}: {
  readonly testing: boolean;
  readonly onSend: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      <Button
        variant="outlined"
        size="small"
        startIcon={testing ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
        onClick={onSend}
        disabled={testing}
        data-testid="dev-test-push-btn"
      >
        {t('settings.notifications.dev.sendBtn')}
      </Button>
      <Button
        variant="text"
        size="small"
        startIcon={<NotificationsOutlinedIcon />}
        onClick={dispatchOpenPushPromptEvent}
        data-testid="dev-open-push-modal-btn"
      >
        {t('settings.notifications.dev.previewModalBtn')}
      </Button>
    </Box>
  );
}

function useDevPushState() {
  const snapshot = useGamePushSnapshot();
  const [scenario, setScenario] = useState<PushScenario>('auto');
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const handleTest = () => {
    setTesting(true);
    setFeedback(null);
    void sendTestNotification(scenario, snapshot)
      .then((res) => setFeedback(res.message))
      .catch(() => setFeedback('Erreur lors du test de notification.'))
      .finally(() => setTesting(false));
  };
  return { snapshot, scenario, setScenario, testing, feedback, handleTest };
}

export function DevPushTestButton(): ReactNode {
  const { t, i18n } = useTranslation();
  const s = useDevPushState();
  if (!import.meta.env.DEV) return null;
  const locale = i18n.language.startsWith('en') ? 'en' : 'fr';
  return (
    <Box sx={BOX_SX} data-testid="push-test-container">
      <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', mb: 0.75 }}>
        {t('settings.notifications.dev.title')}
      </Typography>
      <Select
        size="small"
        fullWidth
        value={s.scenario}
        onChange={(e) => s.setScenario(e.target.value as PushScenario)}
        inputProps={{ 'data-testid': 'dev-push-scenario-select' }}
      >
        {SCENARIOS.map((sc) => (
          <MenuItem key={sc} value={sc}>
            {t(`settings.notifications.dev.scenarios.${sc}`)}
          </MenuItem>
        ))}
      </Select>
      <ScenarioPreview scenario={s.scenario} locale={locale} snapshot={s.snapshot} />
      <DevActionsRow testing={s.testing} onSend={s.handleTest} />
      {s.feedback && (
        <Typography
          variant="caption"
          color="primary"
          sx={{ display: 'block', mt: 0.75, fontWeight: 600 }}
          data-testid="dev-push-feedback"
        >
          {s.feedback}
        </Typography>
      )}
    </Box>
  );
}

export { DevPushTestButton as PushTestButton };
