import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { SupabaseModule } from './supabase/supabase.module';
import { ConfigModule } from '@nestjs/config';
import { GroupModule } from './group/group.module';
import { ExpencesModule } from './expences/expences.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    SupabaseModule.forRoot({
      supabaseApiKey: process.env['SUPABASE_API_KEY'] ?? '',
      supabaseUrl: process.env['SUPABASE_PROJECT_URL'] ?? '',
    }),
    CommonModule,
    SupabaseModule,
    GroupModule,
    ExpencesModule,
  ],
})
export class AppModule {}
