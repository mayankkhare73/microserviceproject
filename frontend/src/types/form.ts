export type FieldType = 'TEXT' | 'LIST' | 'RADIO' | 'PASSWORD';

export interface FormFieldConfig {
  id: number;
  name: string;
  fieldType: FieldType;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  required: boolean;
  listOfValues1?: string[];
}

export interface FormConfig {
  data: FormFieldConfig[];
}

export interface FormValues {
  [key: string]: string;
}
