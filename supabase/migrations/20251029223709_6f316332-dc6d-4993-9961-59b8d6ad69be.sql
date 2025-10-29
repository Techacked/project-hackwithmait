-- Add same_issue_count column to reports table
ALTER TABLE public.reports 
ADD COLUMN same_issue_count integer NOT NULL DEFAULT 0;