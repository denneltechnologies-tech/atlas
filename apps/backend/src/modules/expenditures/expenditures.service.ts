import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma/prisma.service';
import { AuditService } from '@app/modules/audit/audit.service';
import { RequestContext } from '@app/common/request-context';
import { ApiBadRequestException, ApiNotFoundException, ErrorCode } from '@app/common/errors';
import { AuditableAction, ExpenditureStatus, Prisma } from '@prisma/client';

export interface CreateExpenditureInput {
  title: string;
  purpose: string;
  category?: string;
  department?: string;
  amount: number;
  currency?: string;
  receiptUrl?: string;
  receiptFileName?: string;
  transactionDate?: string;
  notes?: string;
}

@Injectable()
export class ExpendituresService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private generateReferenceCode(): string {
    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `EXP-${ymd}-${rand}`;
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    department?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 25));
    const skip = (page - 1) * limit;

    const where: Prisma.ExpenditureRequestWhereInput = {};
    if (params.status && params.status !== 'ALL') {
      where.status = params.status as ExpenditureStatus;
    }
    if (params.category && params.category !== 'ALL') {
      where.category = params.category;
    }
    if (params.department && params.department !== 'ALL') {
      where.department = params.department;
    }
    if (params.startDate || params.endDate) {
      where.transactionDate = {};
      if (params.startDate) where.transactionDate.gte = new Date(params.startDate);
      if (params.endDate) {
        const end = new Date(params.endDate);
        end.setHours(23, 59, 59, 999);
        where.transactionDate.lte = end;
      }
    }
    if (params.search?.trim()) {
      const q = params.search.trim();
      where.OR = [
        { referenceCode: { contains: q, mode: 'insensitive' } },
        { title: { contains: q, mode: 'insensitive' } },
        { purpose: { contains: q, mode: 'insensitive' } },
        { department: { contains: q, mode: 'insensitive' } },
        { requestedByName: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total, grouped] = await Promise.all([
      this.prisma.expenditureRequest.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.expenditureRequest.count({ where }),
      this.prisma.expenditureRequest.groupBy({
        by: ['status'],
        _sum: { amount: true },
        _count: { _all: true },
      }),
    ]);

    const summary = {
      pendingCount: 0,
      pendingAmount: 0,
      approvedCount: 0,
      approvedAmount: 0,
      disbursedCount: 0,
      disbursedAmount: 0,
      rejectedCount: 0,
      rejectedAmount: 0,
    };

    for (const row of grouped) {
      const amt = Number(row._sum.amount ?? 0);
      const cnt = row._count._all;
      if (row.status === 'PENDING') {
        summary.pendingCount = cnt;
        summary.pendingAmount = amt;
      } else if (row.status === 'APPROVED') {
        summary.approvedCount = cnt;
        summary.approvedAmount = amt;
      } else if (row.status === 'DISBURSED') {
        summary.disbursedCount = cnt;
        summary.disbursedAmount = amt;
      } else if (row.status === 'REJECTED') {
        summary.rejectedCount = cnt;
        summary.rejectedAmount = amt;
      }
    }

    return {
      items: items.map((item) => ({ ...item, amount: Number(item.amount) })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      summary,
    };
  }

  async findById(id: string) {
    const item = await this.prisma.expenditureRequest.findUnique({ where: { id } });
    if (!item) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Expenditure request not found');
    }
    return { ...item, amount: Number(item.amount) };
  }

  async create(dto: CreateExpenditureInput, ctx: RequestContext) {
    if (!dto.title?.trim() || !dto.purpose?.trim()) {
      throw new ApiBadRequestException(ErrorCode.VALIDATION_ERROR, 'Title and purpose are required');
    }
    const amount = Number(dto.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ApiBadRequestException(ErrorCode.VALIDATION_ERROR, 'Amount must be greater than zero');
    }

    let requestedByName = 'Staff Member';
    if (ctx.userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: ctx.userId },
        select: { firstName: true, lastName: true, email: true },
      });
      if (user) {
        requestedByName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;
      }
    }

    const created = await this.prisma.expenditureRequest.create({
      data: {
        referenceCode: this.generateReferenceCode(),
        title: dto.title.trim(),
        purpose: dto.purpose.trim(),
        category: dto.category?.trim() || 'OPERATIONS',
        department: dto.department?.trim() || 'General Operations',
        amount: new Prisma.Decimal(amount.toFixed(2)),
        currency: dto.currency?.trim() || 'GHS',
        receiptUrl: dto.receiptUrl?.trim() || null,
        receiptFileName: dto.receiptFileName?.trim() || null,
        requestedById: ctx.userId ?? null,
        requestedByName,
        transactionDate: dto.transactionDate ? new Date(dto.transactionDate) : new Date(),
        notes: dto.notes?.trim() || null,
      },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_CREATED,
      entityType: 'ExpenditureRequest',
      entityId: created.id,
      after: { referenceCode: created.referenceCode, amount, title: created.title },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return { ...created, amount: Number(created.amount) };
  }

  async approveOrReject(
    id: string,
    body: { status: 'APPROVED' | 'REJECTED' | 'DISBURSED'; rejectionReason?: string },
    ctx: RequestContext,
  ) {
    const existing = await this.findById(id);
    if (!['APPROVED', 'REJECTED', 'DISBURSED'].includes(body.status)) {
      throw new ApiBadRequestException(ErrorCode.VALIDATION_ERROR, 'Invalid expenditure status');
    }

    let approvedByName = 'Approver';
    if (ctx.userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: ctx.userId },
        select: { firstName: true, lastName: true, email: true },
      });
      if (user) {
        approvedByName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;
      }
    }

    const updated = await this.prisma.expenditureRequest.update({
      where: { id },
      data: {
        status: body.status as ExpenditureStatus,
        approvedById: ctx.userId ?? null,
        approvedByName,
        approvedAt: new Date(),
        rejectionReason: body.status === 'REJECTED' ? body.rejectionReason?.trim() || 'Declined' : null,
      },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_CREATED,
      entityType: 'ExpenditureRequest',
      entityId: id,
      before: { status: existing.status },
      after: { status: updated.status, rejectionReason: updated.rejectionReason },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return { ...updated, amount: Number(updated.amount) };
  }

  async update(id: string, dto: Partial<CreateExpenditureInput>, ctx: RequestContext) {
    await this.findById(id);
    const updated = await this.prisma.expenditureRequest.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.purpose !== undefined && { purpose: dto.purpose.trim() }),
        ...(dto.category !== undefined && { category: dto.category.trim() }),
        ...(dto.department !== undefined && { department: dto.department?.trim() || null }),
        ...(dto.amount !== undefined && { amount: new Prisma.Decimal(Number(dto.amount).toFixed(2)) }),
        ...(dto.currency !== undefined && { currency: dto.currency.trim() }),
        ...(dto.receiptUrl !== undefined && { receiptUrl: dto.receiptUrl?.trim() || null }),
        ...(dto.receiptFileName !== undefined && { receiptFileName: dto.receiptFileName?.trim() || null }),
        ...(dto.transactionDate !== undefined && { transactionDate: new Date(dto.transactionDate) }),
        ...(dto.notes !== undefined && { notes: dto.notes?.trim() || null }),
      },
    });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_CREATED,
      entityType: 'ExpenditureRequest',
      entityId: id,
      after: { title: updated.title, amount: Number(updated.amount) },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return { ...updated, amount: Number(updated.amount) };
  }

  async remove(id: string, ctx: RequestContext) {
    await this.findById(id);
    await this.prisma.expenditureRequest.delete({ where: { id } });

    await this.audit.record({
      userId: ctx.userId,
      action: AuditableAction.CUSTOMER_CREATED,
      entityType: 'ExpenditureRequest',
      entityId: id,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      requestId: ctx.requestId,
    });

    return { deleted: true, id };
  }
}
