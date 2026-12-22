import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://bvbrayeavsbegyajmnlz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_NHaSWYY5jb7eyGCQxuC61Q_jCMtjTUO";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
