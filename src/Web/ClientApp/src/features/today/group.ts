import { TaskKind, TaskUrgency, type TodayTask } from '@/web-api-client'

/** How many contracts waiting on their dues make one catch-up card instead of a card each. */
export const catchUpFrom = 3

/**
 * A line on Today: one task; several of the same kind, as one card with a row each; or the
 * contracts waiting on their dues, asked together on one screen.
 */
export type TodayItem =
  | { kind: 'task'; task: TodayTask }
  | { kind: 'group'; taskKind: TaskKind; urgency: TaskUrgency; tasks: TodayTask[] }
  | { kind: 'dues'; tasks: TodayTask[] }

/**
 * The tasks as Today lists them. Every requested cheque, late or not, comes first as one card.
 * Tasks of the same kind and urgency read as one card, where the
 * first of them stood, so nine cheques to request are one job with nine rows, not nine cards.
 * Many contracts waiting on their dues (a backlog, since the day was never recorded) read as one
 * catch-up card.
 */
export function groupTasks(tasks: TodayTask[]): TodayItem[] {
  // Every cheque already requested is one job, followed up together and first, late or not.
  const isCheque = (t: TodayTask) => t.kind === TaskKind.ChequeOverdue || t.kind === TaskKind.ChequeWaiting
  const key = (t: TodayTask) => (isCheque(t) ? 'cheques' : `${t.urgency}|${t.kind}`)
  const byKey = new Map<string, TodayTask[]>()
  for (const t of tasks) byKey.set(key(t), [...(byKey.get(key(t)) ?? []), t])

  const items: TodayItem[] = []
  const cheques = byKey.get('cheques')
  if (cheques)
    items.push({
      kind: 'group',
      taskKind: TaskKind.ChequeOverdue,
      urgency: TaskUrgency.Now,
      tasks: [...cheques].sort((a, b) => (b.days ?? 0) - (a.days ?? 0)),
    })
  for (const task of tasks) {
    if (isCheque(task)) continue
    const same = byKey.get(key(task))!
    if (same.length === 1) items.push({ kind: 'task', task })
    else if (task !== same[0]) continue
    else if (task.kind === TaskKind.RecordFunds && same.length >= catchUpFrom) items.push({ kind: 'dues', tasks: same })
    else items.push({ kind: 'group', taskKind: task.kind, urgency: task.urgency, tasks: same })
  }
  return items
}

/** How many of an item's cheques are past the allowed days. */
export const lateIn = (item: TodayItem) => tasksOf(item).filter((t) => t.kind === TaskKind.ChequeOverdue).length

export const urgencyOf = (item: TodayItem) =>
  item.kind === 'task' ? item.task.urgency : item.kind === 'group' ? item.urgency : TaskUrgency.Now

/** The tasks an item stands for. */
export const tasksOf = (item: TodayItem) => (item.kind === 'task' ? [item.task] : item.tasks)

/** What the item's tasks add up to, when they have amounts. */
export const totalOf = (item: TodayItem) => {
  const amounts = tasksOf(item).map((t) => t.amount).filter((a): a is number => a != null)
  return amounts.length ? amounts.reduce((a, b) => a + b, 0) : undefined
}
