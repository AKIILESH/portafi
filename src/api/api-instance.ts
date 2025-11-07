// src/api/api-instance.ts
import Axios, { type AxiosRequestConfig } from 'axios';

const API_KEY = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY || 'demo';

export const customInstance = <T>(
  config: AxiosRequestConfig,
): Promise<T> => {
  const source = Axios.CancelToken.source();

  const promise = Axios({
    ...config,
    baseURL: 'https://www.alphavantage.co',
    params: {
      ...config.params,
      apikey: API_KEY, // Always add API key
    },
    cancelToken: source.token,
  }).then(({ data }) => data);

  // @ts-ignore
  promise.cancel = () => {
    source.cancel('Query was cancelled');
  };

  return promise;
};

export default customInstance;