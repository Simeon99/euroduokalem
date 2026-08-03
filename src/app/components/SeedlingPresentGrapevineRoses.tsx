import React from 'react'
import type { FruitDataRoseGrapevine, SubvarietyRoseGrapevine } from '@/lib/seedlingDetail'
import { Translation } from '../[lang]/dictionaries';
import SeedlingPresentationTipe2 from './SeedlingPresentationTipe2';
import SeedlingPresentMenuRoseGrapevine from './SeedlingPresentMenuRoseGrapevine';

/**
 * Same shell as the fruit pages so the two page types read as one site: group
 * picker on the left, the selected group's copy and tiles on the right.
 */
const SeedlingPresentGrapevineRoses = ({ selectedData, fruitData, setSelected, t }: { selectedData: SubvarietyRoseGrapevine, fruitData: FruitDataRoseGrapevine, setSelected: (value: SubvarietyRoseGrapevine) => void, t: Translation }) => {
    return (
        <div className='flex flex-row max-lsw:flex-col gap-12 max-lsw:gap-8'>
            <SeedlingPresentMenuRoseGrapevine selected={selectedData} setSelected={setSelected} fruitData={fruitData} t={t} />
            {/* Keyed on the group so the panel replays its entrance on change. */}
            <SeedlingPresentationTipe2 key={selectedData.name} selectedData={selectedData} t={t} />
        </div>
    )
}

export default SeedlingPresentGrapevineRoses
