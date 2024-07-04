import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './_utils/dto/request/create-user.dto';
import { UsersMapper } from './users.mapper';
import { UsersRepository } from './users.repository';
import { UserDocument } from './users.schema';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly usersMapper: UsersMapper,
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    const createdUser = await this.usersRepository.createUser(createUserDto);

    return this.usersMapper.toGetUserDto(createdUser);
  }

  getUser(user: UserDocument) {
    return this.usersMapper.toGetUserDto(user);
  }

  deleteUser = (user: UserDocument) => this.usersRepository.deleteUser(user);
}
