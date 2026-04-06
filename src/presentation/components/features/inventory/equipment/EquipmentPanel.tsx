import { useEquipmentStore } from '../hooks/useEquipment'
import { EquipmentSlot } from './EquipmentSlot'
import { Package, MousePointerClick } from 'lucide-react'

export function EquipmentPanel() {
  const { slots } = useEquipmentStore()

  const equippedItems = slots.filter(s => s.item).map(s => s.item!.name)

  return (
    <div className="bg-white dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-slate-200/50 dark:border-slate-700/50">
      <div className="flex items-center gap-2 mb-3">
        <Package className="w-5 h-5 text-purple-500" />
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Equipment Slots
        </h3>
      </div>

      <div className="flex gap-3">
        {slots.map(slot => (
          <EquipmentSlot key={slot.id} slot={slot} />
        ))}
      </div>

      {equippedItems.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Equipped:</span>
          <ul className="mt-1 space-y-1">
            {equippedItems.map((name, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {name}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 flex items-center gap-1">
        <MousePointerClick className="w-3 h-3" />
        Right-click item to equip
      </p>
    </div>
  )
}
