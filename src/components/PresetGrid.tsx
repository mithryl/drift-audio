import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

import type { Preset } from '../types'
import { PRESETS, GROUP_ORDER } from '../data/presets'
import { stagger } from '../lib/motion'
import PresetCard from './PresetCard'

interface Props {
  customPresets: Preset[]
  activeId: string | null
  onSelect: (preset: Preset) => void
  onDeleteCustom: (id: string) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="label-mono mb-3">{title}</h3>
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
      >
        {children}
      </motion.div>
    </div>
  )
}

export default function PresetGrid({
  customPresets,
  activeId,
  onSelect,
  onDeleteCustom,
}: Props) {
  return (
    <div className="space-y-8">
      {GROUP_ORDER.map((group) => {
        const items = PRESETS.filter((p) => p.group === group)
        if (items.length === 0) return null
        return (
          <Section key={group} title={group}>
            {items.map((preset) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                active={activeId === preset.id}
                onSelect={() => onSelect(preset)}
              />
            ))}
          </Section>
        )
      })}

      {customPresets.length > 0 && (
        <Section title="Saved">
          {customPresets.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              active={activeId === preset.id}
              onSelect={() => onSelect(preset)}
              onDelete={() => onDeleteCustom(preset.id)}
            />
          ))}
        </Section>
      )}
    </div>
  )
}
