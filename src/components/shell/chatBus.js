/** Lets any button open the chat without passing props through the tree. */
const listeners = new Set();

export function openChat() {
  listeners.forEach((listener) => listener());
}

export function onOpenChat(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
