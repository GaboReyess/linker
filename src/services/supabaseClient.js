import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://waxxufjuvvrflxpjypom.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndheHh1Zmp1dnZyZmx4cGp5cG9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDMwMjQ2MjMsImV4cCI6MjA1ODYwMDYyM30.ha5MZtuSSsBnoh2fyBOUiBU6tx5f68O0GM196kVNo3g'

export const supabase = createClient(supabaseUrl, supabaseKey)
