import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { UniqueExistsConstraint } from 'src/_utils/decorators/unique-exists.decorator';
import { EncryptionModule } from 'src/encryption/encryption.module';
import { EnvironmentVariables } from '../_utils/config/env.config';
import { UserExistsRule } from './_utils/user-exist.rule';
import { UsersController } from './users.controller';
import { UsersMapper } from './users.mapper';
import { UsersRepository } from './users.repository';
import { User, UserSchema } from './users.schema';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService<EnvironmentVariables, true>) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_SECRET') },
      }),
    }),
    forwardRef(() => JwtModule),
    EncryptionModule,
  ],
  providers: [UsersService, UsersRepository, UsersMapper, UserExistsRule, UniqueExistsConstraint],
  controllers: [UsersController],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
