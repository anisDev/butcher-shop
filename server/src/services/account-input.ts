import { parsePhoneNumberFromString } from 'libphonenumber-js'
import { z } from 'zod'
import { MAX_PASSWORD_BYTES } from './password.ts'

const MIN_PASSWORD_LENGTH = 12

// Un même caractère accentué peut être codé de deux façons selon le clavier : en choisir une seule.
const typedPassword = z.string('Indiquez votre mot de passe.').normalize('NFC')

const email = z
  .string('Indiquez votre adresse e-mail.')
  .trim()
  .toLowerCase() // USR-8
  .max(254, 'Cette adresse e-mail est trop longue.')
  .pipe(z.email('Cette adresse e-mail est incorrecte.'))

const password = typedPassword
  .refine((value) => [...value].length >= MIN_PASSWORD_LENGTH, 'Choisissez au moins 12 caractères.')
  .refine((value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES, 'Ce mot de passe est trop long.')

const fullName = z
  .string('Indiquez votre nom.')
  .trim()
  .min(1, 'Indiquez votre nom.')
  .max(100, 'Ce nom est trop long.')
  .regex(/^\P{Cc}*$/u, 'Ce nom contient un caractère interdit.')

/** Numéro français ou international, enregistré au format +33… */
const phone = z.string('Indiquez votre téléphone.').transform((value, context) => {
  const number = parsePhoneNumberFromString(value.trim(), { defaultCountry: 'FR', extract: false })
  if (number?.isValid() && !number.ext) return number.number as string
  context.addIssue({ code: 'custom', message: 'Ce numéro de téléphone est incorrect.' })
  return z.NEVER
})

// Un champ inconnu, comme « role », est ignoré (USR-6).
export const registrationInput = z.object({ email, password, fullName, phone })
export const loginInput = z.object({ email, password: typedPassword.min(1, 'Indiquez votre mot de passe.') })
export const adminInput = z.object({ email, password, fullName })
