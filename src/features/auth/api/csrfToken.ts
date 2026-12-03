let csrfHeaderName = 'X-CSRF-TOKEN';
let csrfToken: string | null = null;

export const setCsrfToken = (headerName: string, token: string) => {
  csrfHeaderName = headerName;
  csrfToken = token;
};

export const clearCsrfToken = () => {
  csrfToken = null;
};

export const getCsrfHeader = (): Record<string, string> =>
  csrfToken ? { [csrfHeaderName]: csrfToken } : {};
