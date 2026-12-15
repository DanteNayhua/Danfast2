import type { OrderType } from '../types/domain';

export function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateCheckoutInput(params: {
  type: OrderType;
  phone: string;
  address?: string;
}): { valid: boolean; error?: string } {
  if (!validatePhone(params.phone)) {
    return { valid: false, error: 'Ingresa un número de teléfono válido (7 a 15 dígitos).' };
  }
  if (params.type === 'delivery') {
    const cleanAddress = (params.address ?? '').trim();
    if (cleanAddress.length < 10) {
      return {
        valid: false,
        error: 'Para Delivery, ingresa una dirección de al menos 10 caracteres.',
      };
    }
  }
  return { valid: true };
}

export function validateMenuImageUrl(url: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = url.trim();
  if (!trimmed) {
    return { valid: true, normalized: '' };
  }

  const hasValidPrefix = /^(https?:\/\/\S+|data:image\/.+)/i.test(trimmed);
  if (!hasValidPrefix) {
    return {
      valid: false,
      normalized: trimmed,
      error: 'La URL de imagen debe comenzar con https://, http:// o data:image/.',
    };
  }

  return { valid: true, normalized: trimmed };
}
