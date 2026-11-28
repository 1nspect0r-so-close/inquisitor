import { Send } from 'lucide-react'
import { Modal } from '../ui/Modal'

export interface CatalogModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CatalogModal({ isOpen, onClose }: CatalogModalProps) {
  return (
    <Modal
      ariaLabel="Наш Telegram-канал"
      className="max-w-md"
      isOpen={isOpen}
      onClose={onClose}
      title="Наш Telegram-канал"
    >
      <a
        aria-label="Открыть наш Telegram-канал в новой вкладке"
        className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-cyan-400 px-5 py-4 text-base font-semibold text-white shadow-lg shadow-sky-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/35 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
        href="https://t.me/+m5Wge9jX_LA1NmEy"
        rel="noopener noreferrer"
        target="_blank"
      >
        <Send
          aria-hidden="true"
          className="transition-transform group-hover:-rotate-12"
          size={20}
          strokeWidth={1.5}
        />
        Перейти в Telegram
      </a>
    </Modal>
  )
}
