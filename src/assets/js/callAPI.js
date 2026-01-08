import axios from 'axios';

const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_APP_DOMAIN}`,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Accept': 'application/json'
  }
});

const tycgAPI = {
  GET: async (url) => {
    try {
      const res = await apiClient.get(url);
      return checkRes(res);
    } catch (error) {
      return handleApiError(error);
    }
  },

  POST: async (url, config = {}) => {
    try {
      const res = await apiClient.post(url, config);
      return checkRes(res);
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

function checkRes(res) {
  const dataObj = res.data;
  if (dataObj.number === 1 && dataObj.stat === 'ok') {
    try {
      return JSON.parse(dataObj.jsonString);
    } catch (e) {
      throw new Error('API 回傳的 jsonString 格式錯誤...');
    }
  }
  return new Error(dataObj.stat) || 'API 發生未知錯誤';
}

function handleApiError(error) {
  console.log('API FAIL', error);
  const message = error.response?.data?.message || error.message || '網路連線異常，無法取得資料';
  // return Promise.reject(message);
  return message;
}

export default tycgAPI;
