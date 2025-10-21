'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Clock, CheckCircle, AlertCircle, ArrowLeft, ArrowRight, Flag, Brain } from 'lucide-react'
import { QuestionWithChoices } from '@/types/database'
import { cn } from '@/lib/utils'

interface QuizTakerProps {
  assessmentId: string
  assessment: {
    id: string
    title: string
    description?: string
    time_limit_minutes?: number
    questions: QuestionWithChoices[]
  }
  onComplete: (results: QuizResults) => void
  onExit?: () => void
}

interface QuizResults {
  assessmentId: string
  totalQuestions: number
  correctAnswers: number
  score: number
  timeSpent: number
  answers: {
    questionId: string
    selectedAnswerId: string
    isCorrect: boolean
  }[]
}

export function QuizTaker({ assessmentId, assessment, onComplete, onExit }: QuizTakerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [timeLeft, setTimeLeft] = useState(assessment.time_limit_minutes ? assessment.time_limit_minutes * 60 : null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [startTime] = useState(Date.now())
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set())

  const currentQuestion = assessment.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / assessment.questions.length) * 100

  // Timer effect
  useEffect(() => {
    if (timeLeft === null) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev !== null && prev <= 1) {
          handleSubmit()
          return 0
        }
        return prev !== null ? prev - 1 : null
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  // Auto-save effect
  useEffect(() => {
    const autoSave = setInterval(() => {
      if (Object.keys(answers).length > 0) {
        localStorage.setItem(`quiz-progress-${assessmentId}`, JSON.stringify({
          answers,
          currentQuestionIndex,
          timestamp: Date.now()
        }))
      }
    }, 30000) // Auto-save every 30 seconds

    return () => clearInterval(autoSave)
  }, [answers, currentQuestionIndex, assessmentId])

  // Load saved progress
  useEffect(() => {
    const saved = localStorage.getItem(`quiz-progress-${assessmentId}`)
    if (saved) {
      try {
        const data = JSON.parse(saved)
        // Only restore if it's less than 24 hours old
        if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
          setAnswers(data.answers || {})
          setCurrentQuestionIndex(data.currentQuestionIndex || 0)
        }
      } catch (error) {
        console.error('Error loading saved progress:', error)
      }
    }
  }, [assessmentId])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswerSelect = (answerId: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answerId
    }))
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleNext = () => {
    if (currentQuestionIndex < assessment.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const toggleFlag = () => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev)
      if (newSet.has(currentQuestion.id)) {
        newSet.delete(currentQuestion.id)
      } else {
        newSet.add(currentQuestion.id)
      }
      return newSet
    })
  }

  const calculateResults = (): QuizResults => {
    const results = {
      assessmentId,
      totalQuestions: assessment.questions.length,
      correctAnswers: 0,
      score: 0,
      timeSpent: Math.floor((Date.now() - startTime) / 1000),
      answers: [] as {
        questionId: string
        selectedAnswerId: string
        isCorrect: boolean
      }[]
    }

    assessment.questions.forEach(question => {
      const selectedAnswerId = answers[question.id]
      if (selectedAnswerId) {
        const correctChoice = question.answer_choices.find(choice => choice.is_correct)
        const isCorrect = correctChoice?.id === selectedAnswerId

        results.answers.push({
          questionId: question.id,
          selectedAnswerId,
          isCorrect
        })

        if (isCorrect) {
          results.correctAnswers++
        }
      }
    })

    results.score = Math.round((results.correctAnswers / results.totalQuestions) * 100)

    return results
  }

  const handleSubmit = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)

    const results = calculateResults()

    // Clear saved progress
    localStorage.removeItem(`quiz-progress-${assessmentId}`)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    setShowResults(true)
    onComplete(results)
  }

  const hasUnansweredQuestions = () => {
    return assessment.questions.some(q => !answers[q.id])
  }

  if (showResults) {
    const results = calculateResults()

    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <CardTitle className="text-2xl text-white">Quiz Completed!</CardTitle>
            <CardDescription className="text-slate-400">
              Here are your results for {assessment.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Score Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-slate-700 rounded-lg">
                <div className="text-3xl font-bold text-white">{results.score}%</div>
                <div className="text-sm text-slate-400">Score</div>
              </div>
              <div className="text-center p-4 bg-slate-700 rounded-lg">
                <div className="text-3xl font-bold text-green-400">
                  {results.correctAnswers}/{results.totalQuestions}
                </div>
                <div className="text-sm text-slate-400">Correct Answers</div>
              </div>
              <div className="text-center p-4 bg-slate-700 rounded-lg">
                <div className="text-3xl font-bold text-blue-400">
                  {formatTime(results.timeSpent)}
                </div>
                <div className="text-sm text-slate-400">Time Spent</div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            {/* Answer Review */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Answer Review</h3>
              <div className="space-y-3">
                {assessment.questions.map((question, index) => {
                  const selectedAnswerId = answers[question.id]
                  const correctChoice = question.answer_choices.find(choice => choice.is_correct)
                  const selectedChoice = question.answer_choices.find(choice => choice.id === selectedAnswerId)
                  const isCorrect = correctChoice?.id === selectedAnswerId

                  return (
                    <div
                      key={question.id}
                      className={cn(
                        "p-4 rounded-lg border",
                        isCorrect
                          ? "bg-green-500/10 border-green-500/30"
                          : "bg-red-500/10 border-red-500/30"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                          isCorrect ? "bg-green-500" : "bg-red-500"
                        )}>
                          {isCorrect ? (
                            <CheckCircle className="w-4 h-4 text-white" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium text-white">
                              Question {index + 1}
                            </span>
                            {flaggedQuestions.has(question.id) && (
                              <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                                <Flag className="h-3 w-3 mr-1" />
                                Flagged
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-300 mb-2">{question.question_text}</p>
                          <div className="text-xs space-y-1">
                            <p className="text-slate-400">
                              Your answer: <span className={cn(
                                "font-medium",
                                isCorrect ? "text-green-400" : "text-red-400"
                              )}>
                                {selectedChoice?.text || 'Not answered'}
                              </span>
                            </p>
                            {!isCorrect && (
                              <p className="text-slate-400">
                                Correct answer: <span className="font-medium text-green-400">
                                  {correctChoice?.text}
                                </span>
                              </p>
                            )}
                            {question.explanation && (
                              <p className="text-slate-300 mt-2 p-2 bg-slate-700 rounded">
                                <strong>Explanation:</strong> {question.explanation}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-4">
              <Button onClick={onExit} className="flex-1 bg-blue-600 hover:bg-blue-700">
                Back to Dashboard
              </Button>
              <Button variant="outline" className="flex-1">
                Review Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{assessment.title}</h1>
            {assessment.description && (
              <p className="text-slate-400 mt-1">{assessment.description}</p>
            )}
          </div>
          <div className="flex items-center gap-4">
            {timeLeft !== null && (
              <div className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg",
                timeLeft < 300 ? "bg-red-500/20 text-red-400" : "bg-slate-700 text-slate-300"
              )}>
                <Clock className="h-4 w-4" />
                <span className="font-mono">{formatTime(timeLeft)}</span>
              </div>
            )}
            <Button variant="outline" onClick={onExit}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Exit Quiz
            </Button>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">
              Question {currentQuestionIndex + 1} of {assessment.questions.length}
            </span>
            <span className="text-slate-400">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Question */}
      <Card className="bg-slate-800 border-slate-700 mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg text-white">
              Question {currentQuestionIndex + 1}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFlag}
              className={cn(
                "text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10",
                flaggedQuestions.has(currentQuestion.id) && "bg-yellow-500/20"
              )}
            >
              <Flag className={cn(
                "h-4 w-4 mr-1",
                flaggedQuestions.has(currentQuestion.id) && "fill-current"
              )} />
              Flag
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <p className="text-base text-slate-200 leading-relaxed">
              {currentQuestion.question_text}
            </p>

            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={handleAnswerSelect}
            >
              {currentQuestion.answer_choices
                .sort((a, b) => a.order_index - b.order_index)
                .map((choice) => (
                  <div key={choice.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-slate-700/50 transition-colors">
                    <RadioGroupItem value={choice.id} id={choice.id} className="mt-1" />
                    <Label
                      htmlFor={choice.id}
                      className="flex-1 text-slate-300 cursor-pointer leading-relaxed"
                    >
                      {choice.text}
                    </Label>
                  </div>
                ))}
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <div className="text-sm text-slate-400">
          {Object.keys(answers).length} of {assessment.questions.length} answered
        </div>

        {currentQuestionIndex < assessment.questions.length - 1 ? (
          <Button onClick={handleNext}>
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || hasUnansweredQuestions()}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSubmitting ? (
              'Submitting...'
            ) : hasUnansweredQuestions() ? (
              'Answer All Questions'
            ) : (
              'Submit Quiz'
            )}
          </Button>
        )}
      </div>

      {/* Question Navigation */}
      <div className="mt-8">
        <div className="flex items-center gap-2 flex-wrap">
          {assessment.questions.map((question, index) => {
            const isAnswered = answers[question.id]
            const isCurrent = index === currentQuestionIndex
            const isFlagged = flaggedQuestions.has(question.id)

            return (
              <button
                key={question.id}
                onClick={() => setCurrentQuestionIndex(index)}
                className={cn(
                  "w-10 h-10 rounded-lg font-medium text-sm transition-colors",
                  isCurrent
                    ? "bg-blue-600 text-white"
                    : isAnswered
                    ? "bg-green-600/20 text-green-400 border border-green-600/30"
                    : "bg-slate-700 text-slate-400 border border-slate-600",
                  isFlagged && "ring-2 ring-yellow-400"
                )}
              >
                {index + 1}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-700 rounded"></div>
            <span>Not Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-600/20 border border-green-600/30 rounded"></div>
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded ring-2 ring-yellow-400"></div>
            <span>Flagged</span>
          </div>
        </div>
      </div>
    </div>
  )
}