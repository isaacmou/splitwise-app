import { useQuery } from '@tanstack/react-query';

import { createReceiptSignedUrl } from '@/lib/receipts';

export function useReceiptUrl(receiptPath: string | null | undefined) {
  return useQuery({
    queryKey: ['receipt-url', receiptPath],
    enabled: !!receiptPath,
    queryFn: () => createReceiptSignedUrl(receiptPath!),
    staleTime: 50 * 60 * 1000,
  });
}
