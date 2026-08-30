import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FileManagerService } from './file-manager.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('File Manager')
@Controller('files')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FileManagerController {
  constructor(private fileManagerService: FileManagerService) {}

  @Get('list')
  @ApiOperation({ summary: 'List files and directories at a given path' })
  listFiles(@Query('path') path: string = '/') {
    return this.fileManagerService.listFiles(path);
  }

  @Post('move')
  @ApiOperation({ summary: 'Move a file from source to destination' })
  moveFile(@Body() body: { sourcePath: string; destPath: string }) {
    return this.fileManagerService.moveFile(body.sourcePath, body.destPath);
  }

  @Get('transfers')
  @ApiOperation({ summary: 'Get file transfer history' })
  getTransferHistory(@Query('limit') limit?: number) {
    return this.fileManagerService.getTransferHistory(limit ?? 20);
  }
}
