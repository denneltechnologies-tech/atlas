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
import { PoliciesService } from './policies.service';

const POLICIES_DIR = path.join(process.cwd(), 'uploads', 'policies');

@ApiTags('policies')
@Controller('policies')
export class PoliciesController {
  constructor(private readonly policiesService: PoliciesService) {}

  @Get()
  @RequirePermissions(Permission.POLICY_VIEW)
  findAll(
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.policiesService.findAll({
      category,
      search,
      activeOnly: activeOnly === 'true',
    });
  }

  @Post()
  @RequirePermissions(Permission.POLICY_MANAGE)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync(POLICIES_DIR, { recursive: true });
          cb(null, POLICIES_DIR);
        },
        filename: (_req, file, cb) => {
          const safeExt = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, '');
          const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
          cb(null, unique);
        },
      }),
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  create(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body()
    body: {
      title: string;
      category?: string;
      version?: string;
      description?: string;
      effectiveDate?: string;
      isActive?: string | boolean;
    },
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    if (!file) {
      throw new ApiBadRequestException(ErrorCode.VALIDATION_ERROR, 'Policy document file is required');
    }
    return this.policiesService.create(
      {
        title: body.title,
        category: body.category,
        version: body.version,
        description: body.description,
        effectiveDate: body.effectiveDate,
        isActive: body.isActive === undefined ? true : body.isActive === true || body.isActive === 'true',
        fileName: file.originalname,
        fileUrl: `/api/v1/policies/files/${file.filename}`,
        mimeType: file.mimetype,
        fileSize: file.size,
      },
      toRequestContext(req, userId),
    );
  }

  @Public()
  @Get('files/:filename')
  serveFile(
    @Param('filename') filename: string,
    @Query('download') download: string | undefined,
    @Res() res: Response,
  ) {
    const safeName = path.basename(filename);
    const fullPath = path.join(POLICIES_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Policy file not found');
    }
    if (download === '1' || download === 'true') {
      return res.download(fullPath, safeName);
    }
    return res.sendFile(fullPath);
  }

  @Get(':id')
  @RequirePermissions(Permission.POLICY_VIEW)
  findById(@Param('id') id: string) {
    return this.policiesService.findById(id);
  }

  @Patch(':id')
  @RequirePermissions(Permission.POLICY_MANAGE)
  update(
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      category?: string;
      version?: string;
      description?: string;
      effectiveDate?: string;
      isActive?: boolean;
    },
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.policiesService.update(id, body, toRequestContext(req, userId));
  }

  @Delete(':id')
  @RequirePermissions(Permission.POLICY_MANAGE)
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.policiesService.remove(id, toRequestContext(req, userId));
  }
}
