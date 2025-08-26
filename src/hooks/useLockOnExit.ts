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

    // beforeunload: hiện hộp thoại xác nhận mặc định của browser
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      handleUnload();
      e.preventDefault();
      e.returnValue = "Bạn có chắc muốn thoát không?";
      return "Bạn có chắc muốn thoát không?";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [deviceId, authToken]);
}
