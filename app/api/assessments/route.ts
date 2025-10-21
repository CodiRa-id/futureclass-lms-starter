import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { supabase } from '@/lib/supabase'
import { z } from 'zod'

// Create assessment schema
const createAssessmentSchema = z.object({
  class_id: z.string().uuid(),
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(1000, 'Description too long').optional(),
  topic: z.string().min(1, 'Topic is required').max(200, 'Topic too long'),
  difficulty_level: z.enum(['easy', 'medium', 'hard']),
  time_limit_minutes: z.number().int().min(1).max(180).default(30),
  allow_multiple_attempts: z.boolean().default(false),
  show_correct_answers: z.boolean().default(true),
  due_date: z.string().datetime().optional(),
  is_published: z.boolean().default(false),
  questions: z.array(z.object({
    question_text: z.string().min(1, 'Question text is required'),
    question_type: z.enum(['multiple_choice', 'true_false', 'short_answer']),
    points: z.number().int().min(1).max(100).default(1),
    explanation: z.string().optional(),
    choices: z.array(z.object({
      text: z.string().min(1, 'Choice text is required'),
      is_correct: z.boolean()
    })).min(2, 'At least 2 choices required').max(6, 'Maximum 6 choices')
  })).min(1, 'At least 1 question required')
})

// Update assessment schema
const updateAssessmentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  description: z.string().max(1000, 'Description too long').optional(),
  topic: z.string().min(1, 'Topic is required').max(200, 'Topic too long').optional(),
  difficulty_level: z.enum(['easy', 'medium', 'hard']).optional(),
  time_limit_minutes: z.number().int().min(1).max(180).optional(),
  allow_multiple_attempts: z.boolean().optional(),
  show_correct_answers: z.boolean().optional(),
  due_date: z.string().datetime().optional(),
  is_published: z.boolean().optional()
})

export async function GET(request: NextRequest) {
  try {
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userMetadata = clerkUser.publicMetadata as any
    const userRole = userMetadata?.role || 'student'

    // Get user profile from Supabase
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', clerkUser.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(request.url)
    const classId = searchParams.get('class_id')
    const assessmentId = searchParams.get('id')
    const includeQuestions = searchParams.get('include_questions') === 'true'

    if (assessmentId) {
      // Get specific assessment
      let query = supabase
        .from('assessments')
        .select(`
          *,
          class:classes(id, title, teacher_id)
        `)
        .eq('id', assessmentId)

      if (userRole === 'teacher') {
        // Teachers can only see their own class assessments
        query = query.eq('class.teacher_id', profile.id)
      } else {
        // Students can only see published assessments from enrolled classes
        query = query
          .eq('is_published', true)
          .in('class_id', `
            SELECT class_id FROM enrollments WHERE student_id = '${profile.id}'
          `)
      }

      const { data: assessment, error } = await query.single()

      if (error) {
        return NextResponse.json(
          { error: 'Assessment not found or access denied' },
          { status: 404 }
        )
      }

      // Get questions if requested
      let questions = []
      if (includeQuestions) {
        const { data: questionData } = await supabase
          .from('questions')
          .select(`
            *,
            answer_choices(*)
          `)
          .eq('assessment_id', assessmentId)
          .order('order_index')

        questions = questionData || []
      }

      return NextResponse.json({
        assessment,
        questions
      })
    } else {
      // Get list of assessments
      let query = supabase
        .from('assessments')
        .select(`
          *,
          class:classes(id, title),
          _count: {
            questions: count
          }
        `)
        .order('created_at', { ascending: false })

      if (classId) {
        query = query.eq('class_id', classId)

        if (userRole === 'teacher') {
          // Verify teacher owns the class
          const { data: classData } = await supabase
            .from('classes')
            .select('teacher_id')
            .eq('id', classId)
            .single()

          if (classData?.teacher_id !== profile.id) {
            return NextResponse.json(
              { error: 'Access denied' },
              { status: 403 }
            )
          }
        } else {
          // Verify student is enrolled in the class
          const { data: enrollment } = await supabase
            .from('enrollments')
            .select('student_id')
            .eq('class_id', classId)
            .eq('student_id', profile.id)
            .single()

          if (!enrollment) {
            return NextResponse.json(
              { error: 'Not enrolled in this class' },
              { status: 403 }
            )
          }

          query = query.eq('is_published', true)
        }
      } else {
        if (userRole === 'teacher') {
          // Get all assessments for teacher's classes
          query = query.in('class_id', `
            SELECT id FROM classes WHERE teacher_id = '${profile.id}'
          `)
        } else {
          // Get all published assessments for student's enrolled classes
          query = query
            .eq('is_published', true)
            .in('class_id', `
              SELECT class_id FROM enrollments WHERE student_id = '${profile.id}'
            `)
        }
      }

      const { data: assessments, error } = await query

      if (error) {
        return NextResponse.json(
          { error: 'Failed to fetch assessments' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        assessments: assessments || []
      })
    }

  } catch (error) {
    console.error('Assessments GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check user role
    const userMetadata = clerkUser.publicMetadata as any
    if (userMetadata?.role !== 'teacher') {
      return NextResponse.json(
        { error: 'Only teachers can create assessments' },
        { status: 403 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = createAssessmentSchema.parse(body)

    // Get user profile from Supabase
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', clerkUser.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    // Verify teacher owns the class
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('id')
      .eq('id', validatedData.class_id)
      .eq('teacher_id', profile.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json(
        { error: 'Class not found or access denied' },
        { status: 403 }
      )
    }

    // Create assessment
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .insert({
        class_id: validatedData.class_id,
        title: validatedData.title,
        description: validatedData.description,
        topic: validatedData.topic,
        difficulty_level: validatedData.difficulty_level,
        time_limit_minutes: validatedData.time_limit_minutes,
        allow_multiple_attempts: validatedData.allow_multiple_attempts,
        show_correct_answers: validatedData.show_correct_answers,
        due_date: validatedData.due_date ? new Date(validatedData.due_date).toISOString() : null,
        is_published: validatedData.is_published
      })
      .select()
      .single()

    if (assessmentError) {
      console.error('Assessment creation error:', assessmentError)
      return NextResponse.json(
        { error: 'Failed to create assessment' },
        { status: 500 }
      )
    }

    // Create questions and answer choices
    try {
      for (let i = 0; i < validatedData.questions.length; i++) {
        const question = validatedData.questions[i]

        // Create question
        const { data: questionData, error: questionError } = await supabase
          .from('questions')
          .insert({
            assessment_id: assessment.id,
            question_text: question.question_text,
            question_type: question.question_type,
            order_index: i + 1,
            points: question.points,
            explanation: question.explanation
          })
          .select()
          .single()

        if (questionError) throw questionError

        // Create answer choices
        for (let j = 0; j < question.choices.length; j++) {
          const choice = question.choices[j]

          const { error: choiceError } = await supabase
            .from('answer_choices')
            .insert({
              question_id: questionData.id,
              choice_text: choice.text,
              is_correct: choice.is_correct,
              order_index: j + 1
            })

          if (choiceError) throw choiceError
        }
      }
    } catch (error) {
      console.error('Error creating questions:', error)

      // Delete the assessment if question creation failed
      await supabase
        .from('assessments')
        .delete()
        .eq('id', assessment.id)

      return NextResponse.json(
        { error: 'Failed to create questions' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      assessment,
      message: 'Assessment created successfully'
    })

  } catch (error) {
    console.error('Assessment creation error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create assessment' },
      { status: 500 }
    )
  }
}