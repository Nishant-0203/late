import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Flag, Grid3x3 } from 'lucide-react';
import { useExamStore } from '@store/examStore';
import { useUIStore } from '@store/uiStore';
import { useFullscreen } from '@hooks/useFullscreen';
import { useTabSwitch } from '@hooks/useTabSwitch';
import { useExamSecurity } from '@hooks/useExamSecurity';
import { attemptService } from '@services/attempt.service';
import Question from '@components/exam/Question';
import Timer from '@components/exam/Timer';
import WarningModal from '@components/exam/WarningModal';
import SubmitModal from '@components/exam/SubmitModal';
import Loader from '@components/common/Loader';

export default function ExamAttempt() {
  const { examId } = useParams();
  const navigate = useNavigate();
  
  const {
    currentAttempt,
    currentExam,
    questions,
    currentQuestionIndex,
    answers,
    timeRemaining,
    violations,
    startAttempt,
    goToQuestion,
    nextQuestion,
    previousQuestion,
    saveAnswer,
    updateTime,
    addViolation,
    clearExam,
    getAnsweredCount,
  } = useExamStore();

  const { showNotification } = useUIStore();

  const [loading, setLoading] = useState(true);
  const [showWarning, setShowWarning] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [currentViolation, setCurrentViolation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Enable security features
  const { isFullscreen } = useFullscreen(true);
  useExamSecurity(true);

  // Handle tab switching / violations
  const handleViolation = useCallback(
    (violation) => {
      addViolation(violation);
      setCurrentViolation(violation);
      setShowWarning(true);

      // Auto-submit on 3rd violation
      if (violation.count >= 3) {
        setTimeout(() => {
          handleAutoSubmit();
        }, 2000);
      }

      // Report to backend
      if (currentAttempt) {
        attemptService.reportViolation(currentAttempt._id, violation.type).catch(console.error);
      }
    },
    [currentAttempt, addViolation]
  );

  useTabSwitch(handleViolation, !!currentAttempt);

  // Check fullscreen exit
  useEffect(() => {
    // Only check fullscreen violations after exam is loaded
    if (currentAttempt && !loading && !isFullscreen) {
      handleViolation({
        count: violations.length + 1,
        type: 'FULLSCREEN_EXIT',
        timestamp: new Date().toISOString(),
      });
    }
  }, [isFullscreen, currentAttempt, violations.length, handleViolation, loading]);

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    if (!currentAttempt || loading) return;

    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input field
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' && currentQuestionIndex < questions.length - 1) {
        e.preventDefault();
        nextQuestion();
      } else if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
        e.preventDefault();
        previousQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentAttempt, loading, currentQuestionIndex, questions.length, nextQuestion, previousQuestion]);

  // Load exam on mount
  useEffect(() => {
    loadExam();
    
    // Cleanup on unmount
    return () => {
      clearExam();
    };
  }, [examId]);

  // Timer countdown
  useEffect(() => {
    if (!currentAttempt || timeRemaining <= 0) return;

    const interval = setInterval(() => {
      updateTime(timeRemaining - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentAttempt, timeRemaining, updateTime]);

  // Load exam
  const loadExam = async () => {
    try {
      setLoading(true);
      const response = await attemptService.startAttempt(examId);
      
      if (response.success) {
        const { attempt, exam, questions: examQuestions } = response.data;
        startAttempt(attempt, exam, examQuestions);
        showNotification('success', 'Exam started successfully');
      }
    } catch (error) {
      // Check if there's an existing in-progress attempt
      if (error?.attemptId) {
        const attemptId = error.attemptId;
        try {
          // Resume the existing attempt
          const resumeResponse = await attemptService.resumeAttempt(attemptId);
          if (resumeResponse && resumeResponse.success && resumeResponse.data) {
            const { attempt, exam, questions: examQuestions, timeRemaining: resumedTime } = resumeResponse.data;
            startAttempt(attempt, exam, examQuestions, resumedTime);
            showNotification('info', 'Resumed your in-progress exam');
          } else {
            throw new Error('Invalid resume response');
          }
        } catch (resumeError) {
          console.error('Resume error:', resumeError);
          showNotification('error', resumeError?.message || 'Failed to resume exam');
          navigate('/exams');
        }
      } else {
        console.error('Start exam error:', error);
        showNotification('error', error?.message || 'Failed to start exam');
        navigate('/exams');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle answer selection
  const handleAnswerSelect = async (answer) => {
    const currentQuestion = questions[currentQuestionIndex];
    const questionId = String(currentQuestion._id);
    
    saveAnswer(questionId, answer);

    // Submit answer to backend
    try {
      await attemptService.submitAnswer(currentAttempt._id, questionId, answer);
      // Visual feedback for successful save
      if (answer) {
        showNotification('success', `Answer ${answer} saved!`, 1000);
      }
    } catch (error) {
      console.error('Failed to save answer:', error);
      showNotification('error', 'Failed to save answer. Please try again.');
    }
  };

  // Handle time up
  const handleTimeUp = () => {
    showNotification('warning', 'Time is up! Submitting exam...');
    handleSubmit();
  };

  // Handle manual submit
  const handleSubmitClick = () => {
    setShowSubmit(true);
  };

  // Handle auto-submit (violations)
  const handleAutoSubmit = async () => {
    showNotification('error', 'Maximum violations reached. Auto-submitting exam...');
    await handleSubmit();
  };

  // Submit exam
  const handleSubmit = async () => {
    if (submitting) return;

    try {
      setSubmitting(true);
      const response = await attemptService.submitExam(currentAttempt._id);
      
      if (response.success) {
        showNotification('success', 'Exam submitted successfully!');
        navigate(`/result/${currentAttempt._id}`);
      }
    } catch (error) {
      showNotification('error', error.message || 'Failed to submit exam');
    } finally {
      setSubmitting(false);
      setShowSubmit(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Preparing exam environment..." />;
  }

  if (!currentExam || !questions.length) {
    return null;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = getAnsweredCount();
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="fixed inset-0 bg-dark-950 z-50">
      {/* Header */}
      <div className="bg-dark-900 border-b border-dark-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">{currentExam.title}</h1>
            <p className="text-dark-500 text-sm">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Timer timeLeft={timeRemaining} onTimeUp={handleTimeUp} />
            <button
              onClick={handleSubmitClick}
              className={`px-6 py-2.5 font-medium rounded-lg transition-all flex items-center space-x-2 ${
                answeredCount === questions.length
                  ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20 animate-pulse'
                  : 'bg-primary-600 hover:bg-primary-700 text-white'
              }`}
            >
              <Flag className="w-4 h-4" />
              <span>{answeredCount === questions.length ? 'Submit Exam' : 'Submit'}</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-dark-500">
              💡 Arrow keys: Navigate | A/B/C/D: Select answer
            </span>
            <span className={`text-xs font-medium ${
              answeredCount === questions.length ? 'text-green-400' : 'text-dark-500'
            }`}>
              {answeredCount === questions.length ? '✓ All questions answered!' : `Progress: ${Math.round((answeredCount / questions.length) * 100)}%`}
            </span>
          </div>
          <div className="w-full bg-dark-800 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                answeredCount === questions.length ? 'bg-green-500' : 'bg-primary-600'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-120px)]">
        {/* Question Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">
            <Question
              key={currentQuestion._id}
              question={currentQuestion}
              selectedAnswer={answers[String(currentQuestion._id)]}
              onAnswerSelect={handleAnswerSelect}
              questionNumber={currentQuestionIndex + 1}
            />

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={previousQuestion}
                disabled={currentQuestionIndex === 0}
                className="px-6 py-3 bg-dark-800 hover:bg-dark-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg flex items-center space-x-2"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Previous</span>
              </button>
              
              <div className="text-center">
                <span className="text-dark-500 text-sm block">
                  {answeredCount} / {questions.length} answered
                </span>
                <div className="mt-1">
                  <span className={`text-xs font-medium ${
                    answeredCount === questions.length ? 'text-green-400' : 'text-yellow-400'
                  }`}>
                    {answeredCount === questions.length ? '✓ All answered!' : `${questions.length - answeredCount} remaining`}
                  </span>
                </div>
              </div>

              <button
                onClick={nextQuestion}
                disabled={currentQuestionIndex === questions.length - 1}
                className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg flex items-center space-x-2"
              >
                <span>Next</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Question Palette */}
        <div className="w-80 bg-dark-900 border-l border-dark-800 overflow-y-auto p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Grid3x3 className="w-5 h-5 text-dark-500" />
            <h3 className="text-white font-semibold">Question Palette</h3>
          </div>
          
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, index) => {
              const questionId = String(q._id);
              const isAnswered = answers[questionId] !== undefined && answers[questionId] !== null;
              
              return (
                <button
                  key={questionId}
                  onClick={() => goToQuestion(index)}
                  className={`aspect-square rounded-lg border-2 font-medium text-sm transition-all ${
                    index === currentQuestionIndex
                      ? 'bg-primary-600 border-primary-500 text-white'
                      : isAnswered
                      ? 'bg-green-500/20 border-green-500/30 text-green-400 hover:bg-green-500/30'
                      : 'bg-dark-800 border-dark-700 text-dark-400 hover:border-dark-600'
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-6 space-y-2 text-sm">
            <LegendItem color="bg-green-500/20 border-green-500/30" label="Answered" count={answeredCount} />
            <LegendItem color="bg-dark-800 border-dark-700" label="Not Answered" count={questions.length - answeredCount} />
            <LegendItem color="bg-primary-600 border-primary-500" label="Current" count={1} />
          </div>
        </div>
      </div>

      {/* Modals */}
      <WarningModal
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
        violation={currentViolation}
        remainingAttempts={Math.max(0, 3 - violations.length)}
      />

      <SubmitModal
        isOpen={showSubmit}
        onClose={() => setShowSubmit(false)}
        onConfirm={handleSubmit}
        answeredCount={answeredCount}
        totalQuestions={questions.length}
      />

      {/* Submitting Loader */}
      {submitting && <Loader fullScreen message="Submitting your exam..." />}
    </div>
  );
}

function LegendItem({ color, label, count }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <div className={`w-4 h-4 rounded border-2 ${color}`} />
        <span className="text-dark-400">{label}</span>
      </div>
      <span className="text-white font-medium">{count}</span>
    </div>
  );
}
