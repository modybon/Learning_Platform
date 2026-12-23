import { chat, feed, shortener, video } from '../sim/cases'
import { rides, suggestions, sync, tickets } from '../sim/moreCases'
import { DesignLab } from './DesignLab'

interface Props { lessonId: string }
export const ShortenerLab = (props: Props) => <DesignLab {...props} study={shortener} />
export const ChatLab = (props: Props) => <DesignLab {...props} study={chat} />
export const FeedLab = (props: Props) => <DesignLab {...props} study={feed} />
export const VideoLab = (props: Props) => <DesignLab {...props} study={video} />
export const RidesLab = (props: Props) => <DesignLab {...props} study={rides} />
export const TicketsLab = (props: Props) => <DesignLab {...props} study={tickets} />
export const SyncLab = (props: Props) => <DesignLab {...props} study={sync} />
export const SuggestionsLab = (props: Props) => <DesignLab {...props} study={suggestions} />
