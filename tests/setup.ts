import 'fake-indexeddb/auto';

// jsdom has no clipboard by default; the app only needs it for the copy button.
if (!('clipboard' in navigator)) {
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: async () => undefined,
      readText: async () => '',
    },
    configurable: true,
  });
}
