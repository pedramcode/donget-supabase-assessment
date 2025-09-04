import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import BaseModel from 'src/common/models/BaseModel';

export default class GroupDto extends BaseModel {
  @ApiProperty({ description: 'group name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'description' })
  @IsString()
  @IsOptional()
  desc?: string;

  constructor(partial: Partial<GroupDto>) {
    super();
    Object.assign(this, partial);
  }
}
