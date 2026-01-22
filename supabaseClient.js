
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xxuxgiwphsiumehepjak.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4dXhnaXdwaHNpdW1laGVwamFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcyMDI1MDAsImV4cCI6MjA4Mjc3ODUwMH0.xOP512heX4sQdVybJkyFEMBw7P3zsQd5kEGC62IftiA'

export const supabase = createClient(supabaseUrl, supabaseKey)
