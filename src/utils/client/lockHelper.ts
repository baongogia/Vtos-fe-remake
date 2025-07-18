export function createLockHandler<T, R>(
  value: T | null | undefined,
  action: (value: T) => Promise<R>
) {
  return async () => {
    if (!value) return;
    try {
      await action(value);
    } catch (error) {
      console.error(error);
    }
  };
}
