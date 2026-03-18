import { useState, useEffect, useRef, createContext, useContext, useCallback } from 'react'
import './styles.css'

// Types
interface User {
  id: string
  username: string
  email: string
  displayName: string
  avatar: string | null
  banner: string | null
  bio: string
  verified: boolean
  isOwner?: boolean
  followers: number
  following: number
  likes: number
  genres: string[]
  settings: {
    privateAccount: boolean
    allowComments: string
    allowDuet: boolean
    allowStitch: boolean
    allowDownload: boolean
    allowMessages: string
  }
}

interface Video {
  id: string
  author: string
  authorName: string
  authorAvatar: string | null
  video: string
  description: string
  tags: string[]
  music: string
  views: number
  likes: number
  comments: number
  shares: number
  saves: number
  genre: string
  createdAt: number
}

interface Comment {
  id: string
  author: string
  authorName: string
  authorAvatar: string | null
  text: string
  likes: number
  createdAt: number
}

// SVG Icons
const Icons = {
  home: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
  explore: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 10.9c-.61 0-1.1.49-1.1 1.1s.49 1.1 1.1 1.1c.61 0 1.1-.49 1.1-1.1s-.49-1.1-1.1-1.1zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2.19 12.19L6 18l3.81-8.19L18 6l-3.81 8.19z"/></svg>,
  add: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>,
  inbox: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>,
  profile: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
  search: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>,
  heart: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>,
  heartOutline: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  comment: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z"/></svg>,
  share: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>,
  bookmark: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>,
  bookmarkOutline: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
  music: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>,
  close: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  back: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>,
  camera: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15.2c1.77 0 3.2-1.43 3.2-3.2S13.77 8.8 12 8.8 8.8 10.23 8.8 12s1.43 3.2 3.2 3.2zm8-8.8h-3.2l-1.6-1.6H8.8L7.2 6.4H4c-.88 0-1.6.72-1.6 1.6v9.6c0 .88.72 1.6 1.6 1.6h16c.88 0 1.6-.72 1.6-1.6V8c0-.88-.72-1.6-1.6-1.6z"/></svg>,
  flip: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 21h2v-2h-2v2zm4-12h2V7h-2v2zM3 5v14c0 1.1.9 2 2 2h4v-2H5V5h4V3H5c-1.1 0-2 .9-2 2zm16-2v2h2c0-1.1-.9-2-2-2zm-8 20h2V1h-2v22zm8-6h2v-2h-2v2zM15 5h2V3h-2v2zm4 8h2v-2h-2v2zm0 8c1.1 0 2-.9 2-2h-2v2z"/></svg>,
  upload: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
  play: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>,
  pause: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>,
  volume: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>,
  mute: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>,
  more: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>,
  verified: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>,
  crown: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .55-.45 1-1 1H6c-.55 0-1-.45-1-1v-1h14v1z"/></svg>,
  live: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>,
  follow: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
  delete: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>,
  gallery: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 16V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2zm-11-4l2.03 2.71L16 11l4 5H8l3-4zM2 6v14c0 1.1.9 2 2 2h14v-2H4V6H2z"/></svg>,
  grid: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/></svg>,
  list: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 18h17v-6H4v6zM4 5v6h17V5H4z"/></svg>,
  funny: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>,
  dance: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 6c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm-4 16h2l.85-3.4 2.15 2V22h2v-6.5L14.5 13l.5-2 2 2h3v-2h-2.5l-2.84-2.84c-.28-.28-.65-.44-1.05-.44h-.57c-.56 0-1.04.39-1.17.94L11 13c-.55 0-1 .45-1 1v1.5l1.5 1.5V22zm-5-8h4V6H5v12z"/></svg>,
  food: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.46L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26 1.44 1.42 2.43 2.89 2.43 5.29v8.05zM1 21.99V21h15.03v.99c0 .55-.45 1-1.01 1H2.01c-.56 0-1.01-.45-1.01-1zm15.03-7c0-8-15.03-8-15.03 0h15.03zM1.02 17h15v2h-15v-2z"/></svg>,
  travel: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>,
  sport: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 4h3c1.04 1.13 1.73 2.52 1.92 4H13V6zm-5 0h3v4H6.08c.19-1.48.88-2.87 1.92-4zM6.08 14H11v4H8c-1.04-1.13-1.73-2.52-1.92-4zm5.92 6v-2h2v2h-2zm5-2h-3v-4h4.92c-.19 1.48-.88 2.87-1.92 4z"/></svg>,
  gaming: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>,
  beauty: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93s3.05-7.44 7-7.93v15.86zm2-15.86c1.03.13 2 .45 2.87.93H13v-.93zM13 7h5.24c.25.31.48.65.68 1H13V7zm0 3h6.74c.08.33.15.66.19 1H13v-1zm0 9.93V19h2.87c-.87.48-1.84.8-2.87.93zM18.24 17H13v-1h5.92c-.2.35-.43.69-.68 1zm1.5-3H13v-1h6.93c-.04.34-.11.67-.19 1z"/></svg>,
  tech: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>,
  education: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>,
  animals: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 11.5c1.38 0 2.5-1.12 2.5-2.5S5.88 6.5 4.5 6.5 2 7.62 2 9s1.12 2.5 2.5 2.5zm15 0c1.38 0 2.5-1.12 2.5-2.5S20.88 6.5 19.5 6.5 17 7.62 17 9s1.12 2.5 2.5 2.5zm-13.25 0c1.38 0 2.5-1.12 2.5-2.5S7.63 6.5 6.25 6.5 3.75 7.62 3.75 9s1.12 2.5 2.5 2.5zm11.5 0c1.38 0 2.5-1.12 2.5-2.5S19.13 6.5 17.75 6.5s-2.5 1.12-2.5 2.5 1.12 2.5 2.5 2.5zM12 12c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z"/></svg>,
  art: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>,
}

const GENRES = [
  { id: 'funny', name: 'Юмор', icon: Icons.funny },
  { id: 'music', name: 'Музыка', icon: Icons.music },
  { id: 'dance', name: 'Танцы', icon: Icons.dance },
  { id: 'food', name: 'Еда', icon: Icons.food },
  { id: 'travel', name: 'Путешествия', icon: Icons.travel },
  { id: 'sport', name: 'Спорт', icon: Icons.sport },
  { id: 'gaming', name: 'Игры', icon: Icons.gaming },
  { id: 'beauty', name: 'Красота', icon: Icons.beauty },
  { id: 'tech', name: 'Технологии', icon: Icons.tech },
  { id: 'education', name: 'Образование', icon: Icons.education },
  { id: 'animals', name: 'Животные', icon: Icons.animals },
  { id: 'art', name: 'Искусство', icon: Icons.art },
]

// Context
const AuthContext = createContext<{
  user: User | null
  sessionId: string | null
  login: (username: string, password: string) => Promise<{success: boolean, error?: string}>
  register: (data: any) => Promise<{success: boolean, error?: string}>
  logout: () => void
  updateUser: (updates: any) => Promise<void>
}>({
  user: null,
  sessionId: null,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: () => {},
  updateUser: async () => {}
})

export const useAuth = () => useContext(AuthContext)

// Auth Provider
function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(
    localStorage.getItem('rutok_session')
  )
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (sessionId) {
      fetch(`/api/session/${sessionId}`)
        .then(r => r.json())
        .then(data => {
          if (data.success && data.user) {
            setUser(data.user)
          } else {
            localStorage.removeItem('rutok_session')
            setSessionId(null)
          }
        })
        .catch(() => {
          localStorage.removeItem('rutok_session')
          setSessionId(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username: string, password: string) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if (data.success) {
        setSessionId(data.sessionId)
        setUser(data.user)
        localStorage.setItem('rutok_session', data.sessionId)
        return { success: true }
      }
      return { success: false, error: data.error || 'Ошибка входа' }
    } catch {
      return { success: false, error: 'Ошибка сети' }
    }
  }

  const register = async (regData: any) => {
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regData)
      })
      const data = await res.json()
      if (data.success) {
        setSessionId(data.sessionId)
        setUser(data.user)
        localStorage.setItem('rutok_session', data.sessionId)
        return { success: true }
      }
      return { success: false, error: data.error || 'Ошибка регистрации' }
    } catch {
      return { success: false, error: 'Ошибка сети' }
    }
  }

  const logout = () => {
    if (sessionId) {
      fetch('/api/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })
    }
    localStorage.removeItem('rutok_session')
    setSessionId(null)
    setUser(null)
  }

  const updateUser = async (updates: any) => {
    if (!user || !sessionId) return
    const res = await fetch(`/api/user/${user.username}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, ...updates })
    })
    const data = await res.json()
    if (data.success) setUser(data.user)
  }

  if (loading) {
    return <div className="loading-screen"><div className="loader"></div></div>
  }

  return (
    <AuthContext.Provider value={{ user, sessionId, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Genre Selection
function GenreSelector({ onComplete }: { onComplete: (genres: string[]) => void }) {
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (id: string) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    )
  }

  return (
    <div className="genre-modal">
      <div className="genre-content">
        <h2>Выберите интересы</h2>
        <p>Мы покажем вам релевантный контент</p>
        <div className="genre-grid">
          {GENRES.map(g => (
            <button
              key={g.id}
              className={`genre-item ${selected.includes(g.id) ? 'active' : ''}`}
              onClick={() => toggle(g.id)}
            >
              <span className="genre-icon">{g.icon}</span>
              <span>{g.name}</span>
            </button>
          ))}
        </div>
        <button 
          className="genre-continue"
          onClick={() => onComplete(selected.length ? selected : GENRES.map(g => g.id))}
        >
          Продолжить
        </button>
      </div>
    </div>
  )
}

// Auth Modal
function AuthModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (mode === 'login') {
      const result = await login(username, password)
      if (result.success) {
        onClose()
      } else {
        setError(result.error || 'Ошибка входа')
      }
    } else {
      if (!username || !email || !password) {
        setError('Заполните все поля')
        setLoading(false)
        return
      }
      const result = await register({ username, email, password, displayName: displayName || username })
      if (result.success) {
        onClose()
      } else {
        setError(result.error || 'Ошибка регистрации')
      }
    }
    setLoading(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content auth-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>{Icons.close}</button>
        <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder={mode === 'login' ? "Имя пользователя или email" : "Имя пользователя"}
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          {mode === 'register' && (
            <>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <input
                type="text"
                placeholder="Отображаемое имя (необязательно)"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
              />
            </>
          )}
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          
          {error && <div className="error-message">{error}</div>}
          
          <button type="submit" disabled={loading}>
            {loading ? 'Загрузка...' : (mode === 'login' ? 'Войти' : 'Зарегистрироваться')}
          </button>
        </form>
        
        <p className="auth-switch">
          {mode === 'login' ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </p>
      </div>
    </div>
  )
}

// Video Card
function VideoCard({ video, isActive, onLike, onComment, onSave, onShare, onFollow, isLiked, isSaved, isFollowing }: {
  video: Video
  isActive: boolean
  onLike: () => void
  onComment: () => void
  onSave: () => void
  onShare: () => void
  onFollow: () => void
  isLiked: boolean
  isSaved: boolean
  isFollowing: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [showHeart, setShowHeart] = useState(false)
  const lastTap = useRef(0)
  const { sessionId } = useAuth()

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {})
        videoRef.current.muted = muted
        // Track view
        if (sessionId) {
          fetch(`/api/videos/${video.id}/view`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId })
          })
        }
      } else {
        videoRef.current.pause()
        videoRef.current.currentTime = 0
      }
    }
  }, [isActive, video.id, sessionId])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted
    }
  }, [muted])

  const handleClick = () => {
    const now = Date.now()
    if (now - lastTap.current < 300) {
      // Double tap - like
      if (!isLiked) {
        onLike()
        setShowHeart(true)
        setTimeout(() => setShowHeart(false), 1000)
      }
    } else {
      // Single tap - pause/play
      if (videoRef.current) {
        if (videoRef.current.paused) {
          videoRef.current.play()
          setPaused(false)
        } else {
          videoRef.current.pause()
          setPaused(true)
        }
      }
    }
    lastTap.current = now
  }

  const formatCount = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
    return n.toString()
  }

  return (
    <div className="video-card">
      <video
        ref={videoRef}
        src={video.video}
        loop
        playsInline
        onClick={handleClick}
      />
      
      {paused && <div className="play-indicator">{Icons.play}</div>}
      {showHeart && <div className="heart-animation">{Icons.heart}</div>}
      
      {/* Sound toggle */}
      <button className="sound-toggle" onClick={() => setMuted(!muted)}>
        {muted ? Icons.mute : Icons.volume}
      </button>
      
      {/* Video info */}
      <div className="video-info">
        <div className="author-row">
          <div className="author-avatar">
            {video.authorAvatar ? (
              <img src={video.authorAvatar} alt="" />
            ) : (
              <span>{video.authorName[0]?.toUpperCase()}</span>
            )}
          </div>
          <span className="author-name">@{video.author}</span>
          {!isFollowing && (
            <button className="follow-btn" onClick={onFollow}>
              {Icons.follow}
            </button>
          )}
        </div>
        <p className="video-description">{video.description}</p>
        {video.tags.length > 0 && (
          <div className="video-tags">
            {video.tags.map(t => <span key={t}>#{t}</span>)}
          </div>
        )}
        <div className="video-music">
          {Icons.music}
          <span className="marquee">{video.music}</span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="video-actions">
        <button className={isLiked ? 'active' : ''} onClick={onLike}>
          {isLiked ? Icons.heart : Icons.heartOutline}
          <span>{formatCount(video.likes)}</span>
        </button>
        <button onClick={onComment}>
          {Icons.comment}
          <span>{formatCount(video.comments)}</span>
        </button>
        <button className={isSaved ? 'active' : ''} onClick={onSave}>
          {isSaved ? Icons.bookmark : Icons.bookmarkOutline}
          <span>{formatCount(video.saves)}</span>
        </button>
        <button onClick={onShare}>
          {Icons.share}
          <span>{formatCount(video.shares)}</span>
        </button>
        <div className="music-disc">
          {video.authorAvatar ? (
            <img src={video.authorAvatar} alt="" />
          ) : (
            <span>{Icons.music}</span>
          )}
        </div>
      </div>
    </div>
  )
}

// Comments Modal
function CommentsModal({ videoId, onClose }: { videoId: string, onClose: () => void }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const { user, sessionId } = useAuth()

  useEffect(() => {
    fetch(`/api/videos/${videoId}/comments`)
      .then(r => r.json())
      .then(d => { setComments(d.comments || []); setLoading(false) })
  }, [videoId])

  const addComment = async () => {
    if (!text.trim() || !sessionId) return
    const res = await fetch(`/api/videos/${videoId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, text: text.trim() })
    })
    const data = await res.json()
    if (data.success) {
      setComments([data.comment, ...comments])
      setText('')
    }
  }

  const timeAgo = (ts: number) => {
    const diff = Date.now() - ts
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}м`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}ч`
    const days = Math.floor(hours / 24)
    return `${days}д`
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content comments-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{comments.length} комментариев</h3>
          <button onClick={onClose}>{Icons.close}</button>
        </div>
        
        <div className="comments-list">
          {loading ? (
            <div className="loading"><div className="loader"></div></div>
          ) : comments.length === 0 ? (
            <p className="no-comments">Пока нет комментариев</p>
          ) : (
            comments.map(c => (
              <div key={c.id} className="comment">
                <div className="comment-avatar">
                  {c.authorAvatar ? (
                    <img src={c.authorAvatar} alt="" />
                  ) : (
                    <span>{c.authorName[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div className="comment-content">
                  <span className="comment-author">@{c.author}</span>
                  <p>{c.text}</p>
                  <span className="comment-time">{timeAgo(c.createdAt)}</span>
                </div>
              </div>
            ))
          )}
        </div>
        
        {user && (
          <div className="comment-input">
            <input
              type="text"
              placeholder="Добавить комментарий..."
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addComment()}
            />
            <button onClick={addComment} disabled={!text.trim()}>
              Отправить
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Feed
function Feed() {
  const [videos, setVideos] = useState<Video[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'streams' | 'following' | 'foryou'>('foryou')
  const [showComments, setShowComments] = useState<string | null>(null)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAuth, setShowAuth] = useState(false)
  const [likes, setLikes] = useState<string[]>([])
  const [saves, setSaves] = useState<string[]>([])
  const [following, setFollowing] = useState<string[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef(0)
  const isDragging = useRef(false)
  const { user, sessionId } = useAuth()

  const loadVideos = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (tab === 'following' && sessionId) params.append('following', 'true')
    if (sessionId) params.append('sessionId', sessionId)
    if (searchQuery) params.append('search', searchQuery)
    
    const res = await fetch(`/api/videos?${params}`)
    const data = await res.json()
    setVideos(data.videos || [])
    setCurrentIndex(0)
    setLoading(false)
  }, [tab, sessionId, searchQuery])

  useEffect(() => {
    loadVideos()
  }, [loadVideos])

  useEffect(() => {
    if (sessionId) {
      fetch(`/api/user/likes?sessionId=${sessionId}`).then(r => r.json()).then(d => setLikes(d.likes || []))
      fetch(`/api/user/saves?sessionId=${sessionId}`).then(r => r.json()).then(d => setSaves(d.saves || []))
    }
  }, [sessionId])

  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 30 && currentIndex < videos.length - 1) {
      setCurrentIndex(i => i + 1)
    } else if (e.deltaY < -30 && currentIndex > 0) {
      setCurrentIndex(i => i - 1)
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStart.current - e.changedTouches[0].clientY
    if (diff > 50 && currentIndex < videos.length - 1) {
      setCurrentIndex(i => i + 1)
    } else if (diff < -50 && currentIndex > 0) {
      setCurrentIndex(i => i - 1)
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    touchStart.current = e.clientY
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging.current) {
      const diff = touchStart.current - e.clientY
      if (diff > 50 && currentIndex < videos.length - 1) {
        setCurrentIndex(i => i + 1)
      } else if (diff < -50 && currentIndex > 0) {
        setCurrentIndex(i => i - 1)
      }
    }
    isDragging.current = false
  }

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' && currentIndex < videos.length - 1) {
        setCurrentIndex(i => i + 1)
      } else if (e.key === 'ArrowUp' && currentIndex > 0) {
        setCurrentIndex(i => i - 1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [currentIndex, videos.length])

  const handleLike = async (videoId: string) => {
    if (!sessionId) { setShowAuth(true); return }
    const res = await fetch(`/api/videos/${videoId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId })
    })
    const data = await res.json()
    if (data.success) {
      setLikes(data.liked ? [...likes, videoId] : likes.filter(id => id !== videoId))
      setVideos(videos.map(v => v.id === videoId ? { ...v, likes: data.likes } : v))
    }
  }

  const handleSave = async (videoId: string) => {
    if (!sessionId) { setShowAuth(true); return }
    const res = await fetch(`/api/videos/${videoId}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId })
    })
    const data = await res.json()
    if (data.success) {
      setSaves(data.saved ? [...saves, videoId] : saves.filter(id => id !== videoId))
      setVideos(videos.map(v => v.id === videoId ? { ...v, saves: data.saves } : v))
    }
  }

  const handleFollow = async (username: string) => {
    if (!sessionId) { setShowAuth(true); return }
    const res = await fetch(`/api/follow/${username}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId })
    })
    const data = await res.json()
    if (data.success) {
      setFollowing(data.following ? [...following, username] : following.filter(u => u !== username))
    }
  }

  const handleShare = (video: Video) => {
    if (navigator.share) {
      navigator.share({ title: video.description, url: window.location.href })
    }
  }

  return (
    <div className="feed">
      {/* Header */}
      <header className="feed-header">
        <div className="header-tabs">
          <button className={tab === 'streams' ? 'active' : ''} onClick={() => setTab('streams')}>
            {Icons.live} Стримы
          </button>
          <button className={tab === 'following' ? 'active' : ''} onClick={() => setTab('following')}>
            Мои
          </button>
          <button className={tab === 'foryou' ? 'active' : ''} onClick={() => setTab('foryou')}>
            Рекомендации
          </button>
        </div>
        <button className="search-btn" onClick={() => setShowSearch(!showSearch)}>
          {Icons.search}
        </button>
      </header>

      {/* Search */}
      {showSearch && (
        <div className="search-bar">
          <input
            type="text"
            placeholder="Поиск..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && loadVideos()}
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); loadVideos() }}>{Icons.close}</button>
          )}
        </div>
      )}

      {/* Videos */}
      <div 
        className="video-container"
        ref={containerRef}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      >
        {loading ? (
          <div className="loading-videos"><div className="loader"></div></div>
        ) : videos.length === 0 ? (
          <div className="no-videos">
            <p>Нет видео</p>
            {tab === 'following' && <span>Подпишитесь на авторов</span>}
          </div>
        ) : (
          <div 
            className="videos-wrapper"
            style={{ transform: `translateY(-${currentIndex * 100}%)` }}
          >
            {videos.map((video, index) => (
              <VideoCard
                key={video.id}
                video={video}
                isActive={index === currentIndex}
                onLike={() => handleLike(video.id)}
                onComment={() => setShowComments(video.id)}
                onSave={() => handleSave(video.id)}
                onShare={() => handleShare(video)}
                onFollow={() => handleFollow(video.author)}
                isLiked={likes.includes(video.id)}
                isSaved={saves.includes(video.id)}
                isFollowing={following.includes(video.author) || video.author === user?.username}
              />
            ))}
          </div>
        )}

        {/* Progress dots */}
        {videos.length > 1 && (
          <div className="progress-dots">
            {videos.slice(Math.max(0, currentIndex - 2), currentIndex + 3).map((_, i) => {
              const actualIndex = Math.max(0, currentIndex - 2) + i
              return (
                <div 
                  key={actualIndex}
                  className={`dot ${actualIndex === currentIndex ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(actualIndex)}
                />
              )
            })}
          </div>
        )}
      </div>

      {showComments && <CommentsModal videoId={showComments} onClose={() => setShowComments(null)} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  )
}

// Explore
function Explore() {
  const [trending, setTrending] = useState<{tag: string, count: number}[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/trending').then(r => r.json()).then(d => setTrending(d.trending || []))
    fetch('/api/videos').then(r => r.json()).then(d => setVideos(d.videos || []))
  }, [])

  const filteredVideos = selectedTag 
    ? videos.filter(v => v.tags.includes(selectedTag))
    : videos

  return (
    <div className="explore">
      <h2>Интересное</h2>
      
      <div className="trending-tags">
        {trending.map(t => (
          <button 
            key={t.tag}
            className={selectedTag === t.tag ? 'active' : ''}
            onClick={() => setSelectedTag(selectedTag === t.tag ? null : t.tag)}
          >
            #{t.tag} <span>{t.count}</span>
          </button>
        ))}
      </div>

      <div className="explore-grid">
        {filteredVideos.map(v => (
          <div key={v.id} className="explore-item">
            <video src={v.video} muted />
            <div className="explore-stats">
              {Icons.play} {v.views}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Upload
function Upload() {
  const [step, setStep] = useState<'select' | 'record' | 'edit'>('select')
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [genre, setGenre] = useState('other')
  const [music, setMusic] = useState('')
  const [uploading, setUploading] = useState(false)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  const [recording, setRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const { sessionId } = useAuth()

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1080 }, height: { ideal: 1920 } },
        audio: true
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setStep('record')
    } catch (err) {
      alert('Не удалось получить доступ к камере')
    }
  }

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }

  const flipCamera = async () => {
    stopCamera()
    setFacingMode(f => f === 'user' ? 'environment' : 'user')
    setTimeout(startCamera, 100)
  }

  const startRecording = () => {
    if (!streamRef.current) return
    chunksRef.current = []
    const recorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm' })
    recorder.ondataavailable = e => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      setVideoBlob(blob)
      setVideoUrl(URL.createObjectURL(blob))
      stopCamera()
      setStep('edit')
    }
    recorderRef.current = recorder
    recorder.start()
    setRecording(true)
    setRecordingTime(0)
  }

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (recording) {
      interval = setInterval(() => setRecordingTime(t => t + 1), 1000)
    }
    return () => clearInterval(interval)
  }, [recording])

  const stopRecording = () => {
    recorderRef.current?.stop()
    setRecording(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setVideoBlob(file)
      setVideoUrl(URL.createObjectURL(file))
      setStep('edit')
    }
  }

  const uploadVideo = async () => {
    if (!videoBlob || !sessionId) return
    setUploading(true)

    const reader = new FileReader()
    reader.onload = async () => {
      const base64 = reader.result as string
      const res = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          video: base64,
          description,
          tags: tags.split(' ').filter(t => t).map(t => t.replace('#', '')),
          genre,
          music: music || 'Оригинальный звук'
        })
      })
      const data = await res.json()
      if (data.success) {
        setStep('select')
        setVideoBlob(null)
        setVideoUrl(null)
        setDescription('')
        setTags('')
        setGenre('other')
        setMusic('')
      }
      setUploading(false)
    }
    reader.readAsDataURL(videoBlob)
  }

  if (step === 'select') {
    return (
      <div className="upload-select">
        <h2>Создать</h2>
        <div className="upload-options">
          <button onClick={startCamera}>
            {Icons.camera}
            <span>Записать видео</span>
          </button>
          <label>
            {Icons.gallery}
            <span>Выбрать из галереи</span>
            <input type="file" accept="video/*" onChange={handleFileSelect} hidden />
          </label>
        </div>
      </div>
    )
  }

  if (step === 'record') {
    return (
      <div className="upload-record">
        <video ref={videoRef} autoPlay playsInline muted />
        <div className="record-controls">
          <button className="flip-btn" onClick={flipCamera}>{Icons.flip}</button>
          {recording ? (
            <button className="record-btn recording" onClick={stopRecording}>
              <span className="record-time">{Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}</span>
            </button>
          ) : (
            <button className="record-btn" onClick={startRecording}></button>
          )}
          <button className="close-btn" onClick={() => { stopCamera(); setStep('select') }}>{Icons.close}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="upload-edit">
      <div className="edit-header">
        <button onClick={() => setStep('select')}>{Icons.back}</button>
        <h3>Редактирование</h3>
        <button onClick={uploadVideo} disabled={uploading}>
          {uploading ? 'Загрузка...' : 'Опубликовать'}
        </button>
      </div>
      
      <div className="edit-preview">
        <video src={videoUrl || ''} controls />
      </div>
      
      <div className="edit-form">
        <textarea
          placeholder="Добавьте описание..."
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <input
          type="text"
          placeholder="#теги через пробел"
          value={tags}
          onChange={e => setTags(e.target.value)}
        />
        <input
          type="text"
          placeholder="Музыка (необязательно)"
          value={music}
          onChange={e => setMusic(e.target.value)}
        />
        <select value={genre} onChange={e => setGenre(e.target.value)}>
          <option value="other">Выберите жанр</option>
          {GENRES.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
    </div>
  )
}

// Inbox
function Inbox() {
  const [notifications, setNotifications] = useState<any[]>([])
  const { sessionId } = useAuth()

  useEffect(() => {
    if (sessionId) {
      fetch(`/api/notifications?sessionId=${sessionId}`)
        .then(r => r.json())
        .then(d => setNotifications(d.notifications || []))
      // Mark as read
      fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })
    }
  }, [sessionId])

  const timeAgo = (ts: number) => {
    const diff = Date.now() - ts
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}м`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}ч`
    return `${Math.floor(hours / 24)}д`
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return Icons.heart
      case 'comment': return Icons.comment
      case 'follow': return Icons.follow
      default: return Icons.inbox
    }
  }

  return (
    <div className="inbox">
      <h2>Входящие</h2>
      {notifications.length === 0 ? (
        <p className="empty">Нет уведомлений</p>
      ) : (
        <div className="notifications-list">
          {notifications.map(n => (
            <div key={n.id} className={`notification ${n.read ? '' : 'unread'}`}>
              <span className="notif-icon">{getIcon(n.type)}</span>
              <div className="notif-content">
                <strong>@{n.from}</strong>
                {n.type === 'like' && ' понравилось ваше видео'}
                {n.type === 'comment' && ` оставил комментарий: ${n.text}`}
                {n.type === 'follow' && ' подписался на вас'}
              </div>
              <span className="notif-time">{timeAgo(n.createdAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Profile
function Profile() {
  const { user, sessionId, logout, updateUser } = useAuth()
  const [videos, setVideos] = useState<Video[]>([])
  const [showEdit, setShowEdit] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')

  useEffect(() => {
    if (user) {
      fetch(`/api/user/${user.username}/videos`).then(r => r.json()).then(d => setVideos(d.videos || []))
      setDisplayName(user.displayName)
      setBio(user.bio)
    }
  }, [user])

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => updateUser({ avatar: reader.result })
      reader.readAsDataURL(file)
    }
  }

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => updateUser({ banner: reader.result })
      reader.readAsDataURL(file)
    }
  }

  const saveProfile = () => {
    updateUser({ displayName, bio })
    setShowEdit(false)
  }

  const deleteVideo = async (id: string) => {
    if (!confirm('Удалить видео?')) return
    const res = await fetch(`/api/videos/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId })
    })
    if ((await res.json()).success) {
      setVideos(videos.filter(v => v.id !== id))
    }
  }

  if (!user) {
    return (
      <div className="profile-guest">
        <h2>Войдите в аккаунт</h2>
        <p>Создавайте видео и следите за авторами</p>
      </div>
    )
  }

  return (
    <div className="profile">
      {/* Banner */}
      <div className="profile-banner" style={user.banner ? { backgroundImage: `url(${user.banner})` } : {}}>
        <label className="banner-edit">
          {Icons.camera}
          <input type="file" accept="image/*" onChange={handleBannerChange} hidden />
        </label>
      </div>

      {/* Avatar */}
      <div className="profile-avatar">
        {user.avatar ? (
          <img src={user.avatar} alt="" />
        ) : (
          <span>{user.displayName[0]?.toUpperCase()}</span>
        )}
        <label className="avatar-edit">
          {Icons.camera}
          <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
        </label>
        {user.verified && <span className="verified-badge">{Icons.verified}</span>}
        {user.isOwner && <span className="owner-badge">{Icons.crown}</span>}
      </div>

      {/* Info */}
      <div className="profile-info">
        <h2>{user.displayName}</h2>
        <p className="username">@{user.username}</p>
        {user.bio && <p className="bio">{user.bio}</p>}
      </div>

      {/* Stats */}
      <div className="profile-stats">
        <div><strong>{user.following}</strong><span>Подписки</span></div>
        <div><strong>{user.followers}</strong><span>Подписчики</span></div>
        <div><strong>{user.likes}</strong><span>Лайки</span></div>
      </div>

      {/* Actions */}
      <div className="profile-actions">
        <button onClick={() => setShowEdit(true)}>{Icons.edit} Редактировать</button>
        <button onClick={() => setShowSettings(true)}>{Icons.settings}</button>
        <button onClick={logout}>Выйти</button>
      </div>

      {/* Videos */}
      <div className="profile-videos">
        <h3>{Icons.grid} Мои видео</h3>
        <div className="videos-grid">
          {videos.map(v => (
            <div key={v.id} className="video-thumb">
              <video src={v.video} muted />
              <div className="thumb-stats">{Icons.play} {v.views}</div>
              <button className="delete-btn" onClick={() => deleteVideo(v.id)}>{Icons.delete}</button>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="modal-overlay" onClick={() => setShowEdit(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Редактировать профиль</h3>
            <input
              type="text"
              placeholder="Имя"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
            />
            <textarea
              placeholder="О себе"
              value={bio}
              onChange={e => setBio(e.target.value)}
            />
            <button onClick={saveProfile}>Сохранить</button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal-content settings-modal" onClick={e => e.stopPropagation()}>
            <h3>Настройки приватности</h3>
            <label>
              <input
                type="checkbox"
                checked={user.settings.privateAccount}
                onChange={e => updateUser({ settings: { privateAccount: e.target.checked } })}
              />
              Приватный аккаунт
            </label>
            <label>
              <input
                type="checkbox"
                checked={user.settings.allowDuet}
                onChange={e => updateUser({ settings: { allowDuet: e.target.checked } })}
              />
              Разрешить дуэты
            </label>
            <label>
              <input
                type="checkbox"
                checked={user.settings.allowStitch}
                onChange={e => updateUser({ settings: { allowStitch: e.target.checked } })}
              />
              Разрешить стич
            </label>
            <label>
              <input
                type="checkbox"
                checked={user.settings.allowDownload}
                onChange={e => updateUser({ settings: { allowDownload: e.target.checked } })}
              />
              Разрешить скачивание
            </label>
            <button onClick={() => setShowSettings(false)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  )
}

// Main App
export default function App() {
  const [page, setPage] = useState<'home' | 'explore' | 'upload' | 'inbox' | 'profile'>('home')
  const [showGenres, setShowGenres] = useState(!localStorage.getItem('rutok_genres'))
  const [showAuth, setShowAuth] = useState(false)
  const { user } = useAuth()

  const handleGenreComplete = (genres: string[]) => {
    localStorage.setItem('rutok_genres', JSON.stringify(genres))
    setShowGenres(false)
  }

  const handleNavClick = (p: typeof page) => {
    if ((p === 'upload' || p === 'inbox' || p === 'profile') && !user) {
      setShowAuth(true)
      return
    }
    setPage(p)
  }

  return (
    <AuthProvider>
      <div className="app">
        {showGenres && <GenreSelector onComplete={handleGenreComplete} />}
        
        <main className="main-content">
          {page === 'home' && <Feed />}
          {page === 'explore' && <Explore />}
          {page === 'upload' && <Upload />}
          {page === 'inbox' && <Inbox />}
          {page === 'profile' && <Profile />}
        </main>

        <nav className="bottom-nav">
          <button className={page === 'home' ? 'active' : ''} onClick={() => handleNavClick('home')}>
            {Icons.home}
            <span>Главная</span>
          </button>
          <button className={page === 'explore' ? 'active' : ''} onClick={() => handleNavClick('explore')}>
            {Icons.explore}
            <span>Интересное</span>
          </button>
          <button className="add-btn" onClick={() => handleNavClick('upload')}>
            {Icons.add}
          </button>
          <button className={page === 'inbox' ? 'active' : ''} onClick={() => handleNavClick('inbox')}>
            {Icons.inbox}
            <span>Входящие</span>
          </button>
          <button className={page === 'profile' ? 'active' : ''} onClick={() => handleNavClick('profile')}>
            {Icons.profile}
            <span>Профиль</span>
          </button>
        </nav>

        {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      </div>
    </AuthProvider>
  )
}
