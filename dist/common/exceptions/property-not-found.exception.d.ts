import { NotFoundException } from '@nestjs/common';
export declare class PropertyNotFoundException extends NotFoundException {
    constructor(id: number);
}
