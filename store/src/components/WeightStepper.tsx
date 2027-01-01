import { formatWeight } from '../lib/format'

const STEP_GRAMS = 250

type Props = {
  productName: string
  grams: number
  onChange: (grams: number) => void
}

export function WeightStepper({ productName, grams, onChange }: Props) {
  return (
    <div className="stepper">
      <button
        type="button"
        aria-label={`Retirer 250 g : ${productName}`}
        onClick={() => onChange(grams - STEP_GRAMS)}
      >
        −
      </button>
      <output aria-label={`Poids : ${productName}`}>{formatWeight(grams)}</output>
      <button
        type="button"
        aria-label={`Ajouter 250 g : ${productName}`}
        onClick={() => onChange(grams + STEP_GRAMS)}
      >
        +
      </button>
    </div>
  )
}
