import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { generateQuizWithRetry, getTopicSuggestions } from '@/lib/openai'
import { supabase } from '@/lib/supabase'
import { z } from 'zod'

// Request schema validation
const generateRequestSchema = z.object({
  topic: z.string().min(1, 'Topic is required').max(200, 'Topic too long'),
  difficulty_level: z.enum(['easy', 'medium', 'hard'], {
    errorMap: () => ({ message: 'Difficulty must be easy, medium, or hard' })
  }),
  question_count: z.number().int().min(1, 'At least 1 question required').max(20, 'Maximum 20 questions'),
  question_type: z.enum(['multiple_choice', 'mixed']).default('multiple_choice'),
  class_id: z.string().uuid().optional(),
  save_as_draft: z.boolean().default(false)
})

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated and is a teacher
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
        { error: 'Only teachers can generate assessments' },
        { status: 403 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = generateRequestSchema.parse(body)

    // Get user profile from Supabase
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, subject')
      .eq('clerk_id', clerkUser.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    // Verify class ownership if class_id is provided
    if (validatedData.class_id) {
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
    }

    // Generate quiz questions using AI
    const quizResponse = await generateQuizWithRetry({
      topic: validatedData.topic,
      difficulty_level: validatedData.difficulty_level,
      question_count: validatedData.question_count,
      question_type: validatedData.question_type
    })

    // Save to database if requested
    let assessmentId = null
    if (validatedData.save_as_draft && validatedData.class_id) {
      try {
        // Create assessment
        const { data: assessment, error: assessmentError } = await supabase
          .from('assessments')
          .insert({
            class_id: validatedData.class_id,
            title: `${validatedData.topic} Quiz`,
            description: `AI-generated quiz on ${validatedData.topic}`,
            topic: validatedData.topic,
            difficulty_level: validatedData.difficulty_level,
            is_published: false,
            created_at: new Date().toISOString()
          })
          .select()
          .single()

        if (assessmentError) throw assessmentError

        assessmentId = assessment.id

        // Create questions and answer choices
        for (let i = 0; i < quizResponse.questions.length; i++) {
          const question = quizResponse.questions[i]

          // Create question
          const { data: questionData, error: questionError } = await supabase
            .from('questions')
            .insert({
              assessment_id: assessmentId,
              question_text: question.question_text,
              question_type: question.question_type,
              order_index: i + 1,
              points: 1,
              explanation: question.explanation,
              created_at: new Date().toISOString()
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
                order_index: j + 1,
                created_at: new Date().toISOString()
              })

            if (choiceError) throw choiceError
          }
        }

      } catch (error) {
        console.error('Error saving assessment:', error)
        // Continue without saving - still return the generated questions
      }
    }

    return NextResponse.json({
      success: true,
      quiz: quizResponse,
      assessment_id: assessmentId,
      saved_as_draft: validatedData.save_as_draft
    })

  } catch (error) {
    console.error('Quiz generation API error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof Error) {
      // Return specific OpenAI errors
      if (error.message.includes('quota')) {
        return NextResponse.json(
          { error: 'AI service temporarily unavailable. Please try again later.' },
          { status: 503 }
        )
      }
      if (error.message.includes('rate_limit')) {
        return NextResponse.json(
          { error: 'Too many requests. Please wait a moment and try again.' },
          { status: 429 }
        )
      }
      if (error.message.includes('invalid_api_key')) {
        return NextResponse.json(
          { error: 'Service configuration error. Please contact support.' },
          { status: 500 }
        )
      }

      return NextResponse.json(
        { error: error.message || 'Failed to generate quiz' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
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
        { error: 'Only teachers can access this endpoint' },
        { status: 403 }
      )
    }

    // Get user profile to determine subject
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('subject')
      .eq('clerk_id', clerkUser.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    // Get topic suggestions
    const subject = profile.subject || 'General'
    const topics = await getTopicSuggestions(subject)

    return NextResponse.json({
      success: true,
      subject,
      topics
    })

  } catch (error) {
    console.error('Topic suggestions API error:', error)
    return NextResponse.json(
      { error: 'Failed to get topic suggestions' },
      { status: 500 }
    )
  }
}