import { ValidationOptions } from 'class-validator';

export interface UniqueExistsValidationOptions extends ValidationOptions {
  property?: string | undefined;
  includeDeleted?: boolean | undefined;
}
