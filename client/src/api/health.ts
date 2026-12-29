import { api, unwrap } from './client';

export const getHealth = (signal?: AbortSignal) => unwrap(api.GET('/health', { signal }));
