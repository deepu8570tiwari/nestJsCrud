import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { registerUserDto } from './dto/registerUser.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { loginUserDto } from './dto/loginUser.dto';
import { Model } from 'mongoose';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(registerDto: registerUserDto) {
    const SALT_ROUNDS = 10;

    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      SALT_ROUNDS,
    );

    const user = await this.userService.createUser({
      ...registerDto,
      password: hashedPassword,
    });

    const payload = { sub: user._id.toString() };
    const accessToken = await this.jwtService.signAsync(payload);
    return {
      user,
      accessToken,
    };
  }

  async loginUser(loginUserDto: loginUserDto) {
  const user = await this.userService.findByEmail(loginUserDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    // 2️⃣ Compare password
    const isPasswordValid = await bcrypt.compare(
      loginUserDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3️⃣ Create JWT
    const payload = { sub: user._id.toString() };
    const accessToken = await this.jwtService.signAsync(payload);

    // 4️⃣ Remove password
    const { password, ...safeUser } = user.toObject();

    return {
      user: safeUser,
      accessToken,
    };
  }
}
