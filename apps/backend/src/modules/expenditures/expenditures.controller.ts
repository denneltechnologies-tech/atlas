import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { RequirePermissions } from '@app/common/decorators/permissions.decorator';
import { Public } from '@app/common/decorators/public.decorator';
import { Permission } from '@app/common/permissions';
import { CurrentUser } from '@app/common/decorators/current-user.decorator';
import { toRequestContext } from '@app/common/request-context';
import { ApiBadRequestException, ApiNotFoundException, ErrorCode } from '@app/common/errors';
import { CreateExpenditureInput, ExpendituresService } from './expenditures.service';

const RECEIPTS_DIR = path.join(process.cwd(), 'uploads', 'receipts');

@ApiTags('expenditures')
@Controller('expenditures')
export class ExpendituresController {
  constructor(private readonly expendituresService: ExpendituresService) {}

  @Get()
  @RequirePermissions(Permission.EXPENDITURE_VIEW)
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('department') department?: string,
    @Query('search') search?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.expendituresService.findAll({
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 25,
      status,
      category,
      department,
      search,
      startDate,
      endDate,
    });
  }

  @Post('upload-receipt')
  @RequirePermissions(Permission.EXPENDITURE_CREATE)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
          cb(null, RECEIPTS_DIR);
        },
        filename: (_req, file, cb) => {
          const safeExt = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, '');
          const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
          cb(null, unique);
        },
      }),
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  uploadReceipt(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new ApiBadRequestException(ErrorCode.VALIDATION_ERROR, 'Receipt file is required');
    }
    return {
      fileName: file.originalname,
      storedName: file.filename,
      receiptUrl: `/api/v1/expenditures/receipts/${file.filename}`,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  @Public()
  @Get('receipts/:filename')
  serveReceipt(@Param('filename') filename: string, @Res() res: Response) {
    const safeName = path.basename(filename);
    const fullPath = path.join(RECEIPTS_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Receipt file not found');
    }
    return res.sendFile(fullPath);
  }

  @Get(':id')
  @RequirePermissions(Permission.EXPENDITURE_VIEW)
  findById(@Param('id') id: string) {
    return this.expendituresService.findById(id);
  }

  @Post()
  @RequirePermissions(Permission.EXPENDITURE_CREATE)
  create(
    @Body() body: CreateExpenditureInput,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.expendituresService.create(body, toRequestContext(req, userId));
  }

  @Post(':id/approve')
  @RequirePermissions(Permission.EXPENDITURE_APPROVE)
  approveOrReject(
    @Param('id') id: string,
    @Body() body: { status: 'APPROVED' | 'REJECTED' | 'DISBURSED'; rejectionReason?: string },
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.expendituresService.approveOrReject(id, body, toRequestContext(req, userId));
  }

  @Patch(':id')
  @RequirePermissions(Permission.EXPENDITURE_CREATE)
  update(
    @Param('id') id: string,
    @Body() body: Partial<CreateExpenditureInput>,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.expendituresService.update(id, body, toRequestContext(req, userId));
  }

  @Delete(':id')
  @RequirePermissions(Permission.EXPENDITURE_DELETE)
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.expendituresService.remove(id, toRequestContext(req, userId));
  }
}
