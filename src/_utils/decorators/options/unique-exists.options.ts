import { ValidationOptions } from 'class-validator';

export interface UniqueExistsValidationOptions<T> extends ValidationOptions {
  property?: keyof T | undefined;
  includeDeleted?: boolean | undefined;
}
