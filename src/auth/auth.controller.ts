import { Body, Controller,Get,Post, Request, UseGuards} from '@nestjs/common';
import { AuthService } from './auth.service';
import { registerUserDto } from './dto/registerUser.dto';
import { loginUserDto } from './dto/loginUser.dto';
import { AuthGuard } from './auth.guard';
import { UserService } from 'src/user/user.service';
@Controller('auth')
export class AuthController {
    constructor(private readonly authService:AuthService, private readonly userService:UserService){
    }
    @Post('register')
    async register(@Body() registerdto:registerUserDto){
        const token=await this.authService.registerUser(registerdto);
        return token;
    }
    @Post('login')
    async login(@Body() loginUserDto:loginUserDto){
        const token=await this.authService.loginUser(loginUserDto);
        return token;
    }
    @UseGuards(AuthGuard)
    @Get('profile')
    async getProfile(@Request() req){
        const userId= req.user.sub;
        const user=await this.userService.getUserById(userId);
        return {
            id:user?._id,
            fname:user?.fname,
            lname:user?.lname,
            email:user?.email
        }
    }
}
