import { Bot, ShoppingCart } from 'lucide-react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

export interface CatalogModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CatalogModal({ isOpen, onClose }: CatalogModalProps) {
  return (
    <Modal
      ariaLabel="Где открыть каталог?"
      className="max-w-md"
      isOpen={isOpen}
      onClose={onClose}
      title="Где открыть каталог?"
    >
      <div className="grid gap-3">
        <Button className="w-full justify-start gap-3" variant="secondary">
          <Bot aria-hidden="true" size={18} />
          Telegram-бот
        </Button>
        <Button className="w-full justify-start gap-3" variant="secondary">
          <ShoppingCart aria-hidden="true" size={18} />
          Наш сайт
        </Button>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={onClose} variant="ghost">
          Отмена
        </Button>
      </div>
    </Modal>
  )
}
