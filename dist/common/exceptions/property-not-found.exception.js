"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertyNotFoundException = void 0;
const common_1 = require("@nestjs/common");
class PropertyNotFoundException extends common_1.NotFoundException {
    constructor(id) {
        super(`Property with ID ${id} not found`);
    }
}
exports.PropertyNotFoundException = PropertyNotFoundException;
//# sourceMappingURL=property-not-found.exception.js.map