export type ApiResponse<TPayload> = {
  success: boolean
  payload: TPayload
  errors: string[]
}

export const unwrapResponse = <TPayload>(response: ApiResponse<TPayload>) => {
  if (!response.success) {
    const [message] = response.errors ?? []
    throw new Error(message ?? 'Request failed')
  }

  return response.payload
}

