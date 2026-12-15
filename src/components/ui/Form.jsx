import { forwardRef, useId } from 'react'

function FieldMessages({ id, error, hint }) {
  if (error) {
    return (
      <p className="field__error" id={`${id}-error`} role="alert">
        {error}
      </p>
    )
  }
  if (hint) {
    return (
      <p className="field__hint" id={`${id}-hint`}>
        {hint}
      </p>
    )
  }
  return null
}

function describedBy(id, error, hint) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

export const Input = forwardRef(function Input(
  { label, error, hint, required, id, className = '', leadingIcon: LeadingIcon, ...props },
  ref,
) {
  const autoId = useId()
  const fieldId = id || autoId
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label ? (
        <label className="field__label" htmlFor={fieldId}>
          {label}
          {required ? <span className="field__required" aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      <div className="field__control">
        {LeadingIcon ? <LeadingIcon className="field__leading-icon" size={17} aria-hidden="true" /> : null}
        <input
          ref={ref}
          id={fieldId}
          className={`input ${LeadingIcon ? 'input--with-icon' : ''} ${className}`.trim()}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy(fieldId, error, hint)}
          required={required || undefined}
          {...props}
        />
      </div>
      <FieldMessages id={fieldId} error={error} hint={hint} />
    </div>
  )
})

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, required, id, className = '', rows = 3, ...props },
  ref,
) {
  const autoId = useId()
  const fieldId = id || autoId
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label ? (
        <label className="field__label" htmlFor={fieldId}>
          {label}
          {required ? <span className="field__required" aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        className={`input textarea ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        required={required || undefined}
        {...props}
      />
      <FieldMessages id={fieldId} error={error} hint={hint} />
    </div>
  )
})

export const Select = forwardRef(function Select(
  { label, error, hint, required, id, className = '', children, ...props },
  ref,
) {
  const autoId = useId()
  const fieldId = id || autoId
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label ? (
        <label className="field__label" htmlFor={fieldId}>
          {label}
          {required ? <span className="field__required" aria-hidden="true"> *</span> : null}
        </label>
      ) : null}
      <select
        ref={ref}
        id={fieldId}
        className={`input select ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        required={required || undefined}
        {...props}
      >
        {children}
      </select>
      <FieldMessages id={fieldId} error={error} hint={hint} />
    </div>
  )
})

export function Switch({ label, description, checked, onChange, id, disabled = false }) {
  const autoId = useId()
  const fieldId = id || autoId
  return (
    <div className={`switch-field ${disabled ? 'is-disabled' : ''}`}>
      <div className="switch-field__copy">
        <label className="switch-field__label" htmlFor={fieldId}>
          {label}
        </label>
        {description ? <p className="switch-field__description">{description}</p> : null}
      </div>
      <label className="switch" htmlFor={fieldId}>
        <input
          id={fieldId}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(event) => onChange?.(event.target.checked)}
          disabled={disabled}
        />
        <span className="switch__track" aria-hidden="true">
          <span className="switch__thumb" />
        </span>
      </label>
    </div>
  )
}
