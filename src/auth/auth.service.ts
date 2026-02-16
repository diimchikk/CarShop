import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';


@Injectable()
export class AuthService {
    constructor(
        private  usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ){}


    async register(registerDto:RegisterDto ){
        const existingUser = await this.usersService.findUserByEmail(
            registerDto.email
        );

        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }
        const hashedPassword = await this.hashPassword(registerDto.password);

        const user = await this.usersService.createUser({
            ...registerDto,
            password: hashedPassword,
        });

        const tokens = await this.generateTokens(user.id);

        await this.updateRefreshToken(user.id, tokens.refreshToken);

        return {
            user,
            ...tokens,
        };
    }

    async login(loginDto: LoginDto){
        const user = await this.usersService.findUserByEmail(loginDto.email);

        if (!user){
            throw new UnauthorizedException('Invalid email or password');
        }
        const isPasswordValid = await this.comparePasswords(
            loginDto.password, 
            user.password
        );

        if (!isPasswordValid){
            throw new UnauthorizedException('Invalid email or password');
        }

        const tokens = await this.generateTokens(user.id)

        await this.updateRefreshToken(user.id, tokens.refreshToken);

        const {password, refreshToken, ...userWithoutSensetiveData} = user;

        return {
            user: userWithoutSensetiveData,
            ...tokens,
        };
    }

    async refreshToken(userId: string, refreshToken: string){
        const user = await this.usersService.findUserWithRefreshToken(userId);

        if(!user || !user.refreshToken){
            throw new UnauthorizedException('Access denied');
        }
        const isRefreshTokenValid = await this.comparePasswords(
            refreshToken,
            user.refreshToken,
        );

        if(!isRefreshTokenValid){
            throw new UnauthorizedException('Access denied');
        }

        const tokens = await this.generateTokens(user.id);

        await this.updateRefreshToken(user.id, tokens.refreshToken);
        
        return tokens;
    }

    async logout(userId: string){
        await this.usersService.updateRefreshToken(userId, null);
        return {message: 'logged out successfully'};
    }

    private async hashPassword(password: string): Promise<string>{
        const saltRounds = 10;
        return bcrypt.hash(password, saltRounds);
    }

    private async comparePasswords(
        password: string,
        hashedPassword: string
    ): Promise<boolean>{
        return bcrypt.compare(password, hashedPassword);
    }

    private async generateTokens(userId: string){
        const payload = {sub: userId};

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload),

            this.jwtService.signAsync(payload,{
                secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.getOrThrow('JWT_REFRESH_EXPIRATION') ,
            }),
        ]);

        return {accessToken, refreshToken};
    }

    private async updateRefreshToken(userId: string, refreshToken: string){
        const hashedRefreshToken = await this.hashPassword(refreshToken);
        await this.usersService.updateRefreshToken(userId, hashedRefreshToken);
    }

    async validateToken(userId: string){
        const user = await this.usersService.findOneUser(userId);

        if(!user){
            throw new UnauthorizedException('User not found');
        }
        return user;
    }

    async decodeRefreshToken(refreshToken: string){
        try{
            return await this.jwtService.verifyAsync(refreshToken, {
                secret: this.configService.getOrThrow('JWT_REFRESH_SECRET'),
            });
        }catch(error){
            throw new UnauthorizedException('Invalid refresh token');
        }
    }


    
}
