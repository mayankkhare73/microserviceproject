'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { getSubmissions, SignupSubmission } from '@/lib/storage';
import { FormFieldConfig } from '@/types/form';
import { getFieldKey } from '@/components/DynamicFormField';

const LOCKED_NAMES = ['full name', 'email', 'password'];

function filterCustomFields(fields: FormFieldConfig[]): FormFieldConfig[] {
  return fields.filter((f) => !LOCKED_NAMES.includes(f.name.toLowerCase().trim()));
}

export default function UsersPage() {
  const [submissions, setSubmissions] = useState<SignupSubmission[]>([]);
  const [fields, setFields] = useState<FormFieldConfig[]>([]);

  useEffect(() => {
    setSubmissions(getSubmissions());
    const loadConfig = () => {
      const override = typeof window !== 'undefined' ? localStorage.getItem('form_config_override') : null;
      if (override) {
        try {
          const config = JSON.parse(override);
          setFields(filterCustomFields(config.data || []));
        } catch {
          loadFromFile();
        }
      } else {
        loadFromFile();
      }
    };
    const loadFromFile = () => {
      fetch('/data/form-config.json')
        .then((res) => res.json())
        .then((config: { data: FormFieldConfig[] }) => setFields(filterCustomFields(config.data || [])))
        .catch(() => {});
    };
    loadConfig();
  }, []);

  const getValue = (sub: SignupSubmission, key: string) => sub.data[key] ?? '-';

  const lockedColumns = [
    { key: 'field_-1', label: 'Full Name' },
    { key: 'field_-2', label: 'Email' },
  ];

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Users
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        All signup submissions (registered users)
      </Typography>

      <Paper elevation={2} sx={{ overflow: 'hidden' }}>
        {submissions.length === 0 ? (
          <Box py={4} textAlign="center">
            <Typography color="text.secondary">
              No users yet. Users will appear here after signup.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.100' }}>
                  <TableCell><strong>Date</strong></TableCell>
                  {lockedColumns.map((c) => (
                    <TableCell key={c.key}><strong>{c.label}</strong></TableCell>
                  ))}
                  {fields.map((f) => (
                    <TableCell key={f.id}><strong>{f.name}</strong></TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {submissions.map((sub) => (
                  <TableRow key={sub.id} hover>
                    <TableCell>
                      {new Date(sub.submittedAt).toLocaleString()}
                    </TableCell>
                    {lockedColumns.map((c) => (
                      <TableCell key={c.key}>{getValue(sub, c.key)}</TableCell>
                    ))}
                    {fields.map((f) => (
                      <TableCell key={f.id}>{getValue(sub, getFieldKey(f))}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
