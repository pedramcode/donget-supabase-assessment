import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONN } from 'src/supabase/tokens';
import SettingService from 'src/common/services/setting.service';
import ExpencesCreateDto from './dto/expences.create.dto';
import ExpencesDto from './dto/expences.dto';
import ExpencesUpdateDto from './dto/expences.update.dto';

@Injectable()
export default class ExpencesService {
  constructor(
    @Inject(SUPABASE_CONN) private readonly supabase: SupabaseClient,
    private readonly settings: SettingService,
  ) {}

  async create(data: ExpencesCreateDto) {
    const result = await this.supabase
      .from('expences')
      .insert(data)
      .select()
      .single();
    if (result.error) {
      throw new InternalServerErrorException(
        'could not create record'.concat(
          this.settings.environment === 'dev'
            ? ': ' + (result.error?.message ?? '')
            : '',
        ),
      );
    }
    return new ExpencesDto({ ...result.data });
  }

  async delete(id: string) {
    const { data, error } = await this.supabase
      .from('expences')
      .delete()
      .eq('id', id)
      .select()
      .single();
    if (error) {
      // Supabase returns error with code 'PGRST116' for not found
      if (
        error.code === 'PGRST116' ||
        error.message?.toLowerCase().includes('not found')
      ) {
        throw new NotFoundException('Expence not found');
      }
      throw new InternalServerErrorException(
        'could not delete record'.concat(
          this.settings.environment === 'dev'
            ? ': ' + (error?.message ?? '')
            : '',
        ),
      );
    }
    if (!data) {
      throw new NotFoundException('Expence not found');
    }
    return new ExpencesDto({ ...data });
  }

  async update(id: string, data: ExpencesUpdateDto) {
    const { data: updated, error } = await this.supabase
      .from('expences')
      .update(data)
      .eq('id', id)
      .select()
      .single();
    if (error) {
      if (
        error.code === 'PGRST116' ||
        error.message?.toLowerCase().includes('not found')
      ) {
        throw new NotFoundException('Expence not found');
      }
      throw new InternalServerErrorException(
        'could not update record'.concat(
          this.settings.environment === 'dev'
            ? ': ' + (error?.message ?? '')
            : '',
        ),
      );
    }
    if (!updated) {
      throw new NotFoundException('Expence not found');
    }
    return new ExpencesDto({ ...updated });
  }

  async getAll(page: number, limit: number) {
    if (page < 1 || limit < 1) {
      throw new BadRequestException('Invalid pagination parameters');
    }
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    const { data, error } = await this.supabase
      .from('expences')
      .select()
      .range(from, to);
    if (error) {
      throw new InternalServerErrorException(
        'could not fetch records'.concat(
          this.settings.environment === 'dev'
            ? ': ' + (error?.message ?? '')
            : '',
        ),
      );
    }
    return (data ?? []).map((item) => new ExpencesDto(item));
  }

  async get(id: string) {
    const { data, error } = await this.supabase
      .from('expences')
      .select()
      .eq('id', id)
      .single();
    if (error) {
      if (
        error.code === 'PGRST116' ||
        error.message?.toLowerCase().includes('not found')
      ) {
        throw new NotFoundException('Expence not found');
      }
      throw new InternalServerErrorException(
        'could not fetch record'.concat(
          this.settings.environment === 'dev'
            ? ': ' + (error?.message ?? '')
            : '',
        ),
      );
    }
    if (!data) {
      throw new NotFoundException('Expence not found');
    }
    return new ExpencesDto({ ...data });
  }
}
