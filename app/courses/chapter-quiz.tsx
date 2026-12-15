"use client"

import { useEffect, useRef, useState } from "react"
import type { QuizItem } from "./java-chapters"
import styles from "./java-prep.module.css"

async function playCue(correct: boolean) {
  let audio: AudioContext | undefined
  try {
    audio = new AudioContext()
    await audio.resume()
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const now = audio.currentTime
    tone.frequency.setValueAtTime(correct ? 480 : 310, now)
    tone.frequency.setValueAtTime(correct ? 660 : 240, now + 0.09)
    volume.gain.setValueAtTime(0.001, now)
    volume.gain.exponentialRampToValueAtTime(0.055, now + 0.015)
    volume.gain.exponentialRampToValueAtTime(0.001, now + 0.23)
    tone.connect(volume).connect(audio.destination)
    const context = audio
    tone.onended = () => { void context.close().catch(() => {}) }
    tone.start(now)
    tone.stop(now + 0.24)
  } catch {
    if (audio && audio.state !== "closed") void audio.close().catch(() => {})
  }
}

type Attempt = { choices: number[]; step: number }

function progressKey(id: string, items: QuizItem[]) {
  let version = 2166136261
  for (const char of JSON.stringify(items)) version = Math.imul(version ^ char.charCodeAt(0), 16777619)
  return `deepprep:quiz:${id}:${(version >>> 0).toString(36)}`
}

function readProgress(key: string, items: QuizItem[]): Attempt {
  const empty = { choices: [], step: 0 }
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as Attempt | null
    if (!saved || !Array.isArray(saved.choices) || saved.choices.length > items.length) return empty
    if (!saved.choices.every((choice, position) => Number.isInteger(choice) && items[position].options[choice] !== undefined)) return empty
    if (!Number.isInteger(saved.step) || saved.step < 0 || saved.step > saved.choices.length) return empty
    return saved
  } catch {
    return empty
  }
}

export default function ChapterQuiz({ quizId, items }: { quizId: string; items: QuizItem[] }) {
  const key = progressKey(quizId, items)
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [sound, setSound] = useState(true)
  const [canSave, setCanSave] = useState(true)
  const heading = useRef<HTMLHeadingElement>(null)
  const step = attempt?.step

  useEffect(() => {
    if (step !== undefined) heading.current?.focus()
  }, [step])

  function save(next: Attempt) {
    setAttempt(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      setCanSave(false)
    }
  }

  if (!attempt) return <button className={styles.quizButton} onClick={() => {
    const saved = readProgress(key, items)
    setAttempt(saved)
    setSelected(saved.choices[saved.step] ?? null)
  }}>{items.length === 1 ? "Try this question" : `Start quiz · ${items.length} questions`}</button>

  const current = attempt.step
  const item = items[current]
  const submitted = attempt.choices[current] !== undefined
  const correct = submitted && attempt.choices[current] === item?.correct
  return <div className={styles.quizCard} key={current}>
    {item ? <>
      <div className={styles.quizTop}>
        <small>Question {current + 1} of {items.length}</small>
        <button type="button" aria-label="Quiz sounds" aria-pressed={sound} onClick={() => setSound(!sound)}>Sound {sound ? "on" : "off"}</button>
      </div>
      <progress value={attempt.choices.length} max={items.length} aria-label="Questions submitted" />
      <h3 ref={heading} tabIndex={-1}>{item.prompt}</h3>
      <form onSubmit={event => {
        event.preventDefault()
        if (submitted || selected === null) return
        if (sound) void playCue(selected === item.correct)
        save({ ...attempt, choices: [...attempt.choices, selected] })
      }}>
        <fieldset disabled={submitted} aria-label={item.prompt} className={styles.choices}>
          {item.options.map((option, index) =>
            <label key={option} data-selected={!submitted && selected === index}
              data-result={submitted ? index === item.correct ? "correct" : selected === index ? "incorrect" : undefined : undefined}>
              <input type="radio" name="answer" checked={selected === index} onChange={() => setSelected(index)} />{option}
            </label>
          )}
        </fieldset>
        {!submitted && <button className={styles.quizButton} disabled={selected === null}>Submit answer</button>}
      </form>
      {submitted && <>
        <p role="status" className={styles.feedback}>
          <b>{correct ? "Correct." : "Correct answer: " + item.options[item.correct] + "."}</b> {item.explanation}
        </p>
        <button className={styles.quizButton} onClick={() => {
          setSelected(null)
          save({ ...attempt, step: current + 1 })
        }}>{current + 1 === items.length ? "See score" : "Next question →"}</button>
      </>}
    </> : <>
      <h3 ref={heading} tabIndex={-1}>Quiz complete</h3>
      <p>Score: {attempt.choices.filter((choice, position) => choice === items[position].correct).length} / {items.length}</p>
      <button className={styles.quizButton} onClick={() => { setSelected(null); save({ choices: [], step: 0 }) }}>Try again</button>
    </>}
    {!canSave && <small>Progress will last until you leave this page.</small>}
  </div>
}
