import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async getStats(@Request() req: any) {

    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.getStats();
  }

  @Get('users')
  async getUsers(@Request() req: any): Promise<any> {
    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.getUsers();
  }

  @Get('components')
  async getComponents(@Request() req: any): Promise<any> {
    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.getComponents();
  }

  @Post('users/:id/activate')
  async activateUser(@Param('id') id: string, @Request() req: any): Promise<any> {
    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.activateUser(parseInt(id));
  }

  @Post('users/:id/deactivate')
  async deactivateUser(@Param('id') id: string, @Request() req: any): Promise<any> {
    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.deactivateUser(parseInt(id));
  }

  @Post('users/:id/delete')
  async deleteUser(@Param('id') id: string, @Request() req: any): Promise<any> {
    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.deleteUser(parseInt(id));
  }

  @Post('components/:id/delete')
  async deleteComponent(@Param('id') id: string, @Request() req: any): Promise<any> {
    if (!this.isAdmin(req.user)) {
      throw new Error('Access denied');
    }

    return this.adminService.deleteComponent(parseInt(id));
  }

  private isAdmin(user: any): boolean {
    return user?.username === 'admin' || user?.email === 'admin@aeza.com';
  }
}
