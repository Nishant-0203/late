import { create } from 'zustand';

export const useExamStore = create((set, get) => ({
  // Current exam attempt state
  currentAttempt: null,
  currentExam: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: {},
  timeRemaining: 0,
  violations: [],

  // Set current exam
  setCurrentExam: (exam) => set({ currentExam: exam }),

  // Start exam attempt
  startAttempt: (attempt, exam, questions, initialTimeRemaining = null) => {
    // Convert backend answers array to object format: {questionId: selectedOption}
    const answersMap = {};
    if (attempt.answers && Array.isArray(attempt.answers)) {
      attempt.answers.forEach(ans => {
        if (ans.selectedOption) {
          // Ensure questionId is a string for object key
          const qid = typeof ans.questionId === 'object' ? ans.questionId.toString() : String(ans.questionId);
          answersMap[qid] = ans.selectedOption;
        }
      });
    }

    set({
      currentAttempt: attempt,
      currentExam: exam,
      questions,
      currentQuestionIndex: 0,
      answers: answersMap,
      timeRemaining: initialTimeRemaining !== null ? initialTimeRemaining : exam.duration * 60,
      violations: attempt.violations || [],
    });
  },

  // Navigate questions
  goToQuestion: (index) => set({ currentQuestionIndex: index }),
  nextQuestion: () => {
    const { currentQuestionIndex, questions } = get();
    if (currentQuestionIndex < questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 });
    }
  },
  previousQuestion: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 });
    }
  },

  // Save answer
  saveAnswer: (questionId, answer) => {
    // Ensure questionId is a string for consistent object key usage
    const qid = String(questionId);
    set((state) => ({
      answers: {
        ...state.answers,
        [qid]: answer === null ? undefined : answer, // Use undefined to remove, null might be stored
      },
    }));
  },

  // Update time
  updateTime: (time) => set({ timeRemaining: time }),

  // Add violation
  addViolation: (violation) => {
    set((state) => ({
      violations: [...state.violations, violation],
    }));
  },

  // Clear exam state
  clearExam: () => {
    set({
      currentAttempt: null,
      currentExam: null,
      questions: [],
      currentQuestionIndex: 0,
      answers: {},
      timeRemaining: 0,
      violations: [],
    });
  },

  // Get answered questions count
  getAnsweredCount: () => {
    const answers = get().answers;
    // Count only non-null, non-undefined answers
    return Object.values(answers).filter(answer => answer !== null && answer !== undefined).length;
  },

  // Check if current question is answered
  isCurrentQuestionAnswered: () => {
    const { questions, currentQuestionIndex, answers } = get();
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return false;
    const questionId = String(currentQuestion._id);
    return answers[questionId] !== undefined && answers[questionId] !== null;
  },
}));
