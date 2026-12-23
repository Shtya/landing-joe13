// Converted from So7baFit backend/src/auth/decorators/roles.decorator.ts for JOE13 (see WHATSAPP_PORT.md).
import { SetMetadata } from '../../../runtime/nest-common.js';
export const Roles = (...roles) => SetMetadata('roles', roles);
