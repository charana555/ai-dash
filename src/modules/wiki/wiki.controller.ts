import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { WikiService } from './wiki.service';
import { CreateWikiPageDto, UpdateWikiPageDto, ListWikiPagesDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Wiki')
@Controller('wiki')
export class WikiController {
  constructor(private wikiService: WikiService) {}

  @Get()
  @ApiOperation({ summary: 'List all wiki pages (optionally filter by parent or tag)' })
  findAll(@Query() query: ListWikiPagesDto) {
    return this.wikiService.findAll(query);
  }

  @Get('tree')
  @ApiOperation({ summary: 'Get wiki pages as a tree structure' })
  getTree() {
    return this.wikiService.getTree();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get a wiki page by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.wikiService.findBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new wiki page' })
  create(@Request() req: any, @Body() dto: CreateWikiPageDto) {
    return this.wikiService.create(req.user.id, dto);
  }

  @Put(':slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a wiki page' })
  update(@Param('slug') slug: string, @Body() dto: UpdateWikiPageDto) {
    return this.wikiService.update(slug, dto);
  }

  @Delete(':slug')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a wiki page' })
  remove(@Param('slug') slug: string) {
    return this.wikiService.remove(slug);
  }
}
