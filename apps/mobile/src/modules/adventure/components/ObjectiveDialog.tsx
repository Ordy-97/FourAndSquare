import type { ReactNode } from 'react';
import { LevelModal, type LevelModalProps } from './LevelModal/index.js';

export type ObjectiveDialogProps = LevelModalProps;

export function ObjectiveDialog(props: ObjectiveDialogProps): ReactNode {
  return <LevelModal {...props} />;
}
