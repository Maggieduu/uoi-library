import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://mgwbvnroermkkzdjdpoc.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1nd2J2bnJvZXJta2t6ZGpkcG9jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1MjU3MzcsImV4cCI6MjA5MDEwMTczN30.eAu61awl8kpoq1Xo9l9YfoSwndBttx_OlzPx0FNIKo4'

export const supabase = createClient(supabaseUrl, supabaseKey)