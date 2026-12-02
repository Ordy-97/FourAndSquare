import { useEffect } from 'react';
import { flushFeedbackQueue, resolveFeedbackTransport } from '../services/index.js';

export function useFeedbackQueueBootstrap(): void {
  useEffect(() => {
    resolveFeedbackTransport();
    void flushFeedbackQueue();

    const handleOnline = () => {
      void flushFeedbackQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, []);
}
