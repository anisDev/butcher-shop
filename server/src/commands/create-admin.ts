import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { getDatabaseUrl } from '../config.ts'
import { createDb } from '../db/client.ts'
import { createSessionRepository } from '../repositories/sessions.ts'
import { createUserRepository } from '../repositories/users.ts'
import { createAccountService } from '../services/accounts.ts'
import { BusinessError } from '../services/errors.ts'

/** Pose les questions dans le terminal. Le mot de passe n'est jamais affiché. */
async function askAdmin() {
  let isHidden = false
  const output = new Writable({
    write(chunk, _, done) {
      if (!isHidden) stdout.write(chunk)
      done()
    },
  })
  const terminal = createInterface({ input: stdin, output, terminal: true })
  // Sans cela, Ctrl+C termine la commande sans rien expliquer.
  const cancellation = new AbortController()
  terminal.once('SIGINT', () => cancellation.abort())
  const ask = (question: string) => terminal.question(question, { signal: cancellation.signal })

  const askHidden = async (question: string) => {
    stdout.write(question)
    isHidden = true
    const answer = await ask('')
    isHidden = false
    stdout.write('\n')
    return answer
  }

  try {
    const fullName = await ask('Nom : ')
    const email = await ask('Adresse e-mail : ')
    const password = await askHidden('Mot de passe (12 caractères minimum, non affiché) : ')
    const confirmation = await askHidden('Mot de passe, une deuxième fois : ')
    if (password !== confirmation) {
      throw new BusinessError('invalid_input', 'Les deux mots de passe sont différents.')
    }
    return { fullName, email, password }
  } finally {
    terminal.close()
  }
}

async function run() {
  // Un mot de passe écrit dans la commande resterait dans l'historique du terminal.
  if (!stdin.isTTY) throw new BusinessError('invalid_input', 'Lancez cette commande dans un terminal.')

  const db = createDb(getDatabaseUrl())
  try {
    const accounts = createAccountService({
      users: createUserRepository(db),
      sessions: createSessionRepository(db),
    })
    const { email } = await accounts.createAdmin(await askAdmin())
    console.log(`Administrateur créé : ${email}`)
  } finally {
    await db.close()
  }
}

try {
  await run()
} catch (error) {
  process.exitCode = 1
  // Ctrl+C et Ctrl+D
  if (error instanceof Error && error.name === 'AbortError') console.error('\nAnnulé.')
  else if (error instanceof BusinessError) {
    console.error([error.message, ...Object.values(error.fields ?? {})].join('\n'))
  } else throw error
}
