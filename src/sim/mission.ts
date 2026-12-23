/** A goal in a lab. `done` is checked against whatever the lab reports. */
export interface Mission<Event> {
  title: string
  task: string
  learned: string
  done: (event: Event) => boolean
}
