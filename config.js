import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
//copied from google by searching('supabase cdn for module js')

let url ='https://kribkywysqhuuauaoavr.supabase.co'
//ssupabase > authentication > connect > App Frameworks

let apiKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtyaWJreXd5c3FodXVhdWFvYXZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4NDg3ODcsImV4cCI6MjA3OTQyNDc4N30.ZHqes0QhB59vw1XaFmzm4kPEBy5FDoalMVbz7mSkooM'
//ssupabase > project setting > API keys > Legacy API keys (anon public)


const supabase = createClient(url , apiKey)
console.log(supabase)

export default supabase;