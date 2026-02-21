// Auth Service — Supabase phone OTP and email authentication
import { supabase } from './supabase.client';

export const signInWithPhone = async (phone: string) => {
    return await supabase.auth.signInWithOtp({ phone });
};

export const verifyOtp = async (phone: string, token: string) => {
    return await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
};

export const signInWithEmail = async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({ email, password });
};

export const signUp = async (email: string, password: string) => {
    return await supabase.auth.signUp({ email, password });
};

export const signOut = async () => {
    return await supabase.auth.signOut();
};

export const getSession = async () => {
    return await supabase.auth.getSession();
};

export const getCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    return data.user;
};
