import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@app/prisma/prisma.service';
import { ApiNotFoundException, ErrorCode } from '@app/common/errors';
import { TourStatus, PageStatus, LeadSource, LeadStage } from '@prisma/client';
import { JetpackCrmService } from '@app/modules/jetpack-crm/jetpack-crm.service';
import { SalesAutomationService } from '@app/modules/automation/sales-automation.service';
import { CreatePublicInquiryDto } from './dto/create-public-inquiry.dto';

const ACTIVE_TOUR_STATUSES: TourStatus[] = [TourStatus.ACTIVE];

@Injectable()
export class PublicService {
  private readonly logger = new Logger(PublicService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jetpackCrm: JetpackCrmService,
    private readonly salesAutomation: SalesAutomationService,
  ) {}

  async listTours() {
    const tours = await this.prisma.tour.findMany({
      where: {
        status: { in: ACTIVE_TOUR_STATUSES },
      },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        summary: true,
        description: true,
        durationDays: true,
        type: true,
        difficulty: true,
        minPax: true,
        maxPax: true,
        highlights: true,
        coverImage: true,
        images: true,
        currency: true,
        basePrice: true,
        startDate: true,
        endDate: true,
        availabilityNote: true,
        destinations: {
          select: {
            destination: {
              select: {
                id: true,
                name: true,
                slug: true,
                country: true,
                region: true,
                coverImage: true,
              },
            },
          },
        },
        pricing: {
          orderBy: { price: 'asc' },
        },
      },
    });

    return tours.map((tour) => ({
      ...tour,
      basePrice: tour.basePrice != null ? Number(tour.basePrice) : null,
    }));
  }

  async getTourBySlug(slug: string) {
    const tour = await this.prisma.tour.findUnique({
      where: { slug },
      include: {
        destinations: { include: { destination: true } },
        days: { orderBy: { dayNumber: 'asc' }, include: { destination: true } },
        pricing: { orderBy: { price: 'asc' } },
      },
    });

    if (!tour || tour.status !== TourStatus.ACTIVE) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Tour not found');
    }

    return {
      ...tour,
      basePrice: tour.basePrice != null ? Number(tour.basePrice) : null,
    };
  }

  async listDestinations() {
    const destinations = await this.prisma.destination.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        country: true,
        region: true,
        slug: true,
        summary: true,
        description: true,
        highlights: true,
        coverImage: true,
        images: true,
        _count: {
          select: {
            tours: {
              where: { tour: { status: { in: ACTIVE_TOUR_STATUSES } } },
            },
          },
        },
      },
    });
    return destinations;
  }

  async listPublicPages() {
    return this.prisma.page.findMany({
      where: { status: PageStatus.PUBLISHED },
      orderBy: { publishedAt: 'asc' },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        body: true,
        metaTitle: true,
        metaDescription: true,
        publishedAt: true,
        updatedAt: true,
      },
    });
  }

  async getPublicPageBySlug(slug: string) {
    const page = await this.prisma.page.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        body: true,
        metaTitle: true,
        metaDescription: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
      },
    });
    if (!page || page.status !== PageStatus.PUBLISHED) {
      throw new ApiNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, 'Page not found');
    }
    return page;
  }

  async listPublicSettings() {
    const settings = await this.prisma.siteSetting.findMany({
      where: { isPublic: true },
      select: { key: true, value: true, valueJson: true },
    });
    return settings.reduce<Record<string, unknown>>((acc, s) => {
      acc[s.key] = s.valueJson !== null && s.valueJson !== undefined ? s.valueJson : s.value;
      return acc;
    }, {});
  }

  async listProducts(category?: string) {
    const products = await this.prisma.product.findMany({
      where: { isActive: true, ...(category ? { category } : {}) },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        description: true,
        price: true,
        currency: true,
      },
    });
    return products.map((p) => ({
      ...p,
      price: p.price != null ? Number(p.price) : null,
    }));
  }

  private resolveLeadSource(hint?: string, utmSource?: string): LeadSource {
    const raw = (hint || utmSource || '').trim().toUpperCase();
    if (!raw) return LeadSource.WEBSITE;
    if (raw.includes('FACEBOOK') || raw === 'FB') return LeadSource.FACEBOOK;
    if (raw.includes('INSTAGRAM') || raw === 'IG') return LeadSource.INSTAGRAM;
    if (raw.includes('WHATSAPP') || raw === 'WA') return LeadSource.WHATSAPP;
    if (raw.includes('GOOGLE') || raw === 'SEM' || raw === 'PPC') return LeadSource.GOOGLE;
    if (raw.includes('EMAIL') || raw.includes('NEWSLETTER')) return LeadSource.EMAIL;
    if (raw.includes('REFERRAL') || raw === 'REF') return LeadSource.REFERRAL;
    if (raw.includes('PARTNER')) return LeadSource.PARTNER;
    if (raw in LeadSource) return LeadSource[raw as keyof typeof LeadSource];
    return LeadSource.WEBSITE;
  }

  async createInquiry(dto: CreatePublicInquiryDto) {
    const nameParts = (dto.fullName || '').trim().split(' ');
    const firstName = nameParts[0] || 'Web';
    const lastName = nameParts.slice(1).join(' ') || 'Customer';

    // Automation #11: Duplicate Detection
    const dup = await this.salesAutomation.detectDuplicate({
      email: dto.email,
      phone: dto.phone,
    });

    const isLandingPage = Boolean(dto.landingPage);
    const tags = [
      dto.serviceType.toUpperCase(),
      isLandingPage ? 'LANDING_PAGE' : 'WEBSITE_REQUEST',
    ];
    if (dto.landingPage) {
      tags.push(`CAMPAIGN_${dto.landingPage.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`);
    }
    if (dto.category) tags.push(dto.category);
    if (dto.utmSource) tags.push(`UTM_${dto.utmSource.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`);
    if (dup.isDuplicate) tags.push('EXISTING_CUSTOMER');

    const campaignLabel =
      dto.campaign?.trim() ||
      dto.utmCampaign?.trim() ||
      (dto.landingPage ? `Landing: ${dto.landingPage}` : `Website ${dto.serviceType}`);

    const resolvedSource = this.resolveLeadSource(dto.leadSource, dto.utmSource);

    const lead = await this.prisma.lead.create({
      data: {
        firstName,
        lastName,
        email: dto.email,
        phone: dto.phone,
        whatsapp: dto.whatsapp || dto.phone,
        source: resolvedSource,
        stage: LeadStage.NEW,
        destination: dto.destination || undefined,
        interestedTour: dto.interestedTour || undefined,
        campaign: campaignLabel,
        leadScore: isLandingPage ? 35 : 20,
        customerId: dup.existingCustomerId,
        assignedUserId: dup.assignedStaffId,
        tags: Array.from(new Set(tags)),
        notes: {
          create: {
            content: [
              isLandingPage
                ? `🎯 Campaign Landing Page Lead: ${campaignLabel}`
                : `🌐 Service Requested: ${dto.serviceType}`,
              dup.isDuplicate
                ? `⚠️ Note: Match found with existing customer record (${dup.existingCustomerName})`
                : null,
              dto.landingPage ? `🔗 Landing Page: ${dto.landingPage}` : null,
              dto.destination ? `📍 Destination: ${dto.destination}` : null,
              dto.interestedTour ? `🎒 Offer / Tour: ${dto.interestedTour}` : null,
              dto.startDate ? `📅 Start / Preferred Date: ${dto.startDate}` : null,
              dto.endDate ? `📅 End / Check-out: ${dto.endDate}` : null,
              dto.category ? `🏷️ Package / Tier: ${dto.category}` : null,
              dto.guests ? `👥 Guests / Travelers: ${dto.guests}` : null,
              dto.budget ? `💰 Budget: ${dto.budget}` : null,
              dto.pickupLocation ? `🛫 Pickup / Origin: ${dto.pickupLocation}` : null,
              dto.dropoffLocation ? `🛬 Dropoff / Destination: ${dto.dropoffLocation}` : null,
              dto.utmSource || dto.utmMedium || dto.utmCampaign
                ? `📊 Attribution: ${[
                    dto.utmSource ? `source=${dto.utmSource}` : null,
                    dto.utmMedium ? `medium=${dto.utmMedium}` : null,
                    dto.utmCampaign ? `campaign=${dto.utmCampaign}` : null,
                  ]
                    .filter(Boolean)
                    .join(' | ')}`
                : null,
              dto.message ? `💬 Message: ${dto.message}` : null,
            ]
              .filter(Boolean)
              .join('\n'),
          },
        },
      },
    });

    // Run Sales Automations (Auto-Assignment, Immediate Follow-Up Task, Telegram Alert)
    await this.salesAutomation.handleNewLead(lead).catch((err) => {
      this.logger.warn(`Sales automation error for inquiry: ${err?.message}`);
    });

    // Asynchronously sync new inquiry lead to Jetpack CRM
    if (this.jetpackCrm.isEnabled()) {
      this.jetpackCrm
        .syncContact({
          email: dto.email,
          fname: firstName,
          lname: lastName,
          mobtel: dto.phone,
          status: 'Lead',
          tags: tags,
          notes: [
            `Service Requested: ${dto.serviceType}`,
            dto.destination ? `Destination: ${dto.destination}` : null,
            dto.interestedTour ? `Tour: ${dto.interestedTour}` : null,
            dto.startDate ? `Dates: ${dto.startDate} to ${dto.endDate ?? ''}` : null,
            dto.message ? `Message: ${dto.message}` : null,
          ]
            .filter(Boolean)
            .join('\n'),
        })
        .catch((err) => {
          this.logger.warn(`Jetpack CRM sync failed for inquiry (${dto.email}): ${err?.message}`);
        });
    }

    return {
      success: true,
      leadId: lead.id,
      message: 'Your request has been received. Our team will contact you shortly!',
    };
  }
}
