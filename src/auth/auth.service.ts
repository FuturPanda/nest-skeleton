import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './_utils/dto/request/login.dto';

import { UsersRepository } from 'src/users/users.repository';
import { UserDocument } from 'src/users/users.schema';
import { UsersService } from 'src/users/users.service';
import { CreateUserDto } from 'src/users/_utils/dto/request/create-user.dto';
import JwtPayloadInterface from './_utils/interfaces/jwt-payload.interface';
import { RecoverAccountPasswordDto } from './_utils/dto/request/recover-account-password.dto';
import { NodemailerService } from '../nodemailer/nodemailer.service';
import { ConfirmRecoverAccountPasswordDto } from './_utils/dto/request/confirm-recover-account-password.dto';
import { EncryptionService } from '../encryption/encryption.service';

@Injectable()
export class AuthService {
  constructor(
    private usersRepository: UsersRepository,
    private usersService: UsersService,
    private jwtService: JwtService,
    private nodemailerService: NodemailerService,
    private readonly encryptionService: EncryptionService,
  ) {}

  private throwWrongCredentials(){
    throw new UnauthorizedException('WRONG_CREDENTIALS')
  }

  async validateUser(email: string, pass: string): Promise<UserDocument> {
    const user = await this.usersRepository.findOneByEmailOrThrow(email);
    if (!user) this.throwWrongCredentials()

    const passwordStatus = this.encryptionService.compare(pass, user.password)
    if (!passwordStatus.isPassword) this.throwWrongCredentials()
    if (passwordStatus.isEncryptionChanged)
      this.usersRepository.updatePasswordById(user._id, pass)

    return user;
  }

  async register(createUserDto: CreateUserDto) {
    const userWithEmailExist = await this.usersRepository.userWithEmailExists(createUserDto.email);
    if (userWithEmailExist) throw new BadRequestException('EMAIL_ALREADY_EXISTS');

    return this.usersService.createUser(createUserDto);
  }

  async login(login: LoginDto) {
    const user = await this.validateUser(login.email, login.password);

    const payload: JwtPayloadInterface = { email: user.email, id: user._id, role: user.role };
    return { accessToken: this.jwtService.sign(payload), user: this.usersService.getUser(user) };
  }

  async recoverAccountPassword(body: RecoverAccountPasswordDto) {
    const recoveredUser = await this.usersRepository.recoverAccountPassword(body.email);
    const token = recoveredUser.recoveryToken;
    const tokenExpires = recoveredUser.recoveryTokenExpires;
    if (!token || !tokenExpires) throw new BadRequestException('Error while generate recovering token');
    return this.nodemailerService.sendForgotPasswordEmail(
      recoveredUser.email,
      recoveredUser.firstname,
      token,
      tokenExpires,
    );
  }

  async confirmRecoverAccountPassword(body: ConfirmRecoverAccountPasswordDto) {
    const user = await this.usersRepository.findOneByTokenOrThrow(body.token);
    return this.usersRepository.updatePasswordById(user._id, body.password);
  }
}
