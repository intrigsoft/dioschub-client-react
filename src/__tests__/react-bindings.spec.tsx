import { render, renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { DioscInstance } from '@intrigsoft/dioschub-client';
import { DioscProvider } from '../provider';
import {
  useDiosc,
  useDioscReady,
  useDioscEvent,
  useDioscTool,
  useMentionProvider,
  useApprovalHandler,
} from '../hooks';
import { DioscChat } from '../diosc-chat';

/** A fully-mocked DioscInstance so the hooks can be tested in isolation. */
function mockInstance(overrides: Partial<DioscInstance> = {}): DioscInstance {
  return {
    ready: Promise.resolve(),
    connect: jest.fn(),
    disconnect: jest.fn(),
    send: jest.fn(),
    cancelStream: jest.fn(),
    on: jest.fn(() => jest.fn()),
    onAny: jest.fn(() => jest.fn()),
    fetchAssistantConfig: jest.fn(),
    ui: {
      open: jest.fn(),
      close: jest.fn(),
      toggle: jest.fn(),
      setPosition: jest.fn(),
      onOpenChange: jest.fn(() => jest.fn()),
      onPositionChange: jest.fn(() => jest.fn()),
    },
    extend: {
      tool: jest.fn(),
      mentions: jest.fn(),
      browser: jest.fn(),
      onApproval: jest.fn(() => jest.fn()),
      observeNavigation: jest.fn(() => jest.fn()),
    },
    identity: { setBindHeaders: jest.fn(), reauth: jest.fn() },
    raw: jest.fn() as unknown as DioscInstance['raw'],
    ...overrides,
  } as DioscInstance;
}

const withProvider =
  (instance: DioscInstance) =>
  ({ children }: { children: ReactNode }) =>
    <DioscProvider instance={instance}>{children}</DioscProvider>;

describe('useDiosc', () => {
  it('throws outside a provider', () => {
    expect(() => renderHook(() => useDiosc())).toThrow(/DioscProvider/);
  });

  it('returns the provided instance', () => {
    const inst = mockInstance();
    const { result } = renderHook(() => useDiosc(), { wrapper: withProvider(inst) });
    expect(result.current).toBe(inst);
  });
});

describe('DioscProvider', () => {
  it('creates the instance only once across re-renders', () => {
    const inst = mockInstance();
    const { rerender, result } = renderHook(() => useDiosc(), { wrapper: withProvider(inst) });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});

describe('useDioscReady', () => {
  it('flips to true once ready resolves', async () => {
    const inst = mockInstance();
    const { result } = renderHook(() => useDioscReady(), { wrapper: withProvider(inst) });
    expect(result.current).toBe(false);
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current).toBe(true);
  });
});

describe('useDioscEvent', () => {
  it('subscribes, routes payloads to the latest handler, and unsubscribes on unmount', () => {
    const off = jest.fn();
    const inst = mockInstance();
    (inst.on as jest.Mock).mockReturnValue(off);
    const handler = jest.fn();

    const { unmount } = renderHook(() => useDioscEvent('stream:chunk', handler), {
      wrapper: withProvider(inst),
    });

    expect(inst.on).toHaveBeenCalledWith('stream:chunk', expect.any(Function));
    const registered = (inst.on as jest.Mock).mock.calls[0][1] as (p: unknown) => void;
    registered({ n: 1 });
    expect(handler).toHaveBeenCalledWith({ n: 1 });

    unmount();
    expect(off).toHaveBeenCalled();
  });
});

describe('useDioscTool', () => {
  it('registers a tool handler', () => {
    const inst = mockInstance();
    renderHook(() => useDioscTool('navigate', jest.fn()), { wrapper: withProvider(inst) });
    expect(inst.extend.tool).toHaveBeenCalledWith('navigate', expect.any(Function));
  });
});

describe('useMentionProvider', () => {
  it('sets the provider and clears it on unmount', () => {
    const inst = mockInstance();
    const provider = jest.fn();
    const { unmount } = renderHook(() => useMentionProvider(provider), {
      wrapper: withProvider(inst),
    });
    expect(inst.extend.mentions).toHaveBeenCalledWith(provider);
    unmount();
    expect(inst.extend.mentions).toHaveBeenLastCalledWith(null);
  });
});

describe('useApprovalHandler', () => {
  it('registers and unsubscribes on unmount', () => {
    const off = jest.fn();
    const inst = mockInstance();
    (inst.extend.onApproval as jest.Mock).mockReturnValue(off);
    const pattern = /acme_/;

    const { unmount } = renderHook(() => useApprovalHandler(pattern, jest.fn()), {
      wrapper: withProvider(inst),
    });

    expect(inst.extend.onApproval).toHaveBeenCalledWith(pattern, expect.any(Function));
    unmount();
    expect(off).toHaveBeenCalled();
  });
});

describe('DioscChat', () => {
  it('renders the custom element with mapped kebab-case attributes', () => {
    const { container } = render(
      <DioscChat mode="embed" apiKey="ak" backendUrl="https://hub" bindEndpoint="/bind" />,
    );
    const el = container.querySelector('diosc-chat');
    expect(el).toBeTruthy();
    expect(el?.getAttribute('mode')).toBe('embed');
    expect(el?.getAttribute('api-key')).toBe('ak');
    expect(el?.getAttribute('backend-url')).toBe('https://hub');
    expect(el?.getAttribute('bind-endpoint')).toBe('/bind');
  });

  it('omits attributes for unset props', () => {
    const { container } = render(<DioscChat />);
    const el = container.querySelector('diosc-chat');
    expect(el).toBeTruthy();
    expect(el?.hasAttribute('mode')).toBe(false);
    expect(el?.hasAttribute('api-key')).toBe(false);
  });
});
