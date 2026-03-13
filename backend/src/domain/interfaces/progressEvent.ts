export type ProgressEvent =
  | { type: 'searching'; message: string }
  | { type: 'analyzing'; message: string; current: number; total: number }
  | { type: 'persisting'; message: string }
  | {
      type: 'done';
      message: string;
      data: { totalFound: number; leadsGenerated: number; leads: any[] };
    }
  | { type: 'error'; message: string };
