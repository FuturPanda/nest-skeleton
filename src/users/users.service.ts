import { BadRequestException, Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';

import { UserDocument } from './users.schema';
import { UsersMapper } from './users.mapper';
import { CreateUserDto } from './_utils/dto/request/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly usersMapper: UsersMapper,
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    const userWithEmailExist = await this.usersRepository.userWithEmailExists(createUserDto.email);
    if (userWithEmailExist) throw new BadRequestException('EMAIL_ALREADY_EXISTS');

    const createdUser = await this.usersRepository.createUser(createUserDto);

    return this.usersMapper.toGetUserDto(createdUser);
  }

  getUser(user: UserDocument) {
    return this.usersMapper.toGetUserDto(user);
  }

  deleteUser = (user: UserDocument) => this.usersRepository.deleteUser(user);
}
