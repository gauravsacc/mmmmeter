import { createClient } from '@supabase/supabase-js';

// You get these from your Supabase Project Settings > API
const supabaseUrl = 'https://lcrusfkgvlpmaaxtukhc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjcnVzZmtndmxwbWFheHR1a2hjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNjIzMjYsImV4cCI6MjA4NTYzODMyNn0.2WrvQ7IPaWcijTxTQAKI7xBamm1FAMQctVyK75EXUX8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);