import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONN } from 'src/supabase/tokens';
import GroupCreateDto from './dto/group.create.dto';
import GroupDto from './dto/group.dto';
import GroupUpdateDto from './dto/group.update.dto';
import SettingService from 'src/common/services/setting.service';

@Injectable()
export default class GroupService {
  constructor(
    @Inject(SUPABASE_CONN) private readonly supabase: SupabaseClient,
    private readonly settings: SettingService,
  ) {}

  async settlement(groupId: string) {
    const res = await this.supabase.functions.invoke('settlement', {
      body: { groupId },
    });
    if (res.error) {
      throw new InternalServerErrorException(
        'could not create record'.concat(
          this.settings.environment === 'dev'
            ? ': ' + (res.error?.message ?? '')
            : '',
        ),
      );
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return res.response?.json();
  }

  async create(data: GroupCreateDto) {
    const result = await this.supabase
      .from('group')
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
    return new GroupDto({ ...result.data });
  }

  async delete(id: string) {
    const { data, error } = await this.supabase
      .from('group')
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
        throw new NotFoundException('Group not found');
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
      throw new NotFoundException('Group not found');
    }
    return new GroupDto({ ...data });
  }

  async update(id: string, data: GroupUpdateDto) {
    const { data: updated, error } = await this.supabase
      .from('group')
      .update(data)
      .eq('id', id)
      .select()
      .single();
    if (error) {
      if (
        error.code === 'PGRST116' ||
        error.message?.toLowerCase().includes('not found')
      ) {
        throw new NotFoundException('Group not found');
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
      throw new NotFoundException('Group not found');
    }
    return new GroupDto({ ...updated });
  }

  async getAll(page: number, limit: number) {
    if (page < 1 || limit < 1) {
      throw new BadRequestException('Invalid pagination parameters');
    }
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    const { data, error } = await this.supabase
      .from('group')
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
    return (data ?? []).map((item) => new GroupDto(item));
  }

  async get(id: string) {
    const { data, error } = await this.supabase
      .from('group')
      .select()
      .eq('id', id)
      .single();
    if (error) {
      if (
        error.code === 'PGRST116' ||
        error.message?.toLowerCase().includes('not found')
      ) {
        throw new NotFoundException('Group not found');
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
      throw new NotFoundException('Group not found');
    }
    return new GroupDto({ ...data });
  }
}
