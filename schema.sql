-- ====================================================================
-- ATLAS TODO - DATABASE SCHEMA
-- ====================================================================
-- This SQL script initializes all required tables, triggers, and 
-- Row-Level Security (RLS) policies in your Supabase database.
-- Paste this script into the Supabase SQL Editor to set up your database.

-- --------------------------------------------------------------------
-- 1. Profiles Table (Supports team invitations and placeholders)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Allows placeholder UUIDs for invited team members
    email TEXT NOT NULL UNIQUE,
    display_name TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- 2. Categories Table
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (id, user_id) -- Composite key ensures users can have identical category IDs (e.g. 'work') without conflict
);

-- Enable RLS on Categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- 3. Tasks Table
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    notes TEXT,
    category TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    due_date DATE,
    assignee TEXT, -- Stores email of assignee
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    starred BOOLEAN DEFAULT false,
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Composite Foreign Key ensures task's category belongs to the task's creator
    FOREIGN KEY (category, created_by) REFERENCES public.categories(id, user_id) ON DELETE CASCADE
);

-- Enable RLS on Tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- 4. Subtasks Table
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subtasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    completed BOOLEAN DEFAULT false,
    due_date DATE,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Subtasks
ALTER TABLE public.subtasks ENABLE ROW LEVEL SECURITY;


-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

-- --- Profiles Policies ---
CREATE POLICY "Allow read access to all authenticated users" 
    ON public.profiles FOR SELECT 
    TO authenticated 
    USING (true);

-- Allow team members to invite other colleagues by inserting placeholder profiles
CREATE POLICY "Allow insert access to authenticated users" 
    ON public.profiles FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Allow users to update their own profile" 
    ON public.profiles FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = id);

-- --- Categories Policies ---
CREATE POLICY "Allow read access to own categories" 
    ON public.categories FOR SELECT 
    TO authenticated 
    USING (auth.uid() = user_id);

CREATE POLICY "Allow insert access to own categories" 
    ON public.categories FOR INSERT 
    TO authenticated 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow update access to own categories" 
    ON public.categories FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = user_id);

CREATE POLICY "Allow delete access to own categories" 
    ON public.categories FOR DELETE 
    TO authenticated 
    USING (auth.uid() = user_id);

-- --- Tasks Policies ---
-- Users can see tasks they created OR tasks assigned to their email address
CREATE POLICY "Allow read access to own or assigned tasks" 
    ON public.tasks FOR SELECT 
    TO authenticated 
    USING (auth.uid() = created_by OR assignee = auth.jwt() ->> 'email');

CREATE POLICY "Allow insert access to own tasks" 
    ON public.tasks FOR INSERT 
    TO authenticated 
    WITH CHECK (auth.uid() = created_by);

-- Users can update tasks they created OR tasks assigned to them (to toggle completion)
CREATE POLICY "Allow update access to own or assigned tasks" 
    ON public.tasks FOR UPDATE 
    TO authenticated 
    USING (auth.uid() = created_by OR assignee = auth.jwt() ->> 'email');

CREATE POLICY "Allow delete access to own tasks" 
    ON public.tasks FOR DELETE 
    TO authenticated 
    USING (auth.uid() = created_by);

-- --- Subtasks Policies ---
-- Users can read, insert, update, or delete subtasks if they have access to the parent task
CREATE POLICY "Allow all access to subtasks of visible tasks" 
    ON public.subtasks FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks 
            WHERE tasks.id = subtasks.task_id 
              AND (tasks.created_by = auth.uid() OR tasks.assignee = auth.jwt() ->> 'email')
        )
    );

-- --------------------------------------------------------------------
-- 5. Messages Table (Task Chat)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id),
    sender_email TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to messages of visible tasks" 
    ON public.messages FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks 
            WHERE tasks.id = messages.task_id 
              AND (tasks.created_by = auth.uid() OR tasks.assignee = auth.jwt() ->> 'email')
        )
    );

-- --------------------------------------------------------------------
-- 6. Attachments Table (Metadata for Storage)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL, -- Path in Supabase Storage
    file_size INTEGER,
    content_type TEXT,
    uploaded_by UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Attachments
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to attachments of visible tasks" 
    ON public.attachments FOR ALL 
    TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks 
            WHERE tasks.id = attachments.task_id 
              AND (tasks.created_by = auth.uid() OR tasks.assignee = auth.jwt() ->> 'email')
        )
    );


-- ====================================================================
-- AUTOMATION TRIGGERS
-- ====================================================================

-- Automatically create a profile row in public.profiles when a new user signs up,
-- or merge with an existing invited placeholder.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    new.id, 
    new.email, 
    split_part(new.email, '@', 1) -- Use email prefix as default display name
  )
  ON CONFLICT (email) DO UPDATE
  SET id = excluded.id, updated_at = NOW(); -- Link placeholder profile to the new authenticated user ID
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
