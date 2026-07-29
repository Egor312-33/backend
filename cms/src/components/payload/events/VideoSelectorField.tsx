// cms/src/components/payload/events/VideoSelectorField.tsx
'use client'

import { useField } from '@payloadcms/ui'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Search, Video as VideoIcon } from 'lucide-react'
import { useDeferredValue, useState } from 'react'

import { serverSdk } from '../../../lib/graphql-server'

import { VideoList, type VideoItem } from './VideoList'

import styles from './VideoSelectorField.module.scss'

export function VideoSelectorField({ path }: { path: string }) {
  const { value, setValue } = useField<string>({ path })
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ['cms-videos', deferredSearch],
    queryFn: () =>
      serverSdk.FindAllFilterVideos({
        input: { take: 20, skip: 0, searchTerm: deferredSearch.trim() || undefined },
      }),
    select: (res) => (res.findAllFilterVideos ?? []).filter((v): v is VideoItem => v != null),
    placeholderData: keepPreviousData,
  })

  const selectedSlug = value ?? ''
  const toggle = (slug: string) => setValue(slug === selectedSlug ? '' : slug)

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <VideoIcon className={styles.headerIcon} size={14} />
        <span className={styles.headerTitle}>Видео события</span>
        <span className={styles.headerSlug}>slug: {selectedSlug || '—'}</span>
      </div>

      <div className={styles.searchWrap}>
        <Search className={styles.searchIcon} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по названию…"
          className={styles.searchInput}
        />
      </div>

      <VideoList
        videos={data ?? []}
        isLoading={isLoading}
        isFetching={isFetching}
        error={error}
        selectedSlug={selectedSlug}
        onToggle={toggle}
      />
    </div>
  )
}
