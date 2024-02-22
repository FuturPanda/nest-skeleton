import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './users.schema';
import { hashSync } from 'bcrypt';
import { CreateUserDto } from './_utils/dto/request/create-user.dto';

@Injectable()
export class UsersRepository {
  private readonly orFailNotFound = new NotFoundException('User not found');

  constructor(@InjectModel(User.name) private model: Model<UserDocument>) {}

  findOneById = (id: string) => this.model.findById(id).exec();

  findOneByIdOrThrow = (id: string) => this.model.findById(id).orFail(this.orFailNotFound).exec();

  findOneByEmailOrThrow = (email: string) =>
    this.model.findOne({ email: email, deletedAt: null }).orFail(this.orFailNotFound).exec();

  userWithEmailExists = (email: string) => this.model.exists({ email: email, deletedAt: null }).exec();

  createUser(createUserDto: CreateUserDto) {
    const hashPassword = hashSync(createUserDto.password, 10);

    return this.model.create({
      email: createUserDto.email,
      firstname: createUserDto.firstname,
      lastname: createUserDto.lastname,
      password: hashPassword,
      role: createUserDto.role,
    });
  }

  deleteUser = (userToDelete: UserDocument) =>
    this.model.findByIdAndUpdate(userToDelete._id, { deletedAt: new Date() }).exec();
}
