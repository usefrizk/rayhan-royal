type Props = {
  value: number
  onChange: (next: number) => void
  compact?: boolean
  label?: string
}

export default function QtyStepper({ value, onChange, compact = false, label = 'الكمية' }: Props) {
  const btn =
    'flex items-center justify-center border border-gold/25 text-taupe transition hover:border-gold/60 hover:text-gold disabled:opacity-40'
  const size = compact ? 'h-8 w-8 text-sm' : 'h-10 w-10 text-base'

  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label={label}>
      <button
        type="button"
        className={`${btn} ${size}`}
        onClick={() => onChange(value - 1)}
        aria-label="تقليل الكمية"
      >
        −
      </button>
      <span
        className={`min-w-8 text-center font-body tabular-nums ${compact ? 'text-sm' : 'text-base'} text-cream`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={`${btn} ${size}`}
        onClick={() => onChange(value + 1)}
        disabled={value >= 99}
        aria-label="زيادة الكمية"
      >
        +
      </button>
    </div>
  )
}
