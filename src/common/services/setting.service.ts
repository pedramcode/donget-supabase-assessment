import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export default class SettingService {
  constructor(private readonly configService: ConfigService) {}

  public get supabaseProjectUrl() {
    return this.configService.get<string>('SUPABASE_PROJECT_URL');
  }

  public get supabaseProjectApiKey() {
    return this.configService.get<string>('SUPABASE_API_KEY');
  }

  public get environment(): 'dev' | 'prod' {
    return this.configService.get('ENVIRONMENT') === 'dev' ? 'dev' : 'prod';
  }
}
