export interface ValidationError {
  field: string;
  message: string;
}

export function requireNonEmpty(value: string | undefined | null, field: string, label: string = field): ValidationError | null {
  if (!value || value.trim().length === 0) {
    return { field, message: `${label} cannot be empty.` };
  }
  return null;
}

export function requireNumberInRange(
  value: number | undefined | null,
  field: string,
  min: number,
  max: number,
  label: string = field
): ValidationError | null {
  if (value === undefined || value === null || isNaN(value)) {
    return { field, message: `${label} must be a valid number.` };
  }
  if (value < min || value > max) {
    return { field, message: `${label} must be between ${min} and ${max}.` };
  }
  return null;
}

export function requireFile(file: File | undefined | null, field: string, label: string = field): ValidationError | null {
  if (!file) {
    return { field, message: `Please select a valid ${label}.` };
  }
  return null;
}

export function firstError(errors: (ValidationError | null)[]): string | null {
  for (const err of errors) {
    if (err) return err.message;
  }
  return null;
}
