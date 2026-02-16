  import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    UseInterceptors,
    UploadedFiles,
    Query,
    ParseIntPipe,
    Req,
  } from '@nestjs/common';
  import { 
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiConsumes,
    ApiQuery 
  } from '@nestjs/swagger';
  import { FilesInterceptor } from '@nestjs/platform-express';
  import { VehiclesService } from './vehicles.service';
  import { CreateVehicleDto } from './dto/create-vehicle.dto';
  import { UpdateVehicleDto } from './dto/update-vehicle.dto';
  import { JwtAuthGuard } from '../guards/jwt-auth.guard';
  import { OptionalJwtAuthGuard } from '../guards/optional-jwt-auth.guard';
  import { CurrentUser } from '../decorators/current-user.decorator';
  import { multerConfig } from '../config/multer.config';

  
  @ApiTags('Vehicles')
  @Controller('vehicles')
  export class VehiclesController {
    constructor(private readonly vehiclesService: VehiclesService) {}
  
    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FilesInterceptor('images', 10, multerConfig))
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a new vehicle listing' })
    @ApiConsumes('multipart/form-data')
    @ApiResponse({ status: 201, description: 'Vehicle created' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 409, description: 'Vehicle with this VIN already exists' })
    async create(
      @CurrentUser() user: any,
      @Body() createVehicleDto: CreateVehicleDto,
      @UploadedFiles() files: Express.Multer.File[],
    ) {
      const imagePaths = files.map((file) => `/uploads/vehicles/${file.filename}`);
  
      return this.vehiclesService.createVehicle(user.id, createVehicleDto, imagePaths);
    }
  
    @Get()
    @ApiOperation({ summary: 'Get all vehicles with pagination' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
    async findAll(
      @Query('page', new ParseIntPipe({ optional: true })) page?: number,
      @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    ) {
      return this.vehiclesService.findAllVehicles(page || 1, limit || 10);
    }
  
    @Get(':id')
    @UseGuards(OptionalJwtAuthGuard)
    @ApiOperation({ summary: 'Get vehicle details (VIN masked for non-owners)' })
    @ApiResponse({ status: 200, description: 'Vehicle details' })
    @ApiResponse({ status: 404, description: 'Vehicle not found' })
    async findOne(@Param('id') id: string, @Req() req: any) {
      const currentUserId = req.user?.id;
      return this.vehiclesService.findVehicleOne(id, currentUserId);
    }
  
    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update vehicle (owner only)' })
    @ApiResponse({ status: 200, description: 'Vehicle updated' })
    @ApiResponse({ status: 403, description: 'You can only edit your own vehicles' })
    @ApiResponse({ status: 404, description: 'Vehicle not found' })
    async update(
      @Param('id') id: string,
      @CurrentUser() user: any,
      @Body() updateVehicleDto: UpdateVehicleDto,
    ) {
      return this.vehiclesService.updateVehicle(id, user.id, updateVehicleDto);
    }
  
    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Delete vehicle (owner only)' })
    @ApiResponse({ status: 200, description: 'Vehicle deleted' })
    @ApiResponse({ status: 403, description: 'You can only delete your own vehicles' })
    @ApiResponse({ status: 404, description: 'Vehicle not found' })
    async remove(@Param('id') id: string, @CurrentUser() user: any) {
      return this.vehiclesService.deleteVehicle(id, user.id);
    }
  }