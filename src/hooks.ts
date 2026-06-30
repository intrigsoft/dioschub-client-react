import { useContext, useEffect, useRef, useState } from 'react';
import type {
  DioscInstance,
  ProtocolEventName,
  EventHandler,
  ApprovalHandler,
  MentionQuery,
  BrowserToolHandler,
} from '@intrigsoft/dioschub-client';
import { DioscContext } from './context';

/** Access the Diosc instance from context. Throws outside a `<DioscProvider>`. */
export function useDiosc(): DioscInstance {
  const ctx = useContext(DioscContext);
  if (!ctx) {
    throw new Error('useDiosc() must be used within a <DioscProvider>.');
  }
  return ctx;
}

/** `true` once the kit script has loaded (the instance's `ready` resolved). */
export function useDioscReady(): boolean {
  const diosc = useDiosc();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    void diosc.ready.then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [diosc]);
  return ready;
}

/**
 * Subscribe to a protocol event for the lifetime of the component. The latest
 * `handler` is always called without re-subscribing on every render.
 */
export function useDioscEvent<T = unknown>(
  event: ProtocolEventName | (string & {}),
  handler: EventHandler<T>,
): void {
  const diosc = useDiosc();
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const off = diosc.on<T>(event, (payload) => ref.current(payload));
    return off;
  }, [diosc, event]);
}

/**
 * Register a custom approval UI handler while the component is mounted.
 * `pattern` matches the prefixed runtime tool name (e.g. `acme_create_ticket`).
 *
 * Note: a `RegExp` literal changes identity each render — pass a memoized/stable
 * value (or a string) to avoid re-subscribing.
 */
export function useApprovalHandler(
  pattern: string | RegExp,
  handler: ApprovalHandler,
): void {
  const diosc = useDiosc();
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const off = diosc.extend.onApproval(pattern, (approval, actions) =>
      ref.current(approval, actions),
    );
    return off;
  }, [diosc, pattern]);
}

/** Set the composer `@`-mention provider while mounted; clears on unmount. */
export function useMentionProvider(provider: MentionQuery | null): void {
  const diosc = useDiosc();
  useEffect(() => {
    diosc.extend.mentions(provider);
    return () => diosc.extend.mentions(null);
  }, [diosc, provider]);
}

/**
 * Register a browser-tool handler while mounted.
 *
 * Note: the underlying `extend.tool` has no unregister; re-registering with the
 * same name replaces the handler. Use a stable `name`.
 */
export function useDioscTool(name: string, handler: BrowserToolHandler): void {
  const diosc = useDiosc();
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    diosc.extend.tool(name, (params) => ref.current(params));
  }, [diosc, name]);
}
