import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma/prisma.service';
import { AuditService } from '@app/modules/audit/audit.service';
import { RequestContext } from '@app/common/request-context';
import { ApiBadRequestException, ApiNotFoundException, ErrorCode } from '@app/common/errors';
import { AuditableAction, Prisma } from '@prisma/client';

export interface CreatePolicyInput {
  title: string;
  category?: string;
  version?: string;
  description?: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  effectiveDate?: string;
  isActive?: boolean;
}

@Injectable()
export class PoliciesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async findAll(params: {
    category?: string;
    search?: string;
    activeOnly?: boolean;
  }) {
    const where: Prisma.CompanyPolicyWhereInput = {};
    if (params.category && params.category !== 'ALL') {
      where.category = params.category;
    }
    if (params.activeOnly) {
      where.isActive = true;
    }
    if (params.search?.trim()) {
      const q = params.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { fileName: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, categories] = await Promise.all([
      this.prisma.companyPolicy.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
      }),
      this.prisma.companyPolicy.groupBy({
        by: ['category'],
        _count: { _all: true },
      }),
    ]);

    return {
      items,
      total: items.length,
      categories: categories.map((c) => ({ category: c.category, count: c._count._all })),
    };
  }

  async findById(id: string) {
    const policy = await this.prisma.companyPolicy.findUnique({ where: { id } });
    if (!policy) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Company policy not found');
    }
    return policy;
  }

  async create(dto: CreatePolicyInput, ctx: RequestContext) {
    if (!dto.title?.trim()) {
      throw new ApiBadRequestException(ErrorCode.VALIDATION_ERROR, 'Policy title is required');
    }

    let uploadedByName = 'Administrator';
    if (ctx.userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: ctx.userId },
        select: { firstName: true, lastName: true, email: true },
      });
      if (user) {
        uploadedByName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;
      }
    }

    const created = await this.prisma.companyPolicy.create({
      data: {
        title: dto.title.trim(),
        category: dto.category?.trim() || 'GENERAL',
        version: dto.version?.trim() || '1.0',
        description: dto.description?.trim() || null,
        fileName: dto.fileName,
        fileUrl: dto.fileUrl,
        mimeType: dto.mimeType || null,
        fileSize: dto.fileSize ?? null,
        effectiveDate: dto.effectiveDate ? new Date(dto.effectiveDate) : new Date(),
        isActive: dto.isActive ?? true,
        uploadedById: ctx.userId ?? null,
        uploadedByName,
      },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.PAGE_CREATED,
      entityType: 'CompanyPolicy',
      entityId: created.id,
      after: { title: created.title, category: created.category, version: created.version },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return created;
  }

  async update(id: string, dto: Partial<CreatePolicyInput>, ctx: RequestContext) {
    await this.findById(id);
    const updated = await this.prisma.companyPolicy.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.category !== undefined && { category: dto.category.trim() }),
        ...(dto.version !== undefined && { version: dto.version.trim() }),
        ...(dto.description !== undefined && { description: dto.description?.trim() || null }),
        ...(dto.effectiveDate !== undefined && {
          effectiveDate: dto.effectiveDate ? new Date(dto.effectiveDate) : null,
        }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.PAGE_UPDATED,
      entityType: 'CompanyPolicy',
      entityId: id,
      after: { title: updated.title, category: updated.category, version: updated.version },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return updated;
  }

  async remove(id: string, ctx: RequestContext) {
    await this.findById(id);
    await this.prisma.companyPolicy.delete({ where: { id } });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.PAGE_DELETED,
      entityType: 'CompanyPolicy',
      entityId: id,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return { deleted: true, id };
  }
}
