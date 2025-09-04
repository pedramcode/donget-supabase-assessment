import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsUUID } from 'class-validator';

export default class BaseModel {
  @ApiProperty({ type: 'string', description: 'id' })
  @IsUUID()
  id: string;

  @ApiProperty({ type: 'string', description: 'created at' })
  @IsDate()
  createdAt: Date;

  @ApiProperty({ type: 'string', description: 'updated at' })
  @IsDate()
  updatedAt: Date;
}
