import { useParams } from 'react-router-dom'
import { StreamStudio } from '@/components/streaming/StreamStudio'

export default function StreamStudioPage() {
  const { channelId } = useParams()
  return <StreamStudio channelId={channelId || ''} />
}