import { useEffect, useRef } from 'react';

/** What the phone's Back gesture closes, the topmost last. */
const stack: { current: () => void }[] = [];

/** While the component is on screen, Back calls `onBack` instead of leaving the app. */
export function useBack(onBack: () => void) {
  const handler = useRef(onBack);
  handler.current = onBack;
  useEffect(() => {
    stack.push(handler);
    return () => { stack.splice(stack.indexOf(handler), 1); };
  }, []);
}

/** Returns false when there is nothing to close. */
export function goBack(): boolean {
  const top = stack.at(-1);
  top?.current();
  return top !== undefined;
}
