import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

export default async function handler(req, res) {
  // Create a Supabase client with an anonymous key
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const { method, path } = req;

  try {
    if (method === 'GET' && path === '/api/students') {
      const { data, error } = await supabase
        .from('students')
        .select('*');

      if (error) throw error;
      res.status(200).json(data);
    } else if (method === 'POST' && path === '/api/students') {
      const { data, error } = await supabase
        .from('students')
        .insert([req.body]);

      if (error) throw error;
      res.status(201).json(data);
    } else if (method === 'GET' && path === '/api/faculties') {
      const { data, error } = await supabase
        .from('faculties')
        .select('*');

      if (error) throw error;
      res.status(200).json(data);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: error.message });
  }
}
