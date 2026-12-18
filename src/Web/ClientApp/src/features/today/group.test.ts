import { describe, expect, it } from 'vitest'
import { TaskKind, TaskUrgency, type TodayTask } from '@/web-api-client'
import { groupTasks, lateIn, totalOf, urgencyOf } from './group'

const task = (kind: TaskKind, contractNumber?: string, urgency = TaskUrgency.Now, amount?: number) =>
  ({ kind, urgency, contractNumber, siteId: contractNumber ?? kind, count: 2, amount }) as TodayTask

describe('groupTasks', () => {
  it('keeps a task of its own kind as a card of its own', () => {
    const items = groupTasks([task(TaskKind.ConfirmHandover), task(TaskKind.RequestCheque)])
    expect(items.map((i) => i.kind)).toEqual(['task', 'task'])
  })

  it('puts tasks of one kind in one card, where the first stood, with their total', () => {
    const items = groupTasks([
      task(TaskKind.ChequeOverdue),
      task(TaskKind.RequestCheque, 'a', TaskUrgency.Now, 100),
      task(TaskKind.ConfirmHandover),
      task(TaskKind.RequestCheque, 'b', TaskUrgency.Now, 50),
    ])
    expect(items.map((i) => i.kind)).toEqual(['group', 'group', 'task'])
    expect(items[1].kind === 'group' && items[1].tasks).toHaveLength(2)
    expect(totalOf(items[1])).toBe(150)
  })

  it('puts every requested cheque in one card at the top, longest wait first', () => {
    const late = { ...task(TaskKind.ChequeOverdue, 'late'), days: 50 } as TodayTask
    const waiting = { ...task(TaskKind.ChequeWaiting, 'w', TaskUrgency.Waiting), days: 10 } as TodayTask
    const items = groupTasks([task(TaskKind.RequestCheque), waiting, late])
    expect(items.map((i) => i.kind)).toEqual(['group', 'task'])
    const cheques = items[0]
    expect(cheques.kind === 'group' && cheques.tasks.map((t) => t.contractNumber)).toEqual(['late', 'w'])
    expect(urgencyOf(cheques)).toBe(TaskUrgency.Now)
    expect(lateIn(cheques)).toBe(1)
  })

  it('does not mix urgencies in one card', () => {
    const items = groupTasks([task(TaskKind.MissingInvoice, 'a', TaskUrgency.Soon), task(TaskKind.EpoxyQuantity, 'b')])
    expect(items).toHaveLength(2)
  })

  it('folds many contracts waiting on their dues into the catch-up card', () => {
    const items = groupTasks([
      task(TaskKind.ChequeOverdue),
      task(TaskKind.RecordFunds, '53'),
      task(TaskKind.RecordFunds, '54'),
      task(TaskKind.RecordFunds, '91'),
      task(TaskKind.ChequeWaiting, undefined, TaskUrgency.Waiting),
    ])
    expect(items.map((i) => i.kind)).toEqual(['group', 'dues'])
    expect(items.filter((i) => urgencyOf(i) === TaskUrgency.Now)).toHaveLength(2)
  })
})
