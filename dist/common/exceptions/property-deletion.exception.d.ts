import { InternalServerErrorException } from '@nestjs/common';
export declare class PropertyDeletionException extends InternalServerErrorException {
    constructor(id: number, reason?: string);
}
