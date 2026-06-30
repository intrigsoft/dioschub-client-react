/**
 * @intrigsoft/dioschub-client-react
 *
 * React bindings for the Diosc AI Assistant Kit. A provider + hooks over
 * `@intrigsoft/dioschub-client`'s `createDiosc()`. The kit still owns the chat
 * UI (FAB / embed) — these bindings only make the typed control/extension
 * surface ergonomic in React. There is no headless rendering.
 */

export { DioscProvider } from './provider';
export type { DioscProviderProps } from './provider';

export { DioscContext } from './context';

export {
  useDiosc,
  useDioscReady,
  useDioscEvent,
  useApprovalHandler,
  useMentionProvider,
  useDioscTool,
} from './hooks';

export { DioscChat } from './diosc-chat';
export type { DioscChatProps } from './diosc-chat';

// Convenience re-exports so consumers can type props without a second import.
export type {
  DioscInstance,
  CreateDioscOptions,
  DioscConfig,
  SendOptions,
  WidgetPosition,
  ProtocolEventName,
  EventHandler,
  ApprovalRequest,
  ApprovalActions,
  ApprovalHandler,
  MentionItem,
  MentionQuery,
  BrowserAdapter,
  BrowserToolHandler,
  BoundIdentity,
} from '@intrigsoft/dioschub-client';
