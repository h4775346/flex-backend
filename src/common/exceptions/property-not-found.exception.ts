import { NotFoundException } from '@nestjs/common';

export class PropertyNotFoundException extends NotFoundException {
  constructor(id: number) {
    super(`Property with ID ${id} not found`);
  }
}