import { 
    Controller,
    Body,
    Post,
    HttpCode,
    HttpStatus,
    UseGuards,
    Req,
 } from '@nestjs/common';
 import { 
    ApiTags, 
    ApiOperation,
    ApiResponse,
    ApiBearerAuth
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import {RefreshTokenDto} from './dto/refresh-token.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { CurrentUser } from 'src/decorators/current-user.decorator';


@Controller('auth')
@ApiTags('Auth')
export class AuthController {
    constructor(private authService: AuthService){}

    @Post('register')
    @ApiOperation({summary: 'Register a new user'})
    @ApiResponse({status: 201, description: 'User registered successfully'})
    @ApiResponse({status: 409, description: 'User with this email already exists'})
    async register(@Body() registerDto: RegisterDto){
        return this.authService.register(registerDto);
    }

    @Post('login')
    @ApiOperation({summary: 'Login a user'})
    @ApiResponse({status: 200, description: 'User logged in successfully'})
    @ApiResponse({status: 401, description: 'Invalid email or password'})
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto){
        return this.authService.login(loginDto);
    }

    @Post('refresh')
    @ApiOperation({summary: 'Refresh access token'})
    @ApiResponse({status: 200, description: 'Token refreshed successfully'})
    @ApiResponse({status: 401, description: 'Invalid refresh token'})
    @HttpCode(HttpStatus.OK)
    async refreshToken(@Body() refreshTokenDto: RefreshTokenDto){
        const decode = await this.authService.decodeRefreshToken(
            refreshTokenDto.refreshToken,
        );
        
        return this.authService.refreshToken(
            decode.sub,
            refreshTokenDto.refreshToken,
        )
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiBearerAuth()
    @ApiOperation({summary: 'Logout a user'})
    @ApiResponse({status: 200, description: 'User logged out successfully'})
    @ApiResponse({status: 401, description: 'Unauthorized'})
    async logout(@CurrentUser() user: any){
        return this.authService.logout(user.id);
    }
}
