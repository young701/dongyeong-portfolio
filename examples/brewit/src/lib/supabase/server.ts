import type { SupabaseClient } from "@supabase/supabase-js";
export async function createClient(): Promise<SupabaseClient> {throw new Error("공개본은 클라우드 연결을 제공하지 않습니다.")}
export const isSupabaseConfigured = () => false;
