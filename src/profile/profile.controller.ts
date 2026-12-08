import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedRequestUser } from '../auth/auth.service';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('api/profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  getProfile(@Req() req: Request) {
    const user = req.user as AuthenticatedRequestUser;
    return this.profileService.getProfile(user.id);
  }

  @Put()
  updateProfile(@Req() req: Request, @Body() dto: UpdateProfileDto) {
    const user = req.user as AuthenticatedRequestUser;
    return this.profileService.updateProfile(user.id, dto);
  }
}
