"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyDeletionException = void 0;
const common_1 = require("@nestjs/common");
class PropertyDeletionException extends common_1.InternalServerErrorException {
    constructor(id, reason) {
        super(`Failed to delete property with ID ${id}${reason ? `: ${reason}` : ''}`);
    }
}
exports.PropertyDeletionException = PropertyDeletionException;
//# sourceMappingURL=property-deletion.exception.js.map