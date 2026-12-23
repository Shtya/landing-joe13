// JOE13: only the route the WhatsApp chats screen calls (POST /meta-whatsapp/translate),
// copied from So7baFit's MetaWhatsAppController. The rest of Meta WhatsApp was not moved.
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '../../../entities/global.entity';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';
import { RolesGuard } from '../../auth/guard/roles.guard';
import { TranslateMetaTextDto } from '../dto/meta-whatsapp.dto';
import { MetaWhatsAppTranslateService } from '../services/meta-whatsapp-translate.service';

@Controller('meta-whatsapp')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MetaWhatsAppController {
	constructor(private readonly translateService: MetaWhatsAppTranslateService) {}

	@Post('translate')
	@Roles(UserRole.ADMIN, UserRole.COACH, UserRole.SUPER_ADMIN)
	translateText(@Body() dto: TranslateMetaTextDto) {
		const target =
			dto.targetLang === 'ar' || dto.targetLang === 'en' ? dto.targetLang : undefined;
		return this.translateService.translate(dto.text, target);
	}
}
