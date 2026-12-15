import { initials } from '../../utils/format'

export function Avatar({ name = '', size = 'md', tone = 'brand', className = '' }) {
  return (
    <span
      className={`avatar avatar--${size} avatar--${tone} ${className}`.trim()}
      aria-hidden="true"
    >
      {initials(name) || '?'}
    </span>
  )
}
