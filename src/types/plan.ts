export interface LentDay {
  day: number
  date: string
  theme: string
  tags: string[]
  morningPsalm: string
  meditation: string
  eveningPsalm: string
  anchorPrayer: string
  audioBible: string
}

export interface LentPlan {
  meta: {
    title: string
    version: string
    startDate: string
    timezone: string
    notes: string
  }
  tags: string[]
  days: LentDay[]
}
