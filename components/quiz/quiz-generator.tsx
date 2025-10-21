'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Brain, Loader2, Sparkles, CheckCircle, AlertCircle, Lightbulb } from 'lucide-react'
import { useUser } from '@/hooks/use-auth'
import { AIQuizResponse, AIQuestion } from '@/types/database'
import { cn } from '@/lib/utils'

interface QuizGeneratorProps {
  classId?: string
  onQuizGenerated?: (quiz: AIQuizResponse) => void
  onSaveAsDraft?: (quiz: AIQuizResponse) => void
}

export function QuizGenerator({ classId, onQuizGenerated, onSaveAsDraft }: QuizGeneratorProps) {
  const { isTeacher } = useUser()
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedQuiz, setGeneratedQuiz] = useState<AIQuizResponse | null>(null)
  const [topicSuggestions, setTopicSuggestions] = useState<string[]>([])
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)

  // Form state
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const [questionCount, setQuestionCount] = useState(5)
  const [saveAsDraft, setSaveAsDraft] = useState(false)

  // Validation state
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isTeacher) {
      loadTopicSuggestions()
    }
  }, [isTeacher])

  const loadTopicSuggestions = async () => {
    try {
      setIsLoadingSuggestions(true)
      const response = await fetch('/api/assessments/generate')
      if (response.ok) {
        const data = await response.json()
        setTopicSuggestions(data.topics || [])
      }
    } catch (error) {
      console.error('Error loading topic suggestions:', error)
    } finally {
      setIsLoadingSuggestions(false)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!topic.trim()) {
      newErrors.topic = 'Topic is required'
    } else if (topic.length < 3) {
      newErrors.topic = 'Topic must be at least 3 characters'
    } else if (topic.length > 200) {
      newErrors.topic = 'Topic must be less than 200 characters'
    }

    if (questionCount < 1 || questionCount > 20) {
      newErrors.questionCount = 'Number of questions must be between 1 and 20'
    }

    if (saveAsDraft && !classId) {
      newErrors.saveAsDraft = 'Class must be selected to save as draft'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleGenerate = async () => {
    if (!validateForm()) return

    setIsGenerating(true)
    setErrors({})

    try {
      const response = await fetch('/api/assessments/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic.trim(),
          difficulty_level: difficulty,
          question_count: questionCount,
          question_type: 'multiple_choice',
          class_id: classId,
          save_as_draft: saveAsDraft
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate quiz')
      }

      setGeneratedQuiz(data.quiz)
      onQuizGenerated?.(data.quiz)

      if (data.saved_as_draft && onSaveAsDraft) {
        onSaveAsDraft(data.quiz)
      }

    } catch (error) {
      console.error('Error generating quiz:', error)
      setErrors({ generate: error instanceof Error ? error.message : 'Failed to generate quiz' })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleTopicSuggestionClick = (suggestedTopic: string) => {
    setTopic(suggestedTopic)
    setErrors({ ...errors, topic: '' })
  }

  const QuestionPreview = ({ question, index }: { question: AIQuestion; index: number }) => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Question {index + 1}</CardTitle>
          <Badge variant={
            question.difficulty === 'easy' ? 'secondary' :
            question.difficulty === 'medium' ? 'default' : 'destructive'
          }>
            {question.difficulty}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm font-medium">{question.question_text}</p>
        <div className="space-y-2">
          {question.choices.map((choice, choiceIndex) => (
            <div
              key={choiceIndex}
              className={cn(
                "flex items-center gap-2 p-2 rounded-md text-sm",
                choice.is_correct
                  ? "bg-green-100 text-green-800 border border-green-200"
                  : "bg-gray-50 text-gray-700"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                choice.is_correct
                  ? "border-green-500 bg-green-500"
                  : "border-gray-300"
              )}>
                {choice.is_correct && (
                  <div className="w-2 h-2 bg-white rounded-full" />
                )}
              </div>
              <span className="flex-1">{choice.text}</span>
              {choice.is_correct && (
                <CheckCircle className="w-4 h-4 text-green-600" />
              )}
            </div>
          ))}
        </div>
        {question.explanation && (
          <div className="mt-3 p-3 bg-blue-50 rounded-md">
            <div className="flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-blue-800 mb-1">Explanation:</p>
                <p className="text-xs text-blue-700">{question.explanation}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )

  if (!isTeacher) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
          <p className="text-gray-600">Only teachers can generate quizzes.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Quiz Generator
          </CardTitle>
          <CardDescription>
            Generate engaging multiple-choice questions using AI powered by GPT-4
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Topic Input */}
          <div className="space-y-2">
            <Label htmlFor="topic">Topic *</Label>
            <Input
              id="topic"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value)
                if (errors.topic) setErrors({ ...errors, topic: '' })
              }}
              placeholder="e.g., American Civil War, Cell Biology, Algebraic Equations"
              className={errors.topic ? 'border-red-500' : ''}
            />
            {errors.topic && (
              <p className="text-sm text-red-500">{errors.topic}</p>
            )}

            {/* Topic Suggestions */}
            {topicSuggestions.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-600 mb-2">Suggested topics:</p>
                <div className="flex flex-wrap gap-2">
                  {topicSuggestions.slice(0, 6).map((suggestedTopic, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="cursor-pointer hover:bg-blue-50 hover:border-blue-300"
                      onClick={() => handleTopicSuggestionClick(suggestedTopic)}
                    >
                      {suggestedTopic}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Difficulty Level */}
          <div className="space-y-3">
            <Label>Difficulty Level</Label>
            <RadioGroup
              value={difficulty}
              onValueChange={(value) => setDifficulty(value as 'easy' | 'medium' | 'hard')}
              className="flex flex-col space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="easy" id="easy" />
                <Label htmlFor="easy" className="flex-1 cursor-pointer">
                  <div className="font-medium">Easy</div>
                  <div className="text-sm text-gray-600">Basic concepts and straightforward questions</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="medium" />
                <Label htmlFor="medium" className="flex-1 cursor-pointer">
                  <div className="font-medium">Medium</div>
                  <div className="text-sm text-gray-600">Moderate complexity, some critical thinking</div>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hard" id="hard" />
                <Label htmlFor="hard" className="flex-1 cursor-pointer">
                  <div className="font-medium">Hard</div>
                  <div className="text-sm text-gray-600">Advanced concepts, complex problem-solving</div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Question Count */}
          <div className="space-y-2">
            <Label htmlFor="questionCount">Number of Questions: {questionCount}</Label>
            <input
              type="range"
              id="questionCount"
              min="1"
              max="20"
              value={questionCount}
              onChange={(e) => {
                setQuestionCount(parseInt(e.target.value))
                if (errors.questionCount) setErrors({ ...errors, questionCount: '' })
              }}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-600">
              <span>1</span>
              <span>20</span>
            </div>
            {errors.questionCount && (
              <p className="text-sm text-red-500">{errors.questionCount}</p>
            )}
          </div>

          {/* Save as Draft Option */}
          {classId && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="saveAsDraft"
                checked={saveAsDraft}
                onChange={(e) => setSaveAsDraft(e.target.checked)}
                className="rounded border-gray-300"
              />
              <Label htmlFor="saveAsDraft" className="cursor-pointer">
                Save as draft (you can edit and publish later)
              </Label>
            </div>
          )}

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Quiz...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Quiz Questions
              </>
            )}
          </Button>

          {errors.generate && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <p className="text-sm text-red-700">{errors.generate}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Generated Quiz Preview */}
      {generatedQuiz && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Generated Quiz Preview
            </CardTitle>
            <CardDescription>
              {generatedQuiz.questions.length} questions about "{generatedQuiz.topic}" ({generatedQuiz.difficulty})
            </CardDescription>
          </CardHeader>
          <CardContent>
            {generatedQuiz.questions.map((question, index) => (
              <QuestionPreview key={index} question={question} index={index} />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}