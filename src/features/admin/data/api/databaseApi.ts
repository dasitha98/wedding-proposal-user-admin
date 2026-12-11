import { transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';
import { adminApi, type AdminPagedResponse } from './adminApi';

/** The super-admin database pages. The backend describes every table and column from its own
 * schema, so nothing here (or in the pages) names a specific table. */

export type DbColumnKind =
  | 'string'
  | 'text'
  | 'integer'
  | 'decimal'
  | 'boolean'
  | 'datetime'
  | 'date'
  | 'guid'
  | 'enum'
  | 'list'
  | 'password';

export interface DbColumn {
  name: string;
  /** The database column type, e.g. "character varying(50)". */
  dbType: string;
  kind: DbColumnKind;
  isKey: boolean;
  isNullable: boolean;
  isRequired: boolean;
  /** Credential material: the backend only ever returns it masked. */
  isSecret: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  maxLength: number | null;
  options: string[] | null;
  /** The table this column points at, e.g. "Users" for a UserId. */
  references: string | null;
}

export interface DbTable {
  name: string;
  rowCount: number;
  isReadOnly: boolean;
  note: string | null;
  columns: DbColumn[];
}

export type DbValue = string | number | boolean | string[] | null;

export interface DbRow {
  key: string;
  label: string;
  values: Record<string, DbValue>;
}

export interface DbRowListParams {
  table: string;
  search?: string;
  sort?: string;
  desc?: boolean;
  page?: number;
  pageSize?: number;
}

const tableUrl = (table: string) => `/admin/database/tables/${encodeURIComponent(table)}/rows`;
const rowUrl = (table: string, key: string) => `${tableUrl(table)}/${encodeURIComponent(key)}`;

// Any of the other admin pages may be showing the row that was just changed.
const EVERYTHING = [
  'AdminDatabase',
  'AdminUser',
  'AdminRole',
  'AdminProfile',
  'AdminConnectionRequest',
  'AdminFavourite',
  'AdminConversation',
  'AdminMessage',
  'AdminRefreshToken',
  'AdminOtp',
  'AdminReport',
  'AdminAuditLog',
  'AdminPayment',
] as const;

const databaseApi = adminApi.enhanceEndpoints({ addTagTypes: ['AdminDatabase'] }).injectEndpoints({
  endpoints: (builder) => ({
    dbListTables: builder.query<DbTable[], void>({
      query: () => ({ url: '/admin/database/tables' }),
      transformResponse: unwrapApiResponse<DbTable[]>,
      transformErrorResponse: transformApiError,
      providesTags: ['AdminDatabase'],
    }),
    dbListRows: builder.query<AdminPagedResponse<DbRow>, DbRowListParams>({
      query: ({ table, ...params }) => ({ url: tableUrl(table), params }),
      transformResponse: unwrapApiResponse<AdminPagedResponse<DbRow>>,
      transformErrorResponse: transformApiError,
      providesTags: ['AdminDatabase'],
    }),
    dbGetRow: builder.query<DbRow, { table: string; key: string }>({
      query: ({ table, key }) => ({ url: rowUrl(table, key) }),
      transformResponse: unwrapApiResponse<DbRow>,
      transformErrorResponse: transformApiError,
      providesTags: ['AdminDatabase'],
    }),
    dbCreateRow: builder.mutation<DbRow, { table: string; values: Record<string, DbValue> }>({
      query: ({ table, values }) => ({ url: tableUrl(table), method: 'POST', body: { values } }),
      transformResponse: unwrapApiResponse<DbRow>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_r, error) => (error ? [] : EVERYTHING),
    }),
    dbUpdateRow: builder.mutation<DbRow, { table: string; key: string; values: Record<string, DbValue> }>({
      query: ({ table, key, values }) => ({ url: rowUrl(table, key), method: 'PUT', body: { values } }),
      transformResponse: unwrapApiResponse<DbRow>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_r, error) => (error ? [] : EVERYTHING),
    }),
    dbDeleteRow: builder.mutation<void, { table: string; key: string }>({
      query: ({ table, key }) => ({ url: rowUrl(table, key), method: 'DELETE' }),
      transformResponse: (response: ApiResponse<undefined>) => {
        if (!response.success) throw new Error(response.error ?? 'Request failed.');
      },
      transformErrorResponse: transformApiError,
      invalidatesTags: (_r, error) => (error ? [] : EVERYTHING),
    }),
  }),
});

export const {
  useDbListTablesQuery,
  useDbListRowsQuery,
  useDbGetRowQuery,
  useDbCreateRowMutation,
  useDbUpdateRowMutation,
  useDbDeleteRowMutation,
} = databaseApi;
