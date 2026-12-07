import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { RequirePermissions } from '@app/common/decorators/permissions.decorator';
import { Permission } from '@app/common/permissions';
import { CurrentUser } from '@app/common/decorators/current-user.decorator';
import { toRequestContext } from '@app/common/request-context';
import { ContactsService, CreateContactInput } from './contacts.service';

@ApiTags('contacts')
@Controller('contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Get()
  @RequirePermissions(Permission.CONTACT_VIEW)
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('category') category?: string,
  ) {
    return this.contactsService.findAll({
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 25,
      search,
      category,
    });
  }

  @Get(':id')
  @RequirePermissions(Permission.CONTACT_VIEW)
  findById(@Param('id') id: string) {
    return this.contactsService.findById(id);
  }

  @Post()
  @RequirePermissions(Permission.CONTACT_CREATE)
  create(@Body() body: CreateContactInput, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.contactsService.create(body, toRequestContext(req, userId));
  }

  @Patch(':id')
  @RequirePermissions(Permission.CONTACT_UPDATE)
  update(
    @Param('id') id: string,
    @Body() body: Partial<CreateContactInput>,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.contactsService.update(id, body, toRequestContext(req, userId));
  }

  @Delete(':id')
  @RequirePermissions(Permission.CONTACT_DELETE)
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.contactsService.remove(id, toRequestContext(req, userId));
  }
}
