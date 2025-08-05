import { InternalServerErrorException } from '@nestjs/common';

export class PropertyDeletionException extends InternalServerErrorException {
  constructor(id: number, reason?: string) {
    super(`Failed to delete property with ID ${id}${reason ? `: ${reason}` : ''}`);
  }
}