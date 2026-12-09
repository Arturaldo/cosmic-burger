/** Заготовки экшенов RTK Query для тестов редьюсеров. */
type TOperation = 'executeQuery' | 'executeMutation';

type TStatus = 'pending' | 'fulfilled' | 'rejected';

type TApiAction = {
  type: string;
  payload: unknown;
  error?: { message: string };
  meta: {
    arg: { endpointName: string };
    requestId: string;
    requestStatus: TStatus;
    rejectedWithValue?: boolean;
  };
};

export const createApiAction = (
  operation: TOperation,
  endpointName: string,
  requestStatus: TStatus,
  payload?: unknown
): TApiAction => ({
  type: `api/${operation}/${requestStatus}`,
  payload,
  ...(requestStatus === 'rejected' && { error: { message: 'Rejected' } }),
  meta: {
    arg: { endpointName },
    requestId: 'test-request',
    requestStatus,
    ...(requestStatus === 'rejected' && { rejectedWithValue: true }),
  },
});
