import type { HealthResponse } from '../models/rawmodels/schema';
import { apiBaseUrl } from './config';

export const getHealth = async (signal?: AbortSignal): Promise<HealthResponse> => {
  const response = await fetch(`${apiBaseUrl}/health`, { signal });
  if (!response.ok) throw new Error(`Health request failed: ${response.status}`);
  return response.json() as Promise<HealthResponse>;
};
