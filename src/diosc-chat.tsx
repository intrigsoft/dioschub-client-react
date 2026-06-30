import { createElement, type CSSProperties } from 'react';

export interface DioscChatProps {
  /** `"embed"` for an inline panel; omit for the floating FAB. */
  mode?: 'embed';
  /** Public embed key (usually supplied via the provider instead). */
  apiKey?: string;
  assistantId?: string;
  backendUrl?: string;
  bindEndpoint?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Typed wrapper around the `<diosc-chat>` custom element so React consumers get
 * prop autocomplete and the kebab-case attribute mapping for free. Rendered via
 * `createElement` so no JSX intrinsic-element augmentation is required.
 *
 * Usually you configure the assistant through `<DioscProvider options={…}>` and
 * render `<DioscChat />` with no props.
 */
export function DioscChat({
  mode,
  apiKey,
  assistantId,
  backendUrl,
  bindEndpoint,
  id,
  className,
  style,
}: DioscChatProps) {
  return createElement('diosc-chat', {
    mode,
    'api-key': apiKey,
    'assistant-id': assistantId,
    'backend-url': backendUrl,
    'bind-endpoint': bindEndpoint,
    id,
    class: className,
    style,
  });
}
