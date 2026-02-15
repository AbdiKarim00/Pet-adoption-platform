/**
 * Common Type Definitions
 * Shared types used across the application
 */

/**
 * Generic async function result
 */
export interface AsyncResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

/**
 * Pagination result
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Sort parameters
 */
export interface SortParams {
  field: string;
  direction: 'ASC' | 'DESC';
}

/**
 * Filter parameters
 */
export interface FilterParams {
  [key: string]: unknown;
}

/**
 * Query parameters
 */
export interface QueryParams extends FilterParams {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

/**
 * Nullable type helper
 */
export type Nullable<T> = T | null;

/**
 * Optional type helper
 */
export type Optional<T> = T | undefined;

/**
 * Record type helper
 */
export type Record<K extends string | number | symbol, V> = {
  [P in K]: V;
};

/**
 * Partial type helper
 */
export type Partial<T> = {
  [P in keyof T]?: T[P];
};

/**
 * Readonly type helper
 */
export type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

/**
 * Pick type helper
 */
export type Pick<T, K extends keyof T> = {
  [P in K]: T[P];
};

/**
 * Omit type helper
 */
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

/**
 * Extract type helper
 */
export type Extract<T, U> = T extends U ? T : never;

/**
 * Exclude type helper
 */
export type Exclude<T, U> = T extends U ? never : T;

/**
 * Constructor type
 */
export type Constructor<T = {}> = new (...args: unknown[]) => T;

/**
 * Function type
 */
export type Func<T = unknown> = (...args: unknown[]) => T;

/**
 * Async function type
 */
export type AsyncFunc<T = unknown> = (...args: unknown[]) => Promise<T>;

/**
 * Dictionary type
 */
export type Dictionary<T = unknown> = Record<string, T>;

/**
 * Tuple type
 */
export type Tuple<T = unknown> = [T, ...T[]];

/**
 * Union type helper
 */
export type Union<T extends readonly unknown[]> = T[number];

/**
 * Intersection type helper
 */
export type Intersection<T extends readonly unknown[]> = T extends readonly [
  infer First,
  ...infer Rest
]
  ? First & Intersection<Rest>
  : unknown;

/**
 * Deep partial type
 */
export type DeepPartial<T> = T extends object
  ? {
      [P in keyof T]?: DeepPartial<T[P]>;
    }
  : T;

/**
 * Deep readonly type
 */
export type DeepReadonly<T> = T extends object
  ? {
      readonly [P in keyof T]: DeepReadonly<T[P]>;
    }
  : T;

/**
 * Awaited type helper
 */
export type Awaited<T> = T extends Promise<infer U> ? U : T;

/**
 * Flatten array type
 */
export type Flatten<T> = T extends Array<infer U> ? U : T;

/**
 * Stringify type
 */
export type Stringify<T> = T extends string ? T : string;

/**
 * Numeric type
 */
export type Numeric = number | string;

/**
 * Primitive type
 */
export type Primitive = string | number | boolean | null | undefined;

/**
 * Falsy type
 */
export type Falsy = false | 0 | '' | null | undefined;

/**
 * Truthy type
 */
export type Truthy<T> = Exclude<T, Falsy>;

/**
 * Type guard function
 */
export type TypeGuard<T> = (value: unknown) => value is T;

/**
 * Assertion function - must be used as function type, not type alias
 */
export interface AssertionFunction<T> {
  (value: unknown): asserts value is T;
}

/**
 * Predicate function
 */
export type Predicate<T> = (value: T) => boolean;

/**
 * Mapper function
 */
export type Mapper<T, U> = (value: T) => U;

/**
 * Reducer function
 */
export type Reducer<T, U> = (accumulator: U, value: T) => U;

/**
 * Comparator function
 */
export type Comparator<T> = (a: T, b: T) => number;

/**
 * Listener function
 */
export type Listener<T> = (event: T) => void;

/**
 * Handler function
 */
export type Handler<T, R = void> = (event: T) => R;

/**
 * Middleware function
 */
export type Middleware<T, U> = (value: T) => U;

/**
 * Plugin function
 */
export type Plugin<T> = (target: T) => void;

/**
 * Decorator function
 */
export type Decorator<T> = (target: T) => T;

/**
 * Factory function
 */
export type Factory<T> = () => T;

/**
 * Supplier function
 */
export type Supplier<T> = () => T;

/**
 * Consumer function
 */
export type Consumer<T> = (value: T) => void;

/**
 * Transformer function
 */
export type Transformer<T, U> = (value: T) => U;

/**
 * Validator function
 */
export type Validator<T> = (value: T) => boolean;

/**
 * Serializer function
 */
export type Serializer<T> = (value: T) => string;

/**
 * Deserializer function
 */
export type Deserializer<T> = (value: string) => T;

/**
 * Encoder function
 */
export type Encoder<T> = (value: T) => string;

/**
 * Decoder function
 */
export type Decoder<T> = (value: string) => T;

/**
 * Formatter function
 */
export type Formatter<T> = (value: T) => string;

/**
 * Parser function
 */
export type Parser<T> = (value: string) => T;

/**
 * Resolver function
 */
export type Resolver<T> = () => Promise<T>;

/**
 * Rejector function
 */
export type Rejector = (reason?: unknown) => void;

/**
 * Executor function
 */
export type Executor<T> = (resolve: (value: T) => void, reject: Rejector) => void;

/**
 * Callback function
 */
export type Callback<T, E = Error> = (error: E | null, result?: T) => void;

/**
 * Thunk function
 */
export type Thunk<T> = () => T;

/**
 * Lazy function
 */
export type Lazy<T> = () => T;

/**
 * Memoized function
 */
export type Memoized<T extends Func> = T & { cache: Map<string, unknown> };

/**
 * Curried function
 */
export type Curried = (arg: unknown) => unknown;

/**
 * Composed function
 */
export type Composed = (arg: unknown) => unknown;

/**
 * Piped function
 */
export type Piped = (arg: unknown) => unknown;
