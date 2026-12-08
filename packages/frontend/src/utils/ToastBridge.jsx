import { useEffect } from 'react';
import { App } from 'antd';
import { initToast } from './toast.js';

export const ToastBridge = () => {
  const { notification } = App.useApp();

  useEffect(() => {
    initToast(notification);
  }, [notification]);

  return null;
};
