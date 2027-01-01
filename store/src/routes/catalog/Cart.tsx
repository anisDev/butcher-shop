import type { Ref } from 'react'
import type { CartLine } from '../../lib/cart'
import { formatPrice, formatWeight } from '../../lib/format'

type Props = {
  ref: Ref<HTMLElement>
  lines: CartLine[]
  confirmed: boolean
  onChange: (variantId: number, grams: number) => void
  onRemove: (variantId: number) => void
  onConfirm: () => void
}

function problemLabel(line: CartLine) {
  switch (line.problem) {
    case null:
      return null
    case 'removed':
      return "Cette viande n'est plus vendue."
    case 'out':
      return 'Cette viande est épuisée.'
    case 'tooHeavy':
      return `Il ne reste que ${formatWeight(line.maxGrams)}.`
  }
}

export function Cart({ ref, lines, confirmed, onChange, onRemove, onConfirm }: Props) {
  const total = lines.reduce((sum, line) => sum + (line.problem === null ? line.priceCents : 0), 0)
  const isBlocked = lines.some((line) => line.problem !== null)

  return (
    <section className="cart" id="panier" aria-labelledby="cart-title" ref={ref} tabIndex={-1}>
      <h2 id="cart-title">Votre commande</h2>

      {lines.length === 0 ? (
        <p role="status">
          {confirmed
            ? "Commande simulée : ce site est une démonstration, rien n'a été envoyé."
            : 'Ajoutez un morceau pour commencer.'}
        </p>
      ) : (
        <>
          <ul>
            {lines.map((line) => (
              <li key={line.variantId}>
                <div>
                  <strong>{line.name}</strong>
                  <span>{formatWeight(line.grams)}</span>
                  {line.problem !== null && <span className="problem">{problemLabel(line)}</span>}
                </div>
                <div>
                  {line.problem === null && <span>{formatPrice(line.priceCents)}</span>}
                  {line.problem === 'tooHeavy' && (
                    <button
                      type="button"
                      aria-label={`Prendre ${formatWeight(line.maxGrams)} : ${line.name}`}
                      onClick={() => onChange(line.variantId, line.maxGrams)}
                    >
                      Prendre {formatWeight(line.maxGrams)}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Retirer ${line.name} de la commande`}
                    onClick={() => onRemove(line.variantId)}
                  >
                    Retirer
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="total">
            Total <strong>{formatPrice(total)}</strong>
          </p>
          {isBlocked && (
            <p className="problem" id="cart-blocked">
              Corrigez ou retirez les viandes signalées pour commander.
            </p>
          )}
          <button
            type="button"
            className="primary"
            aria-disabled={isBlocked}
            aria-describedby={isBlocked ? 'cart-blocked' : undefined}
            onClick={() => !isBlocked && onConfirm()}
          >
            Commander
          </button>
        </>
      )}
    </section>
  )
}
