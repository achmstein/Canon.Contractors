import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DateField } from './date-field'
import { NumberField } from './number-field'
import { SuggestField } from './suggest-field'

afterEach(cleanup)

describe('NumberField', () => {
  it('is named by its label and reports the typed number', async () => {
    const onValueChange = vi.fn()
    render(
      <>
        <label htmlFor='months'>Warranty</label>
        <NumberField id='months' min={1} max={240} step={1} value={null} onValueChange={onValueChange} />
      </>
    )
    const input = screen.getByLabelText('Warranty')
    await userEvent.type(input, '24')
    expect(onValueChange).toHaveBeenLastCalledWith(24, expect.anything())
  })

  it('shows the value it is given and keeps read-only values', () => {
    render(
      <>
        <label htmlFor='days'>Days</label>
        <NumberField id='days' readOnly value={30} />
      </>
    )
    const input = screen.getByLabelText('Days') as HTMLInputElement
    expect(input.value).toBe('30')
    expect(input.readOnly).toBe(true)
  })
})

describe('DateField', () => {
  it('is named by aria-labelledby and holds an ISO date', () => {
    render(
      <>
        <span id='l'>Installed on</span>
        <DateField aria-labelledby='l' value='2026-11-20' onValueChange={() => {}} />
      </>
    )
    const group = screen.getByRole('group', { name: 'Installed on' })
    const parts = [...group.querySelectorAll('input')].map((i) => (i as HTMLInputElement).value)
    expect(parts).toEqual(expect.arrayContaining(['2026', '11', '20']))
  })
})

describe('SuggestField', () => {
  function Harness({ onChange }: { onChange: (v: string) => void }) {
    const [value, setValue] = useState('')
    return (
      <>
        <label htmlFor='model'>Model</label>
        <SuggestField
          id='model'
          value={value}
          onValueChange={(v) => {
            setValue(v)
            onChange(v)
          }}
          suggestions={['AQUILION LIGHTNING', 'AQUILION PRIME']}
        />
      </>
    )
  }

  it('keeps free text, and offers the suggestions that match', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    const input = screen.getByRole('combobox', { name: 'Model' })
    await userEvent.type(input, 'prime')
    expect(onChange).toHaveBeenLastCalledWith('prime')
    expect(screen.getByRole('option', { name: 'AQUILION PRIME' })).toBeTruthy()
    expect(screen.queryByRole('option', { name: 'AQUILION LIGHTNING' })).toBeNull()
  })

  it('fills in the suggestion that is picked', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Model' }), 'light')
    await userEvent.click(screen.getByRole('option', { name: 'AQUILION LIGHTNING' }))
    expect(onChange).toHaveBeenLastCalledWith('AQUILION LIGHTNING')
  })
})
