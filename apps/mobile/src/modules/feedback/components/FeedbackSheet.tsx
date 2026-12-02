import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import { useTranslation } from 'react-i18next';
import type { FeedbackKind, FeedbackSentiment } from '../config/feedbackConfig.js';
import { useFeedbackSubmit, type FeedbackSubmitStatus } from '../hooks/useFeedbackSubmit.js';
import type { FeedbackTriggerId } from '../model/index.js';
import type { FeedbackContextInput } from '../services/index.js';
import {
  CategoryChips,
  SheetConfirmation,
  SheetHeader,
  SheetMessageField,
} from './FeedbackSheetParts.js';
import { SentimentRow } from './SentimentRow.js';

export interface FeedbackSheetProps {
  readonly open: boolean;
  readonly trigger: FeedbackTriggerId;
  readonly kind: FeedbackKind;
  readonly initialSentiment?: FeedbackSentiment | null;
  readonly showSentimentRow?: boolean;
  readonly contextInput: FeedbackContextInput;
  readonly onClose: () => void;
  readonly onSubmitted?: () => void;
}

const DRAWER_PAPER_SX = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 2.5,
  maxHeight: '85vh',
  overflowY: 'auto',
} as const;

function SheetSubmitButton({
  canSubmit,
  status,
  onSubmit,
}: {
  readonly canSubmit: boolean;
  readonly status: FeedbackSubmitStatus;
  readonly onSubmit: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      fullWidth
      disabled={!canSubmit}
      startIcon={<SendOutlinedIcon />}
      onClick={onSubmit}
      data-testid="feedback-submit-btn"
      sx={{ borderRadius: '50px', minHeight: 48, fontWeight: 700 }}
    >
      {status === 'submitting' ? t('feedback.sheet.sending') : t('feedback.sheet.submit')}
    </Button>
  );
}

function SheetBody({
  showSentimentRow,
  form,
  onClose,
}: {
  readonly showSentimentRow: boolean;
  readonly form: ReturnType<typeof useFeedbackSubmit>;
  readonly onClose: () => void;
}): ReactNode {
  return (
    <Box>
      <Box
        sx={{ width: 40, height: 4, bgcolor: 'divider', borderRadius: 2, mx: 'auto', mb: 1.5 }}
      />
      <SheetHeader onClose={onClose} />
      {showSentimentRow ? (
        <SentimentRow
          onSelect={form.setSentiment}
          selectedSentiment={form.sentiment}
          compact={false}
        />
      ) : null}
      <CategoryChips selected={form.categories} onToggle={form.toggleCategory} />
      <SheetMessageField message={form.message} onChange={form.setMessage} />
      <SheetConfirmation status={form.status} />
      <SheetSubmitButton
        canSubmit={form.canSubmit}
        status={form.status}
        onSubmit={() => void form.submit()}
      />
    </Box>
  );
}

export function FeedbackSheet(props: FeedbackSheetProps): ReactNode {
  const form = useFeedbackSubmit({
    open: props.open,
    trigger: props.trigger,
    kind: props.kind,
    initialSentiment: props.initialSentiment ?? null,
    contextInput: props.contextInput,
    onClose: props.onClose,
    onSubmitted: props.onSubmitted,
  });

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={props.open}
      onOpen={() => {}}
      onClose={props.onClose}
      disableSwipeToOpen
      onClick={(e) => e.stopPropagation()}
      sx={{ zIndex: (theme) => theme.zIndex.modal + 10 }}
      PaperProps={{ sx: DRAWER_PAPER_SX }}
      data-testid="feedback-sheet"
    >
      <SheetBody
        showSentimentRow={props.showSentimentRow ?? false}
        form={form}
        onClose={props.onClose}
      />
    </SwipeableDrawer>
  );
}
