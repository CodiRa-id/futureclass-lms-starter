-- =============================================
-- FutureClass LMS Database Schema
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PROFILES TABLE (extends Clerk users)
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_id TEXT UNIQUE NOT NULL, -- Reference to Clerk user ID
    email TEXT NOT NULL,
    full_name TEXT,
    role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
    subject TEXT, -- Only for teachers
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- SUBJECTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    code TEXT UNIQUE, -- e.g., "MATH101", "ENG202"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- CLASSES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    description TEXT,
    class_code TEXT UNIQUE NOT NULL, -- For students to join
    max_students INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT true,
    academic_year TEXT, -- e.g., "2024-2025"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- ENROLLMENTS TABLE (Students in Classes)
-- =============================================
CREATE TABLE IF NOT EXISTS public.enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(class_id, student_id) -- Prevent duplicate enrollments
);

-- =============================================
-- ASSESSMENTS TABLE (Quizzes/Tests)
-- =============================================
CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    topic TEXT NOT NULL, -- Subject matter for AI generation
    difficulty_level TEXT DEFAULT 'medium' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
    time_limit_minutes INTEGER DEFAULT 30,
    is_published BOOLEAN DEFAULT false,
    allow_multiple_attempts BOOLEAN DEFAULT false,
    show_correct_answers BOOLEAN DEFAULT true,
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- QUESTIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type TEXT DEFAULT 'multiple_choice' CHECK (question_type IN ('multiple_choice', 'true_false', 'short_answer')),
    order_index INTEGER NOT NULL,
    points INTEGER DEFAULT 1,
    explanation TEXT, -- For showing correct answer explanation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(assessment_id, order_index) -- Ensure unique order within assessment
);

-- =============================================
-- ANSWER CHOICES TABLE (for multiple choice questions)
-- =============================================
CREATE TABLE IF NOT EXISTS public.answer_choices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    choice_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT false,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(question_id, order_index) -- Ensure unique order within question
);

-- =============================================
-- STUDENT RESPONSES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.student_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    selected_answer_id UUID REFERENCES public.answer_choices(id) ON DELETE SET NULL,
    text_answer TEXT, -- For short answer questions
    is_correct BOOLEAN,
    points_earned INTEGER DEFAULT 0,
    attempt_number INTEGER DEFAULT 1,
    answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(question_id, student_id, attempt_number)
);

-- =============================================
-- ASSESSMENT ATTEMPTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.assessment_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    attempt_number INTEGER DEFAULT 1,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    total_points INTEGER DEFAULT 0,
    max_points INTEGER DEFAULT 0,
    percentage_score DECIMAL(5,2),
    UNIQUE(assessment_id, student_id, attempt_number)
);

-- =============================================
-- LEARNING MATERIALS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.learning_materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    material_type TEXT NOT NULL CHECK (material_type IN ('pdf', 'video', 'link', 'text')),
    file_url TEXT,
    content TEXT, -- For text materials
    order_index INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- CHECKPOINT QUIZZES TABLE (Embedded in materials)
-- =============================================
CREATE TABLE IF NOT EXISTS public.checkpoint_quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    material_id UUID NOT NULL REFERENCES public.learning_materials(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    checkpoint_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), -- When in the material to show quiz
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Profiles indexes
CREATE INDEX IF NOT EXISTS idx_profiles_clerk_id ON public.profiles(clerk_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_subject ON public.profiles(subject);

-- Classes indexes
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON public.classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_classes_subject_id ON public.classes(subject_id);
CREATE INDEX IF NOT EXISTS idx_classes_code ON public.classes(class_code);
CREATE INDEX IF NOT EXISTS idx_classes_active ON public.classes(is_active);

-- Enrollments indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_class_id ON public.enrollments(class_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student_id ON public.enrollments(student_id);

-- Assessments indexes
CREATE INDEX IF NOT EXISTS idx_assessments_class_id ON public.assessments(class_id);
CREATE INDEX IF NOT EXISTS idx_assessments_published ON public.assessments(is_published);
CREATE INDEX IF NOT EXISTS idx_assessments_due_date ON public.assessments(due_date);

-- Questions indexes
CREATE INDEX IF NOT EXISTS idx_questions_assessment_id ON public.questions(assessment_id);

-- Student responses indexes
CREATE INDEX IF NOT EXISTS idx_student_responses_question_id ON public.student_responses(question_id);
CREATE INDEX IF NOT EXISTS idx_student_responses_student_id ON public.student_responses(student_id);

-- Assessment attempts indexes
CREATE INDEX IF NOT EXISTS idx_assessment_attempts_assessment_id ON public.assessment_attempts(assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_attempts_student_id ON public.assessment_attempts(student_id);

-- Learning materials indexes
CREATE INDEX IF NOT EXISTS idx_learning_materials_class_id ON public.learning_materials(class_id);
CREATE INDEX IF NOT EXISTS idx_learning_materials_published ON public.learning_materials(is_published);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_choices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkpoint_quizzes ENABLE ROW LEVEL SECURITY;

-- PROFILES RLS POLICIES
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (clerk_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (clerk_id = auth.jwt() ->> 'sub');

CREATE POLICY "Teachers can view students in their classes" ON public.profiles
    FOR SELECT USING (
        role = 'student' AND
        EXISTS (
            SELECT 1 FROM public.enrollments e
            JOIN public.classes c ON e.class_id = c.id
            WHERE e.student_id = profiles.id AND c.teacher_id = (
                SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
            )
        )
    );

-- SUBJECTS RLS POLICIES (Public read access)
CREATE POLICY "Everyone can view subjects" ON public.subjects
    FOR SELECT USING (true);

-- CLASSES RLS POLICIES
CREATE POLICY "Teachers can view own classes" ON public.classes
    FOR SELECT USING (teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Students can view enrolled classes" ON public.classes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.enrollments e
            WHERE e.class_id = classes.id AND e.student_id = (
                SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
            )
        )
    );

CREATE POLICY "Teachers can create classes" ON public.classes
    FOR INSERT WITH CHECK (teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Teachers can update own classes" ON public.classes
    FOR UPDATE USING (teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

-- ENROLLMENTS RLS POLICIES
CREATE POLICY "Students can view own enrollments" ON public.enrollments
    FOR SELECT USING (student_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Teachers can view enrollments in own classes" ON public.enrollments
    FOR SELECT USING (
        class_id IN (
            SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub')
        )
    );

CREATE POLICY "Students can enroll in classes" ON public.enrollments
    FOR INSERT WITH CHECK (student_id = (SELECT id FROM public.profiles WHERE clerk_id() ->> 'sub'));

CREATE POLICY "Teachers can remove students from own classes" ON public.enrollments
    FOR DELETE USING (
        class_id IN (
            SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub')
        )
    );

-- ASSESSMENTS RLS POLICIES
CREATE POLICY "Teachers can view own class assessments" ON public.assessments
    FOR SELECT USING (
        class_id IN (
            SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub')
        )
    );

CREATE POLICY "Students can view enrolled class assessments" ON public.assessments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.enrollments e
            WHERE e.class_id = assessments.id AND e.student_id = (
                SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
            )
        )
    );

CREATE POLICY "Teachers can create assessments for own classes" ON public.assessments
    FOR INSERT WITH CHECK (
        class_id IN (
            SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub')
        )
    );

-- QUESTIONS RLS POLICIES
CREATE POLICY "Teachers can view questions for own class assessments" ON public.questions
    FOR SELECT USING (
        assessment_id IN (
            SELECT id FROM public.assessments WHERE class_id IN (
                SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub')
            )
        )
    );

CREATE POLICY "Students can view questions for enrolled assessments" ON public.questions
    FOR SELECT USING (
        assessment_id IN (
            SELECT a.id FROM public.assessments a
            JOIN public.enrollments e ON a.class_id = e.class_id
            WHERE e.student_id = (SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub')
            AND a.is_published = true
        )
    );

-- ANSWER CHOICES RLS POLICIES
CREATE POLICY "Teachers can view all answer choices" ON public.answer_choices
    FOR SELECT USING (
        question_id IN (
            SELECT q.id FROM public.questions q
            JOIN public.assessments a ON q.assessment_id = a.id
            WHERE a.class_id IN (
                SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub')
            )
        )
    );

CREATE POLICY "Students can view answer choices (without correct flag)" ON public.answer_choices
    FOR SELECT USING (
        question_id IN (
            SELECT q.id FROM public.questions q
            JOIN public.assessments a ON q.assessment_id = a.id
            JOIN public.enrollments e ON a.class_id = e.class_id
            WHERE e.student_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub')
            AND a.is_published = true
        )
    ) USING (false); -- Students can't see correct answers

-- STUDENT RESPONSES RLS POLICIES
CREATE POLICY "Students can view own responses" ON public.student_responses
    FOR SELECT USING (student_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub'));

CREATE POLICY "Teachers can view responses in own classes" ON public.student_responses
    FOR SELECT USING (
        student_id IN (
            SELECT e.student_id FROM public.enrollments e
            WHERE e.class_id IN (
                SELECT c.id FROM public.classes c WHERE c.teacher_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub')
            )
        )
    );

CREATE POLICY "Students can create responses" ON public.student_responses
    FOR INSERT WITH CHECK (student_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub'));

-- LEARNING MATERIALS RLS POLICIES
CREATE POLICY "Teachers can view materials for own classes" ON public.learning_materials
    FOR SELECT USING (
        class_id IN (
            SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub')
        )
    );

CREATE POLICY "Students can view materials for enrolled classes" ON public.learning_materials
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.enrollments e
            WHERE e.class_id = learning_materials.class_id AND e.student_id = (
                SELECT id FROM public.profiles WHERE clerk_id ->> 'sub'
            )
        ) AND is_published = true
    );

CREATE POLICY "Teachers can create materials for own classes" ON public.learning_materials
    FOR INSERT WITH CHECK (
        class_id IN (
            SELECT id FROM public.classes WHERE teacher_id = (SELECT id FROM public.profiles WHERE clerk_id ->> 'sub')
        )
    );

-- =============================================
-- TRIGGERS FOR UPDATED_AT
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to tables with updated_at columns
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON public.classes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON public.assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_materials_updated_at BEFORE UPDATE ON public.learning_materials
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- INITIAL SUBJECTS DATA
-- =============================================

INSERT INTO public.subjects (name, description, code) VALUES
('Mathematics', 'General mathematics courses', 'MATH'),
('Science', 'Science courses including Biology, Chemistry, Physics', 'SCI'),
('English', 'English language and literature', 'ENG'),
('History', 'History and social studies', 'HIST'),
('Computer Science', 'Computer science and programming', 'CS'),
('Art', 'Visual and performing arts', 'ART'),
('Physical Education', 'Physical education and health', 'PE'),
('Music', 'Music theory and performance', 'MUS'),
('Foreign Language', 'Language learning courses', 'LANG'),
('Business', 'Business and economics', 'BUS')
ON CONFLICT (name) DO NOTHING;