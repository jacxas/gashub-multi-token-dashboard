// Auto-generated from your database schema — do not edit by hand.
// Regenerates automatically whenever a table is created or altered.

export type ApiKeysRow = {
  id: string
  key: string
  name: string
  userId: string
  createdAt: string
  callsMade: number | string | null
  creditsConsumed: number | string | null
  creditLimit: number | string | null
}

export type TransactionsRow = {
  id: string
  amountUsd: number | string
  credits: number | string
  token: string
  plan: string
  userId: string
  createdAt: string
}

export type UserProfilesRow = {
  id: string
  credits: number | string | null
  plan: string | null
  usageTotal: number | string | null
  usageMonthly: number | string | null
  userId: string
}

export type UsersRow = {
  id: string
  email: string
  emailVerified: number | string | null
  displayName: string | null
  avatarUrl: string | null
  phone: string | null
  phoneVerified: number | string | null
  role: string | null
  metadata: string | null
  createdAt: string
  updatedAt: string
  lastSignIn: string
}
