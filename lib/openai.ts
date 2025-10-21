import OpenAI from 'openai'
import { env } from './env'
import { AIQuizRequest, AIQuizResponse, AIQuestion } from '@/types/database'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
})

/**
 * Generate quiz questions using OpenAI API
 */
export async function generateQuizQuestions(request: AIQuizRequest): Promise<AIQuizResponse> {
  try {
    const { topic, difficulty_level, question_count, question_type = 'multiple_choice' } = request

    // Construct the prompt for OpenAI
    const systemPrompt = `You are an expert educational content creator. Generate high-quality multiple-choice quiz questions based on the given topic and difficulty level.

Requirements:
- Generate exactly ${question_count} questions
- Each question must have 4 answer choices (A, B, C, D)
- Only one answer should be correct
- Include a brief explanation for the correct answer
- Questions should be appropriate for ${difficulty_level} level
- Format response as valid JSON
- Ensure variety in question types and concepts within the topic

JSON format:
{
  "questions": [
    {
      "question_text": "The question text",
      "question_type": "multiple_choice",
      "choices": [
        {"text": "First choice", "is_correct": false},
        {"text": "Second choice", "is_correct": true},
        {"text": "Third choice", "is_correct": false},
        {"text": "Fourth choice", "is_correct": false}
      ],
      "explanation": "Explanation for why the correct answer is right",
      "difficulty": "${difficulty_level}"
    }
  ]
}`

    const userPrompt = `Generate ${question_count} multiple-choice questions about "${topic}" at ${difficulty_level} difficulty level.`

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: userPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: "json_object" }
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content received from OpenAI')
    }

    // Parse and validate the response
    const response = JSON.parse(content) as AIQuizResponse

    // Validate the response structure
    if (!response.questions || !Array.isArray(response.questions)) {
      throw new Error('Invalid response structure from OpenAI')
    }

    // Validate each question
    const validQuestions = response.questions.filter((question, index) => {
      if (!question.question_text || !question.choices || !Array.isArray(question.choices)) {
        console.warn(`Invalid question at index ${index}`)
        return false
      }

      const correctChoices = question.choices.filter(choice => choice.is_correct)
      if (correctChoices.length !== 1) {
        console.warn(`Question ${index} must have exactly one correct answer`)
        return false
      }

      if (question.choices.length !== 4) {
        console.warn(`Question ${index} must have exactly 4 choices`)
        return false
      }

      return true
    })

    if (validQuestions.length === 0) {
      throw new Error('No valid questions generated')
    }

    // If we lost some questions due to validation, try to generate more
    if (validQuestions.length < question_count) {
      console.warn(`Generated ${validQuestions.length} valid questions out of ${question_count} requested`)
    }

    return {
      questions: validQuestions.slice(0, question_count),
      topic,
      difficulty: difficulty_level,
      generated_at: new Date().toISOString()
    }

  } catch (error) {
    console.error('Error generating quiz questions:', error)

    if (error instanceof Error) {
      if (error.message.includes('quota')) {
        throw new Error('OpenAI API quota exceeded. Please try again later.')
      }
      if (error.message.includes('invalid_api_key')) {
        throw new Error('Invalid OpenAI API key. Please check your configuration.')
      }
      if (error.message.includes('rate_limit_exceeded')) {
        throw new Error('OpenAI API rate limit exceeded. Please try again later.')
      }
    }

    throw new Error('Failed to generate quiz questions. Please try again.')
  }
}

/**
 * Generate a single quiz question (for retries or additional questions)
 */
export async function generateSingleQuestion(
  topic: string,
  difficulty: 'easy' | 'medium' | 'hard',
  existingQuestions: string[] = []
): Promise<AIQuestion> {
  try {
    const excludeText = existingQuestions.length > 0
      ? `Do not repeat these specific questions: ${existingQuestions.join('; ')}`
      : ''

    const systemPrompt = `You are an expert educational content creator. Generate one high-quality multiple-choice question.

Requirements:
- Generate exactly 1 question
- Question must have 4 answer choices (A, B, C, D)
- Only one answer should be correct
- Include a brief explanation for the correct answer
- Question should be appropriate for ${difficulty} level
- Format response as valid JSON
- ${excludeText}

JSON format:
{
  "question_text": "The question text",
  "question_type": "multiple_choice",
  "choices": [
    {"text": "First choice", "is_correct": false},
    {"text": "Second choice", "is_correct": true},
    {"text": "Third choice", "is_correct": false},
    {"text": "Fourth choice", "is_correct": false}
  ],
  "explanation": "Explanation for why the correct answer is right",
  "difficulty": "${difficulty}"
}`

    const userPrompt = `Generate one multiple-choice question about "${topic}" at ${difficulty} difficulty level.`

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: userPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
      response_format: { type: "json_object" }
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content received from OpenAI')
    }

    const response = JSON.parse(content) as AIQuestion

    // Validate the question
    if (!response.question_text || !response.choices || !Array.isArray(response.choices)) {
      throw new Error('Invalid question structure from OpenAI')
    }

    const correctChoices = response.choices.filter(choice => choice.is_correct)
    if (correctChoices.length !== 1) {
      throw new Error('Question must have exactly one correct answer')
    }

    if (response.choices.length !== 4) {
      throw new Error('Question must have exactly 4 choices')
    }

    return response

  } catch (error) {
    console.error('Error generating single question:', error)
    throw new Error('Failed to generate question. Please try again.')
  }
}

/**
 * Generate quiz with retry logic for failed questions
 */
export async function generateQuizWithRetry(
  request: AIQuizRequest,
  maxRetries: number = 2
): Promise<AIQuizResponse> {
  try {
    // First attempt
    const response = await generateQuizQuestions(request)

    // If we got enough questions, return them
    if (response.questions.length >= request.question_count) {
      return response
    }

    // Otherwise, try to generate additional questions
    const neededQuestions = request.question_count - response.questions.length
    const existingQuestions = response.questions.map(q => q.question_text)

    console.log(`Need to generate ${neededQuestions} additional questions`)

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const additionalQuestion = await generateSingleQuestion(
          request.topic,
          request.difficulty_level,
          existingQuestions
        )

        response.questions.push(additionalQuestion)
        existingQuestions.push(additionalQuestion.question_text)

        if (response.questions.length >= request.question_count) {
          break
        }
      } catch (error) {
        console.warn(`Retry ${attempt + 1} failed:`, error)
        continue
      }
    }

    return response

  } catch (error) {
    console.error('Error in generateQuizWithRetry:', error)
    throw error
  }
}

/**
 * Validate quiz quality and score
 */
export function validateQuizQuality(quiz: AIQuizResponse): {
  score: number
  issues: string[]
  suggestions: string[]
} {
  const issues: string[] = []
  const suggestions: string[] = []
  let score = 100

  // Check question count
  if (quiz.questions.length < 5) {
    issues.push('Quiz has fewer than 5 questions')
    score -= 20
  }

  // Check for question variety
  const questionStarters = new Set(
    quiz.questions.map(q => q.question_text.split(' ')[0].toLowerCase())
  )
  if (questionStarters.size < quiz.questions.length * 0.5) {
    suggestions.push('Consider more variety in question phrasing')
    score -= 5
  }

  // Check explanation quality
  const questionsWithoutExplanation = quiz.questions.filter(q => !q.explanation || q.explanation.length < 10)
  if (questionsWithoutExplanation.length > 0) {
    issues.push(`${questionsWithoutExplanation.length} questions have inadequate explanations`)
    score -= 10
  }

  // Check answer choice length
  quiz.questions.forEach((question, index) => {
    const shortChoices = question.choices.filter(c => c.text.length < 5)
    if (shortChoices.length > 0) {
      suggestions.push(`Question ${index + 1} has very short answer choices`)
      score -= 2
    }
  })

  return {
    score: Math.max(0, score),
    issues,
    suggestions
  }
}

/**
 * Get topic suggestions based on subject
 */
export async function getTopicSuggestions(subject: string): Promise<string[]> {
  try {
    const systemPrompt = `You are an expert curriculum designer. Suggest 10 engaging and educational topics for quiz questions in the subject "${subject}".

Requirements:
- Topics should be suitable for multiple choice questions
- Cover different difficulty levels
- Be specific enough to generate focused questions
- Appropriate for high school or early college level
- Return as a JSON array of strings

JSON format:
{
  "topics": ["Topic 1", "Topic 2", "Topic 3", ...]
}`

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `Suggest quiz topics for ${subject}`
        }
      ],
      temperature: 0.8,
      max_tokens: 500,
      response_format: { type: "json_object" }
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content received from OpenAI')
    }

    const response = JSON.parse(content) as { topics: string[] }

    if (!response.topics || !Array.isArray(response.topics)) {
      throw new Error('Invalid response format')
    }

    return response.topics.slice(0, 10)

  } catch (error) {
    console.error('Error getting topic suggestions:', error)

    // Fallback topics based on common subjects
    const fallbackTopics: Record<string, string[]> = {
      'mathematics': [
        'Algebraic Equations',
        'Geometry Basics',
        'Statistics and Probability',
        'Calculus Fundamentals',
        'Number Theory'
      ],
      'science': [
        'Cell Biology',
        'Chemical Reactions',
        'Physics Principles',
        'Scientific Method',
        'Ecosystems'
      ],
      'english': [
        'Literary Devices',
        'Grammar Rules',
        'Writing Techniques',
        'Poetry Analysis',
        'Vocabulary'
      ],
      'history': [
        'World Wars',
        'Ancient Civilizations',
        'American History',
        'Political Systems',
        'Cultural Movements'
      ]
    }

    return fallbackTopics[subject.toLowerCase()] || [
      'Introduction to the subject',
      'Key concepts and terminology',
      'Historical context and development',
      'Practical applications',
      'Advanced topics'
    ]
  }
}