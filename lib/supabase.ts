
import { createClient } from '@supabase/supabase-js';

// جلب الإعدادات من التخزين المحلي
const getSupabaseConfig = () => {
  try {
    const url = localStorage.getItem('supabase_url') || '';
    const key = localStorage.getItem('supabase_key') || '';
    return { url, key };
  } catch (e) {
    return { url: '', key: '' };
  }
};

const { url, key } = getSupabaseConfig();

// إنشاء العميل فقط إذا كان الرابط يبدأ بـ https ووجود المفتاح
export const supabase = (url && key && url.startsWith('https://')) 
  ? createClient(url, key) 
  : null;

export const isCloudEnabled = () => !!supabase;
