export const bookingExample = {
  request: '12月4日の夜に2人で予約したい',
  date: '2026-12-04',
  dateLabel: '12月4日',
  partySize: 2,
  times: ['19:00', '19:30', '20:00'],
  initialTime: '19:00',
}

export const surfaceMessage = {
  version: '1.0',
  createSurface: {
    surfaceId: 'booking',
    catalogId: 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json',
    components: [
      { id: 'root', component: 'Column', children: ['heading', 'time', 'confirm'] },
      { id: 'heading', component: 'Text', text: '12月4日・2人の予約' },
      {
        id: 'time', component: 'ChoicePicker', variant: 'mutuallyExclusive',
        options: bookingExample.times.map(time => ({ label: time, value: time })),
        value: { '@path': '/booking/time' },
      },
      { id: 'confirm_label', component: 'Text', text: '予約内容を確認' },
      {
        id: 'confirm', component: 'Button', child: 'confirm_label',
        action: { event: { name: 'confirm_booking', context: {
          date: { '@path': '/booking/date' },
          partySize: { '@path': '/booking/partySize' },
          time: { '@path': '/booking/time' },
        } } },
      },
    ],
    dataModel: { booking: {
      date: bookingExample.date, partySize: bookingExample.partySize,
      time: [bookingExample.initialTime],
    } },
  },
}

export function makeConfirmAction(time, timestamp) {
  return {
    version: '1.0',
    action: {
      name: 'confirm_booking', surfaceId: 'booking', sourceComponentId: 'confirm', timestamp,
      context: { date: bookingExample.date, partySize: bookingExample.partySize, time: [...time] },
    },
  }
}
