// =============================================
// FutureClass LMS Database Types
// =============================================

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          clerk_id: string;
          email: string;
          full_name: string | null;
          role: 'teacher' | 'student';
          subject: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          clerk_id: string;
          email: string;
          full_name?: string | null;
          role: 'teacher' | 'student';
          subject?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          clerk_id?: string;
          email?: string;
          full_name?: string | null;
          role?: 'teacher' | 'student';
          subject?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subjects: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          code: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          code?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          code?: string | null;
          created_at?: string;
        };
      };
      classes: {
        Row: {
          id: string;
          teacher_id: string;
          subject_id: string;
          title: string;
          description: string | null;
          class_code: string;
          max_students: number;
          is_active: boolean;
          academic_year: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          subject_id: string;
          title: string;
          description?: string | null;
          class_code: string;
          max_students?: number;
          is_active?: boolean;
          academic_year?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          subject_id?: string;
          title?: string;
          description?: string | null;
          class_code?: string;
          max_students?: number;
          is_active?: boolean;
          academic_year?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      enrollments: {
        Row: {
          id: string;
          class_id: string;
          student_id: string;
          enrolled_at: string;
        };
        Insert: {
          id?: string;
          class_id: string;
          student_id: string;
          enrolled_at?: string;
        };
        Update: {
          id?: string;
          class_id?: string;
          student_id?: string;
          enrolled_at?: string;
        };
      };
      assessments: {
        Row: {
          id: string;
          class_id: string;
          title: string;
          description: string | null;
          topic: string;
          difficulty_level: 'easy' | 'medium' | 'hard';
          time_limit_minutes: number;
          is_published: boolean;
          allow_multiple_attempts: boolean;
          show_correct_answers: boolean;
          due_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          class_id: string;
          title: string;
          description?: string | null;
          topic: string;
          difficulty_level?: 'easy' | 'medium' | 'hard';
          time_limit_minutes?: number;
          is_published?: boolean;
          allow_multiple_attempts?: boolean;
          show_correct_answers?: boolean;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          class_id?: string;
          title?: string;
          description?: string | null;
          topic?: string;
          difficulty_level?: 'easy' | 'medium' | 'hard';
          time_limit_minutes?: number;
          is_published?: boolean;
          allow_multiple_attempts?: boolean;
          show_correct_answers?: boolean;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      questions: {
        Row: {
          id: string;
          assessment_id: string;
          question_text: string;
          question_type: 'multiple_choice' | 'true_false' | 'short_answer';
          order_index: number;
          points: number;
          explanation: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          question_text: string;
          question_type?: 'multiple_choice' | 'true_false' | 'short_answer';
          order_index: number;
          points?: number;
          explanation?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          assessment_id?: string;
          question_text?: string;
          question_type?: 'multiple_choice' | 'true_false' | 'short_answer';
          order_index?: number;
          points?: number;
          explanation?: string | null;
          created_at?: string;
        };
      };
      answer_choices: {
        Row: {
          id: string;
          question_id: string;
          choice_text: string;
          is_correct: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          choice_text: string;
          is_correct?: boolean;
          order_index: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          choice_text?: string;
          is_correct?: boolean;
          order_index?: number;
          created_at?: string;
        };
      };
      student_responses: {
        Row: {
          id: string;
          question_id: string;
          student_id: string;
          selected_answer_id: string | null;
          text_answer: string | null;
          is_correct: boolean | null;
          points_earned: number;
          attempt_number: number;
          answered_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          student_id: string;
          selected_answer_id?: string | null;
          text_answer?: string | null;
          is_correct?: boolean | null;
          points_earned?: number;
          attempt_number?: number;
          answered_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          student_id?: string;
          selected_answer_id?: string | null;
          text_answer?: string | null;
          is_correct?: boolean | null;
          points_earned?: number;
          attempt_number?: number;
          answered_at?: string;
        };
      };
      assessment_attempts: {
        Row: {
          id: string;
          assessment_id: string;
          student_id: string;
          attempt_number: number;
          started_at: string;
          completed_at: string | null;
          total_points: number;
          max_points: number;
          percentage_score: number | null;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          student_id: string;
          attempt_number?: number;
          started_at?: string;
          completed_at?: string | null;
          total_points?: number;
          max_points?: number;
          percentage_score?: number | null;
        };
        Update: {
          id?: string;
          assessment_id?: string;
          student_id?: string;
          attempt_number?: number;
          started_at?: string;
          completed_at?: string | null;
          total_points?: number;
          max_points?: number;
          percentage_score?: number | null;
        };
      };
      learning_materials: {
        Row: {
          id: string;
          class_id: string;
          title: string;
          description: string | null;
          material_type: 'pdf' | 'video' | 'link' | 'text';
          file_url: string | null;
          content: string | null;
          order_index: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          class_id: string;
          title: string;
          description?: string | null;
          material_type: 'pdf' | 'video' | 'link' | 'text';
          file_url?: string | null;
          content?: string | null;
          order_index?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          class_id?: string;
          title?: string;
          description?: string | null;
          material_type?: 'pdf' | 'video' | 'link' | 'text';
          file_url?: string | null;
          content?: string | null;
          order_index?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      checkpoint_quizzes: {
        Row: {
          id: string;
          material_id: string;
          title: string;
          checkpoint_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          material_id: string;
          title: string;
          checkpoint_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          material_id?: string;
          title?: string;
          checkpoint_at?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// =============================================
// Extended Types for Application Use
// =============================================

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Subject = Database['public']['Tables']['subjects']['Row'];
export type Class = Database['public']['Tables']['classes']['Row'];
export type Enrollment = Database['public']['Tables']['enrollments']['Row'];
export type Assessment = Database['public']['Tables']['assessments']['Row'];
export type Question = Database['public']['Tables']['questions']['Row'];
export type AnswerChoice = Database['public']['Tables']['answer_choices']['Row'];
export type StudentResponse = Database['public']['Tables']['student_responses']['Row'];
export type AssessmentAttempt = Database['public']['Tables']['assessment_attempts']['Row'];
export type LearningMaterial = Database['public']['Tables']['learning_materials']['Row'];
export type CheckpointQuiz = Database['public']['Tables']['checkpoint_quizzes']['Row'];

// =============================================
// Joined Types for Common Queries
// =============================================

export type ClassWithDetails = Class & {
  teacher: Profile;
  subject: Subject;
  enrollments: (Enrollment & {
    student: Profile;
  })[];
  _count: {
    enrollments: number;
  };
};

export type AssessmentWithDetails = Assessment & {
  class: Class;
  questions: (Question & {
    answer_choices: AnswerChoice[];
  })[];
  attempts: AssessmentAttempt[];
};

export type QuestionWithChoices = Question & {
  answer_choices: AnswerChoice[];
};

export type StudentAttempt = AssessmentAttempt & {
  assessment: Assessment;
  student_responses: (StudentResponse & {
    question: Question & {
      answer_choices: AnswerChoice[];
    };
  })[];
};

export type LearningMaterialWithClass = LearningMaterial & {
  class: Class;
};

// =============================================
// Utility Types for Forms and API
// =============================================

export type CreateProfileInput = Omit<Database['public']['Tables']['profiles']['Insert'], 'id' | 'created_at' | 'updated_at'>;
export type UpdateProfileInput = Partial<Omit<Database['public']['Tables']['profiles']['Update'], 'id' | 'clerk_id' | 'created_at' | 'updated_at'>>;

export type CreateClassInput = Omit<Database['public']['Tables']['classes']['Insert'], 'id' | 'teacher_id' | 'created_at' | 'updated_at'>;
export type UpdateClassInput = Partial<Omit<Database['public']['Tables']['classes']['Update'], 'id' | 'teacher_id' | 'created_at' | 'updated_at'>>;

export type CreateAssessmentInput = Omit<Database['public']['Tables']['assessments']['Insert'], 'id' | 'class_id' | 'created_at' | 'updated_at'>;
export type UpdateAssessmentInput = Partial<Omit<Database['public']['Tables']['assessments']['Update'], 'id' | 'class_id' | 'created_at' | 'updated_at'>>;

export type CreateQuestionInput = Omit<Database['public']['Tables']['questions']['Insert'], 'id' | 'assessment_id' | 'created_at'>;
export type CreateAnswerChoiceInput = Omit<Database['public']['Tables']['answer_choices']['Insert'], 'id' | 'question_id' | 'created_at'>;

export type CreateLearningMaterialInput = Omit<Database['public']['Tables']['learning_materials']['Insert'], 'id' | 'class_id' | 'created_at' | 'updated_at'>;
export type UpdateLearningMaterialInput = Partial<Omit<Database['public']['Tables']['learning_materials']['Update'], 'id' | 'class_id' | 'created_at' | 'updated_at'>>;

// =============================================
// AI Quiz Generation Types
// =============================================

export interface AIQuizRequest {
  topic: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  question_count: number;
  question_type?: 'multiple_choice' | 'mixed';
}

export interface AIQuestion {
  question_text: string;
  question_type: 'multiple_choice' | 'true_false';
  choices: {
    text: string;
    is_correct: boolean;
  }[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface AIQuizResponse {
  questions: AIQuestion[];
  topic: string;
  difficulty: string;
  generated_at: string;
}

// =============================================
// Analytics Types
// =============================================

export interface ClassAnalytics {
  total_students: number;
  active_assessments: number;
  average_score: number;
  completion_rate: number;
  struggling_students: Profile[];
  common_misconceptions: {
    topic: string;
    misconception_rate: number;
    affected_students: number;
  }[];
  recent_activity: {
    date: string;
    completed_assessments: number;
    active_students: number;
  }[];
}

export interface StudentProgress {
  student: Profile;
  enrolled_classes: (Class & {
    progress: {
      completed_assessments: number;
      total_assessments: number;
      average_score: number;
      last_activity: string;
    };
  })[];
  overall_stats: {
    total_assessments: number;
    average_score: number;
    completion_rate: number;
    strengths: string[];
    improvement_areas: string[];
  };
}