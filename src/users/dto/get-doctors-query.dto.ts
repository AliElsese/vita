import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetDoctorsQueryDto {
  @ApiPropertyOptional({
    example: 'Cardiology',
    description: 'Filter doctors by specialization (case-insensitive)',
  })
  @IsOptional()
  @IsString()
  specialization?: string;
}
