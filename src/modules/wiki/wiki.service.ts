import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateWikiPageDto, UpdateWikiPageDto, ListWikiPagesDto } from './dto';

@Injectable()
export class WikiService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateWikiPageDto) {
    return this.prisma.wikiPage.create({
      data: {
        ...dto,
        authorId: userId,
      },
    });
  }

  async findAll(query: ListWikiPagesDto) {
    const where: any = {};
    if (query.parentId !== undefined) {
      where.parentId = query.parentId;
    }
    if (query.tag) {
      where.tags = { has: query.tag };
    }

    return this.prisma.wikiPage.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        children: { select: { id: true, title: true, slug: true, order: true } },
      },
    });
  }

  async findBySlug(slug: string) {
    const page = await this.prisma.wikiPage.findUnique({
      where: { slug },
      include: {
        children: { select: { id: true, title: true, slug: true, order: true } },
        parent: { select: { id: true, title: true, slug: true } },
      },
    });
    if (!page) throw new NotFoundException(`Wiki page "${slug}" not found`);
    return page;
  }

  async update(slug: string, dto: UpdateWikiPageDto) {
    const page = await this.prisma.wikiPage.findUnique({ where: { slug } });
    if (!page) throw new NotFoundException(`Wiki page "${slug}" not found`);

    return this.prisma.wikiPage.update({
      where: { slug },
      data: dto,
    });
  }

  async remove(slug: string) {
    const page = await this.prisma.wikiPage.findUnique({ where: { slug } });
    if (!page) throw new NotFoundException(`Wiki page "${slug}" not found`);

    return this.prisma.wikiPage.delete({ where: { slug } });
  }

  /** Get the wiki tree structure (all pages as a tree) */
  async getTree() {
    const pages = await this.prisma.wikiPage.findMany({
      orderBy: { order: 'asc' },
      select: {
        id: true,
        slug: true,
        title: true,
        parentId: true,
        order: true,
        tags: true,
        updatedAt: true,
      },
    });

    const buildTree = (items: any[], parentId: string | null = null): any[] =>
      items
        .filter((item) => item.parentId === parentId)
        .map((item) => ({
          ...item,
          children: buildTree(items, item.id),
        }));

    return buildTree(pages);
  }
}
