'use client';

import { useState, useEffect } from 'react';
import { Box, Container, Typography, Button, Snackbar, Alert } from '@mui/material';
import Link from 'next/link';
import { DynamicSignupForm } from '@/components/DynamicSignupForm';
import { FormFieldConfig } from '@/types/form';
import { saveSubmission } from '@/lib/storage';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [fields, setFields] = useState<FormFieldConfig[]>([]);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const loadConfig = () => {
      const override = typeof window !== 'undefined'
        ? localStorage.getItem('form_config_override')
        : null;
      if (override) {
        try {
          const config = JSON.parse(override);
          setFields(config.data || []);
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
        .then((config: { data: FormFieldConfig[] }) => setFields(config.data || []))
        .catch(() => setFields([]));
    };
    loadConfig();
  }, []);

  const { signup } = useAuth();

  const handleSubmit = async (data: Record<string, string>) => {
    try {
      const fullName = data['field_-1'] || '';
      const email = data['field_-2'] || '';
      const password = data['field_-3'] || '';

      const result = await signup(email, fullName, password);
      if (!result.success) {
        setSnackbar({ open: true, message: result.error || 'Signup failed', severity: 'error' });
        return;
      }
      saveSubmission(data);
      setSnackbar({
        open: true,
        message: 'Account created successfully! Redirecting...',
        severity: 'success',
      });
      window.location.href = '/dashboard';
    } catch {
      setSnackbar({
        open: true,
        message: 'Failed to create account',
        severity: 'error',
      });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
      }}
    >
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" color="white" fontWeight="bold">
            Dynamic Signup
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              component={Link}
              href="/dashboard/users"
              variant="contained"
              sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
            >
              View Users
            </Button>
            {isAuthenticated ? (
              <Button
                component={Link}
                href="/dashboard"
                variant="contained"
                sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
              >
                Dashboard
              </Button>
            ) : (
              <Button
                component={Link}
                href="/login"
                variant="outlined"
                sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}
              >
                Login
              </Button>
            )}
          </Box>
        </Box>
        <DynamicSignupForm customFields={fields} onSubmit={handleSubmit} />
      </Container>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
