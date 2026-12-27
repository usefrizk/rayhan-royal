import { useEffect } from 'react'

/** عنوان الصفحة ووصفها، بيتغيروا مع كل صفحة عشان المشاركة والبحث. */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title
    if (!description) return
    const tag = document.querySelector('meta[name="description"]')
    if (tag) tag.setAttribute('content', description)
  }, [title, description])
}
