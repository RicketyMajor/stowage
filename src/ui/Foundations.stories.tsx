import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLayoutEffect, useRef } from 'react'
import { contrastPairs, contrastRatio, parseOklch, type ContrastPair } from './contrast'

const meta = { title: 'Foundations' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

function Pair({ fg, bg, min }: ContrastPair) {
  const sample = useRef<HTMLSpanElement>(null)
  const ratio = useRef<HTMLElement>(null)
  // 3:1 pairs are edges, rings and marks, never text: shown as a filled bar so axe doesn't hold them to 4.5:1.
  const isMark = min === 3
  // Measured from computed colors after every render, so it follows the theme toolbar.
  useLayoutEffect(() => {
    const box = sample.current?.parentElement
    if (!sample.current || !box || !ratio.current) return
    const own = getComputedStyle(sample.current)
    const value = contrastRatio(
      parseOklch(isMark ? own.backgroundColor : own.color),
      parseOklch(getComputedStyle(box).backgroundColor),
    )
    ratio.current.textContent = `${value.toFixed(2)}:1 ${value >= min ? 'pass' : 'FAIL'}`
  })
  return (
    <>
      <span>
        {fg} on {bg} (min {min}:1)
      </span>
      <span style={{ background: `var(${bg})`, padding: 'var(--space-1-5) var(--space-3)' }}>
        <span
          ref={sample}
          style={
            isMark
              ? {
                  display: 'block',
                  inlineSize: 'var(--space-8)',
                  blockSize: 'var(--space-3)',
                  background: `var(${fg})`,
                }
              : { color: `var(${fg})`, fontWeight: 'var(--weight-medium)' }
          }
        >
          {isMark ? null : 'Aa 123'}
        </span>
      </span>
      <strong ref={ratio} />
    </>
  )
}

export const Colors: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'auto auto auto',
        justifyContent: 'start',
        alignItems: 'center',
        gap: 'var(--space-1) var(--space-4)',
      }}
    >
      {contrastPairs.map((pair) => (
        <Pair key={`${pair.fg} ${pair.bg}`} {...pair} />
      ))}
    </div>
  ),
}

const type = [
  { token: '--text-display', family: '--font-label', weight: '--weight-bold', sample: 'Products' },
  {
    token: '--text-xl',
    family: '--font-label',
    weight: '--weight-bold',
    sample: 'Stock movements',
  },
  {
    token: '--text-base',
    family: '--font-ui',
    weight: '--weight-regular',
    sample: 'Canned tuna 170 g ×48',
  },
  { token: '--text-md', family: '--font-ui', weight: '--weight-medium', sample: 'New product' },
  {
    token: '--text-sm',
    family: '--font-ui',
    weight: '--weight-regular',
    sample: 'Pantry · box · $64.000',
  },
  {
    token: '--text-xs',
    family: '--font-label',
    weight: '--weight-semibold',
    sample: 'BELOW MIN',
    caps: true,
  },
]

export const Typography: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
      {type.map(({ token, family, weight, sample, caps }) => (
        <div key={token} style={{ display: 'grid', gap: 'var(--space-1)' }}>
          <code style={{ color: 'var(--ink-muted)', fontSize: 'var(--text-sm)' }}>
            {token} · {family} · {weight}
          </code>
          <span
            style={{
              fontSize: `var(${token})`,
              fontFamily: `var(${family})`,
              fontWeight: `var(${weight})`,
              letterSpacing: caps ? 'var(--tracking-label)' : undefined,
              lineHeight: 'var(--leading-ui)',
            }}
          >
            {sample}
          </span>
        </div>
      ))}
    </div>
  ),
}

const spaces = ['0-5', '1', '1-5', '2', '2-5', '3', '3-5', '4', '5', '6', '7', '8', '10', '12']

export const Spacing: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      {spaces.map((step) => (
        <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <code style={{ inlineSize: '7rem', fontSize: 'var(--text-sm)' }}>--space-{step}</code>
          <span
            style={{
              inlineSize: `var(--space-${step})`,
              blockSize: 'var(--space-3)',
              background: 'var(--brand)',
            }}
          />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginBlockStart: 'var(--space-4)' }}>
        <span
          style={{
            inlineSize: 'var(--control-height)',
            blockSize: 'var(--control-height)',
            border: '1px solid var(--edge)',
            borderRadius: 'var(--radius)',
          }}
        />
        <code style={{ fontSize: 'var(--text-sm)' }}>--control-height · --radius · --edge</code>
      </div>
    </div>
  ),
}
