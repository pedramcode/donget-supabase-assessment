import { DynamicModule, Global, Module, ValueProvider } from '@nestjs/common';
import SupabaseService from './supabase.service';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_CONN } from './tokens';

@Global()
@Module({})
export class SupabaseModule {
  static forRoot(config: {
    supabaseUrl: string;
    supabaseApiKey: string;
  }): DynamicModule {
    const supa: ValueProvider = {
      provide: SUPABASE_CONN,
      useValue: createClient(config.supabaseUrl, config.supabaseApiKey),
    };
    return {
      module: SupabaseModule,
      providers: [SupabaseService, supa],
      exports: [SupabaseService, supa],
    };
  }
}
