import { httpStatus } from '@/lib/app-config';

export function getAuthRequestError(status: number | undefined) {
  if (status === httpStatus.tooManyRequests)
    return 'Bạn đã gửi quá nhiều yêu cầu. Hãy đợi một lát rồi thử lại.';
  if (status && status >= httpStatus.internalServerError)
    return 'Dịch vụ xác thực đang gián đoạn. Vui lòng thử lại sau.';
}
