"use client";

import { useNotificationApi } from "@/hooks/useNotification";

const NotificationHolder = () => {
  const { contextHolder } = useNotificationApi();

  return <>{contextHolder}</>;
};

export default NotificationHolder;
