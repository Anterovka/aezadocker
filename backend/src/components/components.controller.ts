import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ComponentsService } from './components.service';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('components')
@UseGuards(JwtAuthGuard)
export class ComponentsController {
  constructor(private readonly componentsService: ComponentsService) {}

  @Post()
  create(@Body() createComponentDto: CreateComponentDto, @Request() req: any) {
    console.log('ComponentsController.create called:', { createComponentDto, user: req.user });

    if (!req.user || !req.user.sub) {
      throw new Error('User not authenticated');
    }

    return this.componentsService.create(createComponentDto, req.user.sub);
  }

  @Get()
  findAll(@Request() req: any) {
    return this.componentsService.findAll(req.user.sub);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.componentsService.findOne(+id, req.user.sub);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateComponentDto: UpdateComponentDto, @Request() req: any) {
    return this.componentsService.update(+id, updateComponentDto, req.user.sub);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.componentsService.remove(+id, req.user.sub);
  }
}
