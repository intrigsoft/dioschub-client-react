# @intrigsoft/dioschub-client-react

React bindings for the **Diosc AI Assistant Kit** — a provider, hooks, and a typed
widget component over [`@intrigsoft/dioschub-client`](https://www.npmjs.com/package/@intrigsoft/dioschub-client).

These bindings make the typed control/extension surface ergonomic in React. The
**kit still renders the chat UI** (FAB / embed) — there is no headless rendering;
you don't build message lists, session pickers, or the approval dialog yourself.

---

## Installation

```bash
npm install @intrigsoft/dioschub-client-react @intrigsoft/dioschub-client react
```

`react` (≥18) is a peer dependency.

---

## Quick start

Wrap your app once, then render the widget anywhere inside:

```tsx
import { DioscProvider, DioscChat } from '@intrigsoft/dioschub-client-react';

export function App() {
  return (
    <DioscProvider
      options={{
        apiKey: import.meta.env.VITE_DIOSC_KEY,
        backendUrl: import.meta.env.VITE_DIOSC_URL,
        bindEndpoint: '/api/diosc/bind',
      }}
    >
      <YourApp />
      <DioscChat />          {/* FAB; use <DioscChat mode="embed" /> for inline */}
    </DioscProvider>
  );
}
```

The instance is created once per provider (StrictMode-safe).

---

## Components

### `<DioscProvider>`

Creates (or adopts) a single Diosc instance and shares it via context.

```tsx
// Create from config:
<DioscProvider options={{ apiKey, backendUrl, bindEndpoint }}>…</DioscProvider>

// Or adopt an instance you built elsewhere:
import { createDiosc } from '@intrigsoft/dioschub-client';
const diosc = createDiosc({ apiKey, backendUrl });
<DioscProvider instance={diosc}>…</DioscProvider>
```

### `<DioscChat>`

Typed wrapper around the `<diosc-chat>` custom element (kebab-case attribute
mapping handled for you).

```tsx
<DioscChat />                       {/* FAB */}
<DioscChat mode="embed" style={{ height: 600 }} />
```

---

## Hooks

All hooks must be used inside `<DioscProvider>`.

### `useDiosc(): DioscInstance`

The escape hatch to the full instance — `send`, `ui`, `extend`, `identity`, etc.

```tsx
const diosc = useDiosc();
<button onClick={() => diosc.send('Help me')}>Ask AI</button>
<button onClick={() => diosc.ui.open()}>Open chat</button>
```

### `useDioscReady(): boolean`

```tsx
const ready = useDioscReady();
return ready ? <Composer /> : <Spinner />;
```

### `useDioscEvent(event, handler)`

Subscribe for the component's lifetime; the latest handler is always used without
re-subscribing.

```tsx
useDioscEvent('stream:chunk', (chunk) => appendToTranscript(chunk));
useDioscEvent('approval:request', () => setHasPending(true));
```

### `useDioscTool(name, handler)`

Let the AI call into your app.

```tsx
useDioscTool('navigate', async ({ path }) => {
  navigate(path);
  return { navigatedTo: path };
});
```

### `useMentionProvider(provider)`

Populate the composer `@`-popover (cleared automatically on unmount). The host
filter is authoritative.

```tsx
const users = useUsers();
useMentionProvider((needle) =>
  users
    .filter((u) => u.name.toLowerCase().includes(needle.toLowerCase()))
    .map((u) => ({ id: u.id, name: u.name, kind: 'user' })),
);
```

### `useApprovalHandler(pattern, handler)`

Render your own approval UI instead of the built-in dialog. `pattern` matches the
prefixed runtime tool name. Pass a **stable** `RegExp` (or a string) to avoid
re-subscribing each render.

```tsx
const [pending, setPending] = useState(null);

useApprovalHandler(/acme_/, (approval, actions) => {
  setPending({ approval, actions });
});

return pending && (
  <Modal
    onApprove={() => { pending.actions.approve(); setPending(null); }}
    onReject={(reason) => { pending.actions.reject(reason); setPending(null); }}
  />
);
```

---

## Identity (BYOA)

Same model as the core SDK — your server binds the authenticated identity to the
connection; Diosc never sees credentials. Configure `bindEndpoint` on the provider
and, if your auth lives in JS, set bind headers:

```tsx
function Identity() {
  const diosc = useDiosc();
  const token = useAuthToken();
  useEffect(() => {
    diosc.identity.setBindHeaders(() => ({ Authorization: `Bearer ${token}` }));
  }, [diosc, token]);
  return null;
}
```

Call `diosc.identity.reauth()` after a sign-in to promote an anonymous session in
place. See the [core README](../client/README.md#identity--byoa) and
`docs/v2/auth-binding.md` for the full flow.

---

## What's intentionally absent

Inherited from the core SDK design (`docs/v2/client-library-design.md`):

- **No headless rendering** — the kit owns the chat UI.
- **No host session hooks** — the kit's session-history panel drives sessions.
- **No approve/reject hook beyond `useApprovalHandler`** — decisions resolve only
  from a surface that received the request (Responsibility-First).
- **No auth-header API** — identity is bound server-to-server.

---

## Exports

`DioscProvider`, `DioscChat`, `DioscContext`, `useDiosc`, `useDioscReady`,
`useDioscEvent`, `useDioscTool`, `useMentionProvider`, `useApprovalHandler`, plus
convenience type re-exports from the core SDK (`DioscInstance`,
`CreateDioscOptions`, `ApprovalRequest`, `ApprovalActions`, `MentionItem`, …).

---

## License

MIT
