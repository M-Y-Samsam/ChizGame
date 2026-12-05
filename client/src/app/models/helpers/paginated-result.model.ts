import { Pagination } from "./pagination.model";

export class PaginatedResult<T> {
    pagination?: Pagination;
    body?: T;
}