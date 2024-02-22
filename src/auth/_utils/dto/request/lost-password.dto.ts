import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class LostPasswordDto {
  @ApiProperty({ example: 'fcartozo@dev-id.fr' })
  @IsEmail()
  email: string;
}
