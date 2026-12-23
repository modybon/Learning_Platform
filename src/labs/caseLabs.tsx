import { chat, feed, shortener, video } from '../sim/cases'
import { DesignLab } from './DesignLab'

interface Props { lessonId: string }
export const ShortenerLab = (props: Props) => <DesignLab {...props} study={shortener} />
export const ChatLab = (props: Props) => <DesignLab {...props} study={chat} />
export const FeedLab = (props: Props) => <DesignLab {...props} study={feed} />
export const VideoLab = (props: Props) => <DesignLab {...props} study={video} />
