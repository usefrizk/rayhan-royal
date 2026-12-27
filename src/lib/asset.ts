/** مسار صورة من مجلد public/images، شغال من جذر الدومين أو من أي فولدر. */
export const asset = (file: string) => `${import.meta.env.BASE_URL}images/${file}`
