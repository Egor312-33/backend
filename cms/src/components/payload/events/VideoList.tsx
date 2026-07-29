'use client'

import { CameraOff, Check, Inbox } from 'lucide-react'
import Image from 'next/image'

import { formatDuration } from '../../utils/format-duration'

import type { FindAllFilterVideosQuery } from '@/shared/gql'

import styles from './VideoList.module.scss'

export type VideoItem = NonNullable<
  NonNullable<FindAllFilterVideosQuery['findAllFilterVideos']>[number]
>

type VideoListProps = {
  videos: VideoItem[]
  isLoading: boolean
  isFetching: boolean
  error: Error | null
  selectedSlug: string
  onToggle: (slug: string) => void
}

export function VideoList({
  videos,
  isLoading,
  isFetching,
  error,
  selectedSlug,
  onToggle,
}: VideoListProps) {
  if (isLoading) {
    return (
      <div className={styles.state}>
        <span className={styles.spinner} aria-hidden />
        <p className={styles.stateText}>Загрузка…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`${styles.state} ${styles.stateError}`}>
        <p className={styles.stateText}>Ошибка: {error.message}</p>
      </div>
    )
  }

  if (videos.length === 0) {
    return (
      <div className={styles.state}>
        <Inbox className={styles.stateIcon} />
        <p className={styles.stateText}>Видео не найдены</p>
      </div>
    )
  }

  return (
    <div className={`${styles.list} ${isFetching ? styles.listFetching : ''}`}>
      {videos.map((video, i) => {
        const selected = video.slug === selectedSlug
        return (
          <button
            key={video.id}
            type="button"
            onClick={() => onToggle(video.slug)}
            style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            className={`${styles.item} ${selected ? styles.itemSelected : ''}`}
          >
            <div className={styles.thumb}>
              {video.thumbnailUrl ? (
                <Image
                  src={video.thumbnailUrl}
                  alt={video.title}
                  width={80}
                  height={48}
                  className={styles.thumbImg}
                />
              ) : (
                <div className={styles.thumbEmpty}>
                  <CameraOff size={16} />
                </div>
              )}
              {video.durationSeconds != null && (
                <span className={styles.thumbDuration}>
                  {formatDuration(video.durationSeconds)}
                </span>
              )}
            </div>

            <div className={styles.meta}>
              <span className={styles.title}>{video.title}</span>
              <span className={styles.slug}>/{video.slug}</span>
            </div>

            {selected && (
              <span className={styles.check}>
                <Check className={styles.checkIcon} size={14} strokeWidth={3} />
                Выбрано
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
