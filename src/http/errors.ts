export type ErrorMap = { readonly [code: string]: number }

/** RFC 9457 problem details, plus a stable `code` for programs to check. */
export interface Problem<Code extends string = string> {
  type: 'about:blank'
  title: string
  status: number
  code: Code
  detail?: string
  issues?: { in: string; path: (string | number)[]; message: string }[]
}

/** An error that is safe to show to the client. */
export class Fail<Code extends string = string> extends Error {
  readonly code: Code
  readonly status: number
  readonly extra: Partial<Problem> | undefined

  constructor(code: Code, status: number, detail?: string, extra?: Partial<Problem>) {
    super(detail ?? code)
    this.name = 'Fail'
    this.code = code
    this.status = status
    this.extra = extra
  }
}

/** The 4xx and 5xx reason phrases of the IANA HTTP status code registry. */
const TITLES: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  402: 'Payment Required',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  406: 'Not Acceptable',
  407: 'Proxy Authentication Required',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  411: 'Length Required',
  412: 'Precondition Failed',
  413: 'Content Too Large',
  414: 'URI Too Long',
  415: 'Unsupported Media Type',
  416: 'Range Not Satisfiable',
  417: 'Expectation Failed',
  421: 'Misdirected Request',
  422: 'Unprocessable Content',
  423: 'Locked',
  424: 'Failed Dependency',
  425: 'Too Early',
  426: 'Upgrade Required',
  428: 'Precondition Required',
  429: 'Too Many Requests',
  431: 'Request Header Fields Too Large',
  451: 'Unavailable For Legal Reasons',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
  505: 'HTTP Version Not Supported',
  506: 'Variant Also Negotiates',
  507: 'Insufficient Storage',
  508: 'Loop Detected',
  510: 'Not Extended',
  511: 'Network Authentication Required',
}

export function toProblem(fail: Fail): Problem {
  const { code, status, message, extra } = fail
  return {
    type: 'about:blank',
    title: TITLES[status] ?? 'Error',
    status,
    code,
    ...(message !== code && { detail: message }),
    ...extra,
  }
}

/** Hides the details of an unexpected error from the client. */
export const internalError = () => new Fail('internal', 500, 'Something went wrong')

export const tooLarge = (limit: number) =>
  new Fail('too_large', 413, `The body is larger than ${limit} bytes`)
