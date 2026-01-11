import { ConflictException, Injectable } from '@nestjs/common';
import { registerUserDto } from 'src/auth/dto/registerUser.dto';
import { User } from './schemas/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
    constructor(@InjectModel(User.name) private userModel: Model<User>) {}

    async createUser(registerdto:registerUserDto){
        try {
            const user = await this.userModel.create({
                fname:registerdto.fname,
                lname:registerdto.lname,
                email:registerdto.email,
                password:registerdto.password
            })
            return user; 

        } catch (error:unknown) {
            const e=error as {code?:number};
            const duplicate_key_code=11000;
            if(e?.code===duplicate_key_code){
                throw new ConflictException("Email is already Taken");
            }
            throw error;
        }
    }
    async findByEmail(email: string) {
        return await this.userModel.findOne({ email });
    }
    async getUserById(id: string){
        return await this.userModel.findOne({_id:id});
    }
}
