import { Minus, Plus } from 'lucide-react'

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  disabled = false,
  label = 'Quantity',
}) {
  const decrease = () => onChange?.(Math.max(min, value - 1))
  const increase = () => onChange?.(Math.min(max, value + 1))

  return (
    <div
      className={`stepper stepper--${size}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className="stepper__btn"
        onClick={decrease}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={size === 'sm' ? 13 : 15} aria-hidden="true" />
      </button>
      <span className="stepper__value" aria-live="polite" aria-label={`${label}: ${value}`}>
        {value}
      </span>
      <button
        type="button"
        className="stepper__btn"
        onClick={increase}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={size === 'sm' ? 13 : 15} aria-hidden="true" />
      </button>
    </div>
  )
}
