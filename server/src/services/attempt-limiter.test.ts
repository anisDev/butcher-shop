import { expect, test } from 'vitest'
import { createAttemptLimiter } from './attempt-limiter.ts'

test('AUT-10 : refuse un essai de trop, puis accepte quand le plus ancien a expiré', () => {
  let time = 0
  const limiter = createAttemptLimiter(2, 100, () => time)
  expect(limiter.take('a')).not.toBeNull()
  time = 50
  expect(limiter.take('a')).not.toBeNull()
  time = 99
  expect(limiter.take('a')).toBeNull()
  expect(limiter.take('b')).not.toBeNull()
  // Seul l'essai fait à 0 a expiré. Celui refusé à 99 n'a pas été compté.
  time = 100
  expect(limiter.take('a')).not.toBeNull()
  expect(limiter.take('a')).toBeNull()
})

test('un essai annulé ne compte pas', () => {
  const limiter = createAttemptLimiter(1, 100, () => 0)
  const undo = limiter.take('a')!
  undo()
  undo()
  expect(limiter.size()).toBe(0)
  expect(limiter.take('a')).not.toBeNull()
})

test('oublie les clés expirées, pour ne pas remplir la mémoire', () => {
  let time = 0
  const limiter = createAttemptLimiter(5, 100, () => time)
  for (let index = 0; index < 50; index++) limiter.take(`visiteur-${index}`)
  expect(limiter.size()).toBe(50)
  time = 60
  limiter.take('visiteur-0')
  time = 100
  limiter.take('nouveau')
  expect(limiter.size()).toBe(2)
})
