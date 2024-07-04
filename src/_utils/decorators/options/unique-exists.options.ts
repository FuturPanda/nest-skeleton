import { ValidationArguments, ValidationOptions } from 'class-validator';

export class UniqueExistsValidationOptions implements ValidationOptions {
  property?: string | undefined;
  includeDeleted?: boolean | undefined;
  caseSensitive?: boolean | undefined;
  each?: boolean | undefined;
  message?: string | ((validationArguments: ValidationArguments) => string) | undefined;
  groups?: string[] | undefined;
  always?: boolean | undefined;
  context?: any;
}
