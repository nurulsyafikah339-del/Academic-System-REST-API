import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { DosenService } from './dosen.service';
import { CreateDosenDto } from './dto/create-dosen.dto';
import { UpdateDosenDto } from './dto/update-dosen.dto';

@Controller('api/dosen')
@UseGuards(JwtAuthGuard)
export class DosenController {
  constructor(private readonly dosenService: DosenService) {}

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.dosenService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateDosenDto) {
    return this.dosenService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.dosenService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDosenDto) {
    return this.dosenService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.dosenService.remove(id);
  }
}
