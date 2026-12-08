import { notification as staticNotification } from 'antd';

let notificationApi = null;

export const initToast = (api) => {
  notificationApi = api;
};

const showToast = (type, content) => {
  const api = notificationApi ?? staticNotification;
  api[type]({ message: content });
};

export const toast = {
  success: (content) => showToast('success', content),
  error: (content) => showToast('error', content),
  info: (content) => showToast('info', content),
  warning: (content) => showToast('warning', content),
};
