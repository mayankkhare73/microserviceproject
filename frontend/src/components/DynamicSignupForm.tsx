'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Paper, Typography, Box } from '@mui/material';
import { DynamicFormField, getFieldKey } from './DynamicFormField';
import { FormFieldConfig } from '@/types/form';

const LOCKED_FIELDS: FormFieldConfig[] = [
  { id: -1, name: 'Full Name', fieldType: 'TEXT', minLength: 1, maxLength: 100, defaultValue: '', required: true },
  { id: -2, name: 'Email', fieldType: 'TEXT', minLength: 1, maxLength: 50, defaultValue: '', required: true },
  { id: -3, name: 'Password', fieldType: 'PASSWORD', minLength: 6, required: true },
];

const LOCKED_NAMES = ['full name', 'email', 'password'];

function filterCustomFields(fields: FormFieldConfig[]): FormFieldConfig[] {
  return fields.filter(
    (f) => !LOCKED_NAMES.includes(f.name.toLowerCase().trim())
  );
}

interface DynamicSignupFormProps {
  customFields: FormFieldConfig[];
  onSubmit: (data: Record<string, string>) => void;
}

function buildSchema(fields: FormFieldConfig[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    const key = getFieldKey(field);
    let schema: z.ZodTypeAny = z.string();

    if (field.required) {
      schema = schema.min(1, `${field.name} is required`);
    } else {
      schema = schema.optional();
    }

    if (field.fieldType === 'TEXT' || field.fieldType === 'PASSWORD') {
      if (field.fieldType === 'PASSWORD') {
        schema = z.string().min(6, 'Password must be at least 6 characters');
      } else if (field.minLength) schema = schema.min(field.minLength);
      if (field.maxLength) schema = schema.max(field.maxLength);
      if (field.name.toLowerCase().includes('email')) {
        schema = z.string().email('Invalid email address');
        if (field.required) schema = schema.min(1, `${field.name} is required`);
      }
    }

    shape[key] = schema;
  }
  return z.object(shape);
}

export function DynamicSignupForm({ customFields, onSubmit }: DynamicSignupFormProps) {
  const filtered = filterCustomFields(customFields);
  const allFields = [...LOCKED_FIELDS, ...filtered];
  const schema = buildSchema(allFields);
  type FormSchema = z.infer<typeof schema>;

  const defaultValues: Record<string, string> = {};
  for (const field of allFields) {
    if (field.fieldType === 'LIST' || field.fieldType === 'RADIO') {
      const options = field.listOfValues1 ?? [];
      const idx = field.defaultValue ? parseInt(field.defaultValue, 10) : 0;
      defaultValues[getFieldKey(field)] = options[idx] ?? options[0] ?? '';
    } else {
      defaultValues[getFieldKey(field)] = field.defaultValue ?? '';
    }
  }

  const {
    control,
    handleSubmit,
  } = useForm<FormSchema>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 480, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" component="h1" gutterBottom align="center">
        Sign Up
      </Typography>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        {allFields.map((field) => (
          <DynamicFormField
            key={field.id}
            field={field}
            control={control}
            name={getFieldKey(field) as never}
          />
        ))}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          sx={{ mt: 3 }}
        >
          Sign Up
        </Button>
      </Box>
    </Paper>
  );
}
