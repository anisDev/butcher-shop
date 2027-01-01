import { useRef } from 'react'
import { WEIGHT_STEP_GRAMS } from '../../lib/cart'
import { formatWeight } from '../../lib/format'

/** Poids proposé au premier ajout. */
const FIRST_WEIGHT_GRAMS = 500

type Props = {
  /** Nom de la viande, pour les lecteurs d'écran. */
  name: string
  grams: number
  maxGrams: number
  onChange: (grams: number) => void
}

export function WeightStepper({ name, grams, maxGrams, onChange }: Props) {
  const addRef = useRef<HTMLButtonElement>(null)
  const isEmpty = grams === 0
  const isFull = grams >= maxGrams
  const added = isEmpty ? Math.min(FIRST_WEIGHT_GRAMS, maxGrams) : WEIGHT_STEP_GRAMS

  const decrease = () => {
    // Si le stock a baissé, revenir directement au poids possible.
    const next = Math.min(grams - WEIGHT_STEP_GRAMS, maxGrams)
    onChange(next)
    if (next <= 0) addRef.current?.focus()
  }

  return (
    <div className={isEmpty ? 'stepper stepper-empty' : 'stepper'}>
      {!isEmpty && (
        <>
          <button
            type="button"
            aria-label={`Retirer ${formatWeight(WEIGHT_STEP_GRAMS)} : ${name}`}
            onClick={decrease}
          >
            −
          </button>
          <output aria-label={`Poids : ${name}`}>{formatWeight(grams)}</output>
        </>
      )}
      {/* Le même bouton dans les deux cas, et jamais `disabled` : le clavier reste dessus. */}
      <button
        ref={addRef}
        type="button"
        className={isEmpty ? 'primary' : undefined}
        aria-label={`Ajouter ${formatWeight(added)} : ${name}`}
        aria-disabled={isFull}
        onClick={() => !isFull && onChange(grams + added)}
      >
        {isEmpty ? `Ajouter ${formatWeight(added)}` : '+'}
      </button>
    </div>
  )
}
