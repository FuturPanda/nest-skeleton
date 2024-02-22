import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsString } from 'class-validator';
import { UserRoleEnum } from '../../user-role.enum';
import StrongPasswordDecorator from '../../../../_utils/decorators/strong-password.decorator';

export class CreateUserDto {
  @ApiProperty({ example: 'atiteux@dev-id.fr' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Test1234**' })
  @StrongPasswordDecorator()
  password: string;

  @ApiProperty()
  @IsString()
  firstname: string;

  @ApiProperty()
  @IsString()
  lastname: string;

  @ApiProperty()
  @IsEnum(UserRoleEnum)
  role: UserRoleEnum;
}
