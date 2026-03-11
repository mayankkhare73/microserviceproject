'use client';

import {
  TextField,
  FormControl,
  FormLabel,
  FormHelperText,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel,
} from '@mui/material';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { FormFieldConfig } from '@/types/form';

interface DynamicFormFieldProps<T extends FieldValues> {
  field: FormFieldConfig;
  control: Control<T>;
  name: Path<T>;
}

function getFieldKey(field: FormFieldConfig): string {
  return `field_${field.id}`;
}

export function DynamicFormField<T extends FieldValues>({
  field,
  control,
  name,
}: DynamicFormFieldProps<T>) {
  const label = field.name;
  const required = field.required;

  if (field.fieldType === 'TEXT' || field.fieldType === 'PASSWORD') {
    const isPassword = field.fieldType === 'PASSWORD';
    const isEmail = field.name.toLowerCase().includes('email');
    return (
      <Controller
        name={name}
        control={control}
        rules={{
          required: required ? `${label} is required` : false,
          minLength: isPassword
            ? { value: 6, message: 'Password must be at least 6 characters' }
            : field.minLength
              ? { value: field.minLength, message: `Min length is ${field.minLength}` }
              : undefined,
          maxLength: field.maxLength
            ? { value: field.maxLength, message: `Max length is ${field.maxLength}` }
            : undefined,
          pattern:
            isEmail
              ? { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' }
              : undefined,
        }}
        defaultValue={field.defaultValue ?? ''}
        render={({ field: rf, fieldState: { error } }) => (
          <TextField
            {...rf}
            label={label}
            fullWidth
            required={required}
            error={!!error}
            helperText={error?.message}
            type={isPassword ? 'password' : isEmail ? 'email' : 'text'}
            variant="outlined"
            margin="normal"
          />
        )}
      />
    );
  }

  if (field.fieldType === 'LIST') {
    const options = field.listOfValues1 ?? [];
    const defaultVal =
      field.defaultValue !== undefined && field.defaultValue !== ''
        ? options[parseInt(field.defaultValue, 10)] ?? options[0] ?? ''
        : options[0] ?? '';
    return (
      <Controller
        name={name}
        control={control}
        rules={{
          required: required ? `${label} is required` : false,
        }}
        defaultValue={defaultVal}
        render={({ field: rf, fieldState: { error } }) => (
          <FormControl fullWidth margin="normal" error={!!error} required={required}>
            <InputLabel>{label}</InputLabel>
            <Select
              {...rf}
              label={label}
              value={rf.value || ''}
              onChange={(e) => rf.onChange(e.target.value)}
            >
              <MenuItem value="">
                <em>Select...</em>
              </MenuItem>
              {options.map((opt, idx) => (
                <MenuItem key={idx} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </Select>
            {error && <FormHelperText>{error.message}</FormHelperText>}
          </FormControl>
        )}
      />
    );
  }

  if (field.fieldType === 'RADIO') {
    const options = field.listOfValues1 ?? [];
    const defaultVal =
      field.defaultValue !== undefined && field.defaultValue !== ''
        ? options[parseInt(field.defaultValue, 10)] ?? options[0] ?? ''
        : options[0] ?? '';
    return (
      <Controller
        name={name}
        control={control}
        rules={{
          required: required ? `${label} is required` : false,
        }}
        defaultValue={defaultVal}
        render={({ field: rf, fieldState: { error } }) => (
          <FormControl
            component="fieldset"
            margin="normal"
            error={!!error}
            required={required}
          >
            <FormLabel component="legend">{label}</FormLabel>
            <RadioGroup
              row
              value={rf.value || ''}
              onChange={(e) => rf.onChange(e.target.value)}
            >
              {options.map((opt, idx) => (
                <FormControlLabel
                  key={idx}
                  value={opt}
                  control={<Radio />}
                  label={opt}
                />
              ))}
            </RadioGroup>
            {error && <FormHelperText>{error.message}</FormHelperText>}
          </FormControl>
        )}
      />
    );
  }

  return null;
}

export { getFieldKey };
