import { useRef, type ReactNode } from 'react';
import {
  createDiosc,
  type CreateDioscOptions,
  type DioscInstance,
} from '@intrigsoft/dioschub-client';
import { DioscContext } from './context';

export type DioscProviderProps = {
  children?: ReactNode;
} & (
  | {
      /** Config used to create the instance. */
      options: CreateDioscOptions;
      instance?: never;
    }
  | {
      /** A pre-built instance (e.g. shared across React roots). */
      instance: DioscInstance;
      options?: never;
    }
);

/**
 * Creates (or adopts) a single Diosc instance and shares it with the subtree.
 *
 * The instance is created exactly once per provider — the ref guards against
 * re-creation on re-render (and StrictMode's double-invoke; `createDiosc` is
 * itself idempotent at the loader level).
 *
 * @example
 * ```tsx
 * <DioscProvider options={{ apiKey, backendUrl, bindEndpoint }}>
 *   <App />
 *   <DioscChat />
 * </DioscProvider>
 * ```
 */
export function DioscProvider({ options, instance, children }: DioscProviderProps) {
  const ref = useRef<DioscInstance | null>(null);
  if (!ref.current) {
    ref.current = instance ?? createDiosc(options as CreateDioscOptions);
  }
  return <DioscContext.Provider value={ref.current}>{children}</DioscContext.Provider>;
}
