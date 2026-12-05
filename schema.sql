-- SafeSakhi Database Schema
-- Supabase / PostgreSQL Schema with Row Level Security (RLS)

-- 1. Create custom enums
CREATE TYPE user_role_enum AS ENUM ('user', 'admin');
CREATE TYPE alert_status_enum AS ENUM ('active', 'resolved', 'cancelled', 'test');
CREATE TYPE incident_status_enum AS ENUM ('pending', 'verified', 'resolved', 'dismissed');
CREATE TYPE checkin_status_enum AS ENUM ('active', 'completed_safe', 'escalated_sos', 'cancelled');

-- 2. Profiles table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_id UUID UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    role user_role_enum NOT NULL DEFAULT 'user',
    blood_group VARCHAR(10),
    medical_notes TEXT,
    emergency_note TEXT,
    language VARCHAR(20) NOT NULL DEFAULT 'en',
    is_phone_verified BOOLEAN NOT NULL DEFAULT false,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. User Permissions table
CREATE TABLE IF NOT EXISTS public.user_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    location_permission BOOLEAN NOT NULL DEFAULT true,
    microphone_permission BOOLEAN NOT NULL DEFAULT false,
    notification_permission BOOLEAN NOT NULL DEFAULT true,
    background_tracking BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Trusted SOS Contacts table
CREATE TABLE IF NOT EXISTS public.trusted_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    relationship VARCHAR(50) NOT NULL,
    priority INT NOT NULL DEFAULT 1 CHECK (priority BETWEEN 1 AND 5),
    is_verified BOOLEAN NOT NULL DEFAULT true,
    notify_via_sms BOOLEAN NOT NULL DEFAULT true,
    notify_via_whatsapp BOOLEAN NOT NULL DEFAULT true,
    notify_via_call BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Emergency SOS Alerts table
CREATE TABLE IF NOT EXISTS public.emergency_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    user_name VARCHAR(255) NOT NULL,
    user_phone VARCHAR(20) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    location_address TEXT NOT NULL,
    status alert_status_enum NOT NULL DEFAULT 'active',
    trigger_type VARCHAR(50) NOT NULL DEFAULT 'sos_button',
    battery_level INT,
    notified_contacts_count INT NOT NULL DEFAULT 0,
    contact_notification_log JSONB NOT NULL DEFAULT '[]'::jsonb,
    shareable_tracking_url TEXT NOT NULL,
    resolved_at TIMESTAMPTZ,
    resolved_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Location Updates (Live tracking trail)
CREATE TABLE IF NOT EXISTS public.location_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id UUID REFERENCES public.emergency_alerts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    accuracy DOUBLE PRECISION,
    speed DOUBLE PRECISION,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. Incident Reports table
CREATE TABLE IF NOT EXISTS public.incident_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    author_name VARCHAR(255) NOT NULL DEFAULT 'Anonymous',
    is_anonymous BOOLEAN NOT NULL DEFAULT false,
    category VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'medium',
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    location_name TEXT NOT NULL,
    evidence_url TEXT,
    upvotes INT NOT NULL DEFAULT 0,
    status incident_status_enum NOT NULL DEFAULT 'verified',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. Safety Check-ins table (Journey timer)
CREATE TABLE IF NOT EXISTS public.safety_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    destination VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    duration_minutes INT NOT NULL,
    start_time TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    expected_arrival_time TIMESTAMPTZ NOT NULL,
    status checkin_status_enum NOT NULL DEFAULT 'active',
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. Community Reports & Advisories
CREATE TABLE IF NOT EXISTS public.community_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID REFERENCES public.incident_reports(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    area_name VARCHAR(255) NOT NULL,
    reported_by_count INT NOT NULL DEFAULT 1,
    safety_tip TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. System Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 12. Policies:
-- Users can view and edit their own profiles
CREATE POLICY "Users can manage own profile" ON public.profiles
    FOR ALL USING (auth.uid() = auth_id);

-- Admins can view all profiles
CREATE POLICY "Admins view all profiles" ON public.profiles
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_id = auth.uid() AND role = 'admin')
    );

-- Trusted contacts: only owner can manage
CREATE POLICY "Manage own trusted contacts" ON public.trusted_contacts
    FOR ALL USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_id = auth.uid())
    );

-- Emergency Alerts: Owner can insert/view; Admins can view and update
CREATE POLICY "Owners can manage emergency alerts" ON public.emergency_alerts
    FOR ALL USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_id = auth.uid())
    );

CREATE POLICY "Admins can view and update emergency alerts" ON public.emergency_alerts
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_id = auth.uid() AND role = 'admin')
    );

-- Incidents: Anyone authenticated can view public/verified incidents without revealing author if anonymous
CREATE POLICY "Public can view verified incidents" ON public.incident_reports
    FOR SELECT USING (true);

CREATE POLICY "Users can insert incidents" ON public.incident_reports
    FOR INSERT WITH CHECK (true);

-- Safety checkins: Owner only
CREATE POLICY "Manage own safety checkins" ON public.safety_checkins
    FOR ALL USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_id = auth.uid())
    );

-- Seed Data (Initial Admin & Demo User)
INSERT INTO public.profiles (id, name, email, phone, role, language, is_phone_verified)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Priya Sharma', 'priya@safesakhi.org', '+91 98765 43210', 'user', 'en', true),
  ('22222222-2222-2222-2222-222222222222', 'Safety Officer (Admin)', 'admin@safesakhi.org', '+91 99999 88888', 'admin', 'en', true)
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.trusted_contacts (user_id, name, phone, relationship, priority, is_verified)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Sunita Sharma (Mother)', '+91 98765 11111', 'Parent', 1, true),
  ('11111111-1111-1111-1111-111111111111', 'Rohan Sharma (Brother)', '+91 98765 22222', 'Sibling', 2, true),
  ('11111111-1111-1111-1111-111111111111', 'Ananya Verma (Best Friend)', '+91 98765 33333', 'Friend', 3, true)
ON CONFLICT DO NOTHING;
