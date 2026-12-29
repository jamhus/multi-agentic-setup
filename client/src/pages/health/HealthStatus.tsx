import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../../api/health';

export const HealthStatus = () => {
  const { data, isPending, error } = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => getHealth(signal),
  });
  if (isPending) return <div>Checking API...</div>;
  if (error) return <div className="alert alert-danger">{error.message}</div>;
  return <div className="alert alert-success d-flex gap-2">API status: {data.status}</div>;
};
