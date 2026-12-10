import { useMemo, useState } from 'react';

export interface FormErrors {
  [key: string]: string;
}

export function useFormValidation<T extends Record<string, string>>(initialValues: T) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = (name: keyof T, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = (rules: Record<string, (value: string) => string | undefined>) => {
    const nextErrors: FormErrors = {};

    Object.entries(rules).forEach(([field, rule]) => {
      const message = rule(values[field as keyof T]);
      if (message) {
        nextErrors[field] = message;
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  return useMemo(() => ({ values, errors, updateField, validate, setValues, setErrors }), [values, errors]);
}
