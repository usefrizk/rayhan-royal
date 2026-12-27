import { site } from '../data/site'

const nf = new Intl.NumberFormat('en-US')

/** 1250 -> "1,250 ج.م" */
export const price = (value: number) => `${nf.format(value)} ${site.currency}`
