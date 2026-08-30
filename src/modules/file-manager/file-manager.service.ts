import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { join } from 'path';
import { readdir, stat } from 'fs/promises';

const execFileAsync = promisify(execFile);

@Injectable()
export class FileManagerService {
  private readonly rcloneMountPath: string;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.rcloneMountPath = this.config.get<string>('RCLONE_MOUNT_PATH', '/mnt/gdrive');
  }

  /** List files and directories at a given path */
  async listFiles(path: string = '/') {
    const fullPath = join(this.rcloneMountPath, path);
    try {
      const entries = await readdir(fullPath, { withFileTypes: true });
      const items = await Promise.all(
        entries.map(async (entry) => {
          const entryPath = join(fullPath, entry.name);
          const stats = await stat(entryPath);
          return {
            name: entry.name,
            path: join(path, entry.name),
            type: entry.isDirectory() ? 'directory' : 'file',
            size: stats.size,
            modified: stats.mtime,
          };
        }),
      );
      return items.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    } catch (error) {
      throw new NotFoundException(`Path "${path}" not found`);
    }
  }

  /**
   * Move a file from source to destination.
   * Uses rclone copyto + delete for cross-filesystem moves.
   */
  async moveFile(sourcePath: string, destPath: string) {
    const fullSource = join(this.rcloneMountPath, sourcePath);
    const fullDest = join(this.rcloneMountPath, destPath);

    const transfer = await this.prisma.fileTransfer.create({
      data: {
        sourcePath,
        destPath,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    try {
      // Use rclone for reliable cloud storage operations
      await execFileAsync('rclone', [
        'copyto',
        fullSource,
        fullDest,
      ]);

      // Delete source after successful copy
      await execFileAsync('rm', ['-f', fullSource]);

      await this.prisma.fileTransfer.update({
        where: { id: transfer.id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      return { id: transfer.id, status: 'COMPLETED', sourcePath, destPath };
    } catch (error: any) {
      await this.prisma.fileTransfer.update({
        where: { id: transfer.id },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          error: error.message,
        },
      });
      throw error;
    }
  }

  /** Get transfer history */
  async getTransferHistory(limit: number = 20) {
    return this.prisma.fileTransfer.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
