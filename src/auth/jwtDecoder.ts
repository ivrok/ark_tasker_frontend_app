/**
 * Decodes a JWT token without verification (client-side only)
 * Note: This does NOT verify the token signature. For production, tokens should be verified on the backend.
 */
export type DecodedToken = {
  sub?: number | string
  email?: string
  org_id?: number | null
  role?: string | null
  iat?: number
  exp?: number
  [key: string]: unknown
}

export const decodeJWT = (token: string): DecodedToken | null => {
  try {
    // JWT format: header.payload.signature
    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }

    // Decode the payload (second part)
    const payload = parts[1]
    
    // Add padding if needed (base64url may not have padding)
    const paddedPayload = payload + '='.repeat((4 - (payload.length % 4)) % 4)
    
    // Replace base64url characters with base64 characters
    const base64Payload = paddedPayload.replace(/-/g, '+').replace(/_/g, '/')
    
    // Decode base64
    const decoded = atob(base64Payload)
    
    // Parse JSON
    return JSON.parse(decoded) as DecodedToken
  } catch (error) {
    console.error('Failed to decode JWT token:', error)
    return null
  }
}

