/**
 * QuestionEditor — Controlled form block for editing one custom question.
 * PROPS: { index, value, errors, onChange, onRemove, canRemove }
 */
import { X } from 'lucide-react'
import styles from './QuestionEditor.module.css'

export default function QuestionEditor({
  index,
  value,
  errors = {},
  onChange,
  onRemove,
  canRemove = true,
}) {
  const { question = '', answers = ['', ''], correctIndex = -1 } = value || {}

  function handleQuestionChange(e) {
    onChange({
      ...value,
      question: e.target.value,
    })
  }

  function handleAnswerTextChange(answerIdx, newText) {
    const nextAnswers = [...answers]
    nextAnswers[answerIdx] = newText

    onChange({
      ...value,
      answers: nextAnswers,
    })
  }

  function handleRadioSelect(answerIdx) {
    onChange({
      ...value,
      correctIndex: answerIdx,
    })
  }

  function handleAddAnswer() {
    if (answers.length >= 4) return
    onChange({
      ...value,
      answers: [...answers, ''],
    })
  }

  function handleRemoveAnswer(answerIdx) {
    if (answers.length <= 2) return
    const nextAnswers = answers.filter((_, idx) => idx !== answerIdx)

    // Options after the removed one move up; removing the correct one clears the choice.
    let nextCorrect = correctIndex
    if (answerIdx === correctIndex) nextCorrect = -1
    else if (answerIdx < correctIndex) nextCorrect = correctIndex - 1

    onChange({
      ...value,
      answers: nextAnswers,
      correctIndex: nextCorrect,
    })
  }

  const questionInputId = `q-text-${index}`
  const questionErrorId = `q-err-${index}`
  const answersErrorId = `ans-err-${index}`
  const correctErrorId = `cor-err-${index}`

  return (
    <fieldset className={styles.fieldset}>
      {/* Only a direct child names the fieldset, so the visible heading is separate. */}
      <legend className={styles.srOnly}>Question {index + 1}</legend>
      <div className={styles.header}>
        <span className={styles.legend} aria-hidden="true">
          Question {index + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className={styles.removeQuestionBtn}
            aria-label={`Remove question ${index + 1}`}
          >
            Remove question
          </button>
        )}
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor={questionInputId} className={styles.label}>
          Question prompt <span className={styles.required}>*</span>
        </label>
        <textarea
          id={questionInputId}
          value={question}
          onChange={handleQuestionChange}
          placeholder="e.g. What is the capital of France?"
          rows={3}
          className={`${styles.textarea} ${errors.question ? styles.inputError : ''}`}
          aria-invalid={Boolean(errors.question)}
          aria-describedby={errors.question ? questionErrorId : undefined}
        />
        {errors.question && (
          <p id={questionErrorId} className={styles.errorText}>
            {errors.question}
          </p>
        )}
      </div>

      <div className={styles.answersSection}>
        <div className={styles.answersHeader}>
          <span className={styles.answersTitle}>
            Answers (2–4 options, choose the correct&nbsp;one)&nbsp;<span className={styles.required}>*</span>
          </span>
        </div>

        {errors.answers && (
          <p id={answersErrorId} className={styles.errorText}>
            {errors.answers}
          </p>
        )}

        {errors.correctAnswer && (
          <p id={correctErrorId} className={styles.errorText}>
            {errors.correctAnswer}
          </p>
        )}

        <div className={styles.answersList}>
          {answers.map((answer, aIdx) => {
            const isCorrect = aIdx === correctIndex
            const answerInputId = `q-${index}-ans-${aIdx}`
            const radioId = `q-${index}-rad-${aIdx}`

            return (
              <div key={aIdx} className={styles.answerRow}>
                <input
                  type="radio"
                  id={radioId}
                  name={`correct-answer-${index}`}
                  value={aIdx}
                  checked={isCorrect}
                  onChange={() => handleRadioSelect(aIdx)}
                  className={styles.radioInput}
                  aria-invalid={errors.correctAnswer ? true : undefined}
                  aria-describedby={errors.correctAnswer ? correctErrorId : undefined}
                  aria-label={`Mark option ${aIdx + 1} as correct answer`}
                />
                <label htmlFor={answerInputId} className={styles.srOnly}>
                  Option {aIdx + 1}
                </label>
                <input
                  type="text"
                  id={answerInputId}
                  value={answer}
                  onChange={(e) => handleAnswerTextChange(aIdx, e.target.value)}
                  placeholder={`Option ${aIdx + 1}`}
                  aria-invalid={errors.answers ? true : undefined}
                  aria-describedby={errors.answers ? answersErrorId : undefined}
                  className={`${styles.answerInput} ${isCorrect ? styles.correctInput : ''}`}
                />
                {answers.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAnswer(aIdx)}
                    className={styles.removeAnswerBtn}
                    aria-label={`Remove option ${aIdx + 1}`}
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                )}
              </div>
            )
          })}

          {/* Last row adds an option, styled like an empty option. */}
          {answers.length < 4 && (
            <button type="button" onClick={handleAddAnswer} className={styles.addOptionRow}>
              <span className={styles.addOptionCircle} aria-hidden="true" />
              Add option
            </button>
          )}
        </div>
      </div>
    </fieldset>
  )
}
