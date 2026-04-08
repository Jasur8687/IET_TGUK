import { createClient } from '@supabase/supabase-js';
import express from 'express';
const app = express();
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL;
const sup
