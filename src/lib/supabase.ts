import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://ymukcyjytzcnprdiqyot.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjQ2MjYyNWE4LTZjZGUtNGM0ZS1iMzZlLTkxMWM3ZjcxNmFhZCJ9.eyJwcm9qZWN0SWQiOiJ5bXVrY3lqeXR6Y25wcmRpcXlvdCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzcyMzAyOTA4LCJleHAiOjIwODc2NjI5MDgsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.uTKqzpVJ0J72RbOhnS6RX9BI3UxRKNlnb9W8zet0dUQ';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };