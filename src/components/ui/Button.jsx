import { Loader2 } from 'lucide-react'

const ICON_SIZE = { sm: 15, md: 17, lg: 19 }

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  fullWidth = false,
  className = '',
  type = 'button',
  as: Component = 'button',
  ...props
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const iconSize = ICON_SIZE[size] || 17

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      className={classes}
      aria-busy={loading || undefined}
      disabled={Component === 'button' ? loading || props.disabled : undefined}
      {...props}
    >
      {loading ? (
        <Loader2 size={iconSize} className="spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={iconSize} aria-hidden="true" />
      ) : null}
      {children ? <span>{children}</span> : null}
      {IconRight && !loading ? <IconRight size={iconSize} aria-hidden="true" /> : null}
    </Component>
  )
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      type="button"
      className={`icon-btn icon-btn--${variant} icon-btn--${size} ${className}`.trim()}
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon size={size === 'sm' ? 16 : size === 'lg' ? 22 : 18} aria-hidden="true" />
    </button>
  )
}
