export type DbQueueCall = {
  id: string
  transaction_id: string
  transaction_number: string
  window_number: number
  transaction_type?: string | null
  called_at?: string | null
  status?: string | null
  created_at?: string
  updated_at?: string
}
