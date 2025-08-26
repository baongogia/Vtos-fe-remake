import { useEffect } from "react";

export function useUnlockOnExit(
  deviceId: string | null,
  authToken: string | null
) {
  useEffect(() => {
    if (!deviceId || !authToken) return;

    const handleUnload = () => {
      fetch(
        `https://vtos-pro.cehsoft.com/backend/v1/so/che/unlock-equipment/${deviceId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({}),
          keepalive: true,
        }
      ).catch((err) => {
        console.error("Unlock request failed:", err);
      });
    };

    // pagehide: reliable cho mobile + Safari
    window.addEventListener("pagehide", handleUnload);
    // beforeunload: hỗ trợ browser
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [deviceId, authToken]);
}
