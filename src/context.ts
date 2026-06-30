import { createContext } from 'react';
import type { DioscInstance } from '@intrigsoft/dioschub-client';

/**
 * Holds the single {@link DioscInstance} for a React subtree. Consumed by the
 * hooks; provided by {@link DioscProvider}. `null` outside a provider.
 */
export const DioscContext = createContext<DioscInstance | null>(null);
