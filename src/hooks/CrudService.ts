// services/crudService.ts
import baseConfig from "../config/baseConfig";
import { Module } from "../types/app";
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface RequestOptions<TBody = unknown> {
  token: string;
  method?: HttpMethod;
  body?: TBody;
}

/** Thin wrapper around fetch that always:
 *  • adds the bearer token
 *  • JSON‑serialises the body (if present) and de‑serialises the response
 *  • throws when response is not ok                                    */
async function request<TResult, TBody = unknown>(
  url: string,
  { token, method = "GET", body }: RequestOptions<TBody>
): Promise<TResult> {
  const res = await fetch(`${baseConfig.baseURL}${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const msg = await res.text(); // api error message‑if any
    throw new Error(msg || `HTTP ${res.status} on ${url}`);
  }
  // Some “void” endpoints return empty string – guard against that.
  return (res.status === 204 ? undefined : res.json()) as Promise<TResult>;
}

export type DefaultSaveResponse = {
  success: boolean;
  message?: string;
  details?: string;
}

/** Factory that returns a ready‑to‑use CRUD client for a given API root.
 *    Example:
 *      const roleApi = createCrudService<Role>('/api/Userrole');
 *      roleApi.getAll(token) → Promise<Role[]>                       */
export function createCrudService<TEntity>(apiRoot: string) {
  return {
    /** GET /getAll */
    getAll: (token: string) =>
      request<TEntity[]>(`${apiRoot}/getAll`, { token }),

    /** GET /getByID/{id} */
    getById: (id: number | string, token: string) =>
      request<TEntity>(`${apiRoot}/getByID/${id}`, { token }),

    /** POST /Save   (create or full‑update, your back‑end decides) */
    save: <TParam, TResult = DefaultSaveResponse>(dto: TParam, token: string) =>
      request<TResult, TParam>(`${apiRoot}/Save`, {
        token,
        method: "POST",
        body: dto,
      }),

    /** PUT /Update/{id} */
    update: (id: number | string, dto: Partial<TEntity>, token: string) =>
      request<void, Partial<TEntity>>(`${apiRoot}/Update/${id}`, {
        token,
        method: "PUT",
        body: dto,
      }),

    /** DELETE /Delete/{id} */
    remove: (id: number | string, token: string) =>
      request<void>(`${apiRoot}/Delete/${id}`, {
        token,
        method: "DELETE",
      }),
  };
}

export function getScreenIdByCode(
  modules: Module[],
  screenCode: string
): string | null {
  for (const module of modules) {
    for (const menu of module.menus) {
      for (const screen of menu.screens) {
        if (screen.screenCode === screenCode) {
          return String(screen.screenId);
        }
      }
    }
  }
  return null; // not found
}
