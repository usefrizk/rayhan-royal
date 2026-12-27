import { PLACEHOLDER_WHATSAPP, site } from '../data/site'

export const whatsappNumber = site.whatsappNumber.replace(/\D/g, '')

/** الرقم لسه مؤقت؟ لو أيوه، زر إرسال الطلب بيتقفل وبتظهر ملاحظة واضحة. */
export const isWhatsAppReady =
  whatsappNumber !== PLACEHOLDER_WHATSAPP && /^\d{10,15}$/.test(whatsappNumber)

export const waLink = (message: string) =>
  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
