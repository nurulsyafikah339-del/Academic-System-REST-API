import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { PaginationQueryDto } from '../dto/pagination-query.dto';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export async function paginateAcademicQuery<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  alias: string,
  searchColumns: string[],
  query: PaginationQueryDto,
): Promise<PaginatedResult<T>> {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

  const trimmedSearch = query.q?.trim();
  if (trimmedSearch) {
    const likeTerm = `%${trimmedSearch.toLowerCase()}%`;
    const conditions = searchColumns
      .map((col) => `LOWER(COALESCE(${alias}.${col}, '')) LIKE :q`)
      .join(' OR ');
    qb.andWhere(`(${conditions})`, { q: likeTerm });
  }

  const trimmedProdi = query.prodi?.trim();
  if (trimmedProdi) {
    qb.andWhere(`${alias}.prodi = :prodi`, { prodi: trimmedProdi });
  }

  qb.orderBy(`${alias}.id`, 'ASC');
  qb.skip((page - 1) * limit).take(limit);

  const [data, total] = await qb.getManyAndCount();
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}
