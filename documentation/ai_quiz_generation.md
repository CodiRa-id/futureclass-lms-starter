# FutureClass LMS AI Quiz Generation System

This guide covers the AI-powered quiz generation system that uses OpenAI's GPT-4 to create educational assessments.

## Overview

The AI Quiz Generation System leverages OpenAI's GPT-4 to automatically generate:
- Multiple-choice questions on any topic
- Answer choices with clear correct/incorrect indicators
- Detailed explanations for correct answers
- Difficulty-appropriate content
- Structured JSON output for seamless integration

## Key Features

### Smart Question Generation
- **Topic-based Generation**: Input any educational topic
- **Difficulty Levels**: Easy, Medium, Hard with appropriate complexity
- **Answer Validation**: Ensures exactly one correct answer per question
- **Quality Control**: Built-in validation and retry logic
- **Explanations**: Automatic generation of educational explanations

### Teacher-Friendly Interface
- **Simple Input**: Just topic, difficulty, and question count
- **Topic Suggestions**: AI-powered topic suggestions based on subject
- **Preview System**: Review questions before publishing
- **Draft Saving**: Save generated quizzes for later editing
- **Batch Generation**: Create multiple questions at once

### Integration Features
- **Database Storage**: Automatic saving to Supabase
- **Class Association**: Link quizzes to specific classes
- **Version Control**: Multiple attempts and revisions
- **Analytics Integration**: Track question performance

## Architecture

### Core Components

#### 1. OpenAI Integration (`lib/openai.ts`)
- **`generateQuizQuestions()`**: Main generation function
- **`generateSingleQuestion()`**: Individual question generation
- **`generateQuizWithRetry()`**: Retry logic for quality assurance
- **`validateQuizQuality()`**: Quality scoring and analysis
- **`getTopicSuggestions()`**: Topic recommendation system

#### 2. API Endpoints
- **`POST /api/assessments/generate`**: Generate new quiz questions
- **`GET /api/assessments/generate`**: Get topic suggestions
- **`POST /api/assessments`**: Create and save assessments
- **`GET /api/assessments`**: Retrieve assessments

#### 3. React Components
- **`QuizGenerator`**: Main quiz generation interface
- **Question Preview**: Display generated questions
- **Quality Indicators**: Show question quality metrics

## API Reference

### Generate Quiz Questions

**Endpoint**: `POST /api/assessments/generate`

**Request Body**:
```json
{
  "topic": "American Civil War",
  "difficulty_level": "medium",
  "question_count": 5,
  "question_type": "multiple_choice",
  "class_id": "uuid-of-class",
  "save_as_draft": true
}
```

**Response**:
```json
{
  "success": true,
  "quiz": {
    "questions": [
      {
        "question_text": "What year did the American Civil War begin?",
        "question_type": "multiple_choice",
        "choices": [
          {"text": "1859", "is_correct": false},
          {"text": "1861", "is_correct": true},
          {"text": "1863", "is_correct": false},
          {"text": "1865", "is_correct": false}
        ],
        "explanation": "The American Civil War began in 1861...",
        "difficulty": "medium"
      }
    ],
    "topic": "American Civil War",
    "difficulty": "medium",
    "generated_at": "2024-01-15T10:30:00Z"
  },
  "assessment_id": "uuid-of-created-assessment",
  "saved_as_draft": true
}
```

### Get Topic Suggestions

**Endpoint**: `GET /api/assessments/generate`

**Response**:
```json
{
  "success": true,
  "subject": "History",
  "topics": [
    "American Civil War",
    "World War II",
    "Ancient Rome",
    "Renaissance Period",
    "Industrial Revolution"
  ]
}
```

## Implementation Details

### Prompt Engineering

The system uses carefully crafted prompts to ensure high-quality output:

#### System Prompt Structure
1. **Role Definition**: Expert educational content creator
2. **Requirements**: Clear constraints on format and content
3. **Quality Standards**: Explanation requirements, variety needs
4. **Format Specification**: Precise JSON structure requirements

#### Quality Assurance
- **Validation Checks**: Verify question structure and answer validity
- **Retry Logic**: Automatic regeneration of failed questions
- **Content Filtering**: Ensure educational appropriateness
- **Variety Checking**: Prevent repetitive question patterns

### Error Handling

#### OpenAI API Errors
- **Quota Exceeded**: Graceful degradation with user-friendly messages
- **Rate Limits**: Automatic retry with exponential backoff
- **Invalid Responses**: Validation and retry mechanisms
- **Network Issues**: Timeout handling and user notifications

#### Data Validation
- **Schema Validation**: Zod schemas for request/response validation
- **Content Validation**: Question quality and correctness verification
- **Permission Checks**: Role-based access control
- **Data Integrity**: Database transaction handling

### Performance Optimization

#### Caching Strategy
- **Topic Suggestions**: Cache based on subject
- **Generated Questions**: Temporary caching for editing sessions
- **User Preferences**: Remember difficulty and count preferences

#### Rate Limiting
- **User-Level**: Prevent abuse per teacher
- **Global**: Manage OpenAI API costs
- **Class-Level**: Reasonable limits per class

## Usage Examples

### Basic Quiz Generation
```typescript
const response = await fetch('/api/assessments/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic: 'Photosynthesis',
    difficulty_level: 'medium',
    question_count: 10,
    save_as_draft: true
  })
})

const data = await response.json()
console.log('Generated quiz:', data.quiz)
```

### Topic Suggestions
```typescript
const response = await fetch('/api/assessments/generate')
const data = await response.json()
console.log('Suggested topics:', data.topics)
```

### Quality Validation
```typescript
import { validateQuizQuality } from '@/lib/openai'

const quality = validateQuizQuality(generatedQuiz)
console.log('Quality score:', quality.score)
console.log('Issues:', quality.issues)
console.log('Suggestions:', quality.suggestions)
```

## Component Usage

### QuizGenerator Component
```tsx
import { QuizGenerator } from '@/components/quiz/quiz-generator'

function TeacherDashboard() {
  return (
    <QuizGenerator
      classId="class-uuid"
      onQuizGenerated={(quiz) => {
        console.log('Quiz generated:', quiz)
      }}
      onSaveAsDraft={(quiz) => {
        console.log('Saved as draft:', quiz)
      }}
    />
  )
}
```

## Quality Metrics

### Question Quality Scoring
The system evaluates generated questions on multiple criteria:

#### Content Quality (40%)
- **Clarity**: Question is clear and unambiguous
- **Accuracy**: Information is factually correct
- **Educational Value**: Promotes learning and understanding

#### Structure Quality (30%)
- **Answer Balance**: Plausible distractors
- **Explanation Quality**: Clear, educational explanations
- **Format Compliance**: Proper JSON structure

#### Variety (20%)
- **Question Types**: Different cognitive levels
- **Topic Coverage**: Comprehensive subject coverage
- **Difficulty Range**: Appropriate complexity

#### Technical Quality (10%)
- **Length**: Appropriate question and answer length
- **Grammar**: Proper language usage
- **Formatting**: Consistent structure

### Quality Thresholds
- **90-100**: Excellent quality, ready for use
- **80-89**: Good quality, minor improvements possible
- **70-79**: Acceptable quality, some improvements needed
- **<70**: Poor quality, regeneration recommended

## Configuration

### Environment Variables
```bash
# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key

# Quiz Generation Settings
QUIZ_GENERATION_MAX_QUESTIONS=20
QUIZ_GENERATION_DEFAULT_DIFFICULTY=medium
QUIZ_GENERATION_TIMEOUT=30000
```

### OpenAI Model Settings
- **Primary Model**: GPT-4 for best quality
- **Fallback Model**: GPT-3.5-turbo for cost efficiency
- **Temperature**: 0.7 for balanced creativity
- **Max Tokens**: 4000 for comprehensive responses

## Monitoring and Analytics

### Usage Tracking
- **Generation Requests**: Number of quizzes generated
- **Quality Scores**: Average question quality
- **Teacher Adoption**: Usage by teacher accounts
- **Subject Distribution**: Popular topics and subjects

### Performance Metrics
- **Response Time**: Average generation time
- **Success Rate**: Percentage of successful generations
- **Error Types**: Common error categories
- **User Satisfaction**: Quality rating feedback

## Troubleshooting

### Common Issues

#### 1. Poor Question Quality
**Symptoms**: Vague questions, unclear answers, incorrect information
**Solutions**:
- Check topic specificity
- Adjust difficulty level
- Review OpenAI prompts
- Enable quality validation

#### 2. API Rate Limits
**Symptoms**: 429 errors, slow responses
**Solutions**:
- Implement rate limiting
- Add retry logic
- Use fallback models
- Optimize prompt efficiency

#### 3. Invalid JSON Responses
**Symptoms**: Parsing errors, malformed data
**Solutions**:
- Strengthen JSON format requirements
- Add response validation
- Implement retry mechanisms
- Use structured outputs

#### 4. Cost Management
**Symptoms**: High API costs, budget concerns
**Solutions**:
- Implement usage limits
- Optimize prompt efficiency
- Cache responses when appropriate
- Monitor token usage

### Debug Mode
Enable debug logging for detailed information:
```typescript
// In lib/openai.ts
const DEBUG = process.env.NODE_ENV === 'development'

if (DEBUG) {
  console.log('OpenAI Request:', request)
  console.log('OpenAI Response:', response)
}
```

## Future Enhancements

### Planned Features
1. **Adaptive Difficulty**: Automatically adjust based on student performance
2. **Multilingual Support**: Generate questions in multiple languages
3. **Custom Templates**: Teacher-specific question styles
4. **Collaborative Generation**: Multiple teachers contributing to quiz banks
5. **Performance Analytics**: Track question effectiveness

### Advanced AI Features
1. **Image Integration**: Generate questions with visual content
2. **Scenario-Based Questions**: Complex problem-solving scenarios
3. **Adaptive Testing**: Dynamic question selection based on responses
4. **Learning Paths**: Personalized quiz sequences
5. **Automated Grading**: Open-ended question evaluation

## Best Practices

### For Teachers
1. **Specific Topics**: Use clear, specific topic descriptions
2. **Review Questions**: Always review generated content
3. **Mix Difficulty**: Include varied difficulty levels
4. **Update Regularly**: Refresh question banks periodically
5. **Student Feedback**: Gather feedback on question quality

### For Developers
1. **Error Handling**: Implement comprehensive error handling
2. **Validation**: Validate all inputs and outputs
3. **Rate Limiting**: Protect against API abuse
4. **Monitoring**: Track usage and performance
5. **Testing**: Test with various topics and difficulties

### For Administrators
1. **Cost Monitoring**: Track OpenAI API usage and costs
2. **Quality Assurance**: Implement quality review processes
3. **User Training**: Provide proper training and documentation
4. **Feedback Loops**: Collect and act on user feedback
5. **Regular Updates**: Keep prompts and models updated

## Security Considerations

### Data Privacy
- **No Personal Data**: Avoid including student information in prompts
- **Content Filtering**: Filter inappropriate or sensitive content
- **Access Control**: Restrict API access to authorized users
- **Audit Logging**: Track all generation requests

### Content Safety
- **Bias Prevention**: Regular review for biased content
- **Accuracy Verification**: Fact-checking processes
- **Age Appropriateness**: Content suitable for educational settings
- **Cultural Sensitivity**: Consider diverse perspectives

## Support and Maintenance

### Regular Maintenance
1. **Prompt Updates**: Regularly update and improve prompts
2. **Model Evaluation**: Test new OpenAI models as available
3. **Quality Monitoring**: Track quality metrics over time
4. **User Feedback**: Implement feedback collection systems
5. **Performance Optimization**: Continuously improve response times

### Support Resources
- **Documentation**: Comprehensive user and developer guides
- **Error Messages**: Clear, actionable error information
- **Help System**: Built-in help and tutorials
- **Community Forum**: Teacher collaboration and support
- **Technical Support**: Dedicated support team

For detailed implementation guides and API documentation, see the other documentation files in the `documentation/` directory.