/* eslint-disable @typescript-eslint/no-explicit-any */
export const waitForRef = (
  ref: React.RefObject<any>,
  timeout = 1000
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const checkRef = () => {
      if (ref.current) {
        resolve(ref.current);
      } else if (Date.now() - startTime > timeout) {
        reject(new Error("Ref timeout"));
      } else {
        setTimeout(checkRef, 10);
      }
    };
    checkRef();
  });
};
