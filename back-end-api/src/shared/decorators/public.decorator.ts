import { SetMetadata } from '@nestjs/common';
import { IS_PUBLIC_ROUTE } from '../constants/request.constants';

export const Public = () => SetMetadata(IS_PUBLIC_ROUTE, true);
