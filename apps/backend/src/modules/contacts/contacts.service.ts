import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma/prisma.service';
import { AuditService } from '@app/modules/audit/audit.service';
import { RequestContext } from '@app/common/request-context';
import { ApiNotFoundException, ErrorCode } from '@app/common/errors';
import { AuditableAction, Prisma } from '@prisma/client';

export interface CreateContactInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  position?: string;
  organization?: string;
  category?: string;
  notes?: string;
  companyId?: string;
  isPrimary?: boolean;
}

@Injectable()
export class ContactsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 25));
    const skip = (page - 1) * limit;

    const where: Prisma.ContactWhereInput = {};
    if (params.category && params.category !== 'ALL') {
      where.category = params.category;
    }
    if (params.search?.trim()) {
      const q = params.search.trim();
      where.OR = [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { whatsapp: { contains: q, mode: 'insensitive' } },
        { organization: { contains: q, mode: 'insensitive' } },
        { position: { contains: q, mode: 'insensitive' } },
        { notes: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total, categories] = await Promise.all([
      this.prisma.contact.findMany({
        where,
        include: { company: { select: { id: true, name: true } } },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.contact.count({ where }),
      this.prisma.contact.groupBy({
        by: ['category'],
        _count: { _all: true },
      }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      categories: categories.map((c) => ({ category: c.category, count: c._count._all })),
    };
  }

  async findById(id: string) {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
      include: { company: { select: { id: true, name: true } } },
    });
    if (!contact) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Contact not found');
    }
    return contact;
  }

  async create(dto: CreateContactInput, ctx: RequestContext) {
    const created = await this.prisma.contact.create({
      data: {
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        email: dto.email?.trim() || null,
        phone: dto.phone?.trim() || null,
        whatsapp: dto.whatsapp?.trim() || null,
        position: dto.position?.trim() || null,
        organization: dto.organization?.trim() || null,
        category: dto.category?.trim() || 'GENERAL',
        notes: dto.notes?.trim() || null,
        companyId: dto.companyId || null,
        isPrimary: dto.isPrimary ?? false,
      },
      include: { company: { select: { id: true, name: true } } },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_CREATED,
      entityType: 'Contact',
      entityId: created.id,
      after: created as unknown as Record<string, unknown>,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return created;
  }

  async update(id: string, dto: Partial<CreateContactInput>, ctx: RequestContext) {
    const existing = await this.findById(id);
    const updated = await this.prisma.contact.update({
      where: { id },
      data: {
        ...(dto.firstName !== undefined && { firstName: dto.firstName.trim() }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName.trim() }),
        ...(dto.email !== undefined && { email: dto.email?.trim() || null }),
        ...(dto.phone !== undefined && { phone: dto.phone?.trim() || null }),
        ...(dto.whatsapp !== undefined && { whatsapp: dto.whatsapp?.trim() || null }),
        ...(dto.position !== undefined && { position: dto.position?.trim() || null }),
        ...(dto.organization !== undefined && { organization: dto.organization?.trim() || null }),
        ...(dto.category !== undefined && { category: dto.category?.trim() || 'GENERAL' }),
        ...(dto.notes !== undefined && { notes: dto.notes?.trim() || null }),
        ...(dto.companyId !== undefined && { companyId: dto.companyId || null }),
        ...(dto.isPrimary !== undefined && { isPrimary: dto.isPrimary }),
      },
      include: { company: { select: { id: true, name: true } } },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_UPDATED,
      entityType: 'Contact',
      entityId: id,
      before: existing as unknown as Record<string, unknown>,
      after: updated as unknown as Record<string, unknown>,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return updated;
  }

  async remove(id: string, ctx: RequestContext) {
    const existing = await this.findById(id);
    await this.prisma.contact.delete({ where: { id } });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_DELETED,
      entityType: 'Contact',
      entityId: id,
      before: existing as unknown as Record<string, unknown>,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return { deleted: true, id };
  }
}
