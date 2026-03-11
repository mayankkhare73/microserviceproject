'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  IconButton,
  Card,
  CardContent,
  Grid,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { FormFieldConfig, FieldType } from '@/types/form';
import { DynamicSignupForm } from '@/components/DynamicSignupForm';

const CONFIG_STORAGE_KEY = 'form_config_override';

// Only customizable fields - Full Name, Email, Password are locked (required for login)
const defaultConfig: FormFieldConfig[] = [
  { id: 6, name: 'Gender', fieldType: 'LIST', defaultValue: '1', required: true, listOfValues1: ['Male', 'Female', 'Others'] },
  { id: 7, name: 'Love React?', fieldType: 'RADIO', defaultValue: '1', required: true, listOfValues1: ['Yes', 'No'] },
];

const LOCKED_NAMES = ['full name', 'email', 'password'];

function filterLockedFields(fields: FormFieldConfig[]): FormFieldConfig[] {
  return fields.filter((f) => !LOCKED_NAMES.includes(f.name.toLowerCase().trim()));
}

function loadConfig(): FormFieldConfig[] {
  if (typeof window === 'undefined') return defaultConfig;
  const override = localStorage.getItem(CONFIG_STORAGE_KEY);
  if (override) {
    try {
      const parsed = JSON.parse(override);
      const data = parsed.data || defaultConfig;
      const filtered = filterLockedFields(data);
      return filtered.length > 0 ? filtered : defaultConfig;
    } catch {
      return defaultConfig;
    }
  }
  return defaultConfig;
}

function saveConfig(fields: FormFieldConfig[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({ data: fields }));
}

export default function SettingsPage() {
  const [fields, setFields] = useState<FormFieldConfig[]>(defaultConfig);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFields(loadConfig());
  }, []);

  const updateField = (index: number, updates: Partial<FormFieldConfig>) => {
    setFields((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
  };

  const addField = () => {
    const maxId = Math.max(...fields.map((f) => f.id), 0);
    setFields((prev) => [
      ...prev,
      { id: maxId + 1, name: 'New Field', fieldType: 'TEXT', required: false, defaultValue: '' },
    ]);
  };

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    saveConfig(filterLockedFields(fields));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    setFields(defaultConfig);
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateOptions = (index: number, optionsStr: string) => {
    const listOfValues1 = optionsStr.split(',').map((s) => s.trim()).filter(Boolean);
    updateField(index, { listOfValues1 });
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Typography variant="h5" fontWeight="bold">
          Form Customization
        </Typography>
        <Box display="flex" gap={2}>
          <Button variant="outlined" onClick={handleReset}>
            Reset to Default
          </Button>
          <Button variant="contained" onClick={handleSave}>
            Save Changes
          </Button>
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Customize the signup form. <strong>Full Name, Email, and Password are required for login and cannot be removed.</strong> Add or edit additional fields below. Preview updates in real-time.
      </Typography>

      {saved && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Configuration saved! The signup form will use the new settings.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Button
            startIcon={<AddIcon />}
            variant="outlined"
            onClick={addField}
            sx={{ mb: 2 }}
          >
            Add Field
          </Button>

          <Grid container spacing={2}>
            {fields.map((field, index) => (
              <Grid item xs={12} key={field.id}>
            <Card variant="outlined">
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1" fontWeight="600">
                    Field {index + 1}
                  </Typography>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => removeField(index)}
                    disabled={fields.length <= 1}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>

                <TextField
                  fullWidth
                  label="Field Label"
                  value={field.name}
                  onChange={(e) => updateField(index, { name: e.target.value })}
                  margin="dense"
                  size="small"
                />

                <FormControl fullWidth margin="dense" size="small">
                  <InputLabel>Field Type</InputLabel>
                  <Select
                    value={field.fieldType}
                    label="Field Type"
                    onChange={(e) => updateField(index, { fieldType: e.target.value as FieldType })}
                  >
                    <MenuItem value="TEXT">Text</MenuItem>
                    <MenuItem value="LIST">Dropdown (List)</MenuItem>
                    <MenuItem value="RADIO">Radio Button</MenuItem>
                  </Select>
                </FormControl>

                <FormControlLabel
                  control={
                    <Switch
                      checked={field.required}
                      onChange={(e) => updateField(index, { required: e.target.checked })}
                    />
                  }
                  label="Required"
                  sx={{ mt: 1 }}
                />

                {(field.fieldType === 'TEXT') && (
                  <>
                    <TextField
                      fullWidth
                      label="Default Value"
                      value={field.defaultValue || ''}
                      onChange={(e) => updateField(index, { defaultValue: e.target.value })}
                      margin="dense"
                      size="small"
                    />
                    <Box display="flex" gap={2} mt={1}>
                      <TextField
                        label="Min Length"
                        type="number"
                        value={field.minLength ?? ''}
                        onChange={(e) => updateField(index, { minLength: e.target.value ? Number(e.target.value) : undefined })}
                        size="small"
                        sx={{ width: 120 }}
                      />
                      <TextField
                        label="Max Length"
                        type="number"
                        value={field.maxLength ?? ''}
                        onChange={(e) => updateField(index, { maxLength: e.target.value ? Number(e.target.value) : undefined })}
                        size="small"
                        sx={{ width: 120 }}
                      />
                    </Box>
                  </>
                )}

                {(field.fieldType === 'LIST' || field.fieldType === 'RADIO') && (
                  <TextField
                    fullWidth
                    label="Options (comma-separated)"
                    value={field.listOfValues1?.join(', ') || ''}
                    onChange={(e) => updateOptions(index, e.target.value)}
                    margin="dense"
                    size="small"
                    placeholder="Option 1, Option 2, Option 3"
                  />
                )}

                {(field.fieldType === 'LIST' || field.fieldType === 'RADIO') && (
                  <TextField
                    fullWidth
                    label="Default (index 0, 1, 2...)"
                    value={field.defaultValue || ''}
                    onChange={(e) => updateField(index, { defaultValue: e.target.value })}
                    margin="dense"
                    size="small"
                    placeholder="0"
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
          </Grid>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Paper variant="outlined" sx={{ p: 2, position: 'sticky', top: 24 }}>
            <Typography variant="subtitle1" fontWeight="600" gutterBottom>
              Live Preview
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
              How the signup form will appear to users
            </Typography>
            <DynamicSignupForm
              key={JSON.stringify(fields)}
              customFields={fields}
              onSubmit={() => {}}
            />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
