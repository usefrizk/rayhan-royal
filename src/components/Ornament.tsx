type Props = { className?: string; align?: 'center' | 'start' }

export default function Ornament({ className = '', align = 'center' }: Props) {
  return (
    <div
      className={`flex items-center gap-3 ${align === 'start' ? 'justify-start' : 'justify-center'} ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-10 bg-gradient-to-l from-gold/50 to-transparent" />
      <span className="h-1.5 w-1.5 rotate-45 bg-gold/80" />
      <span className="h-px w-10 bg-gradient-to-r from-gold/50 to-transparent" />
    </div>
  )
}
